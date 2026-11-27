/**
 * Resumely MCP Server
 *
 * Allows users to manage jobs and resumes from their terminal
 * via Claude, Cursor, or any MCP-compatible AI agent.
 *
 * Authentication:
 *   Set RESUMELY_EMAIL env var to your Resumely account email.
 *   Set RESUMELY_CONVEX_URL env var to your Convex deployment URL.
 *   (Defaults to https://healthy-herring-617.convex.cloud)
 */

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  McpError,
  ErrorCode,
} from "@modelcontextprotocol/sdk/types.js";

import { ConvexClient } from "./convex-client.js";
import { registerJobTools } from "./tools/jobs.js";
import { registerResumeTools } from "./tools/resumes.js";
import { registerStatsTools } from "./tools/stats.js";

const CONVEX_URL =
  process.env.RESUMELY_CONVEX_URL ||
  "https://healthy-herring-617.convex.cloud";
const USER_EMAIL = process.env.RESUMELY_EMAIL;

if (!USER_EMAIL) {
  console.error(
    "[Resumely MCP] Error: RESUMELY_EMAIL environment variable is required.\n" +
    "Set it to your Resumely account email address.\n" +
    "Example: RESUMELY_EMAIL=you@example.com resumely-mcp"
  );
  process.exit(1);
}

// ─── Boot ────────────────────────────────────────────────────────────────────

const server = new Server(
  { name: "resumely", version: "1.0.0" },
  { capabilities: { tools: {} } }
);

const convex = new ConvexClient(CONVEX_URL);

// Tool registry (populated lazily after user resolves)
const tools: Map<string, {
  description: string;
  inputSchema: object;
  handler: (args: Record<string, unknown>) => Promise<unknown>;
}> = new Map();

// ─── List Tools ───────────────────────────────────────────────────────────────

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: Array.from(tools.entries()).map(([name, tool]) => ({
      name,
      description: tool.description,
      inputSchema: tool.inputSchema,
    })),
  };
});

// ─── Call Tool ────────────────────────────────────────────────────────────────

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args = {} } = request.params;
  const tool = tools.get(name);

  if (!tool) {
    throw new McpError(ErrorCode.MethodNotFound, `Unknown tool: ${name}`);
  }

  try {
    const result = await tool.handler(args as Record<string, unknown>);
    return {
      content: [
        {
          type: "text",
          text: typeof result === "string" ? result : JSON.stringify(result, null, 2),
        },
      ],
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    throw new McpError(ErrorCode.InternalError, message);
  }
});

// ─── Startup ──────────────────────────────────────────────────────────────────

async function main() {
  console.error(`[Resumely MCP] Connecting as: ${USER_EMAIL}`);
  console.error(`[Resumely MCP] Backend: ${CONVEX_URL}`);

  // Resolve the user ID from email
  const userId = await convex.resolveUser(USER_EMAIL!);
  if (!userId) {
    console.error(
      `[Resumely MCP] No Resumely account found for email: ${USER_EMAIL}\n` +
      "Please sign in at https://resumely.tech first to create your account."
    );
    process.exit(1);
  }

  console.error(`[Resumely MCP] Authenticated. User ID: ${userId}`);

  // Register all tools with the resolved userId
  registerJobTools(tools, convex, userId);
  registerResumeTools(tools, convex, userId);
  registerStatsTools(tools, convex, userId);

  // Start the MCP stdio transport
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("[Resumely MCP] Ready — waiting for tool calls.");
}

main().catch((err) => {
  console.error("[Resumely MCP] Fatal error:", err);
  process.exit(1);
});
