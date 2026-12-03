import { build } from 'esbuild';
import { readFile, mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';

await mkdir('artifacts', { recursive: true });
await build({
  // Reproduce SSR importing browser-facing templates before serving a PDF.
  stdin: {
    contents: `import './src/components/resume/preview/variants/registry'; export { renderResumePdfBuffer } from './src/lib/pdf/render-pdf-buffer';`,
    resolveDir: process.cwd(),
    loader: 'ts',
  },
  bundle: true,
  platform: 'node',
  format: 'esm',
  packages: 'external',
  outfile: 'artifacts/local-pdf-test.mjs',
});

const { renderResumePdfBuffer } = await import('../artifacts/local-pdf-test.mjs');
const { resume } = JSON.parse(await readFile('docs/plugin-review-fixtures.json', 'utf8'));
for (const font of ['Times New Roman', 'Inter', 'Roboto', 'Merriweather', 'Lato', 'Source Serif 4']) {
  for (const layout of ['one-column', 'two-column']) {
    const { buffer, pageCount } = await renderResumePdfBuffer({ ...resume, settings: { font, layout } });
    assert.equal(buffer.subarray(0, 5).toString(), '%PDF-');
    assert.ok(pageCount >= 1);
    console.log(`${font}, ${layout}: valid PDF after template-first imports`);
  }
}
