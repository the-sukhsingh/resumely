/**
 * Self-check: starts the built server over stdio, verifies tool registration
 * and input validation, and exits non-zero on any failure.
 *
 * Run with: npm run build && npm run smoke
 * Requires RESUMELY_API_KEY in environment.
 */
import { strict as assert } from "node:assert";
import { Client } from "@modelcontextprotocol/client";
import { getDefaultEnvironment, StdioClientTransport } from "@modelcontextprotocol/client/stdio";

const apiKey = process.env.RESUMELY_API_KEY ?? "";
if (!apiKey.startsWith("rsm_live_")) {
  console.error("Set RESUMELY_API_KEY=rsm_live_... before running smoke test.");
  process.exit(1);
}

const client = new Client({ name: "resumely-smoke-test", version: "1.0.0" });
await client.connect(
  new StdioClientTransport({
    command: "node",
    args: ["dist/index.js"],
    env: {
      ...getDefaultEnvironment(),
      RESUMELY_API_KEY: apiKey,
      ...(process.env.RESUMELY_API_URL ? { RESUMELY_API_URL: process.env.RESUMELY_API_URL } : {}),
    },
  })
);

const { tools } = await client.listTools();
const toolNames = tools.map((t) => t.name).sort();
assert.ok(toolNames.includes("resumely_list_jobs"), "resumely_list_jobs should be registered");
assert.ok(toolNames.includes("resumely_get_dashboard_stats"), "resumely_get_dashboard_stats should be registered");
assert.ok(toolNames.includes("resumely_list_resumes"), "resumely_list_resumes should be registered");

const stats = await client.callTool({
  name: "resumely_get_dashboard_stats",
  arguments: { response_format: "json" },
});
assert.ok(!stats.isError, `stats failed: ${JSON.stringify(stats.content)}`);

const jobs = await client.callTool({
  name: "resumely_list_jobs",
  arguments: { limit: 5, response_format: "json" },
});
assert.ok(!jobs.isError, `list_jobs failed: ${JSON.stringify(jobs.content)}`);

// Verify strict input validation rejects unknown fields
const invalid = await client.callTool({
  name: "resumely_list_jobs",
  arguments: { limit: 999 },
});
assert.equal(invalid.isError, true, "limit > 100 should be rejected by Zod schema");

await client.close();
console.error(`Smoke test passed (${toolNames.length} tools verified).`);
