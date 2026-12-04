import { CREDIT_PACKS, checkoutPath, isCreditPackId } from '@/lib/credit-packs';

type CheckoutIdentity = { user?: { id?: string; email?: string | null; name?: string | null } } | null;
export type CheckoutPayload = {
  product_cart: { product_id: string; quantity: number }[];
  customer: { email: string; name?: string };
  metadata: Record<string, string>;
  return_url: string;
};

type Dependencies = {
  getSession: () => Promise<CheckoutIdentity>;
  createSession: (payload: CheckoutPayload) => Promise<{ checkout_url?: string | null }>;
  env?: Record<string, string | undefined>;
};

export function createCheckoutHandler({ getSession, createSession, env = process.env }: Dependencies) {
  return async (request: Request) => {
    const session = await getSession();
    if (!session?.user?.id || !session.user.email) {
      return Response.json({ error: 'Please log in to continue to payment.' }, { status: 401 });
    }
    const origin = new URL(request.url).origin;
    if (request.headers.get('origin') && request.headers.get('origin') !== origin) {
      return Response.json({ error: 'Checkout must be started from this website.' }, { status: 403 });
    }
    if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) {
      return Response.json({ error: 'Expected a JSON checkout request.' }, { status: 415 });
    }
    const body = await request.json().catch(() => null);
    const planType: unknown = body?.planType;
    if (!isCreditPackId(planType)) {
      return Response.json({ error: 'Choose a valid credit pack.' }, { status: 400 });
    }
    const productId = { starter: env.STARTER_PLAN, active: env.ACTIVE_PLAN, pro: env.PRO_PLAN }[planType];
    if (!productId || !env.DODO_PAYMENTS_API_KEY) {
      return Response.json({ error: 'Payments are temporarily unavailable. Please try again later.' }, { status: 503 });
    }
    try {
      // Return to the current app, keeping the selected pack. A redirect never grants credits.
      const returnUrl = new URL(checkoutPath(planType), origin);
      returnUrl.searchParams.set('returned', '1');
      const sessionResult = await createSession({
        product_cart: [{ product_id: productId, quantity: 1 }],
        customer: { email: session.user.email, name: session.user.name || undefined },
        metadata: { userId: session.user.id, creditAmount: String(CREDIT_PACKS[planType].credits), planType },
        return_url: returnUrl.href,
      });
      const url = sessionResult.checkout_url ? new URL(sessionResult.checkout_url) : null;
      if (!url || url.protocol !== 'https:' || url.username || url.password) {
        return Response.json({ error: 'Unable to open secure checkout. Please try again.' }, { status: 502 });
      }
      return Response.json({ url: url.href }, { headers: { 'Cache-Control': 'private, no-store' } });
    } catch (error) {
      console.error('Unable to create checkout session:', error instanceof Error ? error.name : 'Unknown error');
      return Response.json({ error: 'Unable to open checkout. Please try again.' }, { status: 502 });
    }
  };
}
