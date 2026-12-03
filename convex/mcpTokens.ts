import { v } from "convex/values";
import {
  internalQuery,
  internalMutation,
} from "./_generated/server";
import { Doc, Id } from "./_generated/dataModel";

const TOKEN_PREFIX = "rsm_live_";

async function sha256Hex(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function generateRawToken(): string {
  const randomBytes = new Uint8Array(32);
  crypto.getRandomValues(randomBytes);
  const hex = Array.from(randomBytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return `${TOKEN_PREFIX}${hex}`;
}

// Internal compatibility helpers. Browser key management uses the signed
// NextAuth bridge in oauth.ts; a supplied userId is never sufficient authority.

export const createToken = internalMutation({
  args: {
    userId: v.id("users"),
    name: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await ctx.db.get(args.userId);
    if (!user) throw new Error("User not found");

    const cleanName = args.name.trim().slice(0, 64) || "Terminal MCP Key";
    const rawToken = generateRawToken();
    const tokenHash = await sha256Hex(rawToken);
    const tokenPrefix = rawToken.slice(0, 16) + "...";
    const createdAt = Date.now();

    const id = await ctx.db.insert("mcpTokens", {
      userId: args.userId,
      name: cleanName,
      tokenHash,
      tokenPrefix,
      createdAt,
    });

    // Return plaintext token ONCE; only its SHA-256 hash is stored.
    return {
      id,
      token: rawToken,
      name: cleanName,
      createdAt,
    };
  },
});

export const listTokens = internalQuery({
  args: {
    userId: v.id("users"),
  },
  handler: async (ctx, args) => {
    const tokens = await ctx.db
      .query("mcpTokens")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .order("desc")
      .take(50);

    return tokens.map((t) => ({
      _id: t._id,
      name: t.name,
      lastUsedAt: t.lastUsedAt ?? null,
      createdAt: t.createdAt,
      revokedAt: t.revokedAt ?? null,
    }));
  },
});

export const revokeToken = internalMutation({
  args: {
    userId: v.id("users"),
    tokenId: v.id("mcpTokens"),
  },
  handler: async (ctx, args) => {
    const token = await ctx.db.get(args.tokenId);
    if (!token || token.userId !== args.userId) {
      throw new Error("Token not found or access denied");
    }
    if (!token.revokedAt) {
      await ctx.db.patch(args.tokenId, { revokedAt: Date.now() });
    }
    return { success: true };
  },
});

// ─── Internal Token Verification & Ownership-Checked Operations ──────────────

export const verifyTokenHash = internalQuery({
  args: { tokenHash: v.string() },
  handler: async (ctx, args) => {
    const doc = await ctx.db
      .query("mcpTokens")
      .withIndex("by_token_hash", (q) => q.eq("tokenHash", args.tokenHash))
      .first();

    if (!doc || doc.revokedAt !== undefined || (doc.expiresAt !== undefined && doc.expiresAt <= Date.now())) {
      return null;
    }

    if (doc.oauthGrantId) {
      const grant = await ctx.db.get(doc.oauthGrantId);
      if (!grant || grant.revokedAt !== undefined || grant.expiresAt <= Date.now()) return null;
    }

    const user = await ctx.db.get(doc.userId);
    if (!user) return null;

    return {
      tokenId: doc._id,
      userId: doc.userId,
      email: user.email,
      name: user.name ?? null,
      credits: user.credits ?? 25,
    };
  },
});

export const touchToken = internalMutation({
  args: { tokenId: v.id("mcpTokens") },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.tokenId, { lastUsedAt: Date.now() });
  },
});

export const getOwnedJob = internalQuery({
  args: {
    userId: v.id("users"),
    applicationId: v.id("jobApplications"),
  },
  handler: async (ctx, args) => {
    const app = await ctx.db.get(args.applicationId);
    if (!app || app.userId !== args.userId) {
      return null;
    }

    let resumeVersion: Doc<"resumeVersions"> | null = null;
    if (app.resumeVersionId) {
      const rv = await ctx.db.get(app.resumeVersionId);
      if (rv && rv.userId === args.userId) resumeVersion = rv;
    }
    if (!resumeVersion && app.jobDescriptionId) {
      const rv = await ctx.db
        .query("resumeVersions")
        .withIndex("by_job_description", (q) =>
          q.eq("jobDescriptionId", app.jobDescriptionId!)
        )
        .first();
      if (rv && rv.userId === args.userId) resumeVersion = rv;
    }

    let jobDescription: Doc<"jobDescriptions"> | null = null;
    if (app.jobDescriptionId) {
      const jd = await ctx.db.get(app.jobDescriptionId);
      if (jd && jd.userId === args.userId) jobDescription = jd;
    }

    return {
      ...app,
      resumeVersion: resumeVersion
        ? {
            _id: resumeVersion._id,
            name: resumeVersion.name,
            matchScore: resumeVersion.matchScore ?? null,
            updatedAt: resumeVersion.updatedAt,
          }
        : null,
      jobDescription: jobDescription
        ? {
            _id: jobDescription._id,
            description: jobDescription.description,
            requirements: jobDescription.requirements,
            responsibilities: jobDescription.responsibilities,
            extractedSkills: jobDescription.extractedSkills,
          }
        : null,
    };
  },
});

