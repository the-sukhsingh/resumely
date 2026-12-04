import { spawn } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const url = args.find(arg => !arg.startsWith('--')) || 'http://127.0.0.1:3000';
const runs = Number(args.find(arg => arg.startsWith('--runs='))?.split('=')[1] || 3);
const desktop = args.includes('--desktop');
const label = args.find(arg => arg.startsWith('--label='))?.split('=')[1] || 'latest';
if (!Number.isInteger(runs) || runs < 1 || runs > 10) throw new Error('--runs must be an integer from 1 to 10');
if (!/^[a-z0-9-]+$/i.test(label)) throw new Error('--label may contain letters, numbers, and hyphens');
new URL(url);

await mkdir('artifacts/lighthouse', { recursive: true });
const cli = fileURLToPath(new URL('../cli/index.js', import.meta.resolve('lighthouse')));
const results = [];
for (let run = 1; run <= runs; run++) {
  const prefix = `artifacts/lighthouse/${label}-${desktop ? 'desktop' : 'mobile'}-${run}`;
  const flags = [cli, url, '--chrome-flags=--headless=new --no-sandbox',
    '--only-categories=performance,accessibility,best-practices', '--output=json', '--output=html',
    `--output-path=${prefix}`, '--quiet', ...(desktop ? ['--preset=desktop'] : [])];
  const code = await new Promise((resolve, reject) => {
    const child = spawn(process.execPath, flags, { stdio: 'inherit' });
    child.on('error', reject);
    child.on('exit', resolve);
  });
  const report = JSON.parse(await readFile(`${prefix}.report.json`, 'utf8'));
  if (code !== 0 || report.runtimeError) throw new Error(`Lighthouse run ${run} failed: ${report.runtimeError?.message || code}`);
  const scores = Object.fromEntries(Object.entries(report.categories).map(([name, value]) => [name, Math.round(value.score * 100)]));
  const metrics = Object.fromEntries(['first-contentful-paint', 'largest-contentful-paint', 'total-blocking-time', 'cumulative-layout-shift', 'speed-index']
    .map(name => [name, report.audits[name].numericValue]));
  results.push({ run, url: report.finalDisplayedUrl, version: report.lighthouseVersion, fetchedAt: report.fetchTime,
    formFactor: report.configSettings.formFactor, throttling: report.configSettings.throttling,
    scores, metrics, report: `${prefix}.report.html` });
  console.log(`Run ${run}: ${JSON.stringify(scores)}`);
}
await writeFile(`artifacts/lighthouse/${label}-${desktop ? 'desktop' : 'mobile'}-summary.json`, JSON.stringify(results, null, 2) + '\n');
if (results.some(({ scores }) => scores.performance <= 95 || scores.accessibility < 100 || scores['best-practices'] < 100)) {
  console.error('Target missed: every run must exceed 95 performance, with 100 accessibility and best practices.');
  process.exitCode = 1;
}
