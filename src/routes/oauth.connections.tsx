import { createFileRoute } from '@tanstack/react-router';
import { getConnections } from '@/server/oauth';
import Page from '@/app/oauth/connections/page';

export const Route = createFileRoute('/oauth/connections')({
  loader: () => getConnections(),
  head: () => ({ meta: [{ title: 'Connected apps | Resumely' }, { name: 'robots', content: 'noindex,nofollow' }] }),
  component: () => <Page connections={Route.useLoaderData()} />,
});
