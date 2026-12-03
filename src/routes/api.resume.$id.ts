import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/api/resume/$id')({
  server: { handlers: {
    GET: async ({ request, params }) => { const endpoint = await import('@/app/api/resume/[id]/route'); return endpoint.GET(request, { params: Promise.resolve({id: params.id}) }); },
    OPTIONS: async ({ request, params }) => { const endpoint = await import('@/app/api/resume/[id]/route'); return endpoint.OPTIONS(); },
  } },
});