const stageValidator = v.union(
  v.literal("saved"),
  v.literal("applied"),
  v.literal("interviewing"),
  v.literal("offered"),
  v.literal("rejected"),
  v.literal("archived")
);

export const updateOwnedJobStage = internalMutation({
  args: {
    userId: v.id("users"),
    applicationId: v.id("jobApplications"),
    stage: stageValidator,
  },
  handler: async (ctx, args) => {
    const app = await ctx.db.get(args.applicationId);
    if (!app || app.userId !== args.userId) {
      throw new Error("Job application not found or access denied");
    }

    const patch: {
      stage: "saved" | "applied" | "interviewing" | "offered" | "rejected" | "archived";
      appliedAt?: number | null;
      updatedAt: number;
    } = {
      stage: args.stage,
      updatedAt: Date.now(),
    };

    if (args.stage === "applied" && !app.appliedAt) {
      patch.appliedAt = Date.now();
    }

    await ctx.db.patch(args.applicationId, patch);
    return args.applicationId;
  },
});

export const updateOwnedJob = internalMutation({
  args: {
    userId: v.id("users"),
    applicationId: v.id("jobApplications"),
    company: v.optional(v.string()),
    title: v.optional(v.string()),
    stage: v.optional(stageValidator),
    jobUrl: v.optional(v.union(v.string(), v.null())),
    location: v.optional(v.union(v.string(), v.null())),
    salary: v.optional(v.union(v.string(), v.null())),
    notes: v.optional(v.union(v.string(), v.null())),
    description: v.optional(v.union(v.string(), v.null())),
    tags: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    const { userId, applicationId, ...fields } = args;
    const app = await ctx.db.get(applicationId);
    if (!app || app.userId !== userId) {
      throw new Error("Job application not found or access denied");
    }

    const patch: Record<string, unknown> = {
      ...fields,
      updatedAt: Date.now(),
    };

    if (fields.stage === "applied" && !app.appliedAt) {
      patch.appliedAt = Date.now();
    }

    await ctx.db.patch(applicationId, patch);
    return applicationId;
  },
});

export const deleteOwnedJob = internalMutation({
  args: {
    userId: v.id("users"),
    applicationId: v.id("jobApplications"),
  },
  handler: async (ctx, args) => {
    const app = await ctx.db.get(args.applicationId);
    if (!app || app.userId !== args.userId) {
      throw new Error("Job application not found or access denied");
    }
    await ctx.db.delete(args.applicationId);
    return true;
  },
});

export const getOwnedResume = internalQuery({
  args: {
    userId: v.id("users"),
    resumeId: v.id("resumeVersions"),
  },
  handler: async (ctx, args) => {
    const resume = await ctx.db.get(args.resumeId);
    if (!resume || resume.userId !== args.userId) {
      return null;
    }
    return resume;
  },
});

const ALLOWED_SECTIONS = new Set([
  "personalInfo",
  "summary",
  "experience",
  "education",
  "skills",
  "projects",
  "certifications",
  "achievements",
]);

export const updateOwnedResumeSection = internalMutation({
  args: {
    userId: v.id("users"),
    resumeId: v.id("resumeVersions"),
    section: v.string(),
    data: v.any(),
  },
  handler: async (ctx, args) => {
    if (!ALLOWED_SECTIONS.has(args.section)) {
      throw new Error(`Invalid resume section: ${args.section}`);
    }
    const resume = await ctx.db.get(args.resumeId);
    if (!resume || resume.userId !== args.userId) {
      throw new Error("Resume not found or access denied");
    }

    await ctx.db.patch(args.resumeId, {
      [args.section]: args.data,
      updatedAt: Date.now(),
    });
    return args.resumeId;
  },
});

export const assertJobAndMasterOwnership = internalQuery({
  args: {
    userId: v.id("users"),
    applicationId: v.id("jobApplications"),
    masterResumeId: v.id("resumeVersions"),
  },
  handler: async (ctx, args): Promise<{ ok: boolean; error?: string }> => {
    const app = await ctx.db.get(args.applicationId);
    if (!app || app.userId !== args.userId) {
      return { ok: false, error: "Job application not found or access denied" };
    }
    const master = await ctx.db.get(args.masterResumeId);
    if (!master || master.userId !== args.userId) {
      return { ok: false, error: "Master resume not found or access denied" };
    }
    return { ok: true };
  },
});
