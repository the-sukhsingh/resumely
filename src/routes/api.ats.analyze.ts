import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/api/ats/analyze')({
  server: { handlers: {
    POST: async ({ request, params }) => { const endpoint = await import('@/app/api/ats/analyze/route'); return endpoint.POST(request); },
  } },
});
