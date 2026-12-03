import type { McpServer } from "@modelcontextprotocol/server";
import * as z from "zod/v4";
import type { ResumelyApiClient } from "../api";
import { CHARACTER_LIMIT, ResponseFormat } from "../constants";

export interface ResumeSummary {
  _id: string;
  name: string;
  isMasterResume: boolean;
  matchScore?: number | null;
  updatedAt?: number;
}

export interface ResumeDetail extends ResumeSummary {
  personalInfo: {
    name: string;
    email?: string | null;
    phone?: string | null;
    location?: string | null;
    linkedin?: string | null;
    github?: string | null;
    website?: string | null;
  };
  summary?: string | null;
  experience: Array<{
    id: string;
    company: string;
    position: string;
    location?: string | null;
    startDate: string;
    endDate?: string | null;
    current: boolean;
    bullets: (string | null)[];
  }>;
  education: Array<{
    id: string;
    institution: string;
    degree: string;
    field?: string | null;
    location?: string | null;
    startDate?: string | null;
    endDate?: string | null;
    gpa?: string | null;
  }>;
  skills: Array<{ category: string; items: (string | null)[] }>;
  projects: Array<{
    id: string;
    name: string;
    description: string;
    technologies: (string | null)[];
    link?: string | null;
    bullets: (string | null)[];
  }>;
  certifications?: Array<{
    id: string;
    name: string;
    issuer: string;
    date?: string | null;
    link?: string | null;
  }>;
  achievements?: Array<{ id: string; title: string; description: string }>;
}

