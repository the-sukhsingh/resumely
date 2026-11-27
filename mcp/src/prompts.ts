import type { McpServer } from "@modelcontextprotocol/server";
import * as z from "zod/v4";

export function registerWorkflowPrompts(server: McpServer): void {
  server.registerPrompt(
    "resumely_apply_from_url",
    {
      title: "Apply from Job URL",
      description:
        "Autonomous workflow: extract a job posting from a URL, inspect your master resume, and generate a tailored resume version.",
      argsSchema: z.object({
        job_url: z.url().describe("Direct URL to the job posting"),
        target_stage: z
          .enum(["saved", "applied"])
          .optional()
          .describe("Initial stage ('saved' or 'applied', defaults to 'saved')"),
      }),
    },
    async ({ job_url, target_stage }) => {
      const stage = target_stage ?? "saved";
      return {
        messages: [
          {
            role: "user",
            content: {
              type: "text",
              text: [
                `Run the full Resumely application workflow for this job URL: ${job_url}`,
                "",
                "Steps to execute autonomously:",
                `1. Call \`resumely_add_job_from_url\` with \`url="${job_url}"\` and \`stage="${stage}"\`.`,
                "2. Call `resumely_get_master_resume` to review my background.",
                "3. Call `resumely_tailor_resume_for_job` using the newly created `jobApplicationId`.",
                "4. Present a concise summary: Company, Role, Location/Salary, key skills matched, and the tailored resume ID. Ask if I want to update the stage or refine any section.",
              ].join("\n"),
            },
          },
        ],
      };
    }
  );

  server.registerPrompt(
    "resumely_pipeline_review",
    {
      title: "Job Search Pipeline Review",
      description:
        "Autonomous workflow: audit your job search stats, upcoming deadlines, and active applications to recommend next actions.",
      argsSchema: z.object({
        focus_stage: z
          .enum(["saved", "applied", "interviewing", "offered"])
          .optional()
          .describe("Optional stage to focus on"),
      }),
    },
    async ({ focus_stage }) => ({
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: [
              "Review my Resumely job search pipeline and give me an actionable plan.",
              "",
              "Steps to execute autonomously:",
              "1. Call `resumely_get_dashboard_stats` and `resumely_get_upcoming_deadlines`.",
              focus_stage
                ? `2. Call \`resumely_list_jobs\` with \`stage="${focus_stage}"\` (limit 50).`
                : "2. Call `resumely_list_jobs` (limit 50) to inspect active applications.",
              "3. Identify urgent deadlines, saved jobs that don't have a tailored resume yet, and applied jobs due for a follow-up.",
              "4. Present a prioritized checklist of next actions.",
            ].join("\n"),
          },
        },
      ],
    })
  );

  server.registerPrompt(
    "resumely_prepare_interview",
    {
      title: "Prepare for Interview",
      description:
        "Autonomous workflow: pull the job description and your tailored/master resume to build a targeted interview prep brief.",
      argsSchema: z.object({
        job_query: z
          .string()
          .min(1)
          .describe("Company name or job title to search for"),
      }),
    },
    async ({ job_query }) => ({
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: [
              `Prepare me for an interview matching "${job_query}".`,
              "",
              "Steps to execute autonomously:",
              `1. Call \`resumely_search_jobs\` with \`query="${job_query}"\`.`,
              "2. Call `resumely_get_job` on the best match.",
              "3. If a linked resume exists, call `resumely_get_resume` on it; otherwise call `resumely_get_master_resume`.",
              "4. Create a tailored interview prep sheet: key role requirements, 5 likely technical/behavioral questions, and concrete talking points from my experience and projects.",
            ].join("\n"),
          },
        },
      ],
    })
  );
}
