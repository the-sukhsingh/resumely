import { chromium } from 'playwright';
import { fileURLToPath } from 'node:url';
import { mkdir } from 'node:fs/promises';
await mkdir('artifacts', {recursive:true});
import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
const baseUrl = process.env.BROWSER_BASE_URL || 'http://127.0.0.1:3000';
const browser = await chromium.launch({ ...(process.env.CHROME_PATH ? {executablePath:process.env.CHROME_PATH} : {channel:'chrome'}), headless:true });
const results = [];
try {
  for (const theme of ['light', 'dark']) {
    const context = await browser.newContext({ viewport: { width: 412, height: 823 }, colorScheme: theme });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('response', response => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
    await page.goto(baseUrl, { waitUntil: 'networkidle' });
    await page.screenshot({ path: `artifacts/local-home-${theme}.png` });
    const startupScriptBytes = await page.evaluate(() => performance.getEntriesByType('resource').filter(entry => /\.js(?:$|\?)/.test(entry.name)).reduce((sum, entry) => sum + entry.transferSize, 0));
    assert.ok(startupScriptBytes < 12000, `Anonymous homepage loaded ${startupScriptBytes} JavaScript bytes`);
    assert.equal(await page.locator('h1').count(), 1);
    assert.equal(await page.locator('canvas').count(), 0);
    await page.keyboard.press('Tab');
    assert.equal(await page.locator(':focus').textContent(), 'Skip to content');
    await page.keyboard.press('Enter');
    assert.equal(new URL(page.url()).hash, '#main-content');
    const toggle = page.getByRole('button', {name:'Toggle theme', exact:true});
    await toggle.click();
    assert.equal(await page.locator('html').evaluate(element => element.classList.contains('dark')), theme !== 'dark');
    await toggle.click();

    const headline = page.getByRole('button', { name: 'roles: show the next resume target' });
    await headline.click();
    await page.getByRole('button', { name: 'teams: show the next resume target' }).waitFor();
    const navigation = page.getByRole('navigation');
    assert.equal(await navigation.getByRole('link', {name:'Check your resume', exact:true}).count(), 0);
    assert.equal(await navigation.getByRole('button', {name:'Build your resume', exact:true}).count(), 0);
    assert.deepEqual(await navigation.getByRole('link').allTextContents(), ['Skip to content', 're.']);
    const hero = page.locator('#hero');
    assert.equal(await hero.getByRole('link', {name:'Check your resume', exact:true}).getAttribute('href'), '/ats');
    assert.equal(await hero.getByRole('button', {name:'Build your resume', exact:true}).getAttribute('data-color'), 'blue');
    assert.equal(await navigation.getByRole('button', {name:'Open navigation menu'}).count(), 0);
    await page.locator('#faq summary').first().scrollIntoViewIfNeeded();
    await page.locator('#faq summary').first().focus();
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('#faq details').first().getAttribute('open'), '');
    // Audit every section even when content-visibility normally defers offscreen painting.
    await page.addStyleTag({ content: '.homepage-sections section, .homepage-sections > footer, .homepage-feature-card { content-visibility: visible !important; }' });
    assert.equal(await page.locator('#features img, #workflow img').count(), 0);
    const previews = page.locator('#features svg.feature-art, #workflow svg.workflow-art');
    assert.equal(await previews.count(), 12);
    for (let index=0; index<await previews.count(); index++) {
      await previews.nth(index).locator('..').scrollIntoViewIfNeeded();
      await page.waitForFunction(index => document.querySelectorAll('#features .feature-scene, #workflow .feature-scene')[index]?.hasAttribute('data-motion-started'), index);
      assert.ok(await previews.nth(index).locator('path, rect').count() > 0);
    }
    await page.addScriptTag({ path: fileURLToPath(import.meta.resolve('axe-core/axe.min.js')) });
    const accessibility = await page.evaluate(async () => {
      const result = await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] } });
      return result.violations.map(({id, impact, description, nodes}) => ({id, impact, description, nodes: nodes.map(node => ({html: node.html, summary: node.failureSummary}))}));
    });
    for (const width of [320, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      const geometry = await page.evaluate(() => ({ width: innerWidth, scrollWidth: document.documentElement.scrollWidth, heading: document.querySelector('h1').getBoundingClientRect().toJSON() }));
      if (geometry.scrollWidth > width) errors.push(`Horizontal overflow at ${width}px: ${geometry.scrollWidth}`);
    }
    results.push({ theme, errors, accessibility });
    await context.close();
  }
  const page = await browser.newPage();
  for (const route of ['/ats', '/mcp', '/resume-questions', '/privacy', '/support']) {
    const response = await page.goto(`${baseUrl}${route}`, { waitUntil: 'networkidle' });
    const navigation = page.getByRole('navigation');
    assert.equal(await navigation.getByRole('link', {name:'Resume answers', exact:true}).count(), 0);
    assert.equal(await navigation.getByRole('link', {name:'MCP', exact:true}).count(), 0);
    assert.equal(await navigation.getByRole('link', {name:'Check your resume', exact:true}).count(), 0);
    assert.equal(await navigation.getByRole('button', {name:'Build your resume', exact:true}).count(), 0);
    assert.equal(response.status(), 200, route);
    assert.equal(await page.locator('h1').count(), 1, route);
  }
  await page.goto(`${baseUrl}/`, {waitUntil:'networkidle'});
  await page.locator('#hero').getByRole('link', {name:'Check your resume', exact:true}).click();
  await page.waitForURL('**/ats');
  await page.waitForFunction(() => [...document.querySelectorAll('link[rel="stylesheet"]')].some(link => link.href.includes('/globals-')));
  await page.getByRole('navigation').getByRole('link', {name:'re.', exact:true}).click();
  await page.waitForURL(`${baseUrl}/`);
  await page.waitForFunction(() => [...document.querySelectorAll('link[rel="stylesheet"]')].some(link => link.href.includes('/globals-')));
  // A first click must run sign-in without the application runtime.
  let signInRequested = false;
  await page.route('**/api/auth/csrf', route => route.fulfill({status:503, body:'Unavailable'}));
  await page.route('**/api/auth/signin/google', route => {
    signInRequested = true;
    return route.fulfill({json:{url:`${baseUrl}/auth?browser-audit=1`}});
  });
  await page.goto(`${baseUrl}/`, {waitUntil:'networkidle'});
  const buildAction = page.locator('#hero').getByRole('button', {name:'Build your resume', exact:true});
  await buildAction.click();
  await page.getByRole('alert').filter({hasText:'Unable to start sign-in'}).waitFor();
  assert.equal(await buildAction.isEnabled(), true, 'Sign-in failures must allow retry');
  await page.unroute('**/api/auth/csrf');
  await page.route('**/api/auth/csrf', route => route.fulfill({json:{csrfToken:'browser-audit'}}));
  await buildAction.click();
  await page.waitForURL('**/auth?browser-audit=1');
  assert.ok(signInRequested, 'The first click must activate the hero build CTA');
  await page.goBack({waitUntil:'domcontentloaded'});
  await page.waitForFunction(() => !document.querySelector('[data-home-signin][aria-busy="true"]'), null, {timeout:10000});
  await writeFile('artifacts/local-browser-results.json', JSON.stringify(results, null, 2));
  console.log(JSON.stringify(results, null, 2));
  assert.ok(results.every(result => result.errors.length === 0 && result.accessibility.length === 0));
  console.log('Passed: keyboard navigation, hero resume actions, signed-out navbar, headline, FAQ, responsive widths, both themes, public routes, and full-page WCAG axe audit.');
} finally { await browser.close(); }
