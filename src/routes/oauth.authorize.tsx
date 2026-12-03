import { createFileRoute } from '@tanstack/react-router';
import { getAuthorization } from '@/server/oauth';
import Page from '@/app/oauth/authorize/page';

export const Route = createFileRoute('/oauth/authorize')({
  loader: ({ location }) => getAuthorization({ data: location.searchStr }),
  head: () => ({ meta: [{ title: 'Connect to Resumely' }, { name: 'robots', content: 'noindex,nofollow' }, { name: 'referrer', content: 'no-referrer' }] }),
  component: () => <Page authorization={Route.useLoaderData()} />,
});
