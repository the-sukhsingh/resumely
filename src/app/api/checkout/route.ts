import { auth } from '@/auth';
import DodoPayments from 'dodopayments';
import { createCheckoutHandler } from '@/server/checkout';

export const POST = createCheckoutHandler({
  getSession: auth,
  createSession: async payload => {
    const client = new DodoPayments({
      bearerToken: process.env.DODO_PAYMENTS_API_KEY,
      environment: process.env.DODO_PAYMENTS_ENVIRONMENT === 'live_mode' ? 'live_mode' : 'test_mode',
    });
    return client.checkoutSessions.create(payload);
  },
});
