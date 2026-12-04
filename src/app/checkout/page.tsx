import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import Link from '@/components/navigation/Link';
import ColoredButton from '@/components/custom/colored-button';
import { useAuth } from '@/context/AuthContext';
import { signIn } from '@/lib/auth-actions';
import { CREDIT_PACKS, checkoutPath, creditPackPrice, isCreditPackId, type CreditPackId } from '@/lib/credit-packs';
import { CheckoutSignInRequired, requestCheckout } from '@/lib/checkout-client';

export default function CheckoutPage({ selectedPlan, returned = false, status }: {
  selectedPlan?: CreditPackId; returned?: boolean; status?: string;
}) {
  const planId = isCreditPackId(selectedPlan) ? selectedPlan : null;
  const plan = planId ? CREDIT_PACKS[planId] : null;
  const unsuccessful = status === 'failed' || status === 'cancelled' || status === 'expired';
  const { isAuthenticated, isLoading, user } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loginRequired, setLoginRequired] = useState(false);
  const checkoutRequest = useRef<AbortController | null>(null);

  useEffect(() => () => checkoutRequest.current?.abort(), [planId]);

  async function login() {
    if (!planId || busy) return;
    setBusy(true);
    setError(null);
    try {
      const redirectTo = checkoutPath(planId) + (returned ? `&returned=1${unsuccessful ? `&status=${status}` : ''}` : '');
      await signIn('google', { redirectTo });
    } catch {
      setError('Unable to start sign-in. Please try again.');
    } finally { setBusy(false); }
  }

  async function pay() {
    if (!planId || busy || checkoutRequest.current) return;
    const controller = new AbortController();
    checkoutRequest.current = controller;
    setBusy(true);
    setError(null);
    try {
      const url = await requestCheckout(planId, controller.signal);
      if (!controller.signal.aborted) window.location.assign(url);
    } catch (cause) {
      if (!controller.signal.aborted) {
        if (cause instanceof CheckoutSignInRequired) setLoginRequired(true);
        setError(cause instanceof Error ? cause.message : 'Unable to open checkout. Please try again.');
      }
    } finally {
      if (checkoutRequest.current === controller) {
        checkoutRequest.current = null;
        if (!controller.signal.aborted) setBusy(false);
      }
    }
  }

  const needsLogin = !isAuthenticated || loginRequired;
  return <main id="main-content" className="flex min-h-screen items-center justify-center bg-background px-4 pb-16 pt-24 text-foreground">
    <section className="w-full max-w-md rounded-3xl border border-border bg-card p-6 sm:p-8" aria-busy={isLoading || busy}>
      <ShieldCheck aria-hidden="true" className="mb-5 size-7 text-muted-foreground" strokeWidth="1.5" />
      {!plan || !planId ? <>
        <h1 className="text-2xl font-medium tracking-tight">Choose a credit pack</h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">Select a pack from the pricing section to continue.</p>
        <ColoredButton asChild color="blue" className="mt-6 h-11 rounded-full px-5"><Link href="/#pricing">View credit packs</Link></ColoredButton>
      </> : isLoading ? <>
        <h1 className="text-2xl font-medium tracking-tight">Checking your account</h1>
        <p role="status" className="mt-3 text-sm text-muted-foreground">Please wait a moment.</p>
      </> : <>
        <p className="mb-2 text-sm text-muted-foreground">{plan.name} · {plan.credits.toLocaleString('en-IN')} credits</p>
        <h1 className="text-2xl font-medium tracking-tight">
          {needsLogin ? 'Log in to continue' : returned ? unsuccessful ? 'Payment wasn’t completed' : 'Confirming your payment' : 'Ready for your next application?'}
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          {needsLogin ? 'Log in before you buy. We’ll keep this credit pack selected for you.' : returned ? unsuccessful ? 'You can try checkout again when you’re ready.' : 'Your credits will appear in your balance once payment is confirmed.' : 'Continue to Dodo Payments to complete your one-time purchase. Your credits never expire.'}
        </p>
        {!returned && <div className="my-6 flex items-baseline justify-between border-y border-border py-4">
          <span className="text-sm text-muted-foreground">One-time purchase</span>
          <span className="text-2xl font-semibold tracking-tight">{creditPackPrice(planId)}</span>
        </div>}
        {returned && !needsLogin && <p className="mt-5 text-sm">Current balance: <strong>{(user?.credits ?? 25).toLocaleString('en-IN')} credits</strong></p>}
        {error && <p role="alert" className="mt-4 text-sm leading-6 text-destructive">{error}</p>}
        {needsLogin ? <ColoredButton type="button" color="blue" onClick={() => void login()} disabled={busy} className="mt-6 h-11 w-full rounded-full text-sm">
          {busy ? 'Opening sign-in…' : 'Log in with Google'}<ArrowRight aria-hidden="true" className="size-4" />
        </ColoredButton> : !returned || unsuccessful ? <ColoredButton type="button" color="blue" onClick={() => void pay()} disabled={busy} className="mt-6 h-11 w-full rounded-full text-sm">
          {busy ? 'Opening checkout…' : unsuccessful ? 'Try checkout again' : 'Continue to payment'}<ArrowRight aria-hidden="true" className="size-4" />
        </ColoredButton> : <ColoredButton asChild color="blue" className="mt-6 h-11 w-full rounded-full text-sm"><Link href="/resume">Open your resumes</Link></ColoredButton>}
        <Link href="/#pricing" className="mt-5 inline-flex min-h-9 items-center text-sm text-muted-foreground underline underline-offset-4">Back to pricing</Link>
      </>}
    </section>
  </main>;
}
