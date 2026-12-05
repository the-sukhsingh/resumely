import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import ts from 'typescript';
import sharp from 'sharp';

const source = path.resolve('plugins/resumely');
const destination = path.resolve('submission/resumely');
await fs.mkdir(destination, { recursive: true });
await fs.cp(source, destination, { recursive: true });
const manifest = JSON.parse(await fs.readFile(path.join(destination, 'plugin.json'), 'utf8'));
const demoURL = process.env.RESUMELY_DEMO_RECORDING_URL;
if (demoURL) assert.equal(new URL(demoURL).protocol, 'https:');
manifest.version = demoURL ? '0.2.2' : '0.2.1';
const openai = manifest.extensions['com.openai'];
Object.assign(openai.interface, {
  supportURL: 'https://resumely.tech/support',
  privacyPolicyURL: 'https://resumely.tech/privacy',
  termsOfServiceURL: 'https://resumely.tech/terms',
});
const cases = JSON.parse(await fs.readFile('plugins/review-cases.json', 'utf8'));
assert.equal(cases.positive.length, 5);
assert.equal(cases.negative.length, 3);
for (const item of cases.positive) for (const key of ['description', 'prompt', 'tools_triggered', 'expected_behavior']) assert.ok(typeof item[key] === 'string' && item[key].trim());
openai.review = {
  ...(demoURL ? { demo_recording_url: demoURL } : {}),
  prompts: ['Review my application pipeline and upcoming deadlines.', 'Tailor my resume for a tracked frontend engineering role.', 'Export my master resume as a PDF.'],
  test_cases: cases,
  commerce: true,
  commerce_description: 'Resumely offers one-time credit packs through checkout on its website. The plugin does not collect payment details, create checkout sessions, or purchase credits. AI resume tailoring consumes the connected account’s existing credits; resume editing and job tracking do not purchase anything.',
};
openai.publication = {
  countries: [],
  release_notes: demoURL ? 'Adds a recorded walkthrough of the live ChatGPT web connection, reviewer email-code sign-in, and corrected destructive annotations for overwrite tools. Includes all 25 MCP tools, OAuth with S256 PKCE, pipeline review, resume editing, tailoring, and PDF rendering.' : 'Initial public submission candidate. Includes the complete 25-tool Resumely MCP server, Google sign-in followed by explicit OAuth approval, S256 PKCE, expiring access tokens, rotating refresh tokens, connection revocation, pipeline review, resume editing and tailoring, and PDF export. Adds public support and policy links and review cases.',
};
assert.ok(openai.interface.shortDescription.length <= 30);
assert.equal(openai.interface.category, 'Productivity');
assert.ok(openai.interface.longDescription.length <= 4000);
for (const field of ['websiteURL', 'supportURL', 'privacyPolicyURL', 'termsOfServiceURL']) assert.equal(new URL(openai.interface[field]).protocol, 'https:');
delete openai.apps;
delete manifest.apps;
await fs.writeFile(path.join(destination, 'plugin.json'), JSON.stringify(manifest, null, 2) + '\n');
const identity = { ...manifest };
delete identity.$schema;
delete identity.extensions;
const overlay = { ...identity, interface: openai.interface, skills: './skills', mcpServers: './.mcp.json', extensions: { 'com.openai': { review: openai.review, publication: openai.publication } } };
await fs.writeFile(path.join(destination, '.codex-plugin/plugin.json'), JSON.stringify(overlay, null, 2) + '\n');
for (const file of ['plugin.json', '.codex-plugin/plugin.json']) {
  const data = JSON.parse(await fs.readFile(path.join(destination, file), 'utf8'));
  assert.equal(data.apps, undefined);
  assert.equal(data.extensions?.['com.openai']?.apps, undefined);
}
try { await fs.access(path.join(destination, '.app.json')); throw new Error('Public upload must not contain .app.json'); } catch (e) { if (e.code !== 'ENOENT') throw e; }
for (const field of ['logo', 'logoDark', 'composerIcon', 'composerIconDark']) {
  const file = path.resolve(destination, openai.interface[field]);
  assert.ok(file.startsWith(destination + path.sep));
  const image = await sharp(file).metadata();
  assert.equal(image.format, 'png');
  assert.equal(image.width, image.height);
  assert.ok(image.width >= 256 && image.width <= 4096);
  assert.ok((await fs.stat(file)).size <= 5 * 1024 * 1024);
}
const annotations = [];
for (const file of ['jobs.ts', 'resumes.ts', 'stats.ts']) {
  const code = await fs.readFile('src/lib/mcp/tools/' + file, 'utf8');
  const ast = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true);
  function visit(node) {
    if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression) && node.expression.name.text === 'registerTool') {
      const [name, config] = node.arguments;
      const item = config.properties.find(p => p.name?.getText(ast) === 'annotations')?.initializer;
      assert.ok(item && ts.isObjectLiteralExpression(item), 'Missing tool annotations');
      const values = Object.fromEntries(item.properties.map(p => [p.name.getText(ast), p.initializer.getText(ast)]));
      for (const hint of ['readOnlyHint', 'openWorldHint', 'destructiveHint']) assert.ok(['true', 'false'].includes(values[hint]), `${name.text}: ${hint} must be boolean`);
      annotations.push({ tool: name.text, ...values });
    }
    ts.forEachChild(node, visit);
  }
  visit(ast);
}
assert.equal(annotations.length, 25);
await fs.mkdir('artifacts', { recursive: true });
await fs.writeFile('artifacts/plugin-annotation-audit.json', JSON.stringify(annotations, null, 2));
let readiness = {};
try { readiness = JSON.parse(await fs.readFile('artifacts/resumely-submission-readiness.json', 'utf8')); }
catch (error) { if (error.code !== 'ENOENT') throw error; }
const defaultBlockers = ['Reviewer account and sample-data setup', 'Eight host-level review cases not run', 'Actual demo recording and accessible URL', 'Developer identity/domain verification and portal checks', 'Owner legal/policy attestations'];
const blockers = (readiness.blockers ?? defaultBlockers).filter(item => !demoURL || item !== 'Actual demo recording and accessible URL');
await fs.writeFile('artifacts/resumely-submission-readiness.json', JSON.stringify({ ...readiness, version: manifest.version, packageValidation: 'passed', toolAnnotationCount: annotations.length, positiveCases: 5, negativeCases: 3, countryRestrictions: 'none (user requested all supported countries)', blockers, ...(demoURL ? { demoRecording: { url: demoURL, status: 'Recorded; verify hosted playback separately' } } : {}) }, null, 2) + '\n');
console.log(JSON.stringify({ directory: destination, version: manifest.version, tools: annotations.length, positiveCases: 5, negativeCases: 3, packageValidation: 'passed', submissionReady: false }));
