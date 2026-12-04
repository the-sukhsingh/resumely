/** Public pack details; payment product IDs stay on the server. */
export const CREDIT_PACKS = {
  starter: { name: 'Starter Pack', credits: 100, price: 99, currency: 'INR' },
  active: { name: 'Active Seeker', credits: 400, price: 298, currency: 'INR' },
  pro: { name: 'Pro Scale', credits: 1000, price: 599, currency: 'INR' },
} as const;

export type CreditPackId = keyof typeof CREDIT_PACKS;

export function isCreditPackId(value: unknown): value is CreditPackId {
  return typeof value === 'string' && Object.hasOwn(CREDIT_PACKS, value);
}

export function creditPackPrice(id: CreditPackId) {
  const pack = CREDIT_PACKS[id];
  return new Intl.NumberFormat('en-IN', {
    style: 'currency', currency: pack.currency, maximumFractionDigits: 0,
  }).format(pack.price);
}

export function checkoutPath(id: CreditPackId) {
  return `/checkout?plan=${id}`;
}
