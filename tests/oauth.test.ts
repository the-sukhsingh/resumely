import { strict as assert } from "node:assert";
import { test } from "node:test";
import { createHmac } from "node:crypto";
import { verifyOAuthAssertion } from "../convex/lib/oauthAssertion";
import { registerResumeTools } from "../src/lib/mcp/tools/resumes";
import type { McpServer } from "@modelcontextprotocol/server";
import type { ResumelyApiClient } from "../src/lib/mcp/api";
import type { MutationCtx } from "../convex/_generated/server";
import { executeOAuthOperation } from "../convex/lib/oauthStore";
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
  return { db, tables, call: (operation: string, args: Record<string, unknown>) => executeOAuthOperation(ctx, operation, args) as Promise<Result> };
}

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
