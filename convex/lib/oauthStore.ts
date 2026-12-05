import type { MutationCtx } from "../_generated/server";
import type { Id } from "../_generated/dataModel";
import { z } from "zod";
import { executeReviewerOperation } from './reviewerStore';

const text = z.string().min(1).max(2048);
const digest = z.string().regex(/^[a-f0-9]{64}$/);
const clientIdSchema = z.string().regex(/^rsm_client_[A-Za-z0-9_-]{43}$/);
const binding = z.object({ clientId: clientIdSchema, resource: text });
const fail = (error: string, description: string) => ({ error, description });

// Called in one Convex mutation: code consumption and refresh rotation are atomic.
export async function executeOAuthOperation(ctx: MutationCtx, operation: string, input: unknown) {
  if (operation === 'reviewerIssue' || operation === 'reviewerConsume') return executeReviewerOperation(ctx, operation, input);
  const now = Date.now();
  if (operation === "listKeys" || operation === "createKey" || operation === "revokeKey") {
    const a = z.object({ email: z.string().email(), name: z.string().min(1).max(64).optional(), tokenHash: digest.optional(), tokenPrefix: z.string().max(32).optional(), tokenId: z.string().optional() }).parse(input);
    const user = await ctx.db.query("users").withIndex("by_email", q => q.eq("email", a.email)).unique();
    if (!user) return fail("access_denied", "Sign in to Resumely first");
    if (operation === "createKey") {
      if (!a.name || !a.tokenHash || !a.tokenPrefix) return fail("invalid_request", "Missing key details");
      const id = await ctx.db.insert("mcpTokens", { userId: user._id, name: a.name, tokenHash: a.tokenHash, tokenPrefix: a.tokenPrefix, createdAt: now });
      return { keyId: id, createdAt: now };
    }
    if (operation === "revokeKey") {
      const id = a.tokenId ? ctx.db.normalizeId("mcpTokens", a.tokenId) as Id<"mcpTokens"> | null : null;
      const token = id ? await ctx.db.get(id) : null;
      if (!token || token.userId !== user._id || token.oauthGrantId) return fail("access_denied", "Key not found");
      await ctx.db.patch(token._id, { revokedAt: now });
      return { revoked: true };
    }
    const tokens = await ctx.db.query("mcpTokens").withIndex("by_user_and_oauthGrantId", q => q.eq("userId", user._id).eq("oauthGrantId", undefined)).order("desc").take(50);
    return { keys: tokens.map(t => ({ _id: t._id, name: t.name, lastUsedAt: t.lastUsedAt ?? null, createdAt: t.createdAt, revokedAt: t.revokedAt ?? null })) };
  }
  if (operation === "connections" || operation === "disconnect") {
    const a = z.object({ email: z.string().email(), grantId: z.string().optional() }).parse(input);
    const user = await ctx.db.query("users").withIndex("by_email", q => q.eq("email", a.email)).unique();
    if (!user) return fail("access_denied", "Sign in to Resumely first");
    const grants = await ctx.db.query("oauthGrants").withIndex("by_userId", q => q.eq("userId", user._id)).order("desc").take(100);
    if (operation === "disconnect") {
      const grant = grants.find(g => g._id === a.grantId);
      if (!grant) return fail("access_denied", "Connection not found");
      await ctx.db.patch(grant._id, { revokedAt: now });
      return { revoked: true };
    }
    return { connections: grants.filter(g => g.revokedAt === undefined && g.expiresAt > now).map(g => ({ id: g._id, clientName: g.clientName, createdAt: g.createdAt, expiresAt: g.expiresAt })) };
  }
  if (operation === "register") {
    const a = z.object({ clientId: clientIdSchema, clientName: z.string().min(1).max(100), redirectUris: z.array(z.string().url()).min(1).max(5), registrationBucket: digest }).parse(input);
    // Bound unauthenticated DCR growth per network address, per hour.
    const bucket = await ctx.db.query("oauthRegistrationLimits").withIndex("by_bucket", q => q.eq("bucket", a.registrationBucket)).unique();
    if (bucket && bucket.windowStart > now - 3600_000 && bucket.count >= 20) return fail("temporarily_unavailable", "Too many client registrations. Try again later.");
    if (bucket) await ctx.db.patch(bucket._id, { count: bucket.windowStart > now - 3600_000 ? bucket.count + 1 : 1, windowStart: bucket.windowStart > now - 3600_000 ? bucket.windowStart : now });
    else await ctx.db.insert("oauthRegistrationLimits", { bucket: a.registrationBucket, count: 1, windowStart: now });
    await ctx.db.insert("oauthClients", { clientId: a.clientId, clientName: a.clientName, redirectUris: a.redirectUris, createdAt: now });
    return { clientId: a.clientId };
  }
  if (operation === "client") {
    const a = z.object({ clientId: clientIdSchema, redirectUri: text }).parse(input);
    const client = await ctx.db.query("oauthClients").withIndex("by_clientId", q => q.eq("clientId", a.clientId)).unique();
    if (!client || !client.redirectUris.includes(a.redirectUri)) return fail("invalid_client", "Unknown client or callback URL");
    return { clientName: client.clientName };
  }
  if (operation === "authorize") {
    const a = binding.extend({ email: z.string().email(), redirectUri: text, codeHash: digest, challenge: z.string().regex(/^[A-Za-z0-9_-]{43}$/) }).parse(input);
    const client = await ctx.db.query("oauthClients").withIndex("by_clientId", q => q.eq("clientId", a.clientId)).unique();
    if (!client || !client.redirectUris.includes(a.redirectUri)) return fail("invalid_client", "Unknown client or callback URL");
    // Email is asserted by the signed NextAuth server session, never browser input.
    const user = await ctx.db.query("users").withIndex("by_email", q => q.eq("email", a.email)).unique();
    if (!user) return fail("access_denied", "Sign in to your Resumely account first");
    await ctx.db.insert("oauthCodes", { codeHash: a.codeHash, userId: user._id, clientId: a.clientId, redirectUri: a.redirectUri, challenge: a.challenge, resource: a.resource, expiresAt: now + 300_000 });
    return { approved: true };
  }
  if (operation === "exchange") {
    const a = binding.extend({ codeHash: digest, redirectUri: text, challenge: text, accessHash: digest, refreshHash: digest }).parse(input);
    const code = await ctx.db.query("oauthCodes").withIndex("by_codeHash", q => q.eq("codeHash", a.codeHash)).unique();
    if (!code || code.consumedAt !== undefined || code.expiresAt <= now || code.clientId !== a.clientId || code.redirectUri !== a.redirectUri || code.resource !== a.resource || code.challenge !== a.challenge) return fail("invalid_grant", "Authorization code is invalid or expired");
    const client = await ctx.db.query("oauthClients").withIndex("by_clientId", q => q.eq("clientId", a.clientId)).unique();
    if (!client) return fail("invalid_client", "Unknown client");
    await ctx.db.patch(code._id, { consumedAt: now });
    const grantId = await ctx.db.insert("oauthGrants", { userId: code.userId, clientId: code.clientId, clientName: client.clientName, resource: code.resource, createdAt: now, expiresAt: now + 30 * 86400_000 });
    await ctx.db.insert("oauthRefreshTokens", { tokenHash: a.refreshHash, grantId, createdAt: now, expiresAt: now + 30 * 86400_000 });
    await ctx.db.insert("mcpTokens", { userId: code.userId, name: `Connected: ${client.clientName}`, tokenHash: a.accessHash, tokenPrefix: "OAuth access token", createdAt: now, expiresAt: now + 3600_000, oauthGrantId: grantId });
    return { issued: true };
  }
  if (operation === "refresh") {
    const a = binding.extend({ refreshHash: digest, accessHash: digest, nextRefreshHash: digest }).parse(input);
    const refresh = await ctx.db.query("oauthRefreshTokens").withIndex("by_tokenHash", q => q.eq("tokenHash", a.refreshHash)).unique();
    const grant = refresh ? await ctx.db.get(refresh.grantId) : null;
    if (!refresh || !grant || grant.clientId !== a.clientId || grant.resource !== a.resource || grant.revokedAt !== undefined || grant.expiresAt <= now) return fail("invalid_grant", "Refresh token is invalid or expired");
    if (refresh.usedAt !== undefined) {
      await ctx.db.patch(grant._id, { revokedAt: now });
      return fail("invalid_grant", "Refresh token reuse detected. Reconnect Resumely.");
    }
    await ctx.db.patch(refresh._id, { usedAt: now });
    await ctx.db.insert("oauthRefreshTokens", { tokenHash: a.nextRefreshHash, grantId: grant._id, createdAt: now, expiresAt: grant.expiresAt });
    await ctx.db.insert("mcpTokens", { userId: grant.userId, name: `Connected: ${grant.clientName}`, tokenHash: a.accessHash, tokenPrefix: "OAuth access token", createdAt: now, expiresAt: now + 3600_000, oauthGrantId: grant._id });
    return { issued: true };
  }
  if (operation === "verify") {
    const a = z.object({ tokenHash: digest }).parse(input);
    const token = await ctx.db.query("mcpTokens").withIndex("by_token_hash", q => q.eq("tokenHash", a.tokenHash)).unique();
    if (!token || token.revokedAt !== undefined || (token.expiresAt !== undefined && token.expiresAt <= now)) return fail("invalid_token", "Invalid access token");
    if (token.oauthGrantId) {
      const grant = await ctx.db.get(token.oauthGrantId);
      if (!grant || grant.revokedAt !== undefined || grant.expiresAt <= now) return fail("invalid_token", "Connection expired or revoked");
    }
    return { valid: true };
  }
  if (operation === "revoke") {
    const a = z.object({ clientId: clientIdSchema, tokenHash: digest }).parse(input);
    const refresh = await ctx.db.query("oauthRefreshTokens").withIndex("by_tokenHash", q => q.eq("tokenHash", a.tokenHash)).unique();
    const access = await ctx.db.query("mcpTokens").withIndex("by_token_hash", q => q.eq("tokenHash", a.tokenHash)).unique();
    const grantId = refresh?.grantId ?? access?.oauthGrantId;
    const grant = grantId ? await ctx.db.get(grantId) : null;
    if (grant && grant.clientId === a.clientId) await ctx.db.patch(grant._id, { revokedAt: now });
    return { revoked: true }; // RFC 7009: don't disclose whether a token exists.
  }
  return fail("invalid_request", "Unknown OAuth operation");
}
