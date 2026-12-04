import assert from 'node:assert/strict';
import { loadEnv } from 'vite';
import { encode } from '@auth/core/jwt';

const origin = process.env.LOCAL_CHECK_URL || 'http://127.0.0.1:3000';
assert.ok(['localhost', '127.0.0.1'].includes(new URL(origin).hostname), 'Checks must target a local server');
const results = [];
// The local production server must negotiate compression without corrupting assets.
const homepage = await fetch(origin);
const homepageHtml = await homepage.text();
const stylesheet = homepageHtml.match(/href="([^"]+\.css)"/);
assert.ok(stylesheet, 'Homepage links its stylesheet');
assert.doesNotMatch(homepageHtml, /self\.\$_TSR/, 'Anonymous home must not serialize unused app hydration data');
const jsonHomepage = await fetch(origin, { headers: { accept: 'application/json' } });
assert.equal(jsonHomepage.status, 406, 'Preserve the HTML-only homepage contract');
const sessionHomepage = await fetch(origin, { headers: { cookie: 'next-auth.session-token=local-renderer-probe' } });
assert.equal(sessionHomepage.status, 200);
assert.match(await sessionHomepage.text(), /self\.\$_TSR/, 'Session-cookie requests must retain the existing authenticated SSR path');
const assetUrl = new URL(stylesheet[1], origin);
const compressedAsset = await fetch(assetUrl, { headers: { 'accept-encoding': 'gzip' } });
assert.equal(compressedAsset.headers.get('content-encoding'), 'gzip');
assert.match(compressedAsset.headers.get('vary') || '', /Accept-Encoding/i);
const plainAsset = await fetch(assetUrl, { headers: { 'accept-encoding': 'gzip;q=0' } });
assert.equal(plainAsset.headers.get('content-encoding'), null, 'Honor gzip;q=0');
assert.equal(await compressedAsset.text(), await plainAsset.text(), 'Compressed CSS decodes to the original');
const assetHead = await fetch(assetUrl, { method: 'HEAD', headers: { 'accept-encoding': 'gzip' } });
assert.equal(assetHead.status, 200);
assert.equal(await assetHead.text(), '', 'HEAD must not send a compressed body');
for (const [path, status] of [
  ['/', 200], ['/resume', 200], ['/tracker', 200], ['/ats', 200], ['/mcp', 200],
  ['/privacy', 200], ['/terms', 200], ['/security', 200], ['/support', 200],
  ['/oauth/connections', 200], ['/oauth/authorize', 200], ['/robots.txt', 200], ['/sitemap.xml', 200],
  ['/.well-known/oauth-authorization-server', 200], ['/.well-known/oauth-protected-resource/api/mcp', 200],
  ['/api/mcp', 401], ['/api/auth/session', 200], ['/api/auth/csrf', 200], ['/api/auth/providers', 200],
  ['/not-a-real-route', 404],
]) {
  const start = performance.now();
  const response = await fetch(origin + path);
  const body = await response.text();
  assert.equal(response.status, status, path);
  assert.ok(!body.includes('Something went wrong!'), path);
  if (path === '/') {
    assert.match(response.headers.get('cache-control') || '', /private.*no-store/);
    assert.match(body, /<html/);
    assert.match(body, /application\/ld\+json/);
    assert.doesNotMatch(body, /create-pdf-blob[^" ]*\.js/);
    assert.doesNotMatch(body, /react-pdf[^" ]*\.js/);
  }
  results.push({ path, status, ms: Math.round(performance.now() - start) });
}
for (const path of ['/api/checkout', '/api/parse-resume']) {
  const response = await fetch(origin + path, { method: 'POST' });
  assert.equal(response.status, 401, path);
}
const csrfResponse = await fetch(origin + '/api/auth/csrf');
const { csrfToken } = await csrfResponse.json();
const cookies = csrfResponse.headers.getSetCookie().map(cookie => cookie.split(';')[0]).join('; ');
assert.doesNotMatch(cookies, /__Secure-/, 'local HTTP sign-in must use local cookies');
const login = await fetch(origin + '/api/auth/signin/google', {
  method: 'POST',
  headers: { Cookie: cookies, 'Content-Type': 'application/x-www-form-urlencoded', 'X-Auth-Return-Redirect': '1' },
  body: new URLSearchParams({ csrfToken, callbackUrl: origin + '/resume' }),
});
assert.equal(login.status, 200);
const authorizationUrl = new URL((await login.json()).url);
assert.equal(authorizationUrl.hostname, 'accounts.google.com');
assert.equal(authorizationUrl.searchParams.get('redirect_uri'), origin + '/api/auth/callback/google');

// Exercise real session decryption without contacting Google or writing user data.
const env = loadEnv('production', process.cwd(), '');
const secret = env.AUTH_SECRET || env.NEXTAUTH_SECRET;
assert.ok(secret, 'Configure AUTH_SECRET or NEXTAUTH_SECRET locally');
const token = await encode({ secret, salt: 'next-auth.session-token', token: { sub: 'local-test', convexId: 'local-test-user', email: 'local-check@example.invalid', name: 'Local auth check' } });
const timings = [];
for (let i = 0; i < 5; i++) {
  const start = performance.now();
  const response = await fetch(origin + '/api/auth/session', { headers: { Cookie: `next-auth.session-token=${token}` } });
  assert.equal(response.status, 200);
  assert.equal((await response.json()).user.id, 'local-test-user');
  timings.push(Math.round(performance.now() - start));
}
console.log(JSON.stringify({ pages: results, signedSessionMs: timings, checks: ['20 routes', 'protected POST guards', 'Google authorization URL and local callback', 'signed session decoding', 'homepage excludes PDF bundles'] }, null, 2));
