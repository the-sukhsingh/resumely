import type { ConvexClient } from "../convex-client.js";

export type ToolRegistry = Map<string, {
  description: string;
  inputSchema: object;
  handler: (args: Record<string, unknown>) => Promise<unknown>;
}>;
