#!/usr/bin/env node
/**
 * Resumely MCP Server (stdio transport)
 *
 * Manage Resumely jobs and resumes securely from your terminal via Claude,
 * Cursor, or any MCP-compatible AI agent.
 */

import { serveStdio } from "@modelcontextprotocol/server/stdio";
import { ResumelyApiClient } from "../../src/lib/mcp/api";
import { createResumelyServer } from "../../src/lib/mcp/server";

const API_KEY = process.env.RESUMELY_API_KEY?.trim();
const API_URL = process.env.RESUMELY_API_URL?.trim();

if (!API_KEY || !API_KEY.startsWith("rsm_live_")) {
  console.error(
    "[resumely-mcp-server] Error: RESUMELY_API_KEY environment variable is required (must start with 'rsm_live_').\n" +
      "Generate a personal API key in Resumely under Profile -> MCP & API Keys."
  );
  process.exit(1);
}

const api = new ResumelyApiClient(API_KEY, API_URL);

export function createServer() {
  return createResumelyServer(api, { allowLocalFileWrites: true });
}

async function main() {
  const me = await api.get<{ userId: string; email: string }>("/mcp/me");
  console.error(`[resumely-mcp-server] Authenticated as ${me.email}`);

  await serveStdio(createServer);
  console.error("[resumely-mcp-server] Running on stdio");
}

main().catch((err) => {
  console.error(
    "[resumely-mcp-server] Startup failed:",
    err instanceof Error ? err.message : String(err)
  );
  process.exit(1);
});
