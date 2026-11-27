import type { ConvexClient } from "../convex-client.js";
import type { ToolRegistry } from "./types.js";

/** Stats & overview tools */
export function registerStatsTools(
  tools: ToolRegistry,
  convex: ConvexClient,
  userId: string
) {

  // ── get_dashboard_stats ────────────────────────────────────────────────────
  tools.set("get_dashboard_stats", {
    description:
      "Get an overview of your job search stats — total applications, breakdown by stage, and resume count.",
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    handler: async (_args) => {
      const [jobs, resumes] = await Promise.all([
        convex.query<Job[]>("jobTracker:getJobApplications", { userId }),
        convex.query<Resume[]>("resumeVersions:getResumeVersionsByUser", { userId }),
      ]);

      const stageCounts: Record<string, number> = {
        saved: 0,
        applied: 0,
        interviewing: 0,
        offered: 0,
        rejected: 0,
        archived: 0,
      };

      for (const j of jobs || []) {
        stageCounts[j.stage] = (stageCounts[j.stage] || 0) + 1;
      }

      const masterCount = (resumes || []).filter((r) => r.isMasterResume).length;
      const tailoredCount = (resumes || []).filter((r) => !r.isMasterResume).length;

      const stageBar = Object.entries(stageCounts)
        .filter(([, count]) => count > 0)
        .map(([stage, count]) => `  ${stageEmoji(stage)} ${stage}: ${count}`)
        .join("\n");

      const total = (jobs || []).length;
      const responseRate =
        total > 0
          ? Math.round(
              (((stageCounts.interviewing || 0) +
                (stageCounts.offered || 0)) /
                total) *
                100
            )
          : 0;

      return [
        "📊 Job Search Dashboard",
        "─────────────────────────",
        `Total Applications: ${total}`,
        "",
        "By Stage:",
        stageBar || "  (no applications yet)",
        "",
        `📄 Resumes: ${masterCount} master, ${tailoredCount} tailored`,
        `📈 Response Rate: ${responseRate}% (interviews + offers / total)`,
        "",
        total === 0
          ? "💡 Tip: Use add_job or add_job_from_url to start tracking your applications!"
          : stageCounts.applied > 5
          ? "💡 Tip: You have many pending applications. Follow up after 1–2 weeks!"
          : "Keep going! 💪",
      ].join("\n");
    },
  });

  // ── search_jobs ────────────────────────────────────────────────────────────
  tools.set("search_jobs", {
    description: "Search your job applications by company name or job title keyword.",
    inputSchema: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "Search keyword (company name or job title)",
        },
      },
      required: ["query"],
      additionalProperties: false,
    },
    handler: async (args) => {
      const jobs = await convex.query<Job[]>("jobTracker:getJobApplications", { userId });
      const q = (args.query as string).toLowerCase();

      const matches = (jobs || []).filter(
        (j) =>
          j.company.toLowerCase().includes(q) ||
          j.title.toLowerCase().includes(q) ||
          (j.location && j.location.toLowerCase().includes(q)) ||
          (j.tags && j.tags.some((t: string) => t.toLowerCase().includes(q)))
      );

      if (matches.length === 0) {
        return `No jobs found matching "${args.query}".`;
      }

      const lines = matches.map((j, i) => {
        const score = j.matchScore != null ? ` | Match: ${j.matchScore}%` : "";
        return `${i + 1}. [${j.stage.toUpperCase()}] ${j.company} — ${j.title}${j.location ? ` (${j.location})` : ""}${score}\n   ID: ${j._id}`;
      });

      return `🔍 Found ${matches.length} result(s) for "${args.query}":\n\n${lines.join("\n\n")}`;
    },
  });

  // ── get_upcoming_deadlines ─────────────────────────────────────────────────
  tools.set("get_upcoming_deadlines", {
    description: "Get job applications with upcoming deadlines.",
    inputSchema: {
      type: "object",
      properties: {
        days: {
          type: "number",
          description: "Show deadlines within this many days (default: 14)",
          default: 14,
        },
      },
      additionalProperties: false,
    },
    handler: async (args) => {
      const jobs = await convex.query<Job[]>("jobTracker:getJobApplications", { userId });
      const days = (args.days as number) || 14;
      const cutoff = Date.now() + days * 24 * 60 * 60 * 1000;

      const upcoming = (jobs || [])
        .filter(
          (j) =>
            j.deadline &&
            j.deadline > Date.now() &&
            j.deadline <= cutoff &&
            j.stage !== "archived" &&
            j.stage !== "rejected"
        )
        .sort((a, b) => (a.deadline || 0) - (b.deadline || 0));

      if (upcoming.length === 0) {
        return `No upcoming deadlines in the next ${days} days. 🎉`;
      }

      const lines = upcoming.map((j) => {
        const daysLeft = Math.ceil(((j.deadline || 0) - Date.now()) / (1000 * 60 * 60 * 24));
        return `⏰ ${j.company} — ${j.title}\n   Deadline: ${new Date(j.deadline!).toLocaleDateString()} (${daysLeft} day${daysLeft === 1 ? "" : "s"} left)\n   ID: ${j._id}`;
      });

      return `📅 Upcoming Deadlines (next ${days} days):\n\n${lines.join("\n\n")}`;
    },
  });
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function stageEmoji(stage: string): string {
  const map: Record<string, string> = {
    saved: "💾",
    applied: "📤",
    interviewing: "🎙️",
    offered: "🎉",
    rejected: "❌",
    archived: "📦",
  };
  return map[stage] || "•";
}

// ─── Types ────────────────────────────────────────────────────────────────────

interface Job {
  _id: string;
  company: string;
  title: string;
  stage: string;
  location?: string;
  deadline?: number;
  matchScore?: number;
  tags?: string[];
}

interface Resume {
  _id: string;
  name: string;
  isMasterResume: boolean;
  matchScore?: number | null;
}
