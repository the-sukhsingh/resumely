import type { McpServer } from "@modelcontextprotocol/server";
import * as z from "zod/v4";
import type { ResumelyApiClient } from "../api.js";
import { CHARACTER_LIMIT, ResponseFormat } from "../constants.js";
import type { JobSummary } from "./jobs.js";
import type { ResumeSummary } from "./resumes.js";

export function registerStatsTools(server: McpServer, api: ResumelyApiClient): void {
  // ── resumely_get_dashboard_stats ──────────────────────────────────────────
  server.registerTool(
    "resumely_get_dashboard_stats",
    {
      title: "Get Dashboard Stats",
      description: "Get an overview of your Resumely job search: total applications, breakdown by stage, response rate, and resume counts.",
      inputSchema: z.strictObject({
        response_format: z
          .enum(ResponseFormat)
          .default(ResponseFormat.MARKDOWN)
          .describe("'markdown' for readable text, 'json' for structured data"),
      }),
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: true,
      },
    },
    async ({ response_format }, ctx) => {
      const [jobsRes, resumesRes] = await Promise.all([
        api.get<{ jobs: JobSummary[] }>("/mcp/jobs", ctx.mcpReq.signal),
        api.get<{ resumes: ResumeSummary[] }>("/mcp/resumes", ctx.mcpReq.signal),
      ]);

      const jobs = jobsRes.jobs ?? [];
      const resumes = resumesRes.resumes ?? [];

      const byStage: Record<string, number> = {
        saved: 0,
        applied: 0,
        interviewing: 0,
        offered: 0,
        rejected: 0,
        archived: 0,
      };
      for (const j of jobs) {
        byStage[j.stage] = (byStage[j.stage] || 0) + 1;
      }

      const masterCount = resumes.filter((r) => r.isMasterResume).length;
      const tailoredCount = resumes.filter((r) => !r.isMasterResume).length;
      const totalJobs = jobs.length;
      const responseRate =
        totalJobs > 0
          ? Math.round(((byStage.interviewing + byStage.offered) / totalJobs) * 100)
          : 0;

      const stats = {
        total_applications: totalJobs,
        by_stage: byStage,
        master_resumes: masterCount,
        tailored_resumes: tailoredCount,
        response_rate_percent: responseRate,
      };

      if (response_format === ResponseFormat.JSON) {
        return {
          content: [{ type: "text", text: JSON.stringify(stats, null, 2) }],
          structuredContent: stats,
        };
      }

      const stageLines = Object.entries(byStage)
        .filter(([, count]) => count > 0)
        .map(([stage, count]) => `- **${stage}**: ${count}`);

      const lines = [
        "# Resumely Job Search Dashboard",
        `- **Total Applications**: ${totalJobs}`,
        `- **Resumes**: ${masterCount} master, ${tailoredCount} tailored`,
        `- **Response Rate**: ${responseRate}%`,
        "",
        "## By Stage",
        ...(stageLines.length > 0 ? stageLines : ["- No applications tracked yet."]),
      ];

      return { content: [{ type: "text", text: lines.join("\n") }] };
    }
  );

  // ── resumely_search_jobs ──────────────────────────────────────────────────
  server.registerTool(
    "resumely_search_jobs",
    {
      title: "Search Job Applications",
      description: `Search your tracked job applications by company name, job title, location, or tag keyword.

Supports pagination via limit and offset.`,
      inputSchema: z.strictObject({
        query: z.string().min(1).max(200).describe("Keyword to match against company, title, location, or tags"),
        limit: z.number().int().min(1).max(100).default(20).describe("Maximum results to return"),
        offset: z.number().int().min(0).default(0).describe("Results to skip for pagination"),
        response_format: z
          .enum(ResponseFormat)
          .default(ResponseFormat.MARKDOWN)
          .describe("'markdown' for readable text, 'json' for structured data"),
      }),
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: true,
      },
    },
    async ({ query, limit, offset, response_format }, ctx) => {
      const { jobs } = await api.get<{ jobs: JobSummary[] }>("/mcp/jobs", ctx.mcpReq.signal);
      const q = query.toLowerCase();

      const matches = (jobs ?? []).filter(
        (j) =>
          j.company.toLowerCase().includes(q) ||
          j.title.toLowerCase().includes(q) ||
          (j.location && j.location.toLowerCase().includes(q)) ||
          (j.tags && j.tags.some((t) => t.toLowerCase().includes(q)))
      );

      const total = matches.length;
      let pageItems = matches.slice(offset, offset + limit);

      const render = (items: JobSummary[]) => {
        const nextOffset = offset + items.length;
        const hasMore = total > nextOffset;
        const payload = {
          query,
          total,
          count: items.length,
          offset,
          has_more: hasMore,
          ...(hasMore ? { next_offset: nextOffset } : {}),
          jobs: items,
        };

        if (response_format === ResponseFormat.JSON) {
          return { payload, text: JSON.stringify(payload, null, 2) };
        }

        const lines = [`# Search Results for "${query}" (${items.length} of ${total})`, ""];
        if (items.length === 0) {
          lines.push(`No job applications matched "${query}".`);
        } else {
          for (const j of items) {
            lines.push(
              `- **[${j.stage.toUpperCase()}] ${j.company} — ${j.title}** (\`${j._id}\`)${
                j.location ? ` — ${j.location}` : ""
              }`
            );
          }
          if (hasMore) {
            lines.push("", `More results available: call again with \`offset=${nextOffset}\`.`);
          }
        }
        return { payload, text: lines.join("\n") };
      };

      let result = render(pageItems);
      while (pageItems.length > 1 && result.text.length > CHARACTER_LIMIT) {
        pageItems = pageItems.slice(0, Math.ceil(pageItems.length / 2));
        result = render(pageItems);
      }

      if (response_format === ResponseFormat.JSON) {
        return {
          content: [{ type: "text", text: result.text }],
          structuredContent: result.payload,
        };
      }
      return { content: [{ type: "text", text: result.text }] };
    }
  );

  // ── resumely_get_upcoming_deadlines ───────────────────────────────────────
  server.registerTool(
    "resumely_get_upcoming_deadlines",
    {
      title: "Get Upcoming Deadlines",
      description: "List active job applications with deadlines in the next N days (default: 14).",
      inputSchema: z.strictObject({
        days: z.number().int().min(1).max(365).default(14).describe("Lookahead window in days"),
        response_format: z
          .enum(ResponseFormat)
          .default(ResponseFormat.MARKDOWN)
          .describe("'markdown' for readable text, 'json' for structured data"),
      }),
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: true,
      },
    },
    async ({ days, response_format }, ctx) => {
      const { jobs } = await api.get<{ jobs: JobSummary[] }>("/mcp/jobs", ctx.mcpReq.signal);
      const now = Date.now();
      const cutoff = now + days * 24 * 60 * 60 * 1000;

      const upcoming = (jobs ?? [])
        .filter(
          (j) =>
            j.deadline != null &&
            j.deadline > now &&
            j.deadline <= cutoff &&
            j.stage !== "archived" &&
            j.stage !== "rejected"
        )
        .sort((a, b) => (a.deadline ?? 0) - (b.deadline ?? 0));

      if (response_format === ResponseFormat.JSON) {
        const payload = { days, count: upcoming.length, jobs: upcoming };
        return {
          content: [{ type: "text", text: JSON.stringify(payload, null, 2) }],
          structuredContent: payload,
        };
      }

      if (upcoming.length === 0) {
        return {
          content: [{ type: "text", text: `No upcoming deadlines in the next ${days} days.` }],
        };
      }

      const lines = [
        `# Upcoming Deadlines (next ${days} days)`,
        "",
        ...upcoming.map((j) => {
          const daysLeft = Math.ceil(((j.deadline ?? 0) - now) / (1000 * 60 * 60 * 24));
          return `- **${j.company} — ${j.title}** (\`${j._id}\`): ${new Date(
            j.deadline!
          ).toLocaleDateString()} (${daysLeft} day${daysLeft === 1 ? "" : "s"} left)`;
        }),
      ];

      return { content: [{ type: "text", text: lines.join("\n") }] };
    }
  );
}
