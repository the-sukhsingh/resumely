"use server";

import { auth } from "@/auth";
import { hashToken, newSecret } from "@/lib/oauth/protocol";
import { oauthStore } from "@/lib/oauth/store";

async function accountEmail() {
  const session = await auth();
  if (!session?.user?.email) throw new Error("Sign in to Resumely first");
  return session.user.email;
}

export async function listKeys() {
  const result = await oauthStore("listKeys", { email: await accountEmail() });
  return "keys" in result ? result.keys ?? [] : [];
}

export async function createKey(name: string) {
  const email = await accountEmail();
  if (typeof name !== "string") throw new Error("Invalid key name");
  const token = newSecret("rsm_live_");
  const result = await oauthStore("createKey", { email, name: name.trim().slice(0, 64) || "MCP Key", tokenHash: hashToken(token), tokenPrefix: token.slice(0, 16) + "..." });
  if (!("keyId" in result) || !result.keyId) throw new Error("Key could not be created");
  return { token };
}

export async function revokeKey(tokenId: string) {
  if (typeof tokenId !== "string") throw new Error("Invalid key");
  await oauthStore("revokeKey", { email: await accountEmail(), tokenId });
}
