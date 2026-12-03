import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/resume/view/$id')({
  server: { handlers: {
    GET: ({ request, params }) => Response.redirect(new URL(`/r/${encodeURIComponent(params.id)}`, request.url), 307),
  } },
});
