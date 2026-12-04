import type { CreditPackId } from './credit-packs';

export class CheckoutSignInRequired extends Error {
  constructor() { super('Please log in to continue to payment.'); }
}

export async function requestCheckout(planType: CreditPackId, signal?: AbortSignal) {
  const response = await fetch('/api/checkout', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ planType }),
    signal,
  });
  if (response.status === 401) throw new CheckoutSignInRequired();
  const result = await response.json().catch(() => null);
  if (!response.ok) throw new Error(result?.error || 'Unable to open checkout. Please try again.');
  if (typeof result?.url !== 'string') throw new Error('Checkout is temporarily unavailable. Please try again.');
  const url = new URL(result.url);
  if (url.protocol !== 'https:' || url.username || url.password) {
    throw new Error('Checkout returned an invalid payment link. Please try again.');
  }
  return url.href;
}
