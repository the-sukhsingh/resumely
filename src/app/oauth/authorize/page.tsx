import Link from '@/components/navigation/Link';
import FormSubmitButton from '@/components/custom/form-submit-button';

import { useAuth } from '@/context/AuthContext';

import { useLocation } from '@tanstack/react-router';

import { signIn } from '@/lib/auth-client';

import { decideAuthorization, type getAuthorization } from '@/server/oauth';

import { useState } from 'react';



export default function Authorize({ authorization }: { authorization: Awaited<ReturnType<typeof getAuthorization>> }) {

  const { session } = useAuth();

  const search = useLocation({ select: location => location.searchStr });

  const [error, setError] = useState<string | null>(null);

  const { request, clientName } = authorization;

  if (!request) return <main className="mx-auto min-h-dvh max-w-lg px-6 py-28"><h1 className="text-2xl font-semibold">This connection couldn’t be opened</h1><p className="mt-4">{authorization.error}</p><Link href="/">Go to Resumely</Link></main>;

  async function login() {
    setError(null);
    try { await signIn('google', { redirectTo: `/oauth/authorize${search}` }); }
    catch (e) { setError(e instanceof Error ? e.message : 'Unable to sign in. Try again.'); }
  }

  async function decide(form: FormData) {
    setError(null);

    try { window.location.assign(await decideAuthorization({ data: { search, approve: form.get('decision') === 'approve' } })); }

    catch (e) { setError(e instanceof Error ? e.message : 'Unable to connect. Try again.'); }

  }

  return (

    <main className="mx-auto flex min-h-dvh w-full max-w-lg flex-col justify-center px-6 py-24">

      <Link href="/" aria-label="Resumely home" className="w-fit font-mono text-3xl font-medium tracking-tight">re.</Link>

      {error && <p role="alert">{error}</p>}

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

            <FormSubmitButton name="decision" value="deny" color="neutral" pendingLabel="Canceling…" className="min-h-11 flex-1 rounded-full px-5">Cancel</FormSubmitButton>

            <FormSubmitButton name="decision" value="approve" color="blue" pendingLabel="Approving…" className="min-h-11 flex-1 rounded-full px-5">Approve access</FormSubmitButton>

          </form>

          <p className="mt-5 text-xs leading-5 text-muted-foreground">You can revoke access anytime in <Link href="/oauth/connections" className="underline underline-offset-2">connected apps</Link>.</p>

        </> : <form action={login} className="mt-6"><FormSubmitButton color="blue" pendingLabel="Connecting…" className="min-h-11 w-full rounded-full px-5">Continue with Google</FormSubmitButton><a href={`/reviewer-login?returnTo=${encodeURIComponent(`/oauth/authorize${search}`)}`} className="mt-4 block py-2 text-center text-sm underline underline-offset-4">Reviewer email sign-in</a><p className="mt-4 text-xs leading-5 text-muted-foreground">You’ll review and approve access after signing in.</p></form>}

      </div>

    </main>

  );

}
