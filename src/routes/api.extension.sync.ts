import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/api/extension/sync')({
  server: { handlers: {
    OPTIONS: async ({ request, params }) => { const endpoint = await import('@/app/api/extension/sync/route'); return endpoint.OPTIONS(); },
    GET: async ({ request, params }) => { const endpoint = await import('@/app/api/extension/sync/route'); return endpoint.GET(request); },
    POST: async ({ request, params }) => { const endpoint = await import('@/app/api/extension/sync/route'); return endpoint.POST(request); },
  } },
});
