import { createFileRoute } from '@tanstack/react-router';
import { useState, type FormEvent } from 'react';
import { requestReviewerCode } from '@/server/reviewer';
import { signInWithReviewerCode } from '@/lib/auth-actions';
import { REVIEWER_EMAIL, reviewerReturnPath } from '@/lib/reviewer';

export const Route = createFileRoute('/reviewer-login')({
  validateSearch: (search: Record<string, unknown>) => ({ returnTo: reviewerReturnPath(search.returnTo) }),
  head: () => ({ meta: [{ title: 'Reviewer sign-in | Resumely' }, { name: 'robots', content: 'noindex,nofollow' }, { name: 'referrer', content: 'no-referrer' }] }),
  component: ReviewerLogin,
});

function ReviewerLogin() {
  const { returnTo } = Route.useSearch();
  const [challenge, setChallenge] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  async function send() {
    setBusy(true); setError(null);
    try {
      const result = await requestReviewerCode();
      if (result.error || !result.challenge) throw new Error(result.error ?? 'Unable to send a code.');
      setChallenge(result.challenge); setCode(''); setSent(true);
    } catch (e) { setError(e instanceof Error ? e.message : 'Unable to send a code. Please try again.'); }
    finally { setBusy(false); }
  }
  async function verify(event: FormEvent) {
    event.preventDefault(); if (!challenge) return;
    setBusy(true); setError(null);
    try { await signInWithReviewerCode({ email: REVIEWER_EMAIL, challenge, code }, returnTo); }
    catch (e) { setError(e instanceof Error ? e.message : 'Unable to sign in. Please try again.'); setBusy(false); }
  }
  const button = 'min-h-11 w-full rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2';
  return <main className="mx-auto flex min-h-dvh w-full max-w-lg flex-col justify-center px-6 py-24">
    <a href="/" aria-label="Resumely home" className="w-fit font-mono text-3xl font-medium tracking-tight">re.</a>
    <div className="mt-10 rounded-3xl border border-border bg-card p-6 sm:p-8">
      <p className="text-sm text-muted-foreground">Plugin review</p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight">Sign in to the demo account</h1>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">Use a code sent to the OpenAI review inbox. This account contains fictional resumes and jobs for testing.</p>
      <label htmlFor="review-email" className="mt-6 block text-sm font-medium">Reviewer email</label>
      <input id="review-email" type="email" value={REVIEWER_EMAIL} readOnly className="mt-2 min-h-11 w-full rounded-xl border border-border bg-muted/40 px-3 text-sm" />
      {error && <p role="alert" className="mt-4 text-sm text-destructive">{error}</p>}
      {sent && <p role="status" className="mt-4 text-sm text-muted-foreground">Code sent. Check the review inbox. It expires in 10 minutes.</p>}
      {challenge ? <form onSubmit={verify} className="mt-5">
        <label htmlFor="review-code" className="block text-sm font-medium">8-digit sign-in code</label>
        <input id="review-code" name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{8}" maxLength={8} required value={code} onChange={e => setCode(e.target.value.replace(/\D/g, ''))} className="mt-2 min-h-12 w-full rounded-xl border border-border bg-background px-3 font-mono text-lg tracking-[0.25em] focus-visible:outline-2 focus-visible:outline-offset-2" />
        <button disabled={busy || code.length !== 8} className={`${button} mt-5`}>{busy ? 'Signing in…' : 'Sign in'}</button>
        <button type="button" disabled={busy} onClick={send} className="mt-4 min-h-11 w-full rounded-full border border-border px-5 text-sm disabled:opacity-50">Send a new code</button>
      </form> : <button disabled={busy} onClick={send} className={`${button} mt-6`}>{busy ? 'Sending…' : 'Send sign-in code'}</button>}
      <p className="mt-5 text-xs leading-5 text-muted-foreground">Connecting the plugin? After signing in, return to ChatGPT and connect Resumely. If you started from Connect, you’ll return to approve access automatically.</p>
    </div>
    <a href="/support" className="mt-6 w-fit text-sm text-muted-foreground underline underline-offset-4">Need help?</a>
  </main>;
}
