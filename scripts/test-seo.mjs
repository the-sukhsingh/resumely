import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { mkdir, readFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createServer } from 'node:net';

await mkdir('artifacts', { recursive: true });
await build({
  stdin: {
    contents: `export * from './src/content/resume-questions/questions'; export * from './src/content/resume-questions/topics'; export * from './src/content/product-faqs'; export * from './src/lib/seo'; export * from './src/lib/question-search'; export { default as sitemap } from './src/app/sitemap'; export { default as robots } from './src/app/robots';`,
    resolveDir: process.cwd(),
    loader: 'ts',
  },
  bundle: true,
  platform: 'node',
  format: 'esm',
  outfile: 'artifacts/local-seo-test.mjs',
});
const {
  questions,
  topics,
  QUESTION_ROOT,
  productFaqs,
  questionSummary,
  filterQuestions,
  sitemap,
  robots,
  serializeJsonLd,
  publicPageHead,
} = await import('../artifacts/local-seo-test.mjs');
const origin = 'https://resumely.tech';
assert.ok(questions.length >= 120, 'Keep broad coverage of resume questions');
for (const key of ['slug', 'question', 'answer', 'example'])
  assert.equal(
    new Set(questions.map((q) => q[key])).size,
    questions.length,
    `Duplicate ${key}`,
  );
