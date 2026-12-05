import { strict as assert } from "node:assert";
import { test } from "node:test";
import { createHmac } from "node:crypto";
import { verifyOAuthAssertion } from "../convex/lib/oauthAssertion";
import { registerResumeTools } from "../src/lib/mcp/tools/resumes";
import type { McpServer } from "@modelcontextprotocol/server";
import type { ResumelyApiClient } from "../src/lib/mcp/api";
import type { MutationCtx } from "../convex/_generated/server";
import { executeOAuthOperation } from "../convex/lib/oauthStore";
import { executeReviewerOperation } from '../convex/lib/reviewerStore';
import { reviewerReturnPath } from '../src/lib/reviewer';
import { authorizationRedirect, boundedBody, hashToken, newSecret, parseAuthorization, parseRegistration, pkceChallenge, resourceUrl, validateRedirect } from "../src/lib/oauth/protocol";

// A bounded database double exercises the transaction logic without touching
// live customer data. Convex itself supplies transaction isolation in production.
function database() {
  type Row = Record<string, unknown> & { _id: string };
  const tables = new Map<string, Row[]>();
  let sequence = 0;
  const db = {
    query(table: string) {
      let rows = [...(tables.get(table) ?? [])];
      const query = {
        withIndex(_name: string, build: (q: { eq: (field: string, value: unknown) => unknown }) => void) {
          build({ eq(field, value) { rows = rows.filter(row => row[field] === value); return this; } });
          return query;
        },
        order() { rows.reverse(); return query; },
        async take(n: number) { return rows.slice(0, n); },
        async unique() { assert.ok(rows.length <= 1); return rows[0] ?? null; },
      };
      return query;
    },
    async insert(table: string, fields: Record<string, unknown>) {
      const row = { ...fields, _id: `${table}:${++sequence}` };
      tables.set(table, [...(tables.get(table) ?? []), row]);
      return row._id;
    },
    async get(id: string) { return [...tables.values()].flat().find(row => row._id === id) ?? null; },
    normalizeId(table: string, id: string) { return id.startsWith(table + ':') ? id : null; },
    async patch(id: string, fields: Record<string, unknown>) { const row = await db.get(id); assert.ok(row); Object.assign(row, fields); },
  };
  const ctx = { db } as unknown as MutationCtx;
  type Result = Awaited<ReturnType<typeof executeOAuthOperation>> & { error?: string };
  return { db, tables, reviewerCall: (operation: string, args: Record<string, unknown>) => executeReviewerOperation(ctx, operation, args), call: (operation: string, args: Record<string, unknown>) => executeOAuthOperation(ctx, operation, args) as Promise<Result> };
}

const reviewEmail = 'mcp-review@theaicompany.org';
const reviewArgs = { email: reviewEmail, challengeHash: 'a'.repeat(64), codeHash: 'b'.repeat(64) };
async function reviewerFixture() {
  const store = database();
  await store.db.insert('users', { email: reviewEmail, name: 'Demo Reviewer' });
  await store.reviewerCall('reviewerIssue', reviewArgs);
  return store;
}

test('reviewer code is single use and requires the bound challenge and exact allowed email', async () => {
  const store = await reviewerFixture();
  await assert.rejects(() => store.reviewerCall('reviewerConsume', { ...reviewArgs, email: 'attacker@example.com' }));
  assert.equal((await store.reviewerCall('reviewerConsume', { ...reviewArgs, challengeHash: 'c'.repeat(64) })).error, 'access_denied');
  const result = await store.reviewerCall('reviewerConsume', reviewArgs);
  assert.equal(result.reviewerEmail, reviewEmail);
  assert.equal((await store.reviewerCall('reviewerConsume', reviewArgs)).error, 'access_denied');
});

