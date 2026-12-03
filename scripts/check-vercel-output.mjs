import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';

if (process.env.VERCEL) {
  const output = JSON.parse(await readFile('.vercel/output/config.json', 'utf8'));
  const server = JSON.parse(await readFile('.vercel/output/functions/__server.func/.vc-config.json', 'utf8'));
  assert.ok(output.routes?.some(route => route.dest === '/__server'), 'Vercel output must route dynamic requests to the Start server');
  assert.equal(server.runtime, 'nodejs24.x');
  await access(`.vercel/output/functions/__server.func/${server.handler}`);
  await access('.vercel/output/static/fonts/timesnewroman/TimesNewRoman-Regular.ttf');
  console.log('Vercel server function, routing, runtime and public fonts verified.');
}
