import Link from '@/components/navigation/Link';
import FormSubmitButton from '@/components/custom/form-submit-button';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from '@tanstack/react-router';
import { signIn } from '@/lib/auth-client';
import { disconnectApp, type getConnections } from '@/server/oauth';

export default function Connections({ connections }: { connections: Awaited<ReturnType<typeof getConnections>> }) {
  const { session } = useAuth();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  async function login() {
    setError(null);
    try { await signIn('google', { redirectTo: '/oauth/connections' }); }
    catch (e) { setError(e instanceof Error ? e.message : 'Unable to sign in. Try again.'); }
  }
  async function disconnect(form: FormData) {
    setError(null);
    try {
      await disconnectApp({ data: String(form.get('grantId')) });
      await router.invalidate();
    } catch (e) { setError(e instanceof Error ? e.message : 'Unable to revoke access. Try again.'); }
  }
  return <main className="mx-auto min-h-dvh max-w-xl px-6 py-28">
    <Link href="/" className="font-mono text-3xl font-medium tracking-tight" aria-label="Resumely home">re.</Link>
    <h1 className="mt-10 text-2xl font-semibold tracking-tight">Connected apps</h1>
    <p className="mt-3 text-sm leading-6 text-muted-foreground">Manage which apps can access your jobs and resumes. Revoking access disconnects the app immediately.</p>
    {error && <p role="alert" className="mt-4 text-sm text-destructive">{error}</p>}
    {!session?.user?.email ? <form action={login}><FormSubmitButton color="blue" pendingLabel="Connecting…" className="mt-8 min-h-11 rounded-full px-6">Continue with Google</FormSubmitButton></form> : <>
      <p className="mt-4 break-all text-xs text-muted-foreground">{session.user.email}</p>
      <div className="mt-8 space-y-4">{connections.length ? connections.map(connection => <div key={connection.id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-card p-5">
        <div className="min-w-0"><h2 className="break-words text-sm font-medium">{connection.clientName}</h2><p className="mt-1 text-xs text-muted-foreground">Connected {new Date(connection.createdAt).toLocaleDateString("en-GB", { timeZone: "UTC" })}</p></div>
        <form action={disconnect}><input type="hidden" name="grantId" value={connection.id}/><FormSubmitButton color="rose" pendingLabel="Revoking…" aria-label={`Revoke access for ${connection.clientName}`} className="min-h-11 rounded-full px-4">Revoke access</FormSubmitButton></form>
      </div>) : <p className="rounded-2xl border border-border p-6 text-sm text-muted-foreground">No apps currently have access to your Resumely account.</p>}</div>
    </>}
    <Link href="/mcp" className="mt-8 inline-block text-sm underline underline-offset-4">MCP settings and API keys</Link>
  </main>;
}