test('reviewer code expires and locks after five incorrect attempts', async () => {
  const store = await reviewerFixture();
  const row = store.tables.get('reviewerLogin')![0];
  for (let i = 0; i < 5; i++) assert.equal((await store.reviewerCall('reviewerConsume', { ...reviewArgs, codeHash: 'c'.repeat(64) })).error, 'access_denied');
  assert.equal(row.attempts, 5);
  assert.equal((await store.reviewerCall('reviewerConsume', reviewArgs)).error, 'access_denied');
  row.attempts = 0; row.expiresAt = Date.now() - 1;
  assert.equal((await store.reviewerCall('reviewerConsume', reviewArgs)).error, 'access_denied');
});

test('reviewer code sending is limited across instances and resend invalidates the old challenge', async () => {
  const store = await reviewerFixture();
  assert.equal((await store.reviewerCall('reviewerIssue', reviewArgs)).error, 'temporarily_unavailable');
  const row = store.tables.get('reviewerLogin')![0];
  row.sentAt = Date.now() - 61_000;
  await store.reviewerCall('reviewerIssue', { ...reviewArgs, challengeHash: 'c'.repeat(64) });
  assert.equal((await store.reviewerCall('reviewerConsume', reviewArgs)).error, 'access_denied');
  row.sentAt = Date.now() - 61_000; row.sendCount = 5;
  assert.equal((await store.reviewerCall('reviewerIssue', reviewArgs)).error, 'temporarily_unavailable');
});

test('reviewer redirects preserve the OAuth request and reject external destinations', () => {
  assert.equal(reviewerReturnPath('/oauth/authorize?state=abc&client_id=test'), '/oauth/authorize?state=abc&client_id=test');
  for (const path of ['https://evil.test', '//evil.test', '/\\evil.test', '/\nevil.test', null]) assert.equal(reviewerReturnPath(path), '/resume');
});

test('reviewer email delivery and Auth.js callback create a session and preserve OAuth consent', async () => {
  const originalFetch = globalThis.fetch;
  const names = ['AUTH_SECRET', 'OAUTH_BRIDGE_SECRET', 'RESEND_API_KEY', 'EMAIL_FROM', 'NEXT_PUBLIC_CONVEX_URL'] as const;
  const originalEnv = Object.fromEntries(names.map(name => [name, process.env[name]]));
  Object.assign(process.env, { AUTH_SECRET: 'test-auth-secret-'.repeat(4), OAUTH_BRIDGE_SECRET: 'test-bridge-secret-'.repeat(4), RESEND_API_KEY: 'test-only', EMAIL_FROM: 'Resumely <noreply@auth.example.com>', NEXT_PUBLIC_CONVEX_URL: 'https://test.convex.cloud' });
  const store = database();
  const userId = await store.db.insert('users', { email: reviewEmail, name: 'Resumely Review' });
  let deliveredCode = '';
  globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
    const url = String(input);
    const body = JSON.parse(String(init?.body));
    if (url === 'https://api.resend.com/emails') {
      assert.deepEqual(body.to, [reviewEmail]);
      assert.equal(body.from, process.env.EMAIL_FROM);
      deliveredCode = body.text.match(/code is (\d{8})/)[1];
      return Response.json({ id: 'mock-email-only' });
    }
    assert.ok(url.startsWith('https://test.convex.cloud/'), 'No real network calls in auth tests');
    if (body.path === 'oauth:bridge') {
      const { payload, signature } = body.args[0];
      const assertion = await verifyOAuthAssertion(payload, signature, process.env.OAUTH_BRIDGE_SECRET);
      const value = await store.call(assertion.operation, assertion.args);
      return Response.json({ status: 'success', value });
    }
    assert.equal(body.path, 'users:upsertUser');
    assert.equal(body.args[0].email, reviewEmail);
    return Response.json({ status: 'success', value: userId });
  }) as typeof fetch;
  try {
    const { sendReviewerCode, consumeReviewerCode } = await import('../src/lib/reviewer-login');
    const { challenge } = await sendReviewerCode();
    assert.equal(challenge.length, 64);
    assert.equal(deliveredCode.length, 8);
    assert.equal(await consumeReviewerCode({ email: 'attacker@example.com', challenge, code: deliveredCode }), null);
    const { Auth } = await import('@auth/core');
    const { getAuthConfig } = await import('../src/auth');
    const csrfRequest = new Request('https://resumely.tech/api/auth/csrf');
    const csrf = await Auth(csrfRequest, getAuthConfig(csrfRequest));
    const { csrfToken } = await csrf.json();
    const cookies = csrf.headers.getSetCookie().map(cookie => cookie.split(';')[0]).join('; ');
    const callbackUrl = 'https://resumely.tech/oauth/authorize?state=review-test';
    const callback = new Request('https://resumely.tech/api/auth/callback/reviewer-code', {
      method: 'POST', headers: { cookie: cookies, 'Content-Type': 'application/x-www-form-urlencoded', 'X-Auth-Return-Redirect': '1' },
      body: new URLSearchParams({ csrfToken, callbackUrl, email: reviewEmail, challenge, code: deliveredCode }),
    });
    const response = await Auth(callback, getAuthConfig(callback));
    assert.equal((await response.json()).url, callbackUrl);
    const sessionCookie = response.headers.getSetCookie().find(cookie => cookie.startsWith('__Secure-next-auth.session-token='));
    assert.ok(sessionCookie, 'Auth.js issues its normal signed session cookie');
    const sessionRequest = new Request('https://resumely.tech/api/auth/session', { headers: { cookie: sessionCookie.split(';')[0] } });
    const session = await (await Auth(sessionRequest, getAuthConfig(sessionRequest))).json();
    assert.equal(session.user.email, reviewEmail);
    assert.equal(session.user.id, userId);
    assert.equal(await consumeReviewerCode({ email: reviewEmail, challenge, code: deliveredCode }), null, 'Code cannot be reused after sign-in');
  } finally {
    globalThis.fetch = originalFetch;
    for (const name of names) { if (originalEnv[name] === undefined) delete process.env[name]; else process.env[name] = originalEnv[name]; }
  }
});

