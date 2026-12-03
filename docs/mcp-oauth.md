# Resumely OAuth for MCP

## User flow

Connect in the AI client → Resumely → Continue with Google (if signed out) →
review the app name, callback host, and requested access → Approve access →
return to the client. Cancel returns `access_denied` without issuing tokens.

The consent page uses the existing NextAuth session. Approval and disconnection
are POST-only Server Actions with Next.js Origin checks. User identity comes
from the server session, never form fields. Only the Next.js server can sign
the short-lived assertions consumed by the Convex OAuth bridge.

## Deployment

1. Generate a cryptographically random secret of at least 32 characters and set
   the **same** `OAUTH_BRIDGE_SECRET` in Next.js hosting and the corresponding
   Convex deployment. Do not use a `NEXT_PUBLIC_` variable. Use separate secrets
   for development and production.
2. Set `OAUTH_ISSUER_URL=https://resumely.tech` in Next.js. For local testing use
   `http://localhost:3000`; redirect callbacks still need HTTPS. The resource is
   always `${OAUTH_ISSUER_URL}/api/mcp`. Never trust a request Host as the issuer.
3. Deploy the Convex schema and functions, then deploy Next.js. The schema adds
   OAuth tables and optional fields; existing keys remain compatible. The
   existing Google provider and callback remain unchanged.
4. Verify discovery, registration, sign-in, denial, approval, code exchange,
   refresh, an authenticated MCP tool, and revocation.
5. Publish `plugins/resumely` as an update of the existing plugin only after the
   endpoints are live. It declares OAuth with DCR and public-client token
   authentication (`none`), so users do not copy a client secret.
6. Refresh/reconnect the host connection and test in a new chat. A loaded skill
   alone does not prove that MCP registration or authentication succeeded.

## Endpoints

| Endpoint | Purpose |
| --- | --- |
| `/.well-known/oauth-authorization-server` | OAuth discovery |
| `/.well-known/oauth-protected-resource/api/mcp` | Resource metadata advertised in MCP 401 responses |
| `/.well-known/oauth-protected-resource` | Root resource metadata alias |
| `/oauth/register` | Public-client dynamic registration; HTTPS callbacks only |
| `/oauth/authorize` | Google sign-in and explicit consent |
| `/oauth/token` | Authorization code + S256 PKCE exchange and rotating refresh |
| `/oauth/revoke` | RFC 7009 grant revocation, bound to the client |
| `/oauth/connections` | Signed-in user can revoke approved connections |

Clients must send the exact registered callback and canonical MCP `resource`.
The `resumely` scope grants the complete existing tool set. The consent page
spells out read/write/delete access and credit-consuming tailoring.

Codes expire after five minutes and are consumed atomically in Convex. Access
tokens expire after one hour; grants expire after 30 days. Refresh tokens rotate
on every use. Reusing a consumed refresh token revokes the grant, including all
associated access tokens. Tokens and codes are stored as hashes. Registration
is limited to 20 clients per network bucket per hour. Client names are unverified;
the consent UI also shows the callback host.

An hourly bounded cleanup removes expired OAuth credentials; legacy personal
keys without an expiry are excluded from that cleanup.

Existing clients can continue sending `rsm_live_…` keys. OAuth clients send
`rsm_oauth_…` tokens, verified before MCP processing and again by the backend for
data access. Never share one user's key across plugin users.

Run `npm run test:oauth`, `npx tsc --noEmit`, and `npm run build` before release.
Unit tests use a database double and cannot replace a real Google/ChatGPT
connection test against the deployed services.
