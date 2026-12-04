import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';

const baseUrl = process.env.BROWSER_BASE_URL || 'http://127.0.0.1:3000';
await mkdir('artifacts', { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  for (const theme of ['light', 'dark']) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, colorScheme: theme });
    // A preference saved by the retired button must not leave motion stuck off.
    await page.addInitScript(() => {
      try { localStorage.setItem('landing-motion', 'paused'); } catch { /* No storage on opaque origins. */ }
    });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(baseUrl, { waitUntil: 'networkidle' });
    assert.equal(await page.locator('#features .feature-scene').first().evaluate(element => getComputedStyle(element).contentVisibility), 'hidden', 'Offscreen vector paint must wait until first view');
    const bar = page.locator('.hero-bars');
    await page.waitForFunction(() => document.querySelector('.hero-bars')?.hasAttribute('data-in-view'));
    const before = await bar.evaluate(element => getComputedStyle(element, '::after').transform);
    await page.waitForTimeout(500);
    assert.notEqual(await bar.evaluate(element => getComputedStyle(element, '::after').transform), before, 'The shader must actually move');
    assert.equal(await page.locator('[data-motion-toggle]').count(), 0);
    for (const section of ['hero', 'features', 'workflow', 'pricing']) {
      await page.locator(`#${section}`).scrollIntoViewIfNeeded();
      const canvases = page.locator(`#${section} .feature-scene`);
      for (let index = 0; index < await canvases.count(); index++) {
        await canvases.nth(index).scrollIntoViewIfNeeded();
        await page.waitForFunction(({ section, index }) => document.querySelectorAll(`#${section} .feature-scene`)[index]?.hasAttribute('data-motion-started'), { section, index });
      }
      await page.waitForTimeout(100);
      await page.locator(`#${section}`).screenshot({ path: `artifacts/local-motion-${section}-${theme}.png` });
    }
    assert.equal(await page.locator('#features .original-feature-art').count(), 9);
    for (const illustration of await page.locator('#features .original-feature-art').all()) {
      assert.ok(await illustration.locator('svg').count() > 0, 'Original illustrations must retain their SVG icons');
    }
    assert.equal(await page.locator('#workflow svg.workflow-art').count(), 3);
    assert.equal(await page.locator('#features img, #workflow img').count(), 0);
    const movingVector = page.locator('#features .art-drift').first();
    await movingVector.locator('xpath=ancestor::div[contains(@class,"feature-scene")]').scrollIntoViewIfNeeded();
    await page.waitForFunction(() => document.querySelector('#features .feature-scene')?.hasAttribute('data-in-view'));
    const vectorBefore = await movingVector.evaluate(element => getComputedStyle(element).transform);
    await page.waitForTimeout(500);
    assert.notEqual(await movingVector.evaluate(element => getComputedStyle(element).transform), vectorBefore, 'The SVG artwork must animate');
    await page.locator('#pricing').scrollIntoViewIfNeeded();
    await page.waitForFunction(() => document.querySelector('.pixel-grid')?.hasAttribute('data-in-view'));
    const pixel = page.locator('.pricing-pixel').first();
    const pixelBefore = await pixel.evaluate(element => getComputedStyle(element).opacity);
    await page.waitForTimeout(500);
    assert.notEqual(await pixel.evaluate(element => getComputedStyle(element).opacity), pixelBefore);
    assert.equal(await bar.evaluate(element => getComputedStyle(element, '::after').animationPlayState), 'paused', 'Offscreen shader must pause');
    assert.equal(await page.locator('#features .art-drift').first().evaluate(element => getComputedStyle(element).animationPlayState), 'paused', 'Offscreen vector scenes must pause');
    const first = page.locator('#faq details').first();
    const summary = first.locator('summary');
    await summary.click();
    await page.waitForFunction(() => document.querySelector('.faq-answer').getAnimations().some(animation => animation.playState === 'running'));
    // Reverse an in-flight transition twice; the final state must win.
    await summary.dispatchEvent('click', { detail: 1 });
    await summary.dispatchEvent('click', { detail: 1 });
    await page.waitForTimeout(260);
    assert.equal(await first.getAttribute('open'), '');
    assert.equal(await first.locator('.faq-answer').evaluate(element => Math.round(element.getBoundingClientRect().height)), await first.locator('.faq-answer').evaluate(element => element.scrollHeight));
    await page.locator('#faq summary').nth(1).click();
    await page.waitForTimeout(260);
    assert.equal(await page.locator('#faq details[open]').count(), 1);
    assert.equal(await first.getAttribute('open'), null);
    await summary.focus();
    await page.keyboard.press('Enter');
    assert.equal(await first.getAttribute('open'), '');
    assert.equal(await first.locator('.faq-answer').evaluate(element => element.getAnimations().length), 0, 'Keyboard toggles must be immediate');
    await page.locator('#faq').screenshot({ path: `artifacts/local-motion-faq-${theme}.png` });
    for (const width of [320, 390, 768]) {
      await page.setViewportSize({ width, height: 900 });
      await page.addStyleTag({ content: '.homepage-sections section, .homepage-feature-card { content-visibility:visible!important }' });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width, `Overflow at ${width}px`);
      if (width === 390) for (const section of ['features', 'pricing']) await page.locator(`#${section}`).screenshot({ path: `artifacts/local-motion-${section}-${theme}-mobile.png` });
    }
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.locator('#hero').scrollIntoViewIfNeeded();
    assert.equal(await bar.evaluate(element => getComputedStyle(element, '::after').animationName), 'none');
    await page.waitForFunction(() => document.documentElement.hasAttribute('data-motion-paused'));
    assert.deepEqual(errors, []);
    await page.close();
  }
  const page = await browser.newPage();
  await page.goto(`${baseUrl}/mcp`, { waitUntil: 'networkidle' });
  await page.getByRole('navigation').getByRole('link', { name: 're.', exact: true }).click();
  await page.waitForURL(`${baseUrl}/`);
  await page.waitForFunction(() => document.querySelector('.hero-bars')?.hasAttribute('data-in-view'));
  assert.equal(await page.locator('[data-motion-toggle]').count(), 0);
  assert.equal(await page.locator('.hero-bars').evaluate(element => getComputedStyle(element, '::after').animationPlayState), 'running');
  await page.close();
  const noJs = await browser.newPage({ javaScriptEnabled: false });
  await noJs.goto(baseUrl);
  await noJs.locator('#faq summary').first().click();
  assert.equal(await noJs.locator('#faq details').first().getAttribute('open'), '');
  assert.equal(await noJs.locator('#features .original-feature-art').count(), 9);
  await noJs.locator('#features .feature-scene').first().scrollIntoViewIfNeeded();
  assert.ok((await noJs.locator('#features .original-feature-art').first().boundingBox()).width > 0);
  await noJs.close();
  console.log('Passed: live SVGs, shader/pixel motion, offscreen pause, retired pause preference, reduced motion, interruptible FAQ, keyboard, no-JS fallback and hydrated navigation.');
} finally { await browser.close(); }
