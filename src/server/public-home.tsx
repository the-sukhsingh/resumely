import { createMemoryHistory, RouterProvider } from '@tanstack/react-router';
import { renderToReadableStream } from 'react-dom/server';
import { getRouter } from '@/router';

/** Render the anonymous brochure without serializing an unused app hydration payload. */
export async function renderPublicHome(request: Request) {
  const url = new URL(request.url);
  const router = getRouter();
  router.update({
    history: createMemoryHistory({ initialEntries: [url.pathname + url.search] }),
    scrollRestoration: false,
  });
  await router.load();
  let failed = false;
  const html = await renderToReadableStream(<RouterProvider router={router} />, {
    signal: request.signal,
    progressiveChunkSize: Number.POSITIVE_INFINITY,
    onError(error) { failed = true; console.error('Unable to render public homepage', error); },
  });
  await html.allReady;
  return new Response(html, {
    status: failed ? 500 : 200,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'private, no-store' },
  });
}
