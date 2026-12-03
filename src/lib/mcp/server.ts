import { McpServer } from "@modelcontextprotocol/server";
import type { ResumelyApiClient } from "./api";
import { registerJobTools } from "./tools/jobs";
import { registerResumeTools } from "./tools/resumes";
import { registerStatsTools } from "./tools/stats";
import { registerWorkflowPrompts } from "./prompts";

export function createResumelyServer(api: ResumelyApiClient, options: { allowLocalFileWrites?: boolean } = {}): McpServer {
  const server = new McpServer({
    name: "resumely-mcp-server",
    version: "1.0.0",
  });

  registerJobTools(server, api);
  registerResumeTools(server, api, options);
  registerStatsTools(server, api);
  registerWorkflowPrompts(server);

  return server;
}
