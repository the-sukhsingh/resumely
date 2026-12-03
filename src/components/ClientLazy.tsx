import { lazy, Suspense, useEffect, useState, type ComponentType } from 'react';

/** Browser-only modules (PDF canvas/editor) stay out of the server render. */
export default function clientLazy<P extends object>(load: () => Promise<{ default: ComponentType<P> }>, options?: { ssr?: boolean; loading?: ComponentType }) {
  const Component = lazy(load);
  const Loading = options?.loading;
  return function ClientLazy(props: P) {
    const [mounted, setMounted] = useState(false);
    useEffect(() => setMounted(true), []);
    const fallback = Loading ? <Loading /> : null;
    return mounted ? <Suspense fallback={fallback}><Component {...props} /></Suspense> : fallback;
  };
}
