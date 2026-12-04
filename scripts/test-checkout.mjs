import { build } from 'esbuild';
import { spawnSync } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
await mkdir('artifacts', { recursive: true });
await build({ entryPoints: ['tests/checkout.test.ts'], bundle: true, platform: 'node', format: 'cjs', outfile: 'artifacts/checkout.test.cjs', packages: 'external' });
const result = spawnSync(process.execPath, ['--test', 'artifacts/checkout.test.cjs'], { stdio: 'inherit' });
process.exitCode = result.status ?? 1;
