import type { ConvexClient } from "../convex-client.js";
import type { ToolRegistry } from "./types.js";

/** Job application tool — list, add, update, delete, view detail */
export function registerJobTools(
  tools: ToolRegistry,
  convex: ConvexClient,
  userId: string
) {

  // ── list_jobs ─────────────────────────────────────────────────────────────
  tools.set("list_jobs", {
    description:
      "List all your job applications from Resumely. Optionally filter by stage (saved, applied, interviewing, offered, rejected, archived).",
    inputSchema: {
      type: "object",
      properties: {
        stage: {
          type: "string",
          description:
            "Optional filter by stage: saved | applied | interviewing | offered | rejected | archived",
          enum: ["saved", "applied", "interviewing", "offered", "rejected", "archived"],
        },
      },
      additionalProperties: false,
    },
    handler: async (args) => {
      const jobs = await convex.query<JobApplication[]>("jobTracker:getJobApplications", {
        userId,
        ...(args.stage ? { stage: args.stage } : {}),
      });

      if (!jobs || jobs.length === 0) {
        return args.stage
          ? `No jobs found in stage "${args.stage}".`
          : "You have no job applications yet. Use `add_job` to start tracking.";
      }

      const lines = jobs.map((j, i) => {
        const date = j.appliedAt
          ? new Date(j.appliedAt).toLocaleDateString()
          : j.createdAt
          ? new Date(j.createdAt).toLocaleDateString()
          : "—";
        const score = j.resumeVersion?.matchScore != null
          ? ` | Match: ${j.resumeVersion.matchScore}%`
          : "";
        return `${i + 1}. [${j.stage.toUpperCase()}] ${j.company} — ${j.title}${j.location ? ` (${j.location})` : ""}${score}\n   ID: ${j._id} | Date: ${date}${j.jobUrl ? `\n   URL: ${j.jobUrl}` : ""}`;
      });

      return `📋 Your Job Applications (${jobs.length} total):\n\n${lines.join("\n\n")}`;
    },
  });

  // ── get_job ────────────────────────────────────────────────────────────────
  tools.set("get_job", {
    description: "Get detailed info about a specific job application by its ID.",
    inputSchema: {
      type: "object",
      properties: {
        job_id: {
          type: "string",
          description: "The job application ID (from list_jobs)",
        },
      },
      required: ["job_id"],
      additionalProperties: false,
    },
    handler: async (args) => {
      const job = await convex.query<JobApplicationDetail | null>(
        "jobTracker:getJobApplicationById",
        { applicationId: args.job_id as string }
      );

      if (!job) return `No job application found with ID: ${args.job_id}`;

      const lines = [
        `🏢 ${job.company} — ${job.title}`,
        `Stage: ${job.stage}`,
        job.location && `Location: ${job.location}`,
        job.salary && `Salary: ${job.salary}`,
        job.jobUrl && `Job URL: ${job.jobUrl}`,
        job.companyUrl && `Company URL: ${job.companyUrl}`,
        job.appliedAt && `Applied: ${new Date(job.appliedAt).toLocaleDateString()}`,
        job.deadline && `Deadline: ${new Date(job.deadline).toLocaleDateString()}`,
        `\nID: ${job._id}`,
        job.notes && `\nNotes:\n${job.notes}`,
        job.tags?.length && `\nTags: ${job.tags.join(", ")}`,
        job.contacts?.length && `\nContacts:\n${job.contacts.map((c) => `  - ${c.name}${c.role ? ` (${c.role})` : ""}${c.email ? ` <${c.email}>` : ""}`).join("\n")}`,
        job.resumeVersion && `\nLinked Resume: ${job.resumeVersion.name}${job.resumeVersion.matchScore != null ? ` (Match: ${job.resumeVersion.matchScore}%)` : ""}`,
        job.description && `\nJob Description (excerpt):\n${job.description.slice(0, 500)}${job.description.length > 500 ? "…" : ""}`,
      ].filter(Boolean);

      return lines.join("\n");
    },
  });

  // ── add_job ────────────────────────────────────────────────────────────────
  tools.set("add_job", {
    description:
      "Add a new job application to your Resumely tracker. Provide at least company and title. Optionally provide a job URL to auto-extract details, or paste the job description text.",
    inputSchema: {
      type: "object",
      properties: {
        company: { type: "string", description: "Company name" },
        title: { type: "string", description: "Job title" },
        stage: {
          type: "string",
          description: "Application stage (default: saved)",
          enum: ["saved", "applied", "interviewing", "offered", "rejected", "archived"],
          default: "saved",
        },
        job_url: { type: "string", description: "URL to the job posting" },
        location: { type: "string", description: "Job location" },
        salary: { type: "string", description: "Salary range" },
        notes: { type: "string", description: "Any notes about this application" },
        description: { type: "string", description: "Job description text" },
        tags: {
          type: "array",
          items: { type: "string" },
          description: "Tags/skills for this job",
        },
      },
      required: ["company", "title"],
      additionalProperties: false,
    },
    handler: async (args) => {
      const id = await convex.mutation<string>("jobTracker:createJobApplication", {
        userId,
        company: args.company as string,
        title: args.title as string,
        stage: (args.stage as string) || "saved",
        ...(args.job_url ? { jobUrl: args.job_url } : {}),
        ...(args.location ? { location: args.location } : {}),
        ...(args.salary ? { salary: args.salary } : {}),
        ...(args.notes ? { notes: args.notes } : {}),
        ...(args.description ? { description: args.description } : {}),
        ...(args.tags ? { tags: args.tags } : {}),
      });

      return `✅ Job added successfully!\nCompany: ${args.company}\nTitle: ${args.title}\nStage: ${args.stage || "saved"}\nID: ${id}\n\nUse update_job_stage to move it through your pipeline.`;
    },
  });

  // ── add_job_from_url ───────────────────────────────────────────────────────
  tools.set("add_job_from_url", {
    description:
      "Add a job application by providing a job posting URL. Resumely will automatically extract company, title, location, salary, and description using AI.",
    inputSchema: {
      type: "object",
      properties: {
        url: {
          type: "string",
          description: "Direct URL to the job posting (e.g. LinkedIn, Greenhouse, Lever, company careers page)",
        },
        stage: {
          type: "string",
          description: "Application stage (default: saved)",
          enum: ["saved", "applied", "interviewing", "offered", "rejected", "archived"],
          default: "saved",
        },
      },
      required: ["url"],
      additionalProperties: false,
    },
    handler: async (args) => {
      const result = await convex.action<{
        jobApplicationId: string;
        company: string;
        title: string;
        location?: string;
        salary?: string;
      }>("jobTracker:extractJobFromUrl", {
        userId,
        url: args.url as string,
        stage: (args.stage as string) || "saved",
      });

      return `✅ Job extracted and added!\nCompany: ${result.company}\nTitle: ${result.title}${result.location ? `\nLocation: ${result.location}` : ""}${result.salary ? `\nSalary: ${result.salary}` : ""}\nStage: ${args.stage || "saved"}\nID: ${result.jobApplicationId}`;
    },
  });

  // ── update_job_stage ───────────────────────────────────────────────────────
  tools.set("update_job_stage", {
    description: "Move a job application to a new stage in your pipeline.",
    inputSchema: {
      type: "object",
      properties: {
        job_id: { type: "string", description: "Job application ID" },
        stage: {
          type: "string",
          description: "New stage",
          enum: ["saved", "applied", "interviewing", "offered", "rejected", "archived"],
        },
      },
      required: ["job_id", "stage"],
      additionalProperties: false,
    },
    handler: async (args) => {
      await convex.mutation("jobTracker:updateJobApplicationStage", {
        applicationId: args.job_id as string,
        stage: args.stage as string,
      });
      return `✅ Job application moved to "${args.stage}".`;
    },
  });

  // ── update_job ─────────────────────────────────────────────────────────────
  tools.set("update_job", {
    description: "Update fields on a job application (notes, salary, URL, tags, etc.)",
    inputSchema: {
      type: "object",
      properties: {
        job_id: { type: "string", description: "Job application ID" },
        company: { type: "string" },
        title: { type: "string" },
        stage: {
          type: "string",
          enum: ["saved", "applied", "interviewing", "offered", "rejected", "archived"],
        },
        job_url: { type: "string" },
        location: { type: "string" },
        salary: { type: "string" },
        notes: { type: "string" },
        description: { type: "string" },
        tags: { type: "array", items: { type: "string" } },
      },
      required: ["job_id"],
      additionalProperties: false,
    },
    handler: async (args) => {
      const { job_id, job_url, ...rest } = args;
      await convex.mutation("jobTracker:updateJobApplication", {
        applicationId: job_id as string,
        ...(job_url ? { jobUrl: job_url } : {}),
        ...rest,
      });
      return `✅ Job application updated.`;
    },
  });

  // ── delete_job ─────────────────────────────────────────────────────────────
  tools.set("delete_job", {
    description: "Delete a job application permanently.",
    inputSchema: {
      type: "object",
      properties: {
        job_id: { type: "string", description: "Job application ID to delete" },
        confirm: {
          type: "boolean",
          description: "Must be true to confirm deletion",
        },
      },
      required: ["job_id", "confirm"],
      additionalProperties: false,
    },
    handler: async (args) => {
      if (!args.confirm) return "❌ Deletion not confirmed. Set confirm: true to proceed.";
      await convex.mutation("jobTracker:deleteJobApplication", {
        applicationId: args.job_id as string,
      });
      return `🗑️ Job application deleted.`;
    },
  });
}

// ─── Types ───────────────────────────────────────────────────────────────────

interface JobApplication {
  _id: string;
  company: string;
  title: string;
  stage: string;
  location?: string;
  salary?: string;
  jobUrl?: string;
  appliedAt?: number;
  createdAt?: number;
  resumeVersion?: { _id: string; name: string; matchScore?: number | null };
}

interface JobApplicationDetail extends JobApplication {
  companyUrl?: string;
  deadline?: number;
  notes?: string;
  tags?: string[];
  contacts?: Array<{ name: string; role?: string; email?: string; phone?: string }>;
  description?: string;
  resumeVersion?: { _id: string; name: string; matchScore?: number | null; updatedAt: number };
}
