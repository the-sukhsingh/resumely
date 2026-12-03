import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/api/mcp')({
  server: { handlers: {
    GET: async ({ request, params }) => { const endpoint = await import('@/app/api/mcp/route'); return endpoint.GET(request); },
    POST: async ({ request, params }) => { const endpoint = await import('@/app/api/mcp/route'); return endpoint.POST(request); },
    DELETE: async ({ request, params }) => { const endpoint = await import('@/app/api/mcp/route'); return endpoint.DELETE(request); },
  } },
});
