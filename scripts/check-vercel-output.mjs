import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { resolve, sep } from 'node:path';

if (process.env.VERCEL) {
  const output = JSON.parse(await readFile('.vercel/output/config.json', 'utf8'));
  const server = JSON.parse(await readFile('.vercel/output/functions/__server.func/.vc-config.json', 'utf8'));
  assert.ok(output.routes?.some(route => route.dest === '/__server'), 'Vercel output must route dynamic requests to the Start server');
  assert.equal(server.runtime, 'nodejs24.x');
  await access(`.vercel/output/functions/__server.func/${server.handler}`);
  await access('.vercel/output/static/fonts/timesnewroman/TimesNewRoman-Regular.ttf');
  const functionRoot = resolve('.vercel/output/functions/__server.func');
  const serverRequire = createRequire(resolve(functionRoot, server.handler));
  const parserPath = serverRequire.resolve('pdf-parse-new');
  assert.ok(parserPath.startsWith(functionRoot + sep), 'PDF parser must be packaged inside the function');
  assert.equal(typeof serverRequire('pdf-parse-new'), 'function', 'Packaged PDF parser must load its supporting files');
  console.log('Vercel server function, routing, runtime, public fonts and PDF parser verified.');
}