export function registerResumeTools(server: McpServer, api: ResumelyApiClient, options: { allowLocalFileWrites?: boolean } = {}): void {
  // ── resumely_list_resumes ─────────────────────────────────────────────────
  server.registerTool(
    "resumely_list_resumes",
    {
      title: "List Resumes",
      description: `List your master resume and tailored resume versions in Resumely.

Supports pagination via limit and offset. Use resumely_get_resume with an ID to inspect full resume contents.`,
      inputSchema: z.strictObject({
        include_master: z
          .boolean()
          .default(true)
          .describe("Include master resume in results (default: true)"),
        limit: z
          .number()
          .int()
          .min(1)
          .max(100)
          .default(20)
          .describe("Maximum number of resumes to return"),
        offset: z
          .number()
          .int()
          .min(0)
          .default(0)
          .describe("Number of resumes to skip for pagination"),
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
    async ({ include_master, limit, offset, response_format }, ctx) => {
      const data = await api.get<{ resumes: ResumeSummary[] }>(
        "/mcp/resumes",
        ctx.mcpReq.signal
      );

      const filtered = (data.resumes ?? []).filter((r) =>
        include_master ? true : !r.isMasterResume
      );
      const total = filtered.length;
      let pageItems = filtered.slice(offset, offset + limit);

      const render = (items: ResumeSummary[]) => {
        const nextOffset = offset + items.length;
        const hasMore = total > nextOffset;
        const payload = {
          total,
          count: items.length,
          offset,
          has_more: hasMore,
          ...(hasMore ? { next_offset: nextOffset } : {}),
          resumes: items,
        };

        if (response_format === ResponseFormat.JSON) {
          return { payload, text: JSON.stringify(payload, null, 2) };
        }

        const lines = [`# Your Resumes (${items.length} of ${total})`, ""];
        if (items.length === 0) {
          lines.push("No resumes found. Upload your resume on Resumely to get started.");
        } else {
          for (const r of items) {
            const badge = r.isMasterResume ? "MASTER" : "Tailored";
            const score = r.matchScore != null ? ` | Match: ${r.matchScore}%` : "";
            const updated = r.updatedAt
              ? new Date(r.updatedAt).toLocaleDateString()
              : "—";
            lines.push(`- **[${badge}] ${r.name}** (\`${r._id}\`)${score} — Updated ${updated}`);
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

  // ── resumely_get_master_resume ────────────────────────────────────────────
  server.registerTool(
    "resumely_get_master_resume",
    {
      title: "Get Master Resume",
      description: "Get your master resume including personal info, summary, experience, education, skills, and projects.",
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
      const { resume } = await api.get<{ resume: ResumeDetail }>(
        "/mcp/resumes/master",
        ctx.mcpReq.signal
      );

      if (response_format === ResponseFormat.JSON) {
        return {
          content: [{ type: "text", text: JSON.stringify(resume, null, 2) }],
          structuredContent: resume as unknown as Record<string, unknown>,
        };
      }

      const lines = [
        `# ${resume.personalInfo.name} — Master Resume (\`${resume._id}\`)`,
        resume.personalInfo.email ? `- **Email**: ${resume.personalInfo.email}` : null,
        resume.personalInfo.phone ? `- **Phone**: ${resume.personalInfo.phone}` : null,
        resume.personalInfo.location ? `- **Location**: ${resume.personalInfo.location}` : null,
        resume.personalInfo.linkedin ? `- **LinkedIn**: ${resume.personalInfo.linkedin}` : null,
        resume.personalInfo.github ? `- **GitHub**: ${resume.personalInfo.github}` : null,
        resume.personalInfo.website ? `- **Website**: ${resume.personalInfo.website}` : null,
        resume.summary ? `\n## Summary\n${resume.summary}` : null,
        `\n## Experience (${resume.experience?.length ?? 0})`,
        ...(resume.experience ?? []).map(
          (e) =>
            `- **${e.position}** @ ${e.company} (${e.startDate} – ${
              e.current ? "Present" : e.endDate || "?"
            })`
        ),
        `\n## Education (${resume.education?.length ?? 0})`,
        ...(resume.education ?? []).map(
          (e) => `- **${e.degree}**${e.field ? ` in ${e.field}` : ""} @ ${e.institution}`
        ),
        `\n## Skills (${resume.skills?.length ?? 0} categories)`,
        ...(resume.skills ?? []).map(
          (s) => `- **${s.category}**: ${s.items.filter(Boolean).join(", ")}`
        ),
        `\n## Projects (${resume.projects?.length ?? 0})`,
        ...(resume.projects ?? []).map(
          (p) => `- **${p.name}**${p.link ? ` (${p.link})` : ""}: ${p.description}`
        ),
      ].filter((l): l is string => l !== null);

      return { content: [{ type: "text", text: lines.join("\n") }] };
    }
  );

  // ── resumely_get_resume ───────────────────────────────────────────────────
  server.registerTool(
    "resumely_get_resume",
    {
      title: "Get Resume by ID",
      description: "Get the complete structured contents of any resume version by ID. Use resumely_list_resumes to find IDs.",
      inputSchema: z.strictObject({
        resume_id: z.string().min(1).describe("Resume version ID"),
      }),
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: true,
      },
    },
    async ({ resume_id }, ctx) => {
      const { resume } = await api.get<{ resume: ResumeDetail }>(
        `/mcp/resumes/get?id=${encodeURIComponent(resume_id)}`,
        ctx.mcpReq.signal
      );

      return {
        content: [{ type: "text", text: JSON.stringify(resume, null, 2) }],
        structuredContent: resume as unknown as Record<string, unknown>,
      };
    }
  );

  // ── resumely_update_resume_summary ────────────────────────────────────────
  server.registerTool(
    "resumely_update_resume_summary",
    {
      title: "Update Resume Summary",
      description: "Update the professional summary section of a resume.",
      inputSchema: z.strictObject({
        resume_id: z.string().min(1).describe("Resume ID (master or tailored)"),
        summary: z.string().min(1).max(3000).describe("New summary text"),
      }),
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: true,
      },
    },
    async ({ resume_id, summary }, ctx) => {
      const res = await api.post<{ success: boolean }>(
        "/mcp/resumes/update-section",
        { resumeId: resume_id, section: "summary", data: summary },
        ctx.mcpReq.signal
      );
      return {
        content: [{ type: "text", text: `Updated summary on resume \`${resume_id}\`.` }],
        structuredContent: res,
      };
    }
  );

  // ── resumely_update_resume_skills ─────────────────────────────────────────
  server.registerTool(
    "resumely_update_resume_skills",
    {
      title: "Update Resume Skills",
      description: "Replace the skills section of a resume with an updated list of skill categories.",
      inputSchema: z.strictObject({
        resume_id: z.string().min(1).describe("Resume ID"),
        skills: z
          .array(
            z.strictObject({
              category: z.string().min(1),
              items: z.array(z.string().min(1)),
            })
          )
          .describe("Array of skill categories and items"),
      }),
      annotations: {
        readOnlyHint: false,
        destructiveHint: true,
        idempotentHint: true,
        openWorldHint: true,
      },
    },
    async ({ resume_id, skills }, ctx) => {
      const res = await api.post<{ success: boolean }>(
        "/mcp/resumes/update-section",
        { resumeId: resume_id, section: "skills", data: skills },
        ctx.mcpReq.signal
      );
      return {
        content: [{ type: "text", text: `Updated skills on resume \`${resume_id}\`.` }],
        structuredContent: res,
      };
    }
  );

  // ── resumely_update_resume_personal_info ──────────────────────────────────
  server.registerTool(
    "resumely_update_resume_personal_info",
    {
      title: "Update Personal Info",
      description: "Update personal contact fields on a resume (name, email, phone, location, LinkedIn, GitHub, website).",
      inputSchema: z.strictObject({
        resume_id: z.string().min(1).describe("Resume ID"),
        name: z.string().min(1).optional(),
        email: z.email().optional(),
        phone: z.string().optional(),
        location: z.string().optional(),
        linkedin: z.string().optional(),
        github: z.string().optional(),
        website: z.string().optional(),
      }),
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: true,
      },
    },
    async ({ resume_id, ...updates }, ctx) => {
      const { resume } = await api.get<{ resume: ResumeDetail }>(
        `/mcp/resumes/get?id=${encodeURIComponent(resume_id)}`,
        ctx.mcpReq.signal
      );

      const merged = { ...resume.personalInfo, ...updates };
      const res = await api.post<{ success: boolean }>(
        "/mcp/resumes/update-section",
        { resumeId: resume_id, section: "personalInfo", data: merged },
        ctx.mcpReq.signal
      );
      return {
        content: [{ type: "text", text: `Updated personal info on resume \`${resume_id}\`.` }],
        structuredContent: res,
      };
    }
  );

  // ── resumely_add_experience ───────────────────────────────────────────────
  server.registerTool(
    "resumely_add_experience",
    {
      title: "Add Work Experience",
      description: "Prepend a new work experience entry to a resume.",
      inputSchema: z.strictObject({
        resume_id: z.string().min(1).describe("Resume ID"),
        company: z.string().min(1).describe("Company name"),
        position: z.string().min(1).describe("Job title / position"),
        location: z.string().optional().describe("Work location"),
        start_date: z.string().min(1).describe("Start date (e.g. 'Jan 2023')"),
        end_date: z.string().optional().describe("End date (omit if current)"),
        current: z.boolean().default(false).describe("Whether this is a current role"),
        bullets: z.array(z.string().min(1)).default([]).describe("Achievement bullet points"),
      }),
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: false,
        openWorldHint: true,
      },
    },
    async (args, ctx) => {
      const { resume } = await api.get<{ resume: ResumeDetail }>(
        `/mcp/resumes/get?id=${encodeURIComponent(args.resume_id)}`,
        ctx.mcpReq.signal
      );

      const newEntry = {
        id: `exp-${Date.now()}`,
        company: args.company,
        position: args.position,
        location: args.location ?? null,
        startDate: args.start_date,
        endDate: args.end_date ?? null,
        current: args.current,
        bullets: args.bullets,
      };

      const updated = [newEntry, ...(resume.experience ?? [])];
      const res = await api.post<{ success: boolean }>(
        "/mcp/resumes/update-section",
        { resumeId: args.resume_id, section: "experience", data: updated },
        ctx.mcpReq.signal
      );
      return {
        content: [
          {
            type: "text",
            text: `Added experience **${args.position}** @ **${args.company}** to resume \`${args.resume_id}\`.`,
          },
        ],
        structuredContent: res,
      };
    }
  );

  // ── resumely_add_project ──────────────────────────────────────────────────
  server.registerTool(
    "resumely_add_project",
    {
      title: "Add Project",
      description: "Add a new project entry to a resume.",
      inputSchema: z.strictObject({
        resume_id: z.string().min(1).describe("Resume ID"),
        name: z.string().min(1).describe("Project name"),
        description: z.string().min(1).describe("Short project description"),
        technologies: z.array(z.string().min(1)).default([]).describe("Technologies used"),
        link: z.url().optional().describe("Project URL or repository link"),
        bullets: z.array(z.string().min(1)).default([]).describe("Impact bullet points"),
      }),
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: false,
        openWorldHint: true,
      },
    },
    async (args, ctx) => {
      const { resume } = await api.get<{ resume: ResumeDetail }>(
        `/mcp/resumes/get?id=${encodeURIComponent(args.resume_id)}`,
        ctx.mcpReq.signal
      );

      const newProject = {
        id: `proj-${Date.now()}`,
        name: args.name,
        description: args.description,
        technologies: args.technologies,
        link: args.link ?? null,
        bullets: args.bullets,
      };

      const updated = [...(resume.projects ?? []), newProject];
      const res = await api.post<{ success: boolean }>(
        "/mcp/resumes/update-section",
        { resumeId: args.resume_id, section: "projects", data: updated },
        ctx.mcpReq.signal
      );
      return {
        content: [
          {
            type: "text",
            text: `Added project **${args.name}** to resume \`${args.resume_id}\`.`,
          },
        ],
        structuredContent: res,
      };
    }
  );

  // ── resumely_update_projects ──────────────────────────────────────────────
  server.registerTool(
    "resumely_update_projects",
    {
      title: "Replace Resume Projects",
      description:
        "Replace the entire projects section of a resume with an exact ordered list of projects.",
      inputSchema: z.strictObject({
        resume_id: z.string().min(1).describe("Resume ID"),
        projects: z
          .array(
            z.strictObject({
              id: z.string().min(1).optional(),
              name: z.string().min(1),
              description: z.string().min(1),
              technologies: z.array(z.string().min(1)).default([]),
              link: z.url().optional(),
              bullets: z.array(z.string().min(1)).default([]),
            })
          )
          .describe("Ordered list of projects to set on the resume"),
      }),
      annotations: {
        readOnlyHint: false,
        destructiveHint: true,
        idempotentHint: true,
        openWorldHint: true,
      },
    },
    async ({ resume_id, projects }, ctx) => {
      const normalized = projects.map((p, idx) => ({
        id: p.id || `proj-${Date.now()}-${idx}`,
        name: p.name,
        description: p.description,
        technologies: p.technologies,
        link: p.link ?? null,
        bullets: p.bullets,
      }));

      const res = await api.post<{ success: boolean }>(
        "/mcp/resumes/update-section",
        { resumeId: resume_id, section: "projects", data: normalized },
        ctx.mcpReq.signal
      );

      return {
        content: [
          {
            type: "text",
            text: `Replaced projects on resume \`${resume_id}\` (${normalized.length} project(s): ${normalized.map((p) => p.name).join(", ")}).`,
          },
        ],
        structuredContent: res,
      };
    }
  );

  // ── resumely_update_project ───────────────────────────────────────────────
  server.registerTool(
    "resumely_update_project",
    {
      title: "Update Project",
      description:
        "Update an existing project on a resume, matched by project_id or project_name.",
      inputSchema: z.strictObject({
        resume_id: z.string().min(1).describe("Resume ID"),
        project_id: z.string().min(1).optional().describe("Existing project ID"),
        project_name: z
          .string()
          .min(1)
          .optional()
          .describe("Existing project name (case-insensitive fallback if project_id omitted)"),
        name: z.string().min(1).optional().describe("New project name"),
        description: z.string().min(1).optional().describe("New project description"),
        technologies: z.array(z.string().min(1)).optional().describe("New technologies list"),
        link: z.url().nullable().optional().describe("New project URL (or null to clear)"),
        bullets: z.array(z.string().min(1)).optional().describe("New bullet points"),
      }),
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: true,
      },
    },
    async ({ resume_id, project_id, project_name, ...updates }, ctx) => {
      if (!project_id && !project_name) {
        throw new Error("Provide either 'project_id' or 'project_name' to identify the project.");
      }

      const { resume } = await api.get<{ resume: ResumeDetail }>(
        `/mcp/resumes/get?id=${encodeURIComponent(resume_id)}`,
        ctx.mcpReq.signal
      );

      const projects = resume.projects ?? [];
      const targetIdx = projects.findIndex((p) =>
        project_id
          ? p.id === project_id
          : p.name.trim().toLowerCase() === project_name!.trim().toLowerCase()
      );

      if (targetIdx === -1) {
        throw new Error(
          `Project not found on resume '${resume_id}' (${project_id ?? project_name}).`
        );
      }

      const existing = projects[targetIdx];
      const merged = {
        ...existing,
        ...(updates.name !== undefined ? { name: updates.name } : {}),
        ...(updates.description !== undefined ? { description: updates.description } : {}),
        ...(updates.technologies !== undefined ? { technologies: updates.technologies } : {}),
        ...(updates.link !== undefined ? { link: updates.link } : {}),
        ...(updates.bullets !== undefined ? { bullets: updates.bullets } : {}),
      };

      const nextProjects = [...projects];
      nextProjects[targetIdx] = merged;

      const res = await api.post<{ success: boolean }>(
        "/mcp/resumes/update-section",
        { resumeId: resume_id, section: "projects", data: nextProjects },
        ctx.mcpReq.signal
      );

      return {
        content: [
          {
            type: "text",
            text: `Updated project **${merged.name}** on resume \`${resume_id}\`.`,
          },
        ],
        structuredContent: res,
      };
    }
  );

  // ── resumely_delete_project ───────────────────────────────────────────────
  server.registerTool(
    "resumely_delete_project",
    {
      title: "Delete Project",
      description:
        "Remove a project from a resume, matched by project_id or project_name.",
      inputSchema: z.strictObject({
        resume_id: z.string().min(1).describe("Resume ID"),
        project_id: z.string().min(1).optional().describe("Project ID to remove"),
        project_name: z
          .string()
          .min(1)
          .optional()
          .describe("Project name to remove (case-insensitive)"),
      }),
      annotations: {
        readOnlyHint: false,
        destructiveHint: true,
        idempotentHint: true,
        openWorldHint: true,
      },
    },
    async ({ resume_id, project_id, project_name }, ctx) => {
      if (!project_id && !project_name) {
        throw new Error("Provide either 'project_id' or 'project_name' to identify the project.");
      }

      const { resume } = await api.get<{ resume: ResumeDetail }>(
        `/mcp/resumes/get?id=${encodeURIComponent(resume_id)}`,
        ctx.mcpReq.signal
      );

      const projects = resume.projects ?? [];
      const filtered = projects.filter((p) =>
        project_id
          ? p.id !== project_id
          : p.name.trim().toLowerCase() !== project_name!.trim().toLowerCase()
      );

      if (filtered.length === projects.length) {
        throw new Error(
          `Project not found on resume '${resume_id}' (${project_id ?? project_name}).`
        );
      }

      const res = await api.post<{ success: boolean }>(
        "/mcp/resumes/update-section",
        { resumeId: resume_id, section: "projects", data: filtered },
        ctx.mcpReq.signal
      );

      return {
        content: [
          {
            type: "text",
            text: `Removed project \`${project_id ?? project_name}\` from resume \`${resume_id}\`. Remaining: ${filtered.length}.`,
          },
        ],
        structuredContent: res,
      };
    }
  );

  // ── resumely_update_certifications ────────────────────────────────────────
  server.registerTool(
    "resumely_update_certifications",
    {
      title: "Update Certifications",
      description:
        "Replace (or clear with []) the certifications section of a resume.",
      inputSchema: z.strictObject({
        resume_id: z.string().min(1).describe("Resume ID"),
        certifications: z
          .array(
            z.strictObject({
              id: z.string().min(1).optional(),
              name: z.string().min(1),
              issuer: z.string().min(1),
              date: z.string().nullable().optional(),
              link: z.url().nullable().optional(),
            })
          )
          .describe("Certifications list (pass [] to remove all certifications)"),
      }),
      annotations: {
        readOnlyHint: false,
        destructiveHint: true,
        idempotentHint: true,
        openWorldHint: true,
      },
    },
    async ({ resume_id, certifications }, ctx) => {
      const normalized = certifications.map((c, idx) => ({
        id: c.id || `cert-${Date.now()}-${idx}`,
        name: c.name,
        issuer: c.issuer,
        date: c.date ?? null,
        link: c.link ?? null,
      }));
      const res = await api.post<{ success: boolean }>(
        "/mcp/resumes/update-section",
        { resumeId: resume_id, section: "certifications", data: normalized },
        ctx.mcpReq.signal
      );
      return {
        content: [
          {
            type: "text",
            text: `Updated certifications on resume \`${resume_id}\` (${normalized.length} item(s)).`,
          },
        ],
        structuredContent: res,
      };
    }
  );

  // ── resumely_update_achievements ──────────────────────────────────────────
  server.registerTool(
    "resumely_update_achievements",
    {
      title: "Update Achievements",
      description:
        "Replace (or clear with []) the achievements section of a resume.",
      inputSchema: z.strictObject({
        resume_id: z.string().min(1).describe("Resume ID"),
        achievements: z
          .array(
            z.strictObject({
              id: z.string().min(1).optional(),
              title: z.string().min(1),
              description: z.string().default(""),
            })
          )
          .describe("Achievements list (pass [] to remove all achievements)"),
      }),
      annotations: {
        readOnlyHint: false,
        destructiveHint: true,
        idempotentHint: true,
        openWorldHint: true,
      },
    },
    async ({ resume_id, achievements }, ctx) => {
      const normalized = achievements.map((a, idx) => ({
        id: a.id || `ach-${Date.now()}-${idx}`,
        title: a.title,
        description: a.description,
      }));
      const res = await api.post<{ success: boolean }>(
        "/mcp/resumes/update-section",
        { resumeId: resume_id, section: "achievements", data: normalized },
        ctx.mcpReq.signal
      );
      return {
        content: [
          {
            type: "text",
            text: `Updated achievements on resume \`${resume_id}\` (${normalized.length} item(s)).`,
          },
        ],
        structuredContent: res,
      };
    }
  );

  // ── resumely_get_resume_pdf ───────────────────────────────────────────────
  server.registerTool(
    "resumely_get_resume_pdf",
    {
      title: "Get Resume PDF",
      description:
        "Render a resume version to PDF, returning page count, byte size, template used, and optionally base64. Saving a path is supported only by the local stdio server; remote connections must omit save_to_path.",
      inputSchema: z.strictObject({
        resume_id: z.string().min(1).describe("Resume version ID"),
        template: z
          .enum(["classic", "latex", "two-column"])
          .optional()
          .describe("Optional PDF template override (defaults to resume settings layout)"),
        save_to_path: z
          .string()
          .min(1)
          .optional()
          .describe("Optional local file path to write the rendered PDF"),
        include_base64: z
          .boolean()
          .default(false)
          .describe("Include base64-encoded PDF bytes in the response (default: false)"),
      }),
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: true,
      },
    },
    async ({ resume_id, template, save_to_path, include_base64 }, ctx) => {
      if (save_to_path && !options.allowLocalFileWrites) {
        return { isError: true, content: [{ type: "text", text: "Remote PDF export cannot write server files. Omit save_to_path and use include_base64=true." }] };
      }
      const { resume } = await api.get<{ resume: ResumeDetail }>(
        `/mcp/resumes/get?id=${encodeURIComponent(resume_id)}`,
        ctx.mcpReq.signal
      );

      const { renderResumePdfBuffer } = await import("../../pdf/render-pdf-buffer");
      const { buffer, pageCount, template: usedTemplate } = await renderResumePdfBuffer(
        resume as unknown as Parameters<typeof renderResumePdfBuffer>[0],
        template
      );

      let savedPath: string | null = null;
      if (save_to_path) {
        const fs = await import("node:fs/promises");
        const path = await import("node:path");
        const resolved = path.resolve(save_to_path);
        await fs.mkdir(path.dirname(resolved), { recursive: true });
        await fs.writeFile(resolved, buffer);
        savedPath = resolved;
      }

      const result = {
        resumeId: resume_id,
        name: resume.name,
        template: usedTemplate,
        pageCount,
        sizeBytes: buffer.byteLength,
        ...(savedPath ? { savedPath } : {}),
        ...(include_base64 ? { pdfBase64: buffer.toString("base64") } : {}),
      };

      return {
        content: [
          {
            type: "text",
            text:
              `Rendered PDF for **${resume.name}** (\`${resume_id}\`): ` +
              `**${pageCount} page(s)**, ${buffer.byteLength} bytes, template \`${usedTemplate}\`` +
              (savedPath ? `, saved to \`${savedPath}\`` : "") +
              ".",
          },
        ],
        structuredContent: result,
      };
    }
  );

  // ── resumely_tailor_resume_for_job ────────────────────────────────────────
  server.registerTool(
    "resumely_tailor_resume_for_job",
    {
      title: "Tailor Resume for Job",
      description: `Generate an AI-tailored resume version for a tracked job application and link it automatically.

Uses your master resume by default unless master_resume_id is specified.`,
      inputSchema: z.strictObject({
        job_id: z.string().min(1).describe("Target job application ID"),
        master_resume_id: z
          .string()
          .optional()
          .describe("Optional master resume ID (defaults to your primary master resume)"),
      }),
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: false,
        openWorldHint: true,
      },
    },
    async ({ job_id, master_resume_id }, ctx) => {
      const result = await api.post<{ versionId: string }>(
        "/mcp/resumes/tailor",
        {
          applicationId: job_id,
          ...(master_resume_id ? { masterResumeId: master_resume_id } : {}),
        },
        ctx.mcpReq.signal
      );

      return {
        content: [
          {
            type: "text",
            text: `Tailored resume created (\`${result.versionId}\`) and linked to job \`${job_id}\`.`,
          },
        ],
        structuredContent: result,
      };
    }
  );
}
