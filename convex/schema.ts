import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

const settingsValidator = v.optional(
  v.object({
    font: v.string(),
    layout: v.union(v.literal("one-column"), v.literal("two-column")),
    fontSize: v.optional(v.number()),
    lineHeight: v.optional(v.number()),
    sectionSpacing: v.optional(v.number()),
    paragraphSpacing: v.optional(v.number()),
    pageMargin: v.optional(v.union(v.literal("compact"), v.literal("normal"), v.literal("relaxed"), v.number())),
    paperSize: v.optional(v.union(v.literal("letter"), v.literal("a4"), v.literal("LETTER"), v.literal("A4"))),
    primaryColor: v.optional(v.string()),
    accentColor: v.optional(v.string()),
    headingStyle: v.optional(v.string()),
    showUnderline: v.optional(v.boolean()),
  })
);

export default defineSchema({
  reviewerLogin: defineTable({
    email: v.string(), challengeHash: v.string(), codeHash: v.string(),
    sentAt: v.number(), expiresAt: v.number(), attempts: v.number(), consumed: v.boolean(),
    windowStart: v.number(), sendCount: v.number(),
  }).index('by_email', ['email']),
  users: defineTable({
    email: v.string(),
    name: v.optional(v.string()),
    picture: v.optional(v.union(v.string(), v.null())),
    credits: v.optional(v.number()),
    agentRules: v.optional(v.array(v.string())),
    createdAt: v.number(),
  }).index("by_email", ["email"]),

  creditLogs: defineTable({
    userId: v.id("users"),
    amount: v.number(),
    reason: v.string(),
    status: v.string(),
    createdAt: v.number(),
  }).index("by_user", ["userId"]),

  jobDescriptions: defineTable({
    userId: v.id("users"),
    description: v.string(),
    requirements: v.array(v.string()),
    responsibilities: v.array(v.string()),
    extractedSkills: v.array(v.string()),
    extractedKeywords: v.array(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_user", ["userId"]),

  resumeVersions: defineTable({
    userId: v.id("users"),
    isMasterResume: v.boolean(),
    // Only set for tailored versions (isMasterResume === false)
    masterResumeId: v.optional(v.id("resumeVersions")),
    jobDescriptionId: v.optional(v.id("jobDescriptions")),
    name: v.string(),
    personalInfo: v.object({
      name: v.string(),
      email: v.optional(v.union(v.string(), v.null())),
      phone: v.optional(v.union(v.string(), v.null())),
      location: v.optional(v.union(v.string(), v.null())),
      linkedin: v.optional(v.union(v.string(), v.null())),
      github: v.optional(v.union(v.string(), v.null())),
      website: v.optional(v.union(v.string(), v.null())),
    }),
    summary: v.optional(v.union(v.string(), v.null())),
    experience: v.array(
      v.object({
        id: v.string(),
        company: v.string(),
        position: v.string(),
        location: v.optional(v.union(v.string(), v.null())),
        startDate: v.string(),
        endDate: v.optional(v.union(v.string(), v.null())),
        current: v.boolean(),
        bullets: v.array(v.union(v.string(), v.null())),
      })
    ),
    education: v.array(
      v.object({
        id: v.string(),
        institution: v.string(),
        degree: v.string(),
        field: v.optional(v.union(v.string(), v.null())),
        location: v.optional(v.union(v.string(), v.null())),
        startDate: v.optional(v.union(v.string(), v.null())),
        endDate: v.optional(v.union(v.string(), v.null())),
        gpa: v.optional(v.union(v.string(), v.null())),
      })
    ),
    skills: v.array(
      v.object({
        category: v.string(),
        items: v.array(v.union(v.string(), v.null())),
      })
    ),
    projects: v.array(
      v.object({
        id: v.string(),
        name: v.string(),
        description: v.string(),
        technologies: v.array(v.union(v.string(), v.null())),
        link: v.optional(v.union(v.string(), v.null())),
        bullets: v.array(v.union(v.string(), v.null())),
      })
    ),
    certifications: v.optional(
      v.array(
        v.object({
          id: v.string(),
          name: v.string(),
          issuer: v.string(),
          date: v.optional(v.union(v.string(), v.null())),
          link: v.optional(v.union(v.string(), v.null())),
        })
      )
    ),
    achievements: v.optional(
      v.array(
        v.object({
          id: v.string(),
          title: v.string(),
          description: v.string(),
        })
      )
    ),
    matchScore: v.optional(v.union(v.number(), v.null())),
    settings: settingsValidator,
    coverLetter: v.optional(v.union(v.string(), v.null())),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_master_resume", ["masterResumeId"])
    .index("by_job_description", ["jobDescriptionId"])
    .index("by_user_master", ["userId", "isMasterResume"]),

  chatHistory: defineTable({
    userId: v.id("users"),
    resumeVersionId: v.optional(v.id("resumeVersions")),
    role: v.union(v.literal("user"), v.literal("assistant")),
    content: v.string(),
    timestamp: v.number(),
    focusSection: v.optional(v.string()),
    undoSnapshot: v.optional(v.any()),
  })
    .index("by_user", ["userId"])
    .index("by_version", ["resumeVersionId"]),

  feedbacks: defineTable({
    userId: v.id("users"),
    feedback: v.string(),
    time: v.number(),
  }).index("by_user", ["userId"]),

  jobApplications: defineTable({
    userId: v.id("users"),
    company: v.string(),
    title: v.string(),
    stage: v.union(
      v.literal("saved"),        // "Add for later" / Wishlist
      v.literal("applied"),      // Applied
      v.literal("interviewing"), // In interview rounds
      v.literal("offered"),      // Offer received
      v.literal("rejected"),     // Rejected
      v.literal("archived")      // Archived / Withdrawn
    ),
    jobUrl: v.optional(v.union(v.string(), v.null())),
    companyUrl: v.optional(v.union(v.string(), v.null())),
    location: v.optional(v.union(v.string(), v.null())),
    salary: v.optional(v.union(v.string(), v.null())),
    appliedAt: v.optional(v.union(v.number(), v.null())),
    deadline: v.optional(v.union(v.number(), v.null())),
    notes: v.optional(v.union(v.string(), v.null())),
    description: v.optional(v.union(v.string(), v.null())),
    jobDescriptionId: v.optional(v.union(v.id("jobDescriptions"), v.null())),
    resumeVersionId: v.optional(v.union(v.id("resumeVersions"), v.null())),
    tags: v.optional(v.array(v.string())),
    contacts: v.optional(
      v.array(
        v.object({
          name: v.string(),
          role: v.optional(v.union(v.string(), v.null())),
          email: v.optional(v.union(v.string(), v.null())),
          phone: v.optional(v.union(v.string(), v.null())),
        })
      )
    ),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_user_and_stage", ["userId", "stage"])
    .index("by_resume_version", ["resumeVersionId"])
    .index("by_job_description", ["jobDescriptionId"]),

  mcpTokens: defineTable({
    userId: v.id("users"),
    name: v.string(),
    tokenHash: v.string(),
    tokenPrefix: v.string(),
    lastUsedAt: v.optional(v.number()),
    createdAt: v.number(),
    revokedAt: v.optional(v.number()),
    expiresAt: v.optional(v.number()),
    oauthGrantId: v.optional(v.id("oauthGrants")),
  })
    .index("by_user", ["userId"])
    .index("by_token_hash", ["tokenHash"])
    .index("by_user_and_oauthGrantId", ["userId", "oauthGrantId"])
    .index("by_expiresAt", ["expiresAt"]),

  oauthClients: defineTable({
    clientId: v.string(), clientName: v.string(), redirectUris: v.array(v.string()), createdAt: v.number(),
  }).index("by_clientId", ["clientId"]),
  oauthRegistrationLimits: defineTable({
    bucket: v.string(), count: v.number(), windowStart: v.number(),
  }).index("by_bucket", ["bucket"]),
  oauthCodes: defineTable({
    codeHash: v.string(), userId: v.id("users"), clientId: v.string(), redirectUri: v.string(),
    challenge: v.string(), resource: v.string(), expiresAt: v.number(), consumedAt: v.optional(v.number()),
  }).index("by_codeHash", ["codeHash"]).index("by_expiresAt", ["expiresAt"]),
  oauthGrants: defineTable({
    userId: v.id("users"), clientId: v.string(), clientName: v.string(), resource: v.string(),
    createdAt: v.number(), expiresAt: v.number(), revokedAt: v.optional(v.number()),
  }).index("by_userId", ["userId"]).index("by_expiresAt", ["expiresAt"]),
  oauthRefreshTokens: defineTable({
    tokenHash: v.string(), grantId: v.id("oauthGrants"), createdAt: v.number(), expiresAt: v.number(), usedAt: v.optional(v.number()),
  }).index("by_tokenHash", ["tokenHash"]).index("by_expiresAt", ["expiresAt"]),
});
