import type { Metadata } from "next";
import Link from "next/link";
import { revalidatePath } from "next/cache";
import { auth, signIn } from "@/auth";
import { oauthStore } from "@/lib/oauth/store";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Connected apps", robots: { index: false, follow: false } };

export default async function Connections() {
  const session = await auth();
  async function login() {
    "use server";
    await signIn("google", { redirectTo: "/oauth/connections" });
  }
  async function disconnect(form: FormData) {
    "use server";
    const current = await auth();
    if (!current?.user?.email) throw new Error("Sign in to Resumely first");
    await oauthStore("disconnect", { email: current.user.email, grantId: form.get("grantId") });
    revalidatePath("/oauth/connections");
  }
  const result = session?.user?.email ? await oauthStore("connections", { email: session.user.email }) : null;
  const connections = result && "connections" in result ? result.connections ?? [] : [];
  return <main className="mx-auto min-h-dvh max-w-xl px-6 py-28">
    <Link href="/" className="font-mono text-3xl font-medium tracking-tight" aria-label="Resumely home">re.</Link>
    <h1 className="mt-10 text-2xl font-semibold tracking-tight">Connected apps</h1>
    <p className="mt-3 text-sm leading-6 text-muted-foreground">Manage which apps can access your jobs and resumes. Revoking access disconnects the app immediately.</p>
    {!session?.user?.email ? <form action={login}><button className="mt-8 min-h-11 rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground">Continue with Google</button></form> : <>
      <p className="mt-4 break-all text-xs text-muted-foreground">{session.user.email}</p>
      <div className="mt-8 space-y-4">{connections.length ? connections.map(connection => <div key={connection.id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-card p-5">
        <div className="min-w-0"><h2 className="break-words text-sm font-medium">{connection.clientName}</h2><p className="mt-1 text-xs text-muted-foreground">Connected {new Date(connection.createdAt).toLocaleDateString("en-GB", { timeZone: "UTC" })}</p></div>
        <form action={disconnect}><input type="hidden" name="grantId" value={connection.id}/><button className="min-h-11 rounded-full border border-border px-4 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2">Revoke access</button></form>
      </div>) : <p className="rounded-2xl border border-border p-6 text-sm text-muted-foreground">No apps currently have access to your Resumely account.</p>}</div>
    </>}
    <Link href="/mcp" className="mt-8 inline-block text-sm underline underline-offset-4">MCP settings and API keys</Link>
  </main>;
}
