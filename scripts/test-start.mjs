import { build } from 'esbuild';
import { mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';

await mkdir('artifacts', { recursive: true });
await build({
  entryPoints: ['src/auth.ts'], bundle: true, platform: 'node', format: 'esm',
  outfile: 'artifacts/local-auth-test.mjs', packages: 'external',
  plugins: [{ name: 'isolated-auth', setup(builder) {
    builder.onResolve({ filter: /^convex\/browser$/ }, () => ({ path: 'convex', namespace: 'test' }));
    builder.onResolve({ filter: /^@tanstack\/react-start\/server$/ }, () => ({ path: 'request', namespace: 'test' }));
    builder.onLoad({ filter: /.*/, namespace: 'test' }, ({ path }) => ({ contents: path === 'convex' ? `
      export class ConvexHttpClient {
        async query() { globalThis.authQueries++; return { _id: 'convex-user' }; }
        async mutation() { return 'convex-user'; }
      }
    ` : `export const getRequest = () => { throw new Error('No request in unit tests'); }; export const appendResponseHeader = () => {};` }));
  } }],
});
globalThis.authQueries = 0;
const { getAuthConfig } = await import('../artifacts/local-auth-test.mjs');
const local = getAuthConfig(new Request('http://localhost:3000/'));
const hosted = getAuthConfig(new Request('https://resumely.tech/'));
assert.equal(local.cookies.sessionToken.name, 'next-auth.session-token');
assert.equal(local.cookies.sessionToken.options.secure, false);
assert.equal(local.cookies.sessionToken.options.domain, undefined);
assert.equal(hosted.cookies.sessionToken.name, '__Secure-next-auth.session-token');
assert.equal(hosted.cookies.sessionToken.options.secure, true);
assert.equal(hosted.cookies.sessionToken.options.domain, '.resumely.tech');

const session = { user: { email: 'demo@example.com' }, expires: '2030-01-01' };
const result = await local.callbacks.session({ session, token: { convexId: 'convex-user' } });
assert.equal(result.user.id, 'convex-user');
assert.equal(globalThis.authQueries, 0, 'session reads must not query Convex');
await local.callbacks.jwt({ token: { convexId: 'convex-user', email: 'demo@example.com' } });
assert.equal(globalThis.authQueries, 0, 'existing tokens must not query Convex');
const upgraded = await local.callbacks.jwt({ token: { email: 'demo@example.com' } });
assert.equal(upgraded.convexId, 'convex-user');
assert.equal(globalThis.authQueries, 1, 'legacy tokens look up their Convex ID once');
await local.callbacks.jwt({ token: upgraded });
assert.equal(globalThis.authQueries, 1, 'upgraded tokens must not repeat the lookup');
const user = { email: 'demo@example.com', name: 'Demo' };
assert.equal(await local.callbacks.signIn({ user }), true);
assert.equal(user.id, 'convex-user', 'sign-in stores the Convex ID in the signed token');
console.log('Auth checks passed: session reads, existing tokens, legacy token upgrade, sign-in identity, HTTP local cookies, HTTPS hosted cookies.');

// Client profile hydration must use server data until the subscription connects.
await build({
  stdin: { contents: `
    import React from 'react';
    import { renderToString } from 'react-dom/server';
    import { AuthProvider, useAuth } from './src/context/AuthContext';
    function Profile() { const auth = useAuth(); return <span>{auth.isLoading ? 'loading' : auth.user?.name ?? 'signed-out'}</span>; }
    export const renderProfile = initialUser => renderToString(<AuthProvider initialUser={initialUser}><Profile /></AuthProvider>);
  `, resolveDir: process.cwd(), loader: 'tsx' },
  bundle: true, platform: 'node', format: 'esm', packages: 'external', outfile: 'artifacts/local-profile-test.mjs',
  plugins: [{ name: 'isolated-profile', setup(builder) {
    builder.onResolve({ filter: /^@\/lib\/auth-client$/ }, () => ({ path: 'session', namespace: 'test' }));
    builder.onResolve({ filter: /^convex\/react$/ }, () => ({ path: 'convex', namespace: 'test' }));
    builder.onLoad({ filter: /.*/, namespace: 'test' }, ({ path }) => ({ contents: path === 'session'
      ? `export const useSession = () => globalThis.profileSession;`
      : `export const useQuery = () => globalThis.liveProfile; export const useMutation = () => () => {};` }));
  } }],
});
const { renderProfile } = await import('../artifacts/local-profile-test.mjs');
const profile = { _id: 'convex-user', email: 'demo@example.com', name: 'Instant profile' };
globalThis.profileSession = { data: session, status: 'authenticated' };
assert.match(renderProfile(profile), /Instant profile/);
globalThis.liveProfile = { ...profile, name: 'Live update' };
assert.match(renderProfile(profile), /Live update/);
globalThis.liveProfile = null;
assert.match(renderProfile(profile), /signed-out/);
globalThis.liveProfile = undefined;
globalThis.profileSession = { data: { user: { email: 'other@example.com' } }, status: 'authenticated' };
assert.doesNotMatch(renderProfile(profile), /Instant profile/);
globalThis.profileSession = { data: null, status: 'unauthenticated' };
assert.match(renderProfile(profile), /signed-out/);
console.log('Profile checks passed: initial hydration, live updates, deletion, account switch, sign-out.');
