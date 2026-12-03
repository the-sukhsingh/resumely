import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/api/parse-resume')({
  server: { handlers: {
    POST: async ({ request, params }) => { const endpoint = await import('@/app/api/parse-resume/route'); return endpoint.POST(request); },
  } },
});
