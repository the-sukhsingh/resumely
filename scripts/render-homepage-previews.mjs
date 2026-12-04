import { build } from 'esbuild';
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile, readdir, mkdir } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';

process.env.NODE_ENV = 'production';

await mkdir('artifacts', { recursive: true });
await mkdir('public/previews', { recursive: true });
await build({
  stdin: { resolveDir: process.cwd(), loader: 'tsx', contents: `
    import React from 'react';
    import { renderToString } from 'react-dom/server';
    import * as features from './src/components/homepage/FeatureIllustrations';
    import * as workflow from './src/components/homepage/WorkflowIllustrations';
    export const previews = Object.fromEntries(Object.entries({...features,...workflow}).map(([name, Component]) => [name,renderToString(<Component />)]));
  ` },
  alias: { '@': resolve('src') }, bundle: true, platform: 'node', format: 'esm', packages: 'external',
  outfile: 'artifacts/local-preview-components.mjs',
});
const { previews } = await import('../artifacts/local-preview-components.mjs');
const root = resolve('dist/client');
const stylesheet = (await readdir(`${root}/assets`)).find(name => /^globals-.*\.css$/.test(name));
if (!stylesheet) throw new Error('Run npm run build before rendering previews.');
const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url, 'http://127.0.0.1');
    if (url.pathname === '/') {
      const name = url.searchParams.get('name');
      if (!previews[name]) throw new Error('Unknown preview');
      const workflow = name.startsWith('Hairline');
      response.setHeader('Content-Type', 'text/html');
      const theme = url.searchParams.get('theme') === 'dark' ? 'dark' : 'light';
      response.end(`<!doctype html><html lang="en" class="${theme}"><head><link rel="stylesheet" href="/assets/${stylesheet}"></head><body><div id="preview" style="width:${workflow ? 320 : 330}px;height:${workflow ? 240 : 175}px;display:flex;align-items:center;justify-content:center;${workflow ? '' : 'background:color-mix(in oklab,oklch(var(--oklch-zinc-900)) 4%,transparent);'}">${previews[name]}</div></body></html>`);
      return;
    }
    const file = resolve(root, `.${decodeURIComponent(url.pathname)}`);
    if (!file.startsWith(root + sep)) { response.writeHead(404).end(); return; }
    response.setHeader('Content-Type', ({ '.css': 'text/css', '.woff2': 'font/woff2' })[extname(file)] || 'application/octet-stream');
    response.end(await readFile(file));
  } catch { response.writeHead(404).end(); }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const browser = await chromium.launch({ ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' }), headless: true });
try {
  const context = await browser.newContext({ viewport: { width: 500, height: 400 }, deviceScaleFactor: 2, reducedMotion: 'reduce' });
  const page = await context.newPage();
  for (const name of Object.keys(previews)) for (const theme of ['light', 'dark']) {
    await page.goto(`http://127.0.0.1:${server.address().port}/?name=${name}&theme=${theme}`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.locator('#preview').screenshot({ path: `public/previews/${name}-${theme}.png` });
  }
  console.log(`Rendered ${Object.keys(previews).length} decorative previews in both themes at 2x resolution.`);
} finally { await browser.close(); await new Promise(resolve => server.close(resolve)); }
