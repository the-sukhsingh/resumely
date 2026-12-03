import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/oauth/$action')({
  server: { handlers: {
    POST: async ({ request, params }) => { const endpoint = await import('@/app/oauth/[action]/route'); return endpoint.POST(request, { params: Promise.resolve({action: params.action}) }); },
    OPTIONS: async ({ request, params }) => { const endpoint = await import('@/app/oauth/[action]/route'); return endpoint.OPTIONS(); },
  } },
});
