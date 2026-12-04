import { createRoot } from 'react-dom/client';
import CheckoutPage from '../../src/app/checkout/page';
import { isCreditPackId } from '../../src/lib/credit-packs';
import { CheckoutTestAuth } from './checkout-auth';

const query = new URL(location.href).searchParams;
const plan = query.get('plan');
const authenticated = query.get('auth') === '1';
createRoot(document.getElementById('fixture')!).render(
  <CheckoutTestAuth.Provider value={{ isAuthenticated: authenticated, isLoading: false, user: authenticated ? { credits: 25 } : null }}>
    <CheckoutPage selectedPlan={isCreditPackId(plan) ? plan : undefined} returned={query.get('returned') === '1'} status={query.get('status') ?? undefined} />
  </CheckoutTestAuth.Provider>,
);
