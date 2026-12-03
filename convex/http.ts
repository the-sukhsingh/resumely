import { httpRouter } from "convex/server";
import { httpAction, ActionCtx } from "./_generated/server";
import { api, internal } from "./_generated/api";
import { Id } from "./_generated/dataModel";

const http = httpRouter();

type VerifiedAuth = {
  tokenId: Id<"mcpTokens">;
  userId: Id<"users">;
  email: string;
  name: string | null;
  credits: number;
};

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function errorResponse(message: string, status: number): Response {
  return jsonResponse({ error: message }, status);
}

async function sha256Hex(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function authenticateRequest(
  ctx: ActionCtx,
  req: Request
): Promise<VerifiedAuth | Response> {
  const authHeader = req.headers.get("Authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return errorResponse(
      "Missing or invalid Authorization header. Expected 'Authorization: Bearer rsm_live_...'.",
      401
    );
  }

  const rawToken = authHeader.slice(7).trim();
  if ((!rawToken.startsWith("rsm_live_") && !rawToken.startsWith("rsm_oauth_")) || rawToken.length < 32 || rawToken.length > 256) {
    return errorResponse("Invalid API key format.", 401);
  }

  const tokenHash = await sha256Hex(rawToken);
  const verified = await ctx.runQuery(internal.mcpTokens.verifyTokenHash, {
    tokenHash,
  });

  if (!verified) {
    return errorResponse(
      "API key is invalid or has been revoked. Generate a new key in Resumely.",
      401
    );
  }

  await ctx.runMutation(internal.mcpTokens.touchToken, {
    tokenId: verified.tokenId,
  });

  return verified;
}

async function parseJsonBody(req: Request): Promise<Record<string, unknown> | Response> {
  try {
    const body = await req.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return errorResponse("Request body must be a JSON object.", 400);
    }
    return body as Record<string, unknown>;
  } catch {
    return errorResponse("Invalid JSON request body.", 400);
  }
}

const VALID_STAGES = new Set([
  "saved",
  "applied",
  "interviewing",
  "offered",
  "rejected",
  "archived",
]);

type Stage = "saved" | "applied" | "interviewing" | "offered" | "rejected" | "archived";

// ─── Auth Check ───────────────────────────────────────────────────────────────

http.route({
  path: "/mcp/me",
  method: "GET",
  handler: httpAction(async (ctx, req) => {
    const auth = await authenticateRequest(ctx, req);
    if (auth instanceof Response) return auth;

    return jsonResponse({
      userId: auth.userId,
      email: auth.email,
      name: auth.name,
      credits: auth.credits,
    });
  }),
});

// ─── Jobs ─────────────────────────────────────────────────────────────────────

http.route({
  path: "/mcp/jobs",
  method: "GET",
  handler: httpAction(async (ctx, req) => {
    const auth = await authenticateRequest(ctx, req);
    if (auth instanceof Response) return auth;

    const url = new URL(req.url);
    const stageParam = url.searchParams.get("stage");

    if (stageParam && !VALID_STAGES.has(stageParam)) {
      return errorResponse(
        `Invalid stage "${stageParam}". Must be one of: saved, applied, interviewing, offered, rejected, archived.`,
        400
      );
    }

    const jobs = await ctx.runQuery(api.jobTracker.getJobApplications, {
      userId: auth.userId,
      ...(stageParam ? { stage: stageParam as Stage } : {}),
    });

    return jsonResponse({ jobs });
  }),
});

http.route({
  path: "/mcp/jobs/get",
  method: "GET",
  handler: httpAction(async (ctx, req) => {
    const auth = await authenticateRequest(ctx, req);
    if (auth instanceof Response) return auth;

    const url = new URL(req.url);
    const id = url.searchParams.get("id");
    if (!id) return errorResponse("Missing 'id' query parameter.", 400);

    try {
      const job = await ctx.runQuery(internal.mcpTokens.getOwnedJob, {
        userId: auth.userId,
        applicationId: id as Id<"jobApplications">,
      });
      if (!job) return errorResponse("Job application not found.", 404);
      return jsonResponse({ job });
    } catch {
      return errorResponse("Invalid job ID or job not found.", 404);
    }
  }),
});

