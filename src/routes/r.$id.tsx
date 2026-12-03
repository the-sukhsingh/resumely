import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/r/$id')({
  server: { handlers: {
    GET: async ({ params }) => {
      const { getPublicResumePdf } = await import('@/server/public-resume');
      return getPublicResumePdf(params.id);
    },
  } },
});
