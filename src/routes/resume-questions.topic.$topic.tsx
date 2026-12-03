import { createFileRoute, notFound } from '@tanstack/react-router';
import { getQuestionCatalogue } from '@/server/resume-questions';
import { QUESTION_ROOT, topicBySlug } from '@/content/resume-questions/topics';
import { absoluteUrl, breadcrumbGraph, publicPageHead } from '@/lib/seo';
import KnowledgeLayout, {
  KnowledgeBreadcrumbs,
  KnowledgeCta,
} from '@/components/knowledge/KnowledgeLayout';
import QuestionCatalogue from '@/components/knowledge/QuestionCatalogue';

export const Route = createFileRoute('/resume-questions/topic/$topic')({
  loader: async ({ params }) => {
    const topic = topicBySlug(params.topic);
    if (!topic) throw notFound();
    const questions = (await getQuestionCatalogue()).filter(
      (question) => question.topic === topic.slug,
    );
    return { topic, questions };
  },
  head: ({ loaderData }) => {
    if (!loaderData)
      return { meta: [{ name: 'robots', content: 'noindex,follow' }] };
    const { topic, questions } = loaderData;
    const path = `${QUESTION_ROOT}/topic/${topic.slug}`;
    return publicPageHead(
      `${topic.name}: Resume Questions`,
      topic.description,
      path,
      [
        {
          '@type': 'CollectionPage',
          name: `${topic.name}: Resume Questions`,
          url: absoluteUrl(path),
          mainEntity: {
            '@type': 'ItemList',
            itemListElement: questions.map((question, index) => ({
              '@type': 'ListItem',
              position: index + 1,
              name: question.question,
              url: absoluteUrl(`${QUESTION_ROOT}/${question.slug}`),
            })),
          },
        },
        breadcrumbGraph([
          { name: 'Home', path: '/' },
          { name: 'Resume questions', path: QUESTION_ROOT },
          { name: topic.name, path },
        ]),
      ],
    );
  },
  component: TopicPage,
});

function TopicPage() {
  const { topic, questions } = Route.useLoaderData();
  return (
    <KnowledgeLayout>
      <KnowledgeBreadcrumbs
        items={[
          { name: 'Home', path: '/' },
          { name: 'Resume questions', path: QUESTION_ROOT },
          { name: topic.name },
        ]}
      />
      <h1 className="max-w-3xl font-serif text-4xl tracking-tight sm:text-6xl">
        {topic.name}
      </h1>
      <p className="mt-6 max-w-2xl text-lg leading-8 text-muted-foreground">
        {topic.description}
      </p>
      <QuestionCatalogue questions={questions} topic={topic.slug} />
      <KnowledgeCta />
    </KnowledgeLayout>
  );
}
