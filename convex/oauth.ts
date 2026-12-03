import { v } from "convex/values";
import { internalMutation, mutation } from "./_generated/server";
import { internal } from "./_generated/api";
import { executeOAuthOperation } from "./lib/oauthStore";
import { verifyOAuthAssertion } from "./lib/oauthAssertion";

export const bridge = mutation({
  args: { payload: v.string(), signature: v.string() },
  handler: async (ctx, { payload, signature }) => {
    const assertion = await verifyOAuthAssertion(payload, signature, process.env.OAUTH_BRIDGE_SECRET);
    return executeOAuthOperation(ctx, assertion.operation, assertion.args);
  },
});

export const pruneExpired = internalMutation({
  args: {},
  handler: async (ctx): Promise<null> => {
    let more = false;
    for (const table of ["oauthCodes", "oauthRefreshTokens", "oauthGrants", "mcpTokens"] as const) {
      // gte excludes legacy API keys, whose optional expiresAt is undefined.
      const expired = await ctx.db.query(table).withIndex("by_expiresAt", q => q.gte("expiresAt", 0).lt("expiresAt", Date.now())).take(200);
      for (const row of expired) await ctx.db.delete(row._id);
      more ||= expired.length === 200;
    }
    if (more) await ctx.scheduler.runAfter(0, internal.oauth.pruneExpired, {});
    return null;
  },
});
