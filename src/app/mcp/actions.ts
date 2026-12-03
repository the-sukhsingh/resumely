import { createServerFn } from "@tanstack/react-start";





async function accountEmail() {
  const { auth } = await import("@/auth");
  const session = await auth();
  if (!session?.user?.email) throw new Error("Sign in to Resumely first");
  return session.user.email;
}

export const listKeys = createServerFn({ method: "GET" }).handler(async () => {
  const { oauthStore } = await import("@/lib/oauth/store");
  const result = await oauthStore("listKeys", { email: await accountEmail() });
  return "keys" in result ? result.keys ?? [] : [];
});

export const createKey = createServerFn({ method: "POST" }).validator((name: string) => name).handler(async ({ data: name }) => {
  const { oauthStore } = await import("@/lib/oauth/store");
  const { hashToken, newSecret } = await import("@/lib/oauth/protocol");
  const email = await accountEmail();
  if (typeof name !== "string") throw new Error("Invalid key name");
  const token = newSecret("rsm_live_");
  const result = await oauthStore("createKey", { email, name: name.trim().slice(0, 64) || "MCP Key", tokenHash: hashToken(token), tokenPrefix: token.slice(0, 16) + "..." });
  if (!("keyId" in result) || !result.keyId) throw new Error("Key could not be created");
  return { token };
});

export const revokeKey = createServerFn({ method: "POST" }).validator((id: string) => id).handler(async ({ data: tokenId }) => {
  const { oauthStore } = await import("@/lib/oauth/store");
  if (typeof tokenId !== "string") throw new Error("Invalid key");
  await oauthStore("revokeKey", { email: await accountEmail(), tokenId });
});