const verifier = "a".repeat(43);
const callback = "https://chatgpt.com/connector_platform_oauth_redirect";
const resource = resourceUrl();

test("backend assertions reject tampering, expired signatures, missing secrets and long-lived claims", async () => {
  const secret = "s".repeat(64);
  const payload = JSON.stringify({ operation: "authorize", args: { email: "owner@example.com" }, expiresAt: Date.now() + 60_000 });
  const sign = (text: string) => createHmac("sha256", secret).update(text).digest("hex");
  assert.equal((await verifyOAuthAssertion(payload, sign(payload), secret)).args.email, "owner@example.com");
  await assert.rejects(() => verifyOAuthAssertion(payload.replace("owner", "attacker"), sign(payload), secret));
  await assert.rejects(() => verifyOAuthAssertion(payload, sign(payload), undefined));
  for (const expiresAt of [Date.now() - 1, Date.now() + 3600_000]) {
    const invalid = JSON.stringify({ operation: "authorize", args: {}, expiresAt });
    await assert.rejects(() => verifyOAuthAssertion(invalid, sign(invalid), secret));
  }
});

async function fixture() {
  const store = database();
  const clientId = newSecret("rsm_client_");
  await store.call("register", { clientId, clientName: "Test client", redirectUris: [callback], registrationBucket: hashToken("test") });
  await store.db.insert("users", { email: "owner@example.com" });
  const codeHash = hashToken(newSecret("rsm_code_"));
  await store.call("authorize", { clientId, email: "owner@example.com", redirectUri: callback, codeHash, challenge: pkceChallenge(verifier), resource });
  const exchange = { clientId, codeHash, redirectUri: callback, challenge: pkceChallenge(verifier), resource, accessHash: hashToken("access"), refreshHash: hashToken("refresh") };
  return { ...store, clientId, codeHash, exchange };
}

