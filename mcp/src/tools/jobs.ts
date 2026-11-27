import type { McpServer } from "@modelcontextprotocol/server";
import * as z from "zod/v4";
import type { ResumelyApiClient } from "../api.js";
import { CHARACTER_LIMIT, JOB_STAGES, ResponseFormat } from "../constants.js";

export interface JobSummary {
  _id: string;
  company: string;
  title: string;
  stage: string;
  location?: string | null;
  salary?: string | null;
  jobUrl?: string | null;
  appliedAt?: number | null;
  deadline?: number | null;
  createdAt?: number;
  tags?: string[];
  resumeVersion?: {
    _id: string;
    name: string;
    matchScore?: number | null;
    updatedAt: number;
  } | null;
}

export interface JobDetail extends JobSummary {
  companyUrl?: string | null;
  notes?: string | null;
  description?: string | null;
  contacts?: Array<{
    name: string;
    role?: string | null;
    email?: string | null;
    phone?: string | null;
  }>;
  jobDescription?: {
    _id: string;
    description?: string;
    requirements: string[];
    responsibilities: string[];
    extractedSkills: string[];
  } | null;
}

function formatJobMarkdown(job: JobSummary): string {
  const date = job.appliedAt
    ? new Date(job.appliedAt).toLocaleDateString()
    : job.createdAt
    ? new Date(job.createdAt).toLocaleDateString()
    : "—";
  const score =
    job.resumeVersion?.matchScore != null
      ? ` | Match: ${job.resumeVersion.matchScore}%`
      : "";
  const lines = [
    `### ${job.company} — ${job.title} (\`${job._id}\`)`,
    `- **Stage**: ${job.stage}${job.location ? ` | **Location**: ${job.location}` : ""}${score}`,
    `- **Date**: ${date}${job.salary ? ` | **Salary**: ${job.salary}` : ""}`,
  ];
  if (job.jobUrl) lines.push(`- **URL**: ${job.jobUrl}`);
  return lines.join("\n");
}

