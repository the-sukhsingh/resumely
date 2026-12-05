async function authPost(action: string, redirectTo: string, fields: Record<string, string> = {}) {
  const csrfResponse = await fetch('/api/auth/csrf', { cache: 'no-store' });
  if (!csrfResponse.ok) throw new Error('Unable to start authentication. Please try again.');
  const { csrfToken } = await csrfResponse.json();
  const response = await fetch(`/api/auth/${action}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'X-Auth-Return-Redirect': '1' },
    body: new URLSearchParams({ ...fields, csrfToken, callbackUrl: new URL(redirectTo, window.location.origin).href }),
  });
  const result = await response.json();
  if (!response.ok || !result.url) throw new Error('Authentication failed. Please try again.');
  return result.url as string;
}

export async function signIn(provider = 'google', options?: { redirectTo?: string }) {
  window.location.assign(await authPost(`signin/${encodeURIComponent(provider)}`, options?.redirectTo ?? window.location.href));
}

export async function signInWithReviewerCode(fields: { email: string; challenge: string; code: string }, redirectTo: string) {
  const url = await authPost('callback/reviewer-code', redirectTo, fields);
  const result = new URL(url, window.location.origin);
  if (result.searchParams.has('error') || result.pathname === '/api/auth/error') throw new Error('The code is invalid or expired. Request a new code if needed.');
  window.location.assign(url);
}

export async function signOut() {
  const url = await authPost('signout', '/');
  const channel = new BroadcastChannel('resumely-session');
  channel.postMessage('signout');
  channel.close();
  window.location.assign(url);
}
