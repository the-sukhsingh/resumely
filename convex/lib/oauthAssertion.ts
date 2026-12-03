import { z } from "zod";

export async function verifyOAuthAssertion(payload: string, signature: string, secret: string | undefined) {
  if (!secret || secret.length < 32 || payload.length > 20_000 || !/^[a-f0-9]{64}$/.test(signature)) throw new Error("Unauthorized");
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
  const bytes = Uint8Array.from(signature.match(/../g)!, h => parseInt(h, 16));
  if (!await crypto.subtle.verify("HMAC", key, bytes, new TextEncoder().encode(payload))) throw new Error("Unauthorized");
  const assertion = z.object({ operation: z.string(), args: z.record(z.string(), z.unknown()), expiresAt: z.number().finite() }).strict().parse(JSON.parse(payload));
  if (assertion.expiresAt < Date.now() || assertion.expiresAt > Date.now() + 65_000) throw new Error("Expired assertion");
  return assertion;
}
