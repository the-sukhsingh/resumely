import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import opentype from 'opentype.js';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const plugin = path.join(root, 'plugins/resumely');
const manifest = JSON.parse(await fs.readFile(path.join(plugin, 'plugin.json'), 'utf8'));
const mcp = JSON.parse(await fs.readFile(path.join(plugin, 'mcp.json'), 'utf8'));
assert.equal(manifest.$schema, 'https://agent-plugins.org/schemas/1.0.0/plugin.schema.json');
assert.equal(manifest.name, path.basename(plugin));
assert.match(manifest.version, /^\d+\.\d+\.\d+$/);
const ui = manifest.extensions['com.openai'].interface;
assert.ok(ui.shortDescription.length <= 30);
assert.equal(ui.category, 'Productivity');
assert.ok(Array.isArray(ui.capabilities));
assert.equal(mcp.$schema, 'https://agent-plugins.org/schemas/1.0.0/mcp.schema.json');
assert.deepEqual(mcp.mcpServers.resumely, {
  type: 'streamable-http',
  url: 'https://resumely.tech/api/mcp',
  extensions: { 'com.openai': { auth: {
    type: 'oauth', client: { mode: 'dcr' },
    authorizationUrl: 'https://resumely.tech/oauth/authorize',
    tokenUrl: 'https://resumely.tech/oauth/token',
    registrationUrl: 'https://resumely.tech/oauth/register',
    resource: 'https://resumely.tech/api/mcp',
    baseScopes: ['resumely'], defaultScopes: ['resumely'],
  } } },
});

// Keep the desktop compatibility overlay synchronized with the portable source.
const { $schema, extensions, ...metadata } = manifest;
await fs.mkdir(path.join(plugin, '.codex-plugin'), { recursive: true });
await fs.writeFile(path.join(plugin, '.codex-plugin/plugin.json'), JSON.stringify({
  ...metadata, interface: extensions['com.openai'].interface,
  skills: './skills', mcpServers: './.mcp.json',
}, null, 2) + '\n');
await fs.writeFile(path.join(plugin, '.mcp.json'), JSON.stringify({ mcpServers: mcp.mcpServers }, null, 2) + '\n');

const tools = [];
for (const file of ['jobs.ts', 'resumes.ts', 'stats.ts']) {
  const source = await fs.readFile(path.join(root, 'src/lib/mcp/tools', file), 'utf8');
  for (const match of source.matchAll(/server\.registerTool\(\s*"([^"]+)"/g)) {
    tools.push(match[1]);
  }
}
assert.equal(new Set(tools).size, tools.length);
assert.ok(tools.length > 0);
const promptSource = await fs.readFile(path.join(root, 'src/lib/mcp/prompts.ts'), 'utf8');
const prompts = [...promptSource.matchAll(/server\.registerPrompt\(\s*"([^"]+)"/g)].map(m => m[1]);
const refs = path.join(plugin, 'skills/resumely/references');
await fs.mkdir(refs, { recursive: true });
await fs.writeFile(path.join(refs, 'tools.md'), [
  '# Source tool inventory', '',
  `This checkout registers ${tools.length} tools. This is a reference, not a tool filter.`,
  'The remote deployment must be verified after authentication. Live schemas take precedence.', '',
  ...tools.map(name => `- \`${name}\``), '',
  '## MCP workflow prompts', '',
  ...prompts.map(name => `- \`${name}\``), '',
  'The skill implements these workflows for hosts that do not expose MCP prompts.', '',
].join('\n'));
await fs.mkdir(path.join(plugin, 'assets'), { recursive: true });
// Match Navbar.tsx: Geist Mono, font-medium, tracking-tight, literal "re.".
// Outline glyphs so the icon does not depend on the viewer's installed fonts.
const font = opentype.loadSync(path.join(root, 'node_modules/geist/dist/fonts/geist-mono/GeistMono-Medium.ttf'));
const wordmark = font.getPath('re.', 0, 0, 210, { letterSpacing: -0.025 });
const bounds = wordmark.getBoundingBox();
const tx = 256 - (bounds.x1 + bounds.x2) / 2;
const ty = 256 - (bounds.y1 + bounds.y2) / 2;
for (const [filename, background, foreground] of [
  ['icon.png', '#ffffff', '#171717'],
  ['icon-dark.png', '#09090b', '#ebebeb'],
]) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512"><rect width="512" height="512" rx="96" fill="${background}"/><path transform="translate(${tx} ${ty})" d="${wordmark.toPathData(3)}" fill="${foreground}"/></svg>`;
  await sharp(Buffer.from(svg)).png().toFile(path.join(plugin, 'assets', filename));
}
for (const field of ['logo', 'composerIcon', 'logoDark', 'composerIconDark']) {
  const target = path.resolve(plugin, ui[field]);
  assert.ok(target.startsWith(plugin + path.sep));
  const bytes = await fs.readFile(target);
  assert.ok(bytes.length <= 5 * 1024 * 1024);
  assert.equal(bytes.subarray(1, 4).toString(), 'PNG');
  assert.equal(bytes.readUInt32BE(16), bytes.readUInt32BE(20));
  assert.ok(bytes.readUInt32BE(16) >= 48 && bytes.readUInt32BE(16) <= 4096);
}
const skill = await fs.readFile(path.join(plugin, 'skills/resumely/SKILL.md'), 'utf8');
assert.match(skill, /^---\r?\nname: resumely\r?\ndescription: [^\r\n]+\r?\n---/);
await fs.mkdir(path.join(root, 'artifacts'), { recursive: true });
console.log(JSON.stringify({ plugin: manifest.name, tools: tools.length, prompts: prompts.length, subtitleLength: ui.shortDescription.length, status: 'validated' }));