http.route({
  path: "/mcp/jobs/create",
  method: "POST",
  handler: httpAction(async (ctx, req) => {
    const auth = await authenticateRequest(ctx, req);
    if (auth instanceof Response) return auth;

    const body = await parseJsonBody(req);
    if (body instanceof Response) return body;

    const company = typeof body.company === "string" ? body.company.trim() : "";
    const title = typeof body.title === "string" ? body.title.trim() : "";
    if (!company || !title) {
      return errorResponse("'company' and 'title' are required.", 400);
    }

    const stage = typeof body.stage === "string" ? body.stage : "saved";
    if (!VALID_STAGES.has(stage)) {
      return errorResponse(`Invalid stage "${stage}".`, 400);
    }

    const id = await ctx.runMutation(api.jobTracker.createJobApplication, {
      userId: auth.userId,
      company,
      title,
      stage: stage as Stage,
      ...(typeof body.jobUrl === "string" ? { jobUrl: body.jobUrl } : {}),
      ...(typeof body.location === "string" ? { location: body.location } : {}),
      ...(typeof body.salary === "string" ? { salary: body.salary } : {}),
      ...(typeof body.notes === "string" ? { notes: body.notes } : {}),
      ...(typeof body.description === "string" ? { description: body.description } : {}),
      ...(Array.isArray(body.tags)
        ? { tags: body.tags.filter((t): t is string => typeof t === "string") }
        : {}),
    });

    return jsonResponse({ id, company, title, stage }, 201);
  }),
});

http.route({
  path: "/mcp/jobs/from-url",
  method: "POST",
  handler: httpAction(async (ctx, req) => {
    const auth = await authenticateRequest(ctx, req);
    if (auth instanceof Response) return auth;

    const body = await parseJsonBody(req);
    if (body instanceof Response) return body;

    const url = typeof body.url === "string" ? body.url.trim() : "";
    if (!url) return errorResponse("'url' is required.", 400);

    const stage = typeof body.stage === "string" ? body.stage : "saved";
    if (!VALID_STAGES.has(stage)) {
      return errorResponse(`Invalid stage "${stage}".`, 400);
    }

    try {
      const result = await ctx.runAction(api.jobTracker.extractJobFromUrl, {
        userId: auth.userId,
        url,
        stage: stage as Stage,
      });
      return jsonResponse(result, 201);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      return errorResponse(msg, 400);
    }
  }),
});

http.route({
  path: "/mcp/jobs/update-stage",
  method: "POST",
  handler: httpAction(async (ctx, req) => {
    const auth = await authenticateRequest(ctx, req);
    if (auth instanceof Response) return auth;

    const body = await parseJsonBody(req);
    if (body instanceof Response) return body;

    const jobId = typeof body.jobId === "string" ? body.jobId : "";
    const stage = typeof body.stage === "string" ? body.stage : "";
    if (!jobId || !VALID_STAGES.has(stage)) {
      return errorResponse("'jobId' and valid 'stage' are required.", 400);
    }

    try {
      await ctx.runMutation(internal.mcpTokens.updateOwnedJobStage, {
        userId: auth.userId,
        applicationId: jobId as Id<"jobApplications">,
        stage: stage as Stage,
      });
      return jsonResponse({ success: true, jobId, stage });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      return errorResponse(msg, 404);
    }
  }),
});

http.route({
  path: "/mcp/jobs/update",
  method: "POST",
  handler: httpAction(async (ctx, req) => {
    const auth = await authenticateRequest(ctx, req);
    if (auth instanceof Response) return auth;

    const body = await parseJsonBody(req);
    if (body instanceof Response) return body;

    const jobId = typeof body.jobId === "string" ? body.jobId : "";
    if (!jobId) return errorResponse("'jobId' is required.", 400);

    if (body.stage !== undefined && (typeof body.stage !== "string" || !VALID_STAGES.has(body.stage))) {
      return errorResponse(`Invalid stage "${String(body.stage)}".`, 400);
    }

    try {
      await ctx.runMutation(internal.mcpTokens.updateOwnedJob, {
        userId: auth.userId,
        applicationId: jobId as Id<"jobApplications">,
        ...(typeof body.company === "string" ? { company: body.company } : {}),
        ...(typeof body.title === "string" ? { title: body.title } : {}),
        ...(typeof body.stage === "string" ? { stage: body.stage as Stage } : {}),
        ...(body.jobUrl === null || typeof body.jobUrl === "string" ? { jobUrl: body.jobUrl } : {}),
        ...(body.location === null || typeof body.location === "string" ? { location: body.location } : {}),
        ...(body.salary === null || typeof body.salary === "string" ? { salary: body.salary } : {}),
        ...(body.notes === null || typeof body.notes === "string" ? { notes: body.notes } : {}),
        ...(body.description === null || typeof body.description === "string" ? { description: body.description } : {}),
        ...(Array.isArray(body.tags)
          ? { tags: body.tags.filter((t): t is string => typeof t === "string") }
          : {}),
      });
      return jsonResponse({ success: true, jobId });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      return errorResponse(msg, 404);
    }
  }),
});

