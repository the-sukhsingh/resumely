import { build } from 'esbuild';
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { readFile, readdir, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const baseUrl = process.env.BROWSER_BASE_URL || 'http://127.0.0.1:3000';
await mkdir('artifacts', { recursive: true });
await build({
  entryPoints: ['tests/fixtures/checkout-page.tsx'], bundle: true, platform: 'browser', format: 'esm', jsx: 'automatic',
  outfile: 'artifacts/local-checkout-fixture.mjs',
  alias: {
    '@/context/AuthContext': fileURLToPath(new URL('../tests/fixtures/checkout-auth.tsx', import.meta.url)),
    '@/components/navigation/Link': fileURLToPath(new URL('../tests/fixtures/checkout-link.tsx', import.meta.url)),
  },
});
const bundle = await readFile('artifacts/local-checkout-fixture.mjs', 'utf8');
const stylesheet = (await readdir('dist/client/assets')).find(file => /^globals-.*\.css$/.test(file));
assert.ok(stylesheet);
const fixtureUrl = (plan, extras = '') => `${baseUrl}/__test/checkout?plan=${plan}&auth=1${extras}`;
const hostedUrl = 'https://checkout.dodopayments.com/session/browser-mock';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
async function pageWithFixture() {
  const page = await browser.newPage();
  await page.route(url => url.origin === new URL(baseUrl).origin && url.pathname === '/__test/checkout-fixture.mjs', route => route.fulfill({ contentType: 'text/javascript', body: bundle }));
  await page.route(url => url.origin === new URL(baseUrl).origin && url.pathname === '/__test/checkout', route => route.fulfill({
    contentType: 'text/html', body: `<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/assets/${stylesheet}"></head><body><div id="fixture"></div><script type="module" src="/__test/checkout-fixture.mjs"></script></body></html>`,
  }));
  // The fixture replaces only auth/profile data, avoiding real users or Convex writes.
  // Every hosted checkout navigation is intercepted: these tests cannot make a charge.
  await page.route('https://checkout.dodopayments.com/**', route => route.fulfill({ contentType: 'text/html', body: '<h1>Mock hosted checkout</h1>' }));
  return page;
}

try {
  const page = await pageWithFixture();
  const requests = [];
  await page.route(`${baseUrl}/api/checkout`, async route => {
    requests.push(route.request().postDataJSON());
    await route.fulfill({ json: { url: hostedUrl } });
  });
  await page.goto(baseUrl, { waitUntil: 'networkidle' });
  const pricing = page.locator('#pricing');
  assert.equal(await pricing.getByRole('link', { name: 'Get Starter Pack' }).getAttribute('href'), '/checkout?plan=starter');
  assert.equal(await pricing.getByRole('link', { name: 'Get Active Seeker' }).getAttribute('href'), '/checkout?plan=active');
  assert.equal(await pricing.getByRole('link', { name: 'Get Pro Scale' }).getAttribute('href'), '/checkout?plan=pro');
  assert.equal(await pricing.getByRole('link', { name: 'Start free' }).getAttribute('href'), '/auth');
  assert.ok((await pricing.textContent()).includes('₹99'));
  assert.ok((await pricing.textContent()).includes('₹298'));
  assert.ok((await pricing.textContent()).includes('₹599'));
  await pricing.getByRole('link', { name: 'Get Active Seeker' }).click();
  await page.waitForURL('**/checkout?plan=active');
  await page.getByRole('heading', { name: 'Log in to continue' }).waitFor();
  assert.equal(requests.length, 0, 'Signed-out visitors must not start checkout');
  await page.screenshot({ path: 'artifacts/local-checkout-login.png' });
  let callbackUrl;
  await page.route(`${baseUrl}/api/auth/csrf`, route => route.fulfill({ json: { csrfToken: 'checkout-test' } }));
  await page.route(`${baseUrl}/api/auth/signin/google`, route => {
    callbackUrl = new URLSearchParams(route.request().postData()).get('callbackUrl');
    return route.fulfill({ json: { url: fixtureUrl('active') } });
  });
  await page.getByRole('button', { name: 'Log in with Google' }).click();
  await page.waitForURL(fixtureUrl('active'));
  assert.equal(callbackUrl, `${baseUrl}/checkout?plan=active`);
  await page.getByRole('button', { name: 'Continue to payment' }).waitFor();
  assert.ok((await page.locator('main').textContent()).includes('400 credits'));
  assert.ok((await page.locator('main').textContent()).includes('₹298'));
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: 'artifacts/local-checkout-active.png' });
  await page.getByRole('button', { name: 'Continue to payment' }).click();
  await page.waitForURL(hostedUrl);
  assert.deepEqual(requests, [{ planType: 'active' }]);
  await page.close();

  for (const plan of ['starter', 'pro']) {
    const page = await pageWithFixture();
    const requests = [];
    await page.route(`${baseUrl}/api/checkout`, route => {
      requests.push(route.request().postDataJSON());
      return route.fulfill({ json: { url: hostedUrl } });
    });
    await page.goto(fixtureUrl(plan));
    await page.getByRole('button', { name: 'Continue to payment' }).click();
    await page.waitForURL(hostedUrl);
    assert.deepEqual(requests, [{ planType: plan }]);
    await page.close();
  }
  const retry = await pageWithFixture();
  let attempts = 0;
  await retry.route(`${baseUrl}/api/checkout`, route => {
    attempts++;
    return route.fulfill(attempts === 1 ? { status: 502, json: { error: 'Checkout is temporarily unavailable.' } } : { json: { url: hostedUrl } });
  });
  await retry.goto(fixtureUrl('pro'));
  await retry.getByRole('button', { name: 'Continue to payment' }).click();
  await retry.getByRole('alert').filter({ hasText: 'Checkout is temporarily unavailable.' }).waitFor();
  assert.equal(await retry.getByRole('button', { name: 'Continue to payment' }).isEnabled(), true);
  await retry.getByRole('button', { name: 'Continue to payment' }).click();
  await retry.waitForURL(hostedUrl);
  assert.equal(attempts, 2);
  await retry.close();

  const expired = await pageWithFixture();
  await expired.route(`${baseUrl}/api/checkout`, route => route.fulfill({ status: 401, json: { error: 'Unauthorized' } }));
  await expired.goto(fixtureUrl('active'));
  await expired.getByRole('button', { name: 'Continue to payment' }).click();
  await expired.getByRole('heading', { name: 'Log in to continue' }).waitFor();
  assert.equal(await expired.getByRole('button', { name: 'Log in with Google' }).isEnabled(), true);
  await expired.close();

  const duplicate = await pageWithFixture();
  let duplicateRequests = 0;
  await duplicate.route(`${baseUrl}/api/checkout`, async route => {
    duplicateRequests++;
    await new Promise(resolve => setTimeout(resolve, 250));
    await route.fulfill({ json: { url: hostedUrl } });
  });
  await duplicate.goto(fixtureUrl('active'));
  await duplicate.getByRole('button', { name: 'Continue to payment' }).evaluate(element => { element.click(); element.click(); });
  await duplicate.waitForURL(hostedUrl);
  assert.equal(duplicateRequests, 1);
  await duplicate.close();

  const returned = await pageWithFixture();
  let returnRequests = 0;
  await returned.route(`${baseUrl}/api/checkout`, route => { returnRequests++; return route.fulfill({ json: { url: hostedUrl } }); });
  await returned.goto(fixtureUrl('active', '&returned=1&status=succeeded&creditAmount=999999'));
  await returned.getByRole('heading', { name: 'Confirming your payment' }).waitFor();
  assert.ok((await returned.locator('main').textContent()).includes('25 credits'));
  assert.equal(await returned.getByRole('button', { name: 'Continue to payment' }).count(), 0);
  assert.equal(returnRequests, 0, 'A payment return must not buy again or grant credits');
  await returned.goto(`${baseUrl}/checkout?plan=constructor`);
  await returned.getByRole('heading', { name: 'Choose a credit pack' }).waitFor();
  await returned.close();

  const protectedResponse = await fetch(`${baseUrl}/api/checkout`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ planType: 'active' }) });
  assert.equal(protectedResponse.status, 401);
  for (const colorScheme of ['light', 'dark']) {
    const page = await browser.newPage({ colorScheme, viewport: { width: 320, height: 823 } });
    await page.goto(`${baseUrl}/checkout?plan=pro`, { waitUntil: 'networkidle' });
    await page.getByRole('heading', { name: 'Log in to continue' }).waitFor();
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
    await page.addScriptTag({ path: fileURLToPath(import.meta.resolve('axe-core/axe.min.js')) });
    const violations = await page.evaluate(async () => (await window.axe.run(document, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] },
    })).violations.map(({ id, impact, nodes }) => ({ id, impact, nodes: nodes.map(node => node.html) })));
    assert.deepEqual(violations, [], `Checkout accessibility in ${colorScheme} theme`);
    await page.screenshot({ path: `artifacts/local-checkout-${colorScheme}-mobile.png` });
    await page.close();
  }
  console.log('Passed: pricing links, login first, preserved pack, all pack checkout payloads, hosted redirect, retry, expired session, duplicate prevention, untrusted returns, invalid pack and server auth guard. All payment/auth responses mocked; no charges or user writes.');
} finally { await browser.close(); }
