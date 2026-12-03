import { createServerFn } from '@tanstack/react-start';

export const getAuthorization = createServerFn({ method: 'GET' })
  .validator((search: string) => search)
  .handler(async ({ data }) => {
    const { parseAuthorization, OAuthError } = await import('@/lib/oauth/protocol');
    const { oauthStore } = await import('@/lib/oauth/store');
    try {
      const request = parseAuthorization(new URLSearchParams(data));
      const client = await oauthStore('client', { clientId: request.clientId, redirectUri: request.redirectUri });
      if (!('clientName' in client) || typeof client.clientName !== 'string') throw new Error('Invalid client');
      return { request, clientName: client.clientName, error: null };
    } catch (error) {
      return { request: null, clientName: null, error: error instanceof OAuthError ? error.message : 'Resumely is unable to connect right now. Please try again shortly.' };
    }
  });

export const decideAuthorization = createServerFn({ method: 'POST' })
  .validator((value: { search: string; approve: boolean }) => {
    if (typeof value.search !== 'string' || typeof value.approve !== 'boolean') throw new Error('Invalid decision');
    return value;
  })
  .handler(async ({ data }) => {
    const { auth } = await import('@/auth');
    const { oauthStore } = await import('@/lib/oauth/store');
    const { parseAuthorization, authorizationRedirect, hashToken, newSecret } = await import('@/lib/oauth/protocol');
    const session = await auth();
    if (!session?.user?.email) throw new Error('Sign in to Resumely first');
    const request = parseAuthorization(new URLSearchParams(data.search));
    await oauthStore('client', { clientId: request.clientId, redirectUri: request.redirectUri });
    if (!data.approve) return authorizationRedirect(request.redirectUri, request.state, { error: 'access_denied', error_description: 'The user declined access' });
    const code = newSecret('rsm_code_');
    await oauthStore('authorize', { clientId: request.clientId, redirectUri: request.redirectUri, resource: request.resource, challenge: request.challenge, codeHash: hashToken(code), email: session.user.email });
    return authorizationRedirect(request.redirectUri, request.state, { code });
  });

export const getConnections = createServerFn({ method: 'GET' }).handler(async () => {
  const { auth } = await import('@/auth');
  const { oauthStore } = await import('@/lib/oauth/store');
  const session = await auth();
  if (!session?.user?.email) return [];
  const result = await oauthStore('connections', { email: session.user.email });
  return 'connections' in result ? result.connections ?? [] : [];
});

export const disconnectApp = createServerFn({ method: 'POST' })
  .validator((id: string) => { if (typeof id !== 'string') throw new Error('Invalid connection'); return id; })
  .handler(async ({ data }) => {
    const { auth } = await import('@/auth');
    const { oauthStore } = await import('@/lib/oauth/store');
    const session = await auth();
    if (!session?.user?.email) throw new Error('Sign in to Resumely first');
    await oauthStore('disconnect', { email: session.user.email, grantId: data });
  });
