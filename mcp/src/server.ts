import { McpServer } from "@modelcontextprotocol/server";
import type { ResumelyApiClient } from "./api.js";
import { registerJobTools } from "./tools/jobs.js";
import { registerResumeTools } from "./tools/resumes.js";
import { registerStatsTools } from "./tools/stats.js";
import { registerWorkflowPrompts } from "./prompts.js";

export function createResumelyServer(api: ResumelyApiClient): McpServer {
  const server = new McpServer({
    name: "resumely-mcp-server",
    version: "1.0.0",
  });

  registerJobTools(server, api);
  registerResumeTools(server, api);
  registerStatsTools(server, api);
  registerWorkflowPrompts(server);

  return server;
}
