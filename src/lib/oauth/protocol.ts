import { createHash, randomBytes } from "node:crypto";

export const OAUTH_SCOPE = "resumely";
export const ACCESS_TOKEN_SECONDS = 3600;
export const REFRESH_TOKEN_SECONDS = 30 * 24 * 3600;
export const CODE_SECONDS = 300;

export class OAuthError extends Error {
  constructor(readonly error: string, message: string, readonly status = 400) {
    super(message);
  }
}

export function oauthOrigin() {
  const url = new URL(process.env.OAUTH_ISSUER_URL || "https://resumely.tech");
  if (url.protocol !== "https:" && !(process.env.NODE_ENV !== "production" && url.hostname === "localhost")) {
    throw new Error("OAUTH_ISSUER_URL must use HTTPS");
  }
  if (url.username || url.password || url.search || url.hash || url.pathname !== "/") {
    throw new Error("OAUTH_ISSUER_URL must be an origin without a path");
  }
  return url.origin;
}

export const resourceUrl = () => `${oauthOrigin()}/api/mcp`;
export const hashToken = (value: string) => createHash("sha256").update(value).digest("hex");
export const newSecret = (prefix: string) => `${prefix}${randomBytes(32).toString("base64url")}`;

export function required(value: unknown, name: string, max = 2048): string {
  if (typeof value !== "string" || !value || value.length > max) {
    throw new OAuthError("invalid_request", `Invalid ${name}`);
  }
  return value;
}

export function validateRedirect(value: unknown): string {
  const raw = required(value, "redirect_uri");
  let url: URL;
  try { url = new URL(raw); } catch { throw new OAuthError("invalid_redirect_uri", "An absolute HTTPS callback is required"); }
  if (url.protocol !== "https:" || url.username || url.password || url.hash) {
    throw new OAuthError("invalid_redirect_uri", "An HTTPS callback without credentials or a fragment is required");
  }
  return raw; // Exact matching, including query strings and trailing slashes.
}

export function validateResource(value: unknown) {
  if (value !== resourceUrl()) throw new OAuthError("invalid_target", "The resource must identify the Resumely MCP server");
  return resourceUrl();
}

export function validateScope(value: unknown) {
  if (value !== undefined && value !== null && value !== OAUTH_SCOPE) {
    throw new OAuthError("invalid_scope", "Only the resumely scope is supported");
  }
  return OAUTH_SCOPE;
}

export function parseRegistration(body: Record<string, unknown>) {
  if (!Array.isArray(body.redirect_uris) || body.redirect_uris.length < 1 || body.redirect_uris.length > 5) {
    throw new OAuthError("invalid_client_metadata", "Provide between one and five callback URLs");
  }
  const redirectUris = [...new Set(body.redirect_uris.map(validateRedirect))];
  if (body.token_endpoint_auth_method !== undefined && body.token_endpoint_auth_method !== "none") {
    throw new OAuthError("invalid_client_metadata", "Public clients must use token_endpoint_auth_method=none");
  }
  for (const [key, allowed] of [["grant_types", ["authorization_code", "refresh_token"]], ["response_types", ["code"]]] as const) {
    const values = body[key];
    if (values !== undefined && (!Array.isArray(values) || !values.length || values.some(v => !allowed.includes(v as never)))) {
      throw new OAuthError("invalid_client_metadata", `Unsupported ${key}`);
    }
  }
  validateScope(body.scope);
  return { clientName: required(body.client_name ?? "MCP client", "client_name", 100), redirectUris };
}

export function parseAuthorization(params: URLSearchParams) {
  for (const key of params.keys()) {
    if (params.getAll(key).length > 1) throw new OAuthError("invalid_request", `Duplicate ${key}`);
  }
  if (params.get("response_type") !== "code") throw new OAuthError("unsupported_response_type", "Use response_type=code");
  if (params.get("code_challenge_method") !== "S256") throw new OAuthError("invalid_request", "S256 PKCE is required");
  const challenge = required(params.get("code_challenge"), "code_challenge", 43);
  if (!/^[A-Za-z0-9_-]{43}$/.test(challenge)) throw new OAuthError("invalid_request", "Invalid S256 challenge");
  const state = params.get("state");
  if (state !== null && state.length > 2048) throw new OAuthError("invalid_request", "State is too long");
  return {
    clientId: required(params.get("client_id"), "client_id", 100),
    redirectUri: validateRedirect(params.get("redirect_uri")),
    resource: validateResource(params.get("resource")),
    scope: validateScope(params.get("scope") ?? undefined),
    challenge,
    state,
  };
}

export function pkceChallenge(verifier: string) {
  if (!/^[A-Za-z0-9._~-]{43,128}$/.test(verifier)) throw new OAuthError("invalid_grant", "Invalid PKCE verifier");
  return createHash("sha256").update(verifier).digest("base64url");
}

export function authorizationRedirect(redirectUri: string, state: string | null, values: Record<string, string>) {
  const url = new URL(redirectUri);
  for (const [key, value] of Object.entries({ ...values, iss: oauthOrigin() })) url.searchParams.set(key, value);
  if (state !== null) url.searchParams.set("state", state);
  return url.toString();
}

export function oauthJson(body: unknown, status = 200) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store", Pragma: "no-cache", "Access-Control-Allow-Origin": "*" } });
}

export function oauthFailure(error: unknown) {
  if (error instanceof OAuthError) return oauthJson({ error: error.error, error_description: error.message }, error.status);
  console.error("OAuth request failed", error instanceof Error ? error.name : "unknown");
  return oauthJson({ error: "server_error", error_description: "Resumely could not complete the connection. Please try again." }, 503);
}

export async function boundedBody(request: Request) {
  // Bound the streamed bytes as well as Content-Length (which clients can omit).
  const reader = request.body?.getReader();
  if (!reader) throw new OAuthError("invalid_request", "A request body is required");
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > 16_384) { await reader.cancel(); throw new OAuthError("invalid_request", "Request body is too large", 413); }
    chunks.push(value);
  }
  return Buffer.concat(chunks).toString("utf8");
}
