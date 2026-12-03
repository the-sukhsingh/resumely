import { createFileRoute } from '@tanstack/react-router';
import Page from '@/app/r/[id]/page';
import { getPublicResume } from '@/server/public-resume';
export const Route = createFileRoute('/r/$id')({
  loader: ({ params }) => getPublicResume({ data: params.id }),
  head: ({ loaderData: resume, params }) => {
    const name = resume?.personalInfo?.name || resume?.name || 'Candidate';
    const role = resume?.experience?.[0]?.position;
    const title = !resume ? 'Resume Not Found | Resumely' : role ? `${name} - ${role} | Resumely` : `${name}'s Resume | Resumely`;
    const description = resume?.summary || `View ${name}'s professional resume on Resumely.`;
    return {
      meta: [{ title }, { name: 'description', content: description }, { property: 'og:title', content: title }, { property: 'og:description', content: description }, { property: 'og:type', content: 'profile' }],
      links: [{ rel: 'canonical', href: `${import.meta.env.VITE_APP_URL || 'https://resumely.tech'}/r/${params.id}` }],
    };
  },
  component: () => <Page id={Route.useParams().id} resume={Route.useLoaderData()} />,
});