for (const question of questions) {
  assert.match(question.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  assert.ok(
    topics.some((topic) => topic.slug === question.topic),
    `Unknown topic: ${question.slug}`,
  );
  assert.ok(question.question.endsWith('?'), question.slug);
  assert.ok(
    [question.answer, question.advice, question.example, question.avoid]
      .join(' ')
      .split(/\s+/).length >= 70,
    `Insufficient substance: ${question.slug}`,
  );
  assert.ok(
    question.answer.length >= 180,
    `Answer needs context: ${question.slug}`,
  );
  assert.ok(
    question.advice && question.example && question.avoid,
    question.slug,
  );
  assert.ok(
    new Date(question.updatedAt).getTime() <= Date.now() + 86400000,
    'Do not publish future content dates',
  );
}
const catalogue = questions.map(questionSummary);
for (const [query, slug] of [
  ['FRESHER', 'student-resume'],
  ['résumé PDF', 'resume-pdf-or-word'],
  ['cv layout', 'best-resume-format'],
  ['software developer', 'software-engineer-resume'],
  ['what is an ATS?', 'what-is-an-ats'],
])
  assert.ok(
    filterQuestions(catalogue, query).some(
      (question) => question.slug === slug,
    ),
    `Search failed: ${query}`,
  );
assert.equal(filterQuestions(catalogue, 'zzzzzzunmatched').length, 0);
assert.equal(filterQuestions(catalogue, '').length, questions.length);
assert.ok(
  filterQuestions(catalogue, '', 'ats').every(
    (question) => question.topic === 'ats',
  ),
);
for (const topic of topics)
  assert.ok(
    questions.filter((question) => question.topic === topic.slug).length >= 8,
    topic.slug,
  );
const entries = sitemap();
assert.equal(
  new Set(entries.map((entry) => entry.url)).size,
  entries.length,
  'Duplicate sitemap URLs',
);
for (const question of questions)
  assert.ok(
    entries.some(
      (entry) => entry.url === `${origin}${QUESTION_ROOT}/${question.slug}`,
    ),
  );
for (const entry of entries) {
  assert.ok(
    entry.url.startsWith(origin + '/'),
    'Do not leak local/preview URLs',
  );
  assert.ok(
    !/^\/(resume(?:\/|$)|tracker|auth|oauth|api)/.test(
      new URL(entry.url).pathname,
    ),
    'Private route in sitemap',
  );
}
assert.ok(
  !serializeJsonLd({ text: '</script><script>alert(1)</script>' }).includes(
    '<',
  ),
);
assert.equal(JSON.parse(serializeJsonLd({ text: '<tag>' })).text, '<tag>');
assert.equal(
  publicPageHead('Test', 'Description', '/test').links[0].href,
  `${origin}/test`,
);

// Match robots rules using their path wildcards and end markers.
const matches = (path, pattern) =>
  new RegExp(
    '^' +
      pattern
        .replace(/[$]$/, '')
        .split('*')
        .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
        .join('.*') +
      (pattern.endsWith('$') ? '$' : ''),
  ).test(path);
for (const rule of robots().rules) {
  for (const path of [
    QUESTION_ROOT,
    `${QUESTION_ROOT}/what-is-a-resume`,
    `${QUESTION_ROOT}/topic/ats`,
  ])
    assert.ok(
      !rule.disallow.some((pattern) => matches(path, pattern)),
      `Public library blocked for ${rule.userAgent}`,
    );
  for (const path of [
    '/resume',
    '/resume/create',
    '/oauth/authorize',
    '/api/resume/123',
    '/r/123',
  ])
    assert.ok(
      rule.disallow.some((pattern) => matches(path, pattern)),
      `Private route allowed: ${path}`,
    );
}
console.log(
  `Content checks passed: ${questions.length} unique answers, ${topics.length} topics, sitemap coverage, canonical origin, JSON-LD escaping, and crawler boundaries.`,
);
if (process.argv.includes('--content-only')) process.exit(0);

// Test the built application over HTTP: no JavaScript execution or sign-in required.
const socket = createServer().listen(0, '127.0.0.1');
await once(socket, 'listening');
const port = socket.address().port;
await new Promise((resolve) => socket.close(resolve));
const server = spawn(process.execPath, ['scripts/serve.mjs'], {
  env: { ...process.env, PORT: String(port), HOST: '127.0.0.1' },
  stdio: ['ignore', 'pipe', 'pipe'],
});
let output = '';
server.stdout.on('data', (chunk) => {
  output += chunk;
});
server.stderr.on('data', (chunk) => {
  output += chunk;
});
const base = `http://127.0.0.1:${port}`;
const decode = (text) =>
  text
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
const attr = (html, name, value) =>
  [...html.matchAll(/<meta\b[^>]*>/g)].find(([tag]) =>
    tag.includes(`${name}="${value}"`),
  )?.[0];
const parseGraphs = (html) =>
  [
    ...html.matchAll(
      /<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g,
    ),
  ].flatMap((match) => JSON.parse(match[1])['@graph'] ?? []);
async function page(path, expectedStatus = 200) {
  const response = await fetch(base + path, {
    signal: AbortSignal.timeout(20000),
  });
  const html = await response.text();
  assert.equal(
    response.status,
    expectedStatus,
    `${path}: ${html.slice(0, 200)}`,
  );
  return html;
}
try {
  for (let attempt = 0; attempt < 100; attempt++) {
    if (server.exitCode !== null) throw new Error(output);
    if (output.includes('Resumely:')) break;
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  assert.ok(output.includes('Resumely:'), `Server did not start: ${output}`);
  const home = await page('/');
  const faq = parseGraphs(home).find((node) => node['@type'] === 'FAQPage');
  assert.equal(faq?.mainEntity.length, productFaqs.length);
  for (const item of productFaqs) {
    assert.ok(
      decode(home).includes(item.answer),
      `Homepage FAQ must be server rendered: ${item.id}`,
    );
    assert.equal(
      faq.mainEntity.find((entry) => entry.name === item.question)
        ?.acceptedAnswer.text,
      item.answer,
    );
  }
  assert.ok(
    home.includes('href="/resume-questions"'),
    'Library must be discoverable from home',
  );
  const hub = await page(QUESTION_ROOT);
  assert.equal((hub.match(/<h1\b/g) ?? []).length, 1);
  for (const question of questions)
    assert.ok(
      hub.includes(`href="${QUESTION_ROOT}/${question.slug}"`),
      `Orphan question: ${question.slug}`,
    );
  const xml = await page('/sitemap.xml');
  for (const entry of entries)
    assert.ok(xml.includes(`<loc>${entry.url}</loc>`), entry.url);
  assert.match(await page('/robots.txt'), /Disallow: \/resume\$/);
  const titles = new Set();
  const descriptions = new Set();
  // Small batches avoid hammering the local SSR server.
  for (let index = 0; index < questions.length; index += 4)
    await Promise.all(
      questions.slice(index, index + 4).map(async (question) => {
        const path = `${QUESTION_ROOT}/${question.slug}`;
        const html = await page(path);
        const heading = decode(
          html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? '',
        );
        assert.equal(heading, question.question, `Missing SSR answer: ${path}`);
        assert.ok(
          decode(html).includes(question.answer),
          `Answer not present without JS: ${path}`,
        );
        assert.equal((html.match(/<h1\b/g) ?? []).length, 1);
        assert.equal(
          (html.match(/rel="canonical"/g) ?? []).length,
          1,
          `Duplicate canonicals: ${path}`,
        );
        assert.ok(html.includes(`href="${origin}${path}"`));
        assert.ok(
          !attr(html, 'name', 'robots')?.includes('noindex'),
          `Accidental noindex: ${path}`,
        );
        assert.ok(
          attr(html, 'property', 'og:url')?.includes(`${origin}${path}`),
        );
        assert.ok(attr(html, 'name', 'twitter:title'));
        const title = html.match(/<title>(.*?)<\/title>/)?.[1];
        const description = attr(html, 'name', 'description');
        assert.ok(title && !titles.has(title), `Duplicate title: ${path}`);
        assert.ok(
          description && !descriptions.has(description),
          `Duplicate description: ${path}`,
        );
        titles.add(title);
        descriptions.add(description);
        const graph = parseGraphs(html);
        const article = graph.find((node) => node['@type'] === 'Article');
        assert.equal(article?.headline, question.question);
        assert.ok(
          article?.articleBody.includes(question.answer),
          `Schema/visible text mismatch: ${path}`,
        );
        assert.equal(
          article?.mainEntity.acceptedAnswer.text,
          article.articleBody,
        );
        assert.equal(article?.dateModified, question.updatedAt);
        assert.equal(
          graph
            .find((node) => node['@type'] === 'BreadcrumbList')
            ?.itemListElement.at(-1).item,
          origin + path,
        );
        assert.ok(
          !graph.some((node) => node['@type'] === 'QAPage'),
          'Editorial content is not a user answer forum',
        );
      }),
    );
  for (const topic of topics) {
    const path = `${QUESTION_ROOT}/topic/${topic.slug}`;
    const html = await page(path);
    assert.ok(
      parseGraphs(html).some((node) => node['@type'] === 'CollectionPage'),
    );
    for (const question of questions.filter((q) => q.topic === topic.slug))
      assert.ok(html.includes(`href="${QUESTION_ROOT}/${question.slug}"`));
  }
  await page(`${QUESTION_ROOT}/editorial-policy`);
  for (const path of [
    `${QUESTION_ROOT}/does-not-exist`,
    `${QUESTION_ROOT}/topic/missing`,
    `${QUESTION_ROOT}/WHAT-IS-A-RESUME`,
  ]) {
    const html = await page(path, 404);
    assert.ok(
      attr(html, 'name', 'robots')?.includes('noindex'),
      `404 must not index: ${path}`,
    );
  }
  for (const path of ['/auth', '/resume'])
    assert.ok(
      attr(await page(path), 'name', 'robots')?.includes('noindex'),
      `Private page should not index: ${path}`,
    );
  // Editorial files are not a separate duplicated answer index.
  assert.ok(
    (await readFile('public/llms.txt', 'utf8')).includes(
      `${origin}${QUESTION_ROOT}`,
    ),
  );
  console.log(
    `HTTP checks passed: ${questions.length} answer pages, ${topics.length} topic pages, hub, editorial policy, metadata, structured data, sitemap, robots, private-page directives, and real 404 responses.`,
  );
} finally {
  server.kill();
  if (server.exitCode === null) await once(server, 'exit');
}
