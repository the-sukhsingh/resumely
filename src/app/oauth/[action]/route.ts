import { createHmac } from "node:crypto";
import { oauthStore } from "@/lib/oauth/store";
import { ACCESS_TOKEN_SECONDS, boundedBody, hashToken, newSecret, OAUTH_SCOPE, OAuthError, oauthFailure, oauthJson, parseRegistration, pkceChallenge, required, validateRedirect, validateResource, validateScope } from "@/lib/oauth/protocol";

export const runtime = "nodejs";

export async function POST(request: Request, context: { params: Promise<{ action: string }> }) {
  try {
    const { action } = await context.params;
    const body = await boundedBody(request);
    if (action === "register") {
      if (!request.headers.get("content-type")?.startsWith("application/json")) throw new OAuthError("invalid_request", "Use application/json");
      let value: Record<string, unknown>;
      try { value = JSON.parse(body); } catch { throw new OAuthError("invalid_client_metadata", "Invalid JSON"); }
      if (!value || typeof value !== "object" || Array.isArray(value)) throw new OAuthError("invalid_client_metadata", "Expected an object");
      const registration = parseRegistration(value);
      const clientId = newSecret("rsm_client_");
      // Vercel overwrites this header; use one shared bucket outside Vercel.
      const address = process.env.VERCEL ? request.headers.get("x-vercel-forwarded-for") ?? "unknown" : "self-hosted";
      const registrationBucket = createHmac("sha256", process.env.OAUTH_BRIDGE_SECRET ?? "").update(address).digest("hex");
      await oauthStore("register", { ...registration, clientId, registrationBucket });
      return oauthJson({ client_id: clientId, client_id_issued_at: Math.floor(Date.now() / 1000), client_name: registration.clientName, redirect_uris: registration.redirectUris, grant_types: ["authorization_code", "refresh_token"], response_types: ["code"], token_endpoint_auth_method: "none", scope: OAUTH_SCOPE }, 201);
    }
    if (action !== "token" && action !== "revoke") throw new OAuthError("invalid_request", "Unknown endpoint", 404);
    if (!request.headers.get("content-type")?.startsWith("application/x-www-form-urlencoded")) throw new OAuthError("invalid_request", "Use application/x-www-form-urlencoded");
    const params = new URLSearchParams(body);
    for (const key of params.keys()) if (params.getAll(key).length > 1) throw new OAuthError("invalid_request", `Duplicate ${key}`);
    const clientId = required(params.get("client_id"), "client_id", 100);
    if (!/^rsm_client_[A-Za-z0-9_-]{43}$/.test(clientId)) throw new OAuthError("invalid_client", "Unknown client");
    if (params.has("client_secret") || request.headers.has("authorization")) throw new OAuthError("invalid_client", "Use public-client authentication with PKCE");
    if (action === "revoke") {
      await oauthStore("revoke", { clientId, tokenHash: hashToken(required(params.get("token"), "token")) });
      return new Response(null, { status: 200, headers: { "Cache-Control": "no-store", "Access-Control-Allow-Origin": "*" } });
    }
    const resource = validateResource(params.get("resource"));
    validateScope(params.get("scope") ?? undefined);
    const accessToken = newSecret("rsm_oauth_");
    const refreshToken = newSecret("rsm_refresh_");
    const grantType = params.get("grant_type");
    if (grantType === "authorization_code") {
      await oauthStore("exchange", { clientId, resource, codeHash: hashToken(required(params.get("code"), "code")), redirectUri: validateRedirect(params.get("redirect_uri")), challenge: pkceChallenge(required(params.get("code_verifier"), "code_verifier", 128)), accessHash: hashToken(accessToken), refreshHash: hashToken(refreshToken) });
    } else if (grantType === "refresh_token") {
      await oauthStore("refresh", { clientId, resource, refreshHash: hashToken(required(params.get("refresh_token"), "refresh_token")), accessHash: hashToken(accessToken), nextRefreshHash: hashToken(refreshToken) });
    } else throw new OAuthError("unsupported_grant_type", "Use authorization_code or refresh_token");
    return oauthJson({ access_token: accessToken, token_type: "Bearer", expires_in: ACCESS_TOKEN_SECONDS, refresh_token: refreshToken, scope: OAUTH_SCOPE });
  } catch (error) { return oauthFailure(error); }
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Max-Age": "86400" } });
}
