import { createFileRoute } from '@tanstack/react-router';
import CheckoutPage from '@/app/checkout/page';
import { isCreditPackId } from '@/lib/credit-packs';

export const Route = createFileRoute('/checkout')({
  validateSearch: (search: Record<string, unknown>) => ({
    plan: isCreditPackId(search.plan) ? search.plan : undefined,
    returned: search.returned === '1' || search.returned === 1 || search.returned === true ? true : undefined,
    status: typeof search.status === 'string' ? search.status : undefined,
  }),
  head: () => ({ meta: [{ title: 'Secure checkout | Resumely' }, { name: 'robots', content: 'noindex, nofollow' }] }),
  component: CheckoutRoute,
});

function CheckoutRoute() {
  const search = Route.useSearch();
  return <CheckoutPage key={`${search.plan}:${search.returned}:${search.status}`} selectedPlan={search.plan} returned={search.returned} status={search.status} />;
}
