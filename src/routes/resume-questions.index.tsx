import { createFileRoute } from '@tanstack/react-router';
import { getQuestionCatalogue } from '@/server/resume-questions';
import { absoluteUrl, breadcrumbGraph, publicPageHead } from '@/lib/seo';
import KnowledgeLayout, {
  KnowledgeCta,
  readingLink,
} from '@/components/knowledge/KnowledgeLayout';
import QuestionCatalogue from '@/components/knowledge/QuestionCatalogue';
import Link from '@/components/navigation/Link';
import { QUESTION_ROOT } from '@/content/resume-questions/topics';

export const Route = createFileRoute('/resume-questions/')({
  loader: () => getQuestionCatalogue(),
  head: ({ loaderData }) =>
    publicPageHead(
      'Resume Questions & Answers',
      'Practical answers to resume questions about ATS, formatting, experience, education, skills, career changes, and job applications. Includes examples by role.',
      QUESTION_ROOT,
      [
        {
          '@type': 'CollectionPage',
          '@id': absoluteUrl(QUESTION_ROOT),
          name: 'Resume Questions & Answers',
          url: absoluteUrl(QUESTION_ROOT),
          mainEntity: {
            '@type': 'ItemList',
            itemListElement: (loaderData ?? []).map((item, index) => ({
              '@type': 'ListItem',
              position: index + 1,
              name: item.question,
              url: absoluteUrl(`${QUESTION_ROOT}/${item.slug}`),
            })),
          },
        },
        breadcrumbGraph([
          { name: 'Home', path: '/' },
          { name: 'Resume questions', path: QUESTION_ROOT },
        ]),
      ],
    ),
  component: QuestionHub,
});

function QuestionHub() {
  const questions = Route.useLoaderData();
  return (
    <KnowledgeLayout>
      <p className="mb-5 text-sm text-muted-foreground">
        The Resumely resume library · {questions.length} questions
      </p>
      <h1 className="max-w-3xl font-serif text-5xl leading-[1.08] tracking-tight sm:text-7xl">
        A better resume starts
        <br className="hidden sm:block" /> with a good question.
      </h1>
      <p className="mt-6 max-w-2xl text-lg leading-8 text-muted-foreground">
        Clear answers, practical examples, and the details that make a resume
        easier to understand. From your first draft to your next career move.
      </p>
      <p className="mt-4 text-sm text-muted-foreground">
        Written by Resumely ·{' '}
        <Link
          href={`${QUESTION_ROOT}/editorial-policy`}
          className={readingLink}
        >
          Sources & editorial approach
        </Link>
      </p>
      <QuestionCatalogue questions={questions} />
      <KnowledgeCta />
    </KnowledgeLayout>
  );
}
