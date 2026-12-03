import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Session } from '@auth/core/types';

const SessionContext = createContext<{ data: Session | null; status: 'loading' | 'authenticated' | 'unauthenticated' }>({ data: null, status: 'loading' });

export function SessionProvider({ session, children }: { session: Session | null; children: ReactNode }) {
  const [current, setCurrent] = useState(session);
  useEffect(() => {
    // Synchronize sign-out/account changes across tabs without a reload waterfall.
    const channel = new BroadcastChannel('resumely-session');
    let active = true;
    let expiryTimer: ReturnType<typeof setTimeout>;
    const scheduleExpiry = (value: Session | null) => {
      clearTimeout(expiryTimer);
      if (value) expiryTimer = setTimeout(() => void refresh(), Math.min(Math.max(Date.parse(value.expires) - Date.now(), 1000), 2 ** 31 - 1));
    };
    const refresh = async () => {
      try {
        const response = await fetch('/api/auth/session', { cache: 'no-store' });
        if (!response.ok) return;
        const next = await response.json();
        if (!active) return;
        const value = next?.user ? next : null;
        setCurrent(value);
        scheduleExpiry(value);
      } catch { /* Preserve the verified session while offline. */ }
    };
    channel.onmessage = () => void refresh();
    if (session) channel.postMessage('session');
    scheduleExpiry(session);
    return () => { active = false; clearTimeout(expiryTimer); channel.close(); };
  }, []);
  return <SessionContext.Provider value={{ data: current, status: current ? 'authenticated' : 'unauthenticated' }}>{children}</SessionContext.Provider>;
}

export const useSession = () => useContext(SessionContext);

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