test("RFC 7636 S256 example", () => {
  assert.equal(pkceChallenge("dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk"), "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM");
});

test("registration rejects unsafe callbacks and unsupported client authentication", () => {
  for (const uri of ["http://evil.test/cb", "https://user:pass@example.com/cb", "https://example.com/#token", "javascript:alert(1)", "/relative"]) assert.throws(() => validateRedirect(uri));
  assert.throws(() => parseRegistration({ redirect_uris: [callback], token_endpoint_auth_method: "client_secret_post" }));
  assert.throws(() => parseRegistration({ redirect_uris: Array(6).fill(callback) }));
});

test("authorization requires a bound resource, code flow, S256 and unique parameters", () => {
  const p = new URLSearchParams({ client_id: newSecret("rsm_client_"), redirect_uri: callback, resource, response_type: "code", code_challenge_method: "S256", code_challenge: pkceChallenge(verifier), state: "opaque+state" });
  assert.equal(parseAuthorization(p).state, "opaque+state");
  for (const [key, bad] of [["resource", "https://other.test/mcp"], ["response_type", "token"], ["code_challenge_method", "plain"], ["code_challenge", "short"], ["scope", "admin"]]) {
    const invalid = new URLSearchParams(p); invalid.set(key, bad); assert.throws(() => parseAuthorization(invalid));
  }
  p.append("redirect_uri", "https://evil.test"); assert.throws(() => parseAuthorization(p));
});

test("authorization response preserves state and includes issuer", () => {
  const url = new URL(authorizationRedirect(callback, "opaque+state", { code: "secret" }));
  assert.equal(url.searchParams.get("state"), "opaque+state");
  assert.equal(url.searchParams.get("iss"), "https://resumely.tech");
  assert.equal(url.searchParams.get("code"), "secret");
});

test("body size is bounded even without Content-Length", async () => {
  await assert.rejects(() => boundedBody(new Request("https://example.com", { method: "POST", body: "a".repeat(16385) })));
});

test("successful exchange stores only hashes and enforces single use", async () => {
  const f = await fixture();
  assert.deepEqual(await f.call("exchange", f.exchange), { issued: true });
  assert.equal((await f.call("exchange", f.exchange)).error, "invalid_grant");
  assert.ok(!JSON.stringify([...f.tables.values()]).includes('"access"'));
  assert.deepEqual(await f.call("verify", { tokenHash: f.exchange.accessHash }), { valid: true });
});

for (const [field, bad] of [["challenge", "wrong"], ["redirectUri", callback + "/"], ["resource", "https://other.test"], ["clientId", "rsm_client_" + "b".repeat(43)]]) {
  test(`code exchange rejects mismatched ${field}`, async () => {
    const f = await fixture();
    assert.equal((await f.call("exchange", { ...f.exchange, [field]: bad })).error, "invalid_grant");
    assert.deepEqual(await f.call("exchange", f.exchange), { issued: true });
  });
}

test("expired codes and access tokens cannot be used", async () => {
  const f = await fixture();
  f.tables.get("oauthCodes")![0].expiresAt = Date.now() - 1;
  assert.equal((await f.call("exchange", f.exchange)).error, "invalid_grant");
  f.tables.get("oauthCodes")![0].expiresAt = Date.now() + 10000;
  await f.call("exchange", f.exchange);
  f.tables.get("mcpTokens")![0].expiresAt = Date.now() - 1;
  assert.equal((await f.call("verify", { tokenHash: f.exchange.accessHash })).error, "invalid_token");
});

