import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/api/webhooks/dodo-payments')({
  server: { handlers: {
    POST: async ({ request, params }) => { const endpoint = await import('@/app/api/webhooks/dodo-payments/route'); return endpoint.POST(request); },
  } },
});
