import { useLocation, useNavigate, useParams as routeParams } from '@tanstack/react-router';
import { useMemo } from 'react';

export function usePathname() { return useLocation({ select: state => state.pathname }); }
export function useSearchParams() {
  const search = useLocation({ select: state => state.searchStr });
  return useMemo(() => new URLSearchParams(search), [search]);
}
export function useParams<T>() { const params = routeParams({ strict: false }); return params as T; }
export function useRouter() {
  const navigate = useNavigate();
  return useMemo(() => ({
    push: (to: string) => void navigate({ to }),
    replace: (to: string, options?: { scroll?: boolean }) => void navigate({ to, replace: true, resetScroll: options?.scroll !== false }),
    back: () => window.history.back(),
  }), [navigate]);
}
