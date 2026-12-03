import { oauthJson, oauthOrigin, OAUTH_SCOPE, resourceUrl } from "@/lib/oauth/protocol";

export async function GET(_request: Request, context: { params: Promise<{ metadata: string[] }> }) {
  const path = (await context.params).metadata.join("/");
  const issuer = oauthOrigin();
  if (path === "openai-apps-challenge") {
    const challenge = process.env.OPENAI_APPS_DOMAIN_CHALLENGE;
    return new Response(challenge || "Not configured", {
      status: challenge ? 200 : 404,
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
    });
  }
  if (path === "oauth-protected-resource" || path === "oauth-protected-resource/api/mcp") {
    return oauthJson({ resource: resourceUrl(), authorization_servers: [issuer], scopes_supported: [OAUTH_SCOPE], bearer_methods_supported: ["header"], resource_name: "Resumely", resource_documentation: `${issuer}/mcp` });
  }
  if (path === "oauth-authorization-server") {
    return oauthJson({ issuer, authorization_endpoint: `${issuer}/oauth/authorize`, token_endpoint: `${issuer}/oauth/token`, registration_endpoint: `${issuer}/oauth/register`, revocation_endpoint: `${issuer}/oauth/revoke`, response_types_supported: ["code"], grant_types_supported: ["authorization_code", "refresh_token"], token_endpoint_auth_methods_supported: ["none"], revocation_endpoint_auth_methods_supported: ["none"], code_challenge_methods_supported: ["S256"], scopes_supported: [OAUTH_SCOPE], authorization_response_iss_parameter_supported: true });
  }
  return oauthJson({ error: "not_found" }, 404);
}