http.route({
  path: "/mcp/jobs/delete",
  method: "POST",
  handler: httpAction(async (ctx, req) => {
    const auth = await authenticateRequest(ctx, req);
    if (auth instanceof Response) return auth;

    const body = await parseJsonBody(req);
    if (body instanceof Response) return body;

    const jobId = typeof body.jobId === "string" ? body.jobId : "";
    if (!jobId) return errorResponse("'jobId' is required.", 400);

    try {
      await ctx.runMutation(internal.mcpTokens.deleteOwnedJob, {
        userId: auth.userId,
        applicationId: jobId as Id<"jobApplications">,
      });
      return jsonResponse({ success: true, jobId });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      return errorResponse(msg, 404);
    }
  }),
});

// ─── Resumes ──────────────────────────────────────────────────────────────────

http.route({
  path: "/mcp/resumes",
  method: "GET",
  handler: httpAction(async (ctx, req) => {
    const auth = await authenticateRequest(ctx, req);
    if (auth instanceof Response) return auth;

    const resumes = await ctx.runQuery(api.resumeVersions.getResumeVersionsByUser, {
      userId: auth.userId,
    });

    return jsonResponse({ resumes });
  }),
});

http.route({
  path: "/mcp/resumes/master",
  method: "GET",
  handler: httpAction(async (ctx, req) => {
    const auth = await authenticateRequest(ctx, req);
    if (auth instanceof Response) return auth;

    const resume = await ctx.runQuery(api.masterResumes.getMasterResumeByUser, {
      userId: auth.userId,
    });

    if (!resume) return errorResponse("No master resume found.", 404);
    return jsonResponse({ resume });
  }),
});

http.route({
  path: "/mcp/resumes/get",
  method: "GET",
  handler: httpAction(async (ctx, req) => {
    const auth = await authenticateRequest(ctx, req);
    if (auth instanceof Response) return auth;

    const url = new URL(req.url);
    const id = url.searchParams.get("id");
    if (!id) return errorResponse("Missing 'id' query parameter.", 400);

    try {
      const resume = await ctx.runQuery(internal.mcpTokens.getOwnedResume, {
        userId: auth.userId,
        resumeId: id as Id<"resumeVersions">,
      });
      if (!resume) return errorResponse("Resume not found.", 404);
      return jsonResponse({ resume });
    } catch {
      return errorResponse("Invalid resume ID or resume not found.", 404);
    }
  }),
});

http.route({
  path: "/mcp/resumes/update-section",
  method: "POST",
  handler: httpAction(async (ctx, req) => {
    const auth = await authenticateRequest(ctx, req);
    if (auth instanceof Response) return auth;

    const body = await parseJsonBody(req);
    if (body instanceof Response) return body;

    const resumeId = typeof body.resumeId === "string" ? body.resumeId : "";
    const section = typeof body.section === "string" ? body.section : "";
    if (!resumeId || !section || body.data === undefined) {
      return errorResponse("'resumeId', 'section', and 'data' are required.", 400);
    }

    try {
      await ctx.runMutation(internal.mcpTokens.updateOwnedResumeSection, {
        userId: auth.userId,
        resumeId: resumeId as Id<"resumeVersions">,
        section,
        data: body.data,
      });
      return jsonResponse({ success: true, resumeId, section });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      return errorResponse(msg, 400);
    }
  }),
});

http.route({
  path: "/mcp/resumes/tailor",
  method: "POST",
  handler: httpAction(async (ctx, req) => {
    const auth = await authenticateRequest(ctx, req);
    if (auth instanceof Response) return auth;

    const body = await parseJsonBody(req);
    if (body instanceof Response) return body;

    const applicationId = typeof body.applicationId === "string" ? body.applicationId : "";
    let masterResumeId = typeof body.masterResumeId === "string" ? body.masterResumeId : "";

    if (!applicationId) {
      return errorResponse("'applicationId' is required.", 400);
    }

    if (!masterResumeId) {
      const master = await ctx.runQuery(api.masterResumes.getMasterResumeByUser, {
        userId: auth.userId,
      });
      if (!master) {
        return errorResponse("No master resume found. Upload a master resume first.", 404);
      }
      masterResumeId = master._id;
    }

    const ownership = await ctx.runQuery(internal.mcpTokens.assertJobAndMasterOwnership, {
      userId: auth.userId,
      applicationId: applicationId as Id<"jobApplications">,
      masterResumeId: masterResumeId as Id<"resumeVersions">,
    });

    if (!ownership.ok) {
      return errorResponse(ownership.error ?? "Access denied", 403);
    }

    try {
      const result = await ctx.runAction(api.jobTracker.tailorResumeForJob, {
        applicationId: applicationId as Id<"jobApplications">,
        masterResumeId: masterResumeId as Id<"resumeVersions">,
      });
      return jsonResponse(result, 201);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      return errorResponse(msg, 400);
    }
  }),
});

export default http;
