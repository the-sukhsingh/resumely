import { NextRequest, NextResponse } from "next/server";
import { createMcpHandler } from "@modelcontextprotocol/server";
import { ResumelyApiClient } from "@/lib/mcp/api";
import { createResumelyServer } from "@/lib/mcp/server";
import { hashToken, oauthOrigin, OAUTH_SCOPE } from "@/lib/oauth/protocol";
import { oauthStore } from "@/lib/oauth/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function handleMcpRequest(req: NextRequest): Promise<Response> {
  const unauthorized = () => NextResponse.json(
    { error: "Connect your Resumely account to access this MCP server." },
    { status: 401, headers: { "WWW-Authenticate": `Bearer resource_metadata="${oauthOrigin()}/.well-known/oauth-protected-resource/api/mcp", scope="${OAUTH_SCOPE}"`, "Cache-Control": "no-store" } }
  );
  const authHeader = req.headers.get("authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return unauthorized();
  }

  const token = authHeader.slice(7).trim();
  if ((!token.startsWith("rsm_live_") && !token.startsWith("rsm_oauth_")) || token.length < 32 || token.length > 256) {
    return unauthorized();
  }
  if (token.startsWith("rsm_oauth_")) {
    try { await oauthStore("verify", { tokenHash: hashToken(token) }); }
    catch { return unauthorized(); }
  }

  const convexSiteUrl = process.env.NEXT_PUBLIC_CONVEX_SITE_URL;
  const api = new ResumelyApiClient(token, convexSiteUrl);

  const handler = createMcpHandler(() => createResumelyServer(api));
  return handler.fetch(req);
}

export async function GET(req: NextRequest) {
  return handleMcpRequest(req);
}

export async function POST(req: NextRequest) {
  return handleMcpRequest(req);
}

export async function DELETE(req: NextRequest) {
  return handleMcpRequest(req);
}
