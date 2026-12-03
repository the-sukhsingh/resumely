import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/.well-known/$')({
  server: { handlers: {
    GET: async ({ request, params }) => { const endpoint = await import('@/app/.well-known/[...metadata]/route'); return endpoint.GET(request, { params: Promise.resolve({metadata: (params._splat ?? "").split("/")}) }); },
  } },
});
