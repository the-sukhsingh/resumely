import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth, signIn } from "@/auth";
import { oauthStore } from "@/lib/oauth/store";
import { authorizationRedirect, hashToken, newSecret, OAuthError, parseAuthorization } from "@/lib/oauth/protocol";

export const metadata: Metadata = { title: "Connect to Resumely", robots: { index: false, follow: false }, referrer: "no-referrer" };
export const dynamic = "force-dynamic";

export default async function Authorize({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const values = await searchParams;
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) {
    if (Array.isArray(value)) for (const item of value) params.append(key, item);
    else if (value !== undefined) params.set(key, value);
  }
  let request: ReturnType<typeof parseAuthorization>;
  let clientName: string;
  try {
    request = parseAuthorization(params);
    const client = await oauthStore("client", { clientId: request.clientId, redirectUri: request.redirectUri });
    if (!("clientName" in client) || typeof client.clientName !== "string") throw new Error("Invalid client response");
    clientName = client.clientName;
  } catch (error) {
    return <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-6 py-24"><p className="font-mono text-3xl font-medium tracking-tight">re.</p><h1 className="mt-8 text-2xl font-semibold">This connection couldn’t be opened</h1><p className="mt-3 text-sm leading-6 text-muted-foreground">{error instanceof OAuthError ? error.message : "Resumely is unable to connect right now. Please try again shortly."}</p><p className="mt-4 text-sm text-muted-foreground">Return to your AI client and start the connection again.</p><Link href="/" className="mt-8 underline underline-offset-4">Go to Resumely</Link></main>;
  }
  const session = await auth();
  const returnPath = `/oauth/authorize?${params.toString()}`;

  async function login() {
    "use server";
    await signIn("google", { redirectTo: returnPath });
  }

  async function decide(form: FormData) {
    "use server";
    // Re-read the authenticated session on every POST. The email isn't a form field.
    const current = await auth();
    if (!current?.user?.email) redirect(returnPath);
    const checked = parseAuthorization(new URLSearchParams(returnPath.split("?")[1]));
    await oauthStore("client", { clientId: checked.clientId, redirectUri: checked.redirectUri });
    if (form.get("decision") !== "approve") {
      redirect(authorizationRedirect(checked.redirectUri, checked.state, { error: "access_denied", error_description: "The user declined access" }));
    }
    const code = newSecret("rsm_code_");
    await oauthStore("authorize", { clientId: checked.clientId, redirectUri: checked.redirectUri, resource: checked.resource, challenge: checked.challenge, codeHash: hashToken(code), email: current.user.email });
    redirect(authorizationRedirect(checked.redirectUri, checked.state, { code }));
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-lg flex-col justify-center px-6 py-24">
      <Link href="/" aria-label="Resumely home" className="w-fit font-mono text-3xl font-medium tracking-tight">re.</Link>
      <div className="mt-10 rounded-3xl border border-border bg-card p-6 sm:p-8">
        <p className="text-sm text-muted-foreground">Connect your account</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">{session?.user?.email ? "Allow access to Resumely?" : "Sign in to Resumely"}</h1>
        <p className="mt-3 break-words text-sm leading-6 text-muted-foreground"><span className="font-medium text-foreground">{clientName}</span> wants to connect to your Resumely account.</p>
        <div className="mt-6 border-y border-border py-5">
          <h2 className="text-sm font-medium">This connection can</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-muted-foreground">
            <li>Read, add, update, and delete tracked job applications.</li>
            <li>Read and edit your resumes and personal resume details.</li>
            <li>Tailor resumes using your credits and export PDFs.</li>
          </ul>
        </div>
        <p className="mt-4 text-xs leading-5 text-muted-foreground">Return address: <span className="break-all font-mono">{new URL(request.redirectUri).host}</span>. The client name is supplied by the connecting app. Only approve a connection you started.</p>
        {session?.user?.email ? <>
          <p className="mt-6 break-all text-sm text-muted-foreground">Signed in as <span className="font-medium text-foreground">{session.user.email}</span></p>
          <form action={decide} className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
            <button name="decision" value="deny" className="min-h-11 flex-1 rounded-full border border-border px-5 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2">Cancel</button>
            <button name="decision" value="approve" className="min-h-11 flex-1 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2">Approve access</button>
          </form>
          <p className="mt-5 text-xs leading-5 text-muted-foreground">You can revoke access anytime in <Link href="/oauth/connections" className="underline underline-offset-2">connected apps</Link>.</p>
        </> : <form action={login} className="mt-6"><button className="min-h-11 w-full rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2">Continue with Google</button><p className="mt-4 text-xs leading-5 text-muted-foreground">You’ll review and approve access after signing in.</p></form>}
      </div>
    </main>
  );
}
