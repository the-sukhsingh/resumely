#!/usr/bin/env node
/**
 * Resumely MCP Server (v2 SDK)
 *
 * Manage Resumely jobs and resumes securely from your terminal via Claude,
 * Cursor, or any MCP-compatible AI agent.
 *
 * Required environment variables:
 *   RESUMELY_API_KEY   Personal API key generated in Resumely (rsm_live_...)
 *
 * Optional environment variables:
 *   RESUMELY_API_URL   Custom Convex HTTP site URL
 */

import { McpServer } from "@modelcontextprotocol/server";
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import { ResumelyApiClient } from "./api.js";
import { registerJobTools } from "./tools/jobs.js";
import { registerResumeTools } from "./tools/resumes.js";
import { registerStatsTools } from "./tools/stats.js";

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

export function createServer(): McpServer {
  const server = new McpServer({
    name: "resumely-mcp-server",
    version: "1.0.0",
  });

  registerJobTools(server, api);
  registerResumeTools(server, api);
  registerStatsTools(server, api);

  return server;
}

async function main() {
  // Verify the API key on startup so invalid/revoked keys fail fast with a clear message.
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
