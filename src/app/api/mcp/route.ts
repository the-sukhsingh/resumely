import { NextRequest, NextResponse } from "next/server";
import { createMcpHandler } from "@modelcontextprotocol/server";
import { ResumelyApiClient } from "../../../../mcp/src/api";
import { createResumelyServer } from "../../../../mcp/src/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function handleMcpRequest(req: NextRequest): Promise<Response> {
  const authHeader = req.headers.get("authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return NextResponse.json(
      {
        error:
          "Unauthorized: missing Authorization header. Expected 'Bearer rsm_live_...'.",
      },
      { status: 401 }
    );
  }

  const token = authHeader.slice(7).trim();
  if (!token.startsWith("rsm_live_") || token.length < 32) {
    return NextResponse.json(
      { error: "Unauthorized: invalid RESUMELY_API_KEY format." },
      { status: 401 }
    );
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