test("refresh rotation rejects reuse and revokes the entire grant", async () => {
  const f = await fixture(); await f.call("exchange", f.exchange);
  const args = { clientId: f.clientId, resource, refreshHash: f.exchange.refreshHash, nextRefreshHash: hashToken("next-refresh"), accessHash: hashToken("next-access") };
  assert.deepEqual(await f.call("refresh", args), { issued: true });
  assert.equal((await f.call("refresh", args)).error, "invalid_grant");
  assert.equal((await f.call("verify", { tokenHash: args.accessHash })).error, "invalid_token");
  assert.equal((await f.call("refresh", { ...args, refreshHash: args.nextRefreshHash })).error, "invalid_grant");
});

test("revocation is client bound and invalidates both access and refresh", async () => {
  const f = await fixture(); await f.call("exchange", f.exchange);
  await f.call("revoke", { clientId: "rsm_client_" + "b".repeat(43), tokenHash: f.exchange.refreshHash });
  assert.deepEqual(await f.call("verify", { tokenHash: f.exchange.accessHash }), { valid: true });
  await f.call("revoke", { clientId: f.clientId, tokenHash: f.exchange.refreshHash });
  assert.equal((await f.call("verify", { tokenHash: f.exchange.accessHash })).error, "invalid_token");
});

test("approval and disconnection are bound to the server-asserted account", async () => {
  const f = await fixture(); await f.call("exchange", f.exchange);
  await f.db.insert("users", { email: "other@example.com" });
  const grantId = f.tables.get("oauthGrants")![0]._id;
  assert.equal((await f.call("disconnect", { email: "other@example.com", grantId })).error, "access_denied");
  assert.deepEqual(await f.call("disconnect", { email: "owner@example.com", grantId }), { revoked: true });
  assert.equal((await f.call("verify", { tokenHash: f.exchange.accessHash })).error, "invalid_token");
});

test("DCR rate limit rejects excess registrations", async () => {
  const f = await fixture();
  const args = { clientName: "Test", redirectUris: [callback], registrationBucket: hashToken("limit") };
  for (let i = 0; i < 20; i++) assert.ok(!("error" in await f.call("register", { ...args, clientId: newSecret("rsm_client_") })));
  assert.equal((await f.call("register", { ...args, clientId: newSecret("rsm_client_") })).error, "temporarily_unavailable");
});

test("personal API keys are managed only for the server-asserted account", async () => {
  const f = await fixture();
  await f.db.insert("users", { email: "other@example.com" });
  const created = await f.call("createKey", { email: "owner@example.com", name: "Review test", tokenHash: hashToken("personal-key"), tokenPrefix: "rsm_live_redacted" });
  assert.ok("keyId" in created && created.keyId);
  const keyId = (created as { keyId: string }).keyId;
  assert.equal((await f.call("revokeKey", { email: "other@example.com", tokenId: keyId })).error, "access_denied");
  assert.equal((await f.call("listKeys", { email: "missing@example.com" })).error, "access_denied");
  const listed = await f.call("listKeys", { email: "owner@example.com" });
  assert.ok("keys" in listed && listed.keys?.length === 1);
  assert.ok(!JSON.stringify(listed).includes(hashToken("personal-key")));
  assert.deepEqual(await f.call("revokeKey", { email: "owner@example.com", tokenId: keyId }), { revoked: true });
  assert.equal((await f.call("verify", { tokenHash: hashToken("personal-key") })).error, "invalid_token");
});

test("remote PDF export rejects server filesystem paths before accessing data", async () => {
  type Handler = (args: Record<string, unknown>, context: unknown) => Promise<{ isError?: boolean }>;
  const handlers = new Map<string, Handler>();
  const server = { registerTool(name: string, _config: unknown, handler: Handler) { handlers.set(name, handler); } } as unknown as McpServer;
  const api = { get() { throw new Error("Must not access data for a server file write"); } } as unknown as ResumelyApiClient;
  registerResumeTools(server, api);
  const handler = handlers.get("resumely_get_resume_pdf");
  assert.ok(handler);
  assert.equal((await handler({ resume_id: "fixture", save_to_path: "/tmp/should-not-exist.pdf", include_base64: true }, {})).isError, true);
});
