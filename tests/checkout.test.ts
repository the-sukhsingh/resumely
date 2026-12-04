import test from 'node:test';
import assert from 'node:assert/strict';
import { createCheckoutHandler, type CheckoutPayload } from '../src/server/checkout';
import { CREDIT_PACKS, isCreditPackId } from '../src/lib/credit-packs';

const identity = { user: { id: 'verified-user', email: 'buyer@example.invalid', name: 'Buyer' } };
const env = { STARTER_PLAN: 'product-starter', ACTIVE_PLAN: 'product-active', PRO_PLAN: 'product-pro', DODO_PAYMENTS_API_KEY: 'mock-api-key', DODO_PAYMENTS_RETURN_URL: 'https://beta.resumely.tech/resume' };
function fixture(options: { session?: typeof identity | null; env?: Record<string, string>; result?: { checkout_url?: string | null }; failure?: Error } = {}) {
  const calls: CheckoutPayload[] = [];
  const handler = createCheckoutHandler({
    getSession: async () => options.session === undefined ? identity : options.session,
    env: options.env ?? env,
    createSession: async payload => {
      calls.push(payload);
      if (options.failure) throw options.failure;
      return options.result ?? { checkout_url: 'https://checkout.dodopayments.com/session/mock' };
    },
  });
  return { handler, calls };
}
function request(body: unknown, origin = 'https://resumely.tech') {
  return new Request('https://resumely.tech/api/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: origin }, body: JSON.stringify(body) });
}

test('signed-out checkout requires login before inspecting the body or contacting Dodo', async () => {
  const { handler, calls } = fixture({ session: null });
  assert.equal((await handler(new Request('https://resumely.tech/api/checkout', { method: 'POST' }))).status, 401);
  assert.equal(calls.length, 0);
});
test('cross-origin checkout is rejected', async () => {
  const { handler, calls } = fixture();
  assert.equal((await handler(request({ planType: 'active' }, 'https://other.example'))).status, 403);
  assert.equal(calls.length, 0);
});
test('non-JSON checkout is rejected', async () => {
  const { handler, calls } = fixture();
  assert.equal((await handler(new Request('https://resumely.tech/api/checkout', { method: 'POST', body: '{"planType":"active"}' }))).status, 415);
  assert.equal(calls.length, 0);
});
test('malformed JSON receives a validation error', async () => {
  const { handler, calls } = fixture();
  assert.equal((await handler(new Request('https://resumely.tech/api/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{' }))).status, 400);
  assert.equal(calls.length, 0);
});
for (const planType of [undefined, null, 'free', 'unknown', '__proto__', 'constructor', ['active']]) {
  test(`invalid pack ${JSON.stringify(planType)} never starts payment`, async () => {
    const { handler, calls } = fixture();
    assert.equal((await handler(request({ planType }))).status, 400);
    assert.equal(calls.length, 0);
  });
}
for (const planType of ['starter', 'active', 'pro'] as const) {
  test(`${planType} maps to its server product and authenticated owner`, async () => {
    const { handler, calls } = fixture();
    const response = await handler(request({ planType, userId: 'attacker', creditAmount: 999999, productId: 'untrusted-product' }));
    assert.equal(response.status, 200);
    assert.match(response.headers.get('cache-control') || '', /no-store/);
    assert.deepEqual(await response.json(), { url: 'https://checkout.dodopayments.com/session/mock' });
    assert.equal(calls.length, 1);
    assert.deepEqual(calls[0].product_cart, [{ product_id: `product-${planType}`, quantity: 1 }]);
    assert.deepEqual(calls[0].metadata, { userId: identity.user.id, creditAmount: String(CREDIT_PACKS[planType].credits), planType });
    assert.deepEqual(calls[0].customer, { email: identity.user.email, name: identity.user.name });
    assert.equal(calls[0].return_url, `https://resumely.tech/checkout?plan=${planType}&returned=1`);
  });
}
test('missing payment configuration fails without contacting Dodo', async () => {
  const { handler, calls } = fixture({ env: { DODO_PAYMENTS_API_KEY: 'mock-api-key' } });
  assert.equal((await handler(request({ planType: 'active' }))).status, 503);
  assert.equal(calls.length, 0);
});
for (const url of [null, undefined, 'javascript:alert(1)', 'http://checkout.example/session']) {
  test(`missing or unsafe payment URL ${JSON.stringify(url)} is not returned`, async () => {
    const { handler } = fixture({ result: { checkout_url: url } });
    assert.equal((await handler(request({ planType: 'active' }))).status, 502);
  });
}
test('provider failure returns a retryable error without exposing provider details', async () => {
  const { handler } = fixture({ failure: new Error('private-provider-details') });
  const response = await handler(request({ planType: 'pro' }));
  assert.equal(response.status, 502);
  assert.doesNotMatch(await response.text(), /private-provider-details/);
});
test('paid catalog stays distinct from the free signup allowance', () => {
  assert.equal(isCreditPackId('free'), false);
  assert.deepEqual(Object.values(CREDIT_PACKS).map(pack => [pack.credits, pack.price, pack.currency]), [[100, 99, 'INR'], [400, 298, 'INR'], [1000, 599, 'INR']]);
});
