import { createFileRoute } from '@tanstack/react-router';
import Page from '@/app/page';
import { indexMetadata as metadata } from '@/lib/page-metadata';
import { metadataHead } from '@/lib/metadata';

export const Route = createFileRoute('/')({
  server: {
    handlers: {
      GET: async ({ request, next }) => {
        if (request.headers.get('cookie')?.includes('next-auth.session-token') || !/(^|,)\s*(\*\/\*|text\/html)/.test(request.headers.get('accept') || '*/*')) return next();
        const { renderPublicHome } = await import('@/server/public-home');
        return renderPublicHome(request);
      },
    },
  },
  head: () => metadataHead(metadata),
  component: Page,
});
