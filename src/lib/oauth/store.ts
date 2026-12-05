import { createHmac } from "node:crypto";
import { ConvexHttpClient } from "convex/browser";
import { api } from "../../../convex/_generated/api";
import { OAuthError } from "./protocol";

// Only the application server signs these assertions. Browser callers never receive
// the bridge key and cannot choose the identity in an approval assertion.
export async function oauthStore(operation: string, args: Record<string, unknown>) {
  const secret = process.env.OAUTH_BRIDGE_SECRET;
  if (!secret || secret.length < 32) throw new Error("OAUTH_BRIDGE_SECRET must be configured with at least 32 characters");
  const payload = JSON.stringify({ operation, args, expiresAt: Date.now() + 60_000 });
  const signature = createHmac("sha256", secret).update(payload).digest("hex");
  const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);
  const result = await convex.mutation(api.oauth.bridge, { payload, signature });
  if ("error" in result && typeof result.error === 'string') throw new OAuthError(result.error, result.description ?? 'Unable to complete the request');
  return result;
}
