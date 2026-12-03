import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/api/auth/$')({
  server: { handlers: {
    GET: async ({ request, params }) => { const endpoint = await import('@/app/api/auth/[...nextauth]/route'); return endpoint.GET(request); },
    POST: async ({ request, params }) => { const endpoint = await import('@/app/api/auth/[...nextauth]/route'); return endpoint.POST(request); },
  } },
});