export function registerJobTools(server: McpServer, api: ResumelyApiClient): void {
  // ── resumely_list_jobs ────────────────────────────────────────────────────
  server.registerTool(
    "resumely_list_jobs",
    {
      title: "List Job Applications",
      description: `List your tracked job applications in Resumely, optionally filtered by pipeline stage.

Supports pagination via limit and offset. Returns markdown by default or structured JSON when response_format="json".
Use resumely_get_job with a job ID to inspect full notes, contacts, and job description.

Examples:
  - "Show my interviewing jobs" -> stage="interviewing"
  - "List the first 10 saved jobs" -> stage="saved", limit=10`,
      inputSchema: z.strictObject({
        stage: z
          .enum(JOB_STAGES)
          .optional()
          .describe("Filter by pipeline stage: saved, applied, interviewing, offered, rejected, archived"),
        limit: z
          .number()
          .int()
          .min(1)
          .max(100)
          .default(20)
          .describe("Maximum number of job applications to return (1-100)"),
        offset: z
          .number()
          .int()
          .min(0)
          .default(0)
          .describe("Number of job applications to skip for pagination"),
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
    async ({ stage, limit, offset, response_format }, ctx) => {
      const query = stage ? `?stage=${encodeURIComponent(stage)}` : "";
      const data = await api.get<{ jobs: JobSummary[] }>(
        `/mcp/jobs${query}`,
        ctx.mcpReq.signal
      );

      const allJobs = data.jobs ?? [];
      const total = allJobs.length;
      let pageItems = allJobs.slice(offset, offset + limit);

      const render = (items: JobSummary[]) => {
        const nextOffset = offset + items.length;
        const hasMore = total > nextOffset;
        const payload = {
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

        const header = stage
          ? `# Job Applications (${stage}) — ${items.length} of ${total}`
          : `# Job Applications — ${items.length} of ${total}`;
        const lines = [header, ""];
        if (items.length === 0) {
          lines.push(
            stage
              ? `No applications found in stage "${stage}".`
              : "No job applications yet. Use `resumely_add_job` or `resumely_add_job_from_url` to add one."
          );
        } else {
          lines.push(items.map(formatJobMarkdown).join("\n\n"));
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

  // ── resumely_get_job ──────────────────────────────────────────────────────
  server.registerTool(
    "resumely_get_job",
    {
      title: "Get Job Application",
      description: `Get full details for a single job application by ID, including notes, contacts, linked resume, and job description.

Use resumely_list_jobs or resumely_search_jobs first to find valid job IDs.`,
      inputSchema: z.strictObject({
        job_id: z.string().min(1).describe("The job application ID"),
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
    async ({ job_id, response_format }, ctx) => {
      const { job } = await api.get<{ job: JobDetail }>(
        `/mcp/jobs/get?id=${encodeURIComponent(job_id)}`,
        ctx.mcpReq.signal
      );

      if (response_format === ResponseFormat.JSON) {
        return {
          content: [{ type: "text", text: JSON.stringify(job, null, 2) }],
          structuredContent: job as unknown as Record<string, unknown>,
        };
      }

      const lines = [
        `# ${job.company} — ${job.title}`,
        `- **ID**: \`${job._id}\``,
        `- **Stage**: ${job.stage}`,
        job.location ? `- **Location**: ${job.location}` : null,
        job.salary ? `- **Salary**: ${job.salary}` : null,
        job.jobUrl ? `- **Job URL**: ${job.jobUrl}` : null,
        job.companyUrl ? `- **Company URL**: ${job.companyUrl}` : null,
        job.appliedAt ? `- **Applied**: ${new Date(job.appliedAt).toLocaleDateString()}` : null,
        job.deadline ? `- **Deadline**: ${new Date(job.deadline).toLocaleDateString()}` : null,
        job.tags?.length ? `- **Tags**: ${job.tags.join(", ")}` : null,
        job.resumeVersion
          ? `- **Linked Resume**: ${job.resumeVersion.name} (\`${job.resumeVersion._id}\`)${
              job.resumeVersion.matchScore != null ? ` — Match: ${job.resumeVersion.matchScore}%` : ""
            }`
          : null,
        job.notes ? `\n## Notes\n${job.notes}` : null,
        job.contacts?.length
          ? `\n## Contacts\n${job.contacts
              .map(
                (c) =>
                  `- **${c.name}**${c.role ? ` (${c.role})` : ""}${c.email ? ` — ${c.email}` : ""}`
              )
              .join("\n")}`
          : null,
        job.description
          ? `\n## Job Description\n${job.description.slice(0, 2000)}${
              job.description.length > 2000 ? "\n...(truncated)" : ""
            }`
          : null,
      ].filter((l): l is string => l !== null);

      return { content: [{ type: "text", text: lines.join("\n") }] };
    }
  );

  // ── resumely_add_job ──────────────────────────────────────────────────────
  server.registerTool(
    "resumely_add_job",
    {
      title: "Add Job Application",
      description: `Manually add a new job application to your Resumely tracker.

Use resumely_add_job_from_url instead if you have a direct job posting URL and want AI to extract company, title, requirements, and skills automatically.`,
      inputSchema: z.strictObject({
        company: z.string().min(1).max(200).describe("Company name (e.g. 'Stripe')"),
        title: z.string().min(1).max(200).describe("Job title (e.g. 'Senior Frontend Engineer')"),
        stage: z
          .enum(JOB_STAGES)
          .default("saved")
          .describe("Initial pipeline stage (default: 'saved')"),
        job_url: z.url().optional().describe("Direct URL to the job posting"),
        location: z.string().max(200).optional().describe("Job location (e.g. 'Remote')"),
        salary: z.string().max(100).optional().describe("Compensation range if known"),
        notes: z.string().max(5000).optional().describe("Personal notes about the role"),
        description: z.string().max(20000).optional().describe("Full job description text"),
        tags: z.array(z.string().min(1)).max(20).optional().describe("Skill or category tags"),
      }),
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: false,
        openWorldHint: true,
      },
    },
    async (args, ctx) => {
      const created = await api.post<{
        id: string;
        company: string;
        title: string;
        stage: string;
      }>(
        "/mcp/jobs/create",
        {
          company: args.company,
          title: args.title,
          stage: args.stage,
          ...(args.job_url ? { jobUrl: args.job_url } : {}),
          ...(args.location ? { location: args.location } : {}),
          ...(args.salary ? { salary: args.salary } : {}),
          ...(args.notes ? { notes: args.notes } : {}),
          ...(args.description ? { description: args.description } : {}),
          ...(args.tags ? { tags: args.tags } : {}),
        },
        ctx.mcpReq.signal
      );

      return {
        content: [
          {
            type: "text",
            text: `Added **${created.title}** at **${created.company}** (stage: \`${created.stage}\`, ID: \`${created.id}\`).`,
          },
        ],
        structuredContent: created,
      };
    }
  );

  // ── resumely_add_job_from_url ─────────────────────────────────────────────
  server.registerTool(
    "resumely_add_job_from_url",
    {
      title: "Add Job from URL",
      description: `Extract and save a job application from a job posting URL using Resumely AI.

Fetches the posting, extracts company, title, location, salary, requirements, and skills, and creates both the job description and tracker entry.`,
      inputSchema: z.strictObject({
        url: z.url().describe("Direct URL to the job posting (e.g. Greenhouse, Lever, LinkedIn, careers page)"),
        stage: z
          .enum(JOB_STAGES)
          .default("saved")
          .describe("Initial pipeline stage (default: 'saved')"),
      }),
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: false,
        openWorldHint: true,
      },
    },
    async ({ url, stage }, ctx) => {
      const result = await api.post<{
        jobApplicationId: string;
        jobDescriptionId: string;
        company: string;
        title: string;
        location?: string;
        salary?: string;
      }>("/mcp/jobs/from-url", { url, stage }, ctx.mcpReq.signal);

      return {
        content: [
          {
            type: "text",
            text: [
              `Extracted and saved **${result.title}** at **${result.company}**!`,
              `- **ID**: \`${result.jobApplicationId}\``,
              `- **Stage**: ${stage}`,
              result.location ? `- **Location**: ${result.location}` : null,
              result.salary ? `- **Salary**: ${result.salary}` : null,
            ]
              .filter(Boolean)
              .join("\n"),
          },
        ],
        structuredContent: result,
      };
    }
  );

  // ── resumely_update_job_stage ─────────────────────────────────────────────
  server.registerTool(
    "resumely_update_job_stage",
    {
      title: "Update Job Stage",
      description: `Move a job application to a new pipeline stage (saved, applied, interviewing, offered, rejected, archived).

Automatically records appliedAt timestamp when moving to 'applied' for the first time.`,
      inputSchema: z.strictObject({
        job_id: z.string().min(1).describe("Job application ID"),
        stage: z.enum(JOB_STAGES).describe("Target pipeline stage"),
      }),
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: true,
      },
    },
    async ({ job_id, stage }, ctx) => {
      const result = await api.post<{ success: boolean; jobId: string; stage: string }>(
        "/mcp/jobs/update-stage",
        { jobId: job_id, stage },
        ctx.mcpReq.signal
      );

      return {
        content: [
          {
            type: "text",
            text: `Updated job \`${job_id}\` to stage **${stage}**.`,
          },
        ],
        structuredContent: result,
      };
    }
  );

  // ── resumely_update_job ───────────────────────────────────────────────────
  server.registerTool(
    "resumely_update_job",
    {
      title: "Update Job Application",
      description: "Update one or more fields on an existing job application (company, title, stage, notes, salary, location, URL, tags).",
      inputSchema: z.strictObject({
        job_id: z.string().min(1).describe("Job application ID"),
        company: z.string().min(1).max(200).optional().describe("Updated company name"),
        title: z.string().min(1).max(200).optional().describe("Updated job title"),
        stage: z.enum(JOB_STAGES).optional().describe("Updated pipeline stage"),
        job_url: z.url().optional().describe("Updated job posting URL"),
        location: z.string().max(200).optional().describe("Updated location"),
        salary: z.string().max(100).optional().describe("Updated salary range"),
        notes: z.string().max(5000).optional().describe("Updated notes"),
        description: z.string().max(20000).optional().describe("Updated job description"),
        tags: z.array(z.string().min(1)).max(20).optional().describe("Replacement tags array"),
      }),
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: true,
      },
    },
    async ({ job_id, job_url, ...rest }, ctx) => {
      const result = await api.post<{ success: boolean; jobId: string }>(
        "/mcp/jobs/update",
        {
          jobId: job_id,
          ...(job_url !== undefined ? { jobUrl: job_url } : {}),
          ...rest,
        },
        ctx.mcpReq.signal
      );

      return {
        content: [{ type: "text", text: `Updated job application \`${job_id}\`.` }],
        structuredContent: result,
      };
    }
  );

  // ── resumely_delete_job ───────────────────────────────────────────────────
  server.registerTool(
    "resumely_delete_job",
    {
      title: "Delete Job Application",
      description: "Permanently delete a job application from your Resumely tracker. Requires confirm=true.",
      inputSchema: z.strictObject({
        job_id: z.string().min(1).describe("Job application ID to delete"),
        confirm: z
          .boolean()
          .describe("Must be true to confirm permanent deletion"),
      }),
      annotations: {
        readOnlyHint: false,
        destructiveHint: true,
        idempotentHint: true,
        openWorldHint: true,
      },
    },
    async ({ job_id, confirm }, ctx) => {
      if (!confirm) {
        return {
          isError: true,
          content: [
            {
              type: "text",
              text: "Deletion aborted: pass confirm=true to permanently delete this job application.",
            },
          ],
        };
      }

      const result = await api.post<{ success: boolean; jobId: string }>(
        "/mcp/jobs/delete",
        { jobId: job_id },
        ctx.mcpReq.signal
      );

      return {
        content: [{ type: "text", text: `Deleted job application \`${job_id}\`.` }],
        structuredContent: result,
      };
    }
  );
}
