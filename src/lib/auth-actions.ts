async function authPost(action: string, redirectTo: string) {
  const csrfResponse = await fetch('/api/auth/csrf', { cache: 'no-store' });
  if (!csrfResponse.ok) throw new Error('Unable to start authentication. Please try again.');
  const { csrfToken } = await csrfResponse.json();
  const response = await fetch(`/api/auth/${action}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'X-Auth-Return-Redirect': '1' },
    body: new URLSearchParams({ csrfToken, callbackUrl: new URL(redirectTo, window.location.origin).href }),
  });
  const result = await response.json();
  if (!response.ok || !result.url) throw new Error('Authentication failed. Please try again.');
  return result.url as string;
}

export async function signIn(provider = 'google', options?: { redirectTo?: string }) {
  window.location.assign(await authPost(`signin/${encodeURIComponent(provider)}`, options?.redirectTo ?? window.location.href));
}

export async function signOut() {
  const url = await authPost('signout', '/');
  const channel = new BroadcastChannel('resumely-session');
  channel.postMessage('signout');
  channel.close();
  window.location.assign(url);
}
