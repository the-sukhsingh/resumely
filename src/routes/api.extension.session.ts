import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/api/extension/session')({
  server: { handlers: {
    OPTIONS: async ({ request, params }) => { const endpoint = await import('@/app/api/extension/session/route'); return endpoint.OPTIONS(request); },
    GET: async ({ request, params }) => { const endpoint = await import('@/app/api/extension/session/route'); return endpoint.GET(request); },
  } },
});
