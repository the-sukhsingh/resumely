import type { ConvexClient } from "../convex-client.js";
import type { ToolRegistry } from "./types.js";

/** Resume tools — list, view, update sections, list versions */
export function registerResumeTools(
  tools: ToolRegistry,
  convex: ConvexClient,
  userId: string
) {

  // ── list_resumes ───────────────────────────────────────────────────────────
  tools.set("list_resumes", {
    description:
      "List all your resume versions in Resumely. Includes your master resume and all tailored versions.",
    inputSchema: {
      type: "object",
      properties: {
        include_master: {
          type: "boolean",
          description: "Include the master resume in the list (default: true)",
          default: true,
        },
      },
      additionalProperties: false,
    },
    handler: async (_args) => {
      const resumes = await convex.query<ResumeVersion[]>(
        "resumeVersions:getResumeVersionsByUser",
        { userId }
      );

      if (!resumes || resumes.length === 0) {
        return "No resume versions found. Upload a resume at https://resumely.tech to get started.";
      }

      const lines = resumes.map((r, i) => {
        const type = r.isMasterResume ? "⭐ MASTER" : "📄 Tailored";
        const score = r.matchScore != null ? ` | Match: ${r.matchScore}%` : "";
        const updated = r.updatedAt
          ? new Date(r.updatedAt).toLocaleDateString()
          : "—";
        return `${i + 1}. [${type}] ${r.name}${score}\n   ID: ${r._id} | Updated: ${updated}`;
      });

      return `📄 Your Resumes (${resumes.length} total):\n\n${lines.join("\n\n")}`;
    },
  });

  // ── get_master_resume ──────────────────────────────────────────────────────
  tools.set("get_master_resume", {
    description:
      "Get your master resume details including personal info, experience, education, skills, projects, and certifications.",
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    handler: async (_args) => {
      const resume = await convex.query<ResumeDetail | null>(
        "masterResumes:getMasterResumeByUser",
        { userId }
      );

      if (!resume) {
        return "No master resume found. Upload a resume at https://resumely.tech first.";
      }

      const lines = [
        `👤 ${resume.personalInfo.name}`,
        resume.personalInfo.email && `Email: ${resume.personalInfo.email}`,
        resume.personalInfo.phone && `Phone: ${resume.personalInfo.phone}`,
        resume.personalInfo.location && `Location: ${resume.personalInfo.location}`,
        resume.personalInfo.linkedin && `LinkedIn: ${resume.personalInfo.linkedin}`,
        resume.personalInfo.github && `GitHub: ${resume.personalInfo.github}`,
        resume.personalInfo.website && `Website: ${resume.personalInfo.website}`,
        resume.summary && `\nSummary:\n${resume.summary}`,
        "",
        `📋 Experience (${resume.experience?.length || 0} roles):`,
        ...(resume.experience || []).map((e) =>
          `  • ${e.position} @ ${e.company}${e.location ? ` (${e.location})` : ""} [${e.startDate} – ${e.current ? "Present" : (e.endDate || "?")}]`
        ),
        "",
        `🎓 Education (${resume.education?.length || 0}):`,
        ...(resume.education || []).map((e) =>
          `  • ${e.degree}${e.field ? ` in ${e.field}` : ""} @ ${e.institution}`
        ),
        "",
        `🛠️ Skills (${resume.skills?.length || 0} categories):`,
        ...(resume.skills || []).map((s) =>
          `  • ${s.category}: ${s.items.filter(Boolean).join(", ")}`
        ),
        "",
        `🚀 Projects (${resume.projects?.length || 0}):`,
        ...(resume.projects || []).map((p) =>
          `  • ${p.name}${p.link ? ` (${p.link})` : ""}`
        ),
        "",
        `ID: ${resume._id}`,
      ].filter((l) => l !== undefined);

      return lines.join("\n");
    },
  });

  // ── get_resume ─────────────────────────────────────────────────────────────
  tools.set("get_resume", {
    description: "Get the full details of any resume version by ID.",
    inputSchema: {
      type: "object",
      properties: {
        resume_id: {
          type: "string",
          description: "The resume version ID (from list_resumes)",
        },
      },
      required: ["resume_id"],
      additionalProperties: false,
    },
    handler: async (args) => {
      const resume = await convex.query<ResumeDetail | null>(
        "resumeVersions:getResumeVersionById",
        { versionId: args.resume_id as string }
      );

      if (!resume) return `No resume found with ID: ${args.resume_id}`;

      return JSON.stringify(
        {
          id: resume._id,
          name: resume.name,
          isMaster: resume.isMasterResume,
          matchScore: resume.matchScore,
          personalInfo: resume.personalInfo,
          summary: resume.summary,
          experience: resume.experience,
          education: resume.education,
          skills: resume.skills,
          projects: resume.projects,
          certifications: resume.certifications,
          achievements: resume.achievements,
        },
        null,
        2
      );
    },
  });

  // ── update_resume_summary ──────────────────────────────────────────────────
  tools.set("update_resume_summary", {
    description: "Update the summary/objective section of your master resume.",
    inputSchema: {
      type: "object",
      properties: {
        resume_id: { type: "string", description: "Resume ID (master or tailored)" },
        summary: { type: "string", description: "New summary text" },
      },
      required: ["resume_id", "summary"],
      additionalProperties: false,
    },
    handler: async (args) => {
      await convex.mutation("masterResumes:updateMasterResumeSection", {
        resumeId: args.resume_id as string,
        section: "summary",
        data: args.summary,
      });
      return "✅ Resume summary updated.";
    },
  });

  // ── update_resume_skills ───────────────────────────────────────────────────
  tools.set("update_resume_skills", {
    description:
      "Update the skills section of a resume. Pass a full replacement skills array.",
    inputSchema: {
      type: "object",
      properties: {
        resume_id: { type: "string", description: "Resume ID" },
        skills: {
          type: "array",
          description: "Array of skill categories",
          items: {
            type: "object",
            properties: {
              category: { type: "string" },
              items: { type: "array", items: { type: "string" } },
            },
            required: ["category", "items"],
          },
        },
      },
      required: ["resume_id", "skills"],
      additionalProperties: false,
    },
    handler: async (args) => {
      await convex.mutation("masterResumes:updateMasterResumeSection", {
        resumeId: args.resume_id as string,
        section: "skills",
        data: args.skills,
      });
      return "✅ Skills section updated.";
    },
  });

  // ── update_resume_personal_info ────────────────────────────────────────────
  tools.set("update_resume_personal_info", {
    description: "Update your personal info on a resume (name, email, phone, LinkedIn, GitHub, etc.)",
    inputSchema: {
      type: "object",
      properties: {
        resume_id: { type: "string", description: "Resume ID" },
        name: { type: "string" },
        email: { type: "string" },
        phone: { type: "string" },
        location: { type: "string" },
        linkedin: { type: "string" },
        github: { type: "string" },
        website: { type: "string" },
      },
      required: ["resume_id"],
      additionalProperties: false,
    },
    handler: async (args) => {
      const { resume_id, ...personalInfo } = args;

      // Get current and merge
      const current = await convex.query<ResumeDetail | null>(
        "resumeVersions:getResumeVersionById",
        { versionId: resume_id as string }
      );
      if (!current) return `❌ No resume found with ID: ${resume_id}`;

      const merged = { ...current.personalInfo, ...personalInfo };

      await convex.mutation("masterResumes:updateMasterResumeSection", {
        resumeId: resume_id as string,
        section: "personalInfo",
        data: merged,
      });
      return "✅ Personal info updated.";
    },
  });

  // ── add_experience ─────────────────────────────────────────────────────────
  tools.set("add_experience", {
    description: "Add a new work experience entry to a resume.",
    inputSchema: {
      type: "object",
      properties: {
        resume_id: { type: "string", description: "Resume ID" },
        company: { type: "string" },
        position: { type: "string" },
        location: { type: "string" },
        start_date: { type: "string", description: "e.g. Jan 2022" },
        end_date: { type: "string", description: "e.g. Dec 2023 or leave empty if current" },
        current: { type: "boolean", description: "Is this your current job?" },
        bullets: {
          type: "array",
          items: { type: "string" },
          description: "Achievement bullet points",
        },
      },
      required: ["resume_id", "company", "position", "start_date"],
      additionalProperties: false,
    },
    handler: async (args) => {
      const current = await convex.query<ResumeDetail | null>(
        "resumeVersions:getResumeVersionById",
        { versionId: args.resume_id as string }
      );
      if (!current) return `❌ No resume found with ID: ${args.resume_id}`;

      const newEntry = {
        id: `exp-${Date.now()}`,
        company: args.company as string,
        position: args.position as string,
        location: (args.location as string) || null,
        startDate: args.start_date as string,
        endDate: (args.end_date as string) || null,
        current: (args.current as boolean) ?? false,
        bullets: (args.bullets as string[]) || [],
      };

      const updatedExperience = [newEntry, ...(current.experience || [])];

      await convex.mutation("masterResumes:updateMasterResumeSection", {
        resumeId: args.resume_id as string,
        section: "experience",
        data: updatedExperience,
      });

      return `✅ Experience added: ${args.position} @ ${args.company}`;
    },
  });

  // ── add_project ────────────────────────────────────────────────────────────
  tools.set("add_project", {
    description: "Add a new project to a resume.",
    inputSchema: {
      type: "object",
      properties: {
        resume_id: { type: "string", description: "Resume ID" },
        name: { type: "string", description: "Project name" },
        description: { type: "string", description: "Brief project description" },
        technologies: {
          type: "array",
          items: { type: "string" },
          description: "Technologies used",
        },
        link: { type: "string", description: "Project URL" },
        bullets: {
          type: "array",
          items: { type: "string" },
          description: "Achievement bullet points",
        },
      },
      required: ["resume_id", "name", "description"],
      additionalProperties: false,
    },
    handler: async (args) => {
      const current = await convex.query<ResumeDetail | null>(
        "resumeVersions:getResumeVersionById",
        { versionId: args.resume_id as string }
      );
      if (!current) return `❌ No resume found with ID: ${args.resume_id}`;

      const newProject = {
        id: `proj-${Date.now()}`,
        name: args.name as string,
        description: args.description as string,
        technologies: (args.technologies as string[]) || [],
        link: (args.link as string) || null,
        bullets: (args.bullets as string[]) || [],
      };

      const updatedProjects = [...(current.projects || []), newProject];

      await convex.mutation("masterResumes:updateMasterResumeSection", {
        resumeId: args.resume_id as string,
        section: "projects",
        data: updatedProjects,
      });

      return `✅ Project added: ${args.name}`;
    },
  });

  // ── list_resume_versions_for_job ───────────────────────────────────────────
  tools.set("list_resume_versions", {
    description:
      "List all tailored resume versions (not master resumes) created for specific jobs.",
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    handler: async (_args) => {
      const resumes = await convex.query<ResumeVersion[]>(
        "resumeVersions:getResumeVersionsByUser",
        { userId }
      );

      const tailored = (resumes || []).filter((r) => !r.isMasterResume);

      if (tailored.length === 0) {
        return "No tailored resume versions found. Add a job and tailor your resume from the Resumely dashboard.";
      }

      const lines = tailored.map((r, i) => {
        const score = r.matchScore != null ? ` | Match: ${r.matchScore}%` : "";
        const updated = r.updatedAt ? new Date(r.updatedAt).toLocaleDateString() : "—";
        return `${i + 1}. ${r.name}${score}\n   ID: ${r._id} | Updated: ${updated}`;
      });

      return `📄 Tailored Resume Versions (${tailored.length}):\n\n${lines.join("\n\n")}`;
    },
  });
}

// ─── Types ────────────────────────────────────────────────────────────────────

interface ResumeVersion {
  _id: string;
  name: string;
  isMasterResume: boolean;
  matchScore?: number | null;
  updatedAt?: number;
}

interface ResumeDetail extends ResumeVersion {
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
