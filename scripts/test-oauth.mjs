import { build } from 'esbuild';
import { spawnSync } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
await mkdir('artifacts', { recursive: true });
await build({ entryPoints: ['tests/oauth.test.ts'], bundle: true, platform: 'node', format: 'esm', outfile: 'artifacts/oauth.test.mjs', packages: 'external' });
const result = spawnSync(process.execPath, ['--test', 'artifacts/oauth.test.mjs'], { stdio: 'inherit' });
process.exitCode = result.status ?? 1;
