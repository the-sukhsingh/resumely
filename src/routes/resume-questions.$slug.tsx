import { createFileRoute, notFound } from '@tanstack/react-router';
import { getResumeQuestion } from '@/server/resume-questions';
import {
  QUESTION_ROOT,
  sources,
  topicBySlug,
} from '@/content/resume-questions/topics';
import { absoluteUrl, breadcrumbGraph, publicPageHead } from '@/lib/seo';
import KnowledgeLayout, {
  KnowledgeBreadcrumbs,
  KnowledgeCta,
  readingLink,
} from '@/components/knowledge/KnowledgeLayout';
import Link from '@/components/navigation/Link';

export const Route = createFileRoute('/resume-questions/$slug')({
  loader: async ({ params }) => {
    const result = await getResumeQuestion({ data: params.slug });
    if (!result) throw notFound();
    return result;
  },
  head: ({ loaderData }) => {
    if (!loaderData)
      return { meta: [{ name: 'robots', content: 'noindex,follow' }] };
    const { question } = loaderData;
    const topic = topicBySlug(question.topic)!;
    const path = `${QUESTION_ROOT}/${question.slug}`;
    const url = absoluteUrl(path);
    const answer = [
      question.answer,
      question.advice,
      `Illustrative example: ${question.example}`,
      `Avoid: ${question.avoid}`,
    ].join('\n\n');
    return publicPageHead(
      question.question,
      question.answer.slice(0, 155).replace(/\s+\S*$/, '') + '…',
      path,
      [
        {
          '@type': 'Article',
          '@id': `${url}#article`,
          headline: question.question,
          description: question.answer,
          articleBody: answer,
          articleSection: topic.name,
          inLanguage: 'en',
          datePublished: question.publishedAt,
          dateModified: question.updatedAt,
          author: {
            '@type': 'Organization',
            name: 'Resumely',
            url: absoluteUrl(`${QUESTION_ROOT}/editorial-policy`),
          },
          publisher: {
            '@id': absoluteUrl('/#organization'),
            '@type': 'Organization',
            name: 'Resumely',
            url: absoluteUrl('/'),
          },
          mainEntityOfPage: url,
          mainEntity: {
            '@type': 'Question',
            name: question.question,
            acceptedAnswer: { '@type': 'Answer', text: answer },
          },
        },
        breadcrumbGraph([
          { name: 'Home', path: '/' },
          { name: 'Resume questions', path: QUESTION_ROOT },
          { name: topic.name, path: `${QUESTION_ROOT}/topic/${topic.slug}` },
          { name: question.question, path },
        ]),
      ],
    );
  },
  component: QuestionPage,
});

function QuestionPage() {
  const { question, related } = Route.useLoaderData();
  const topic = topicBySlug(question.topic)!;
  return (
    <KnowledgeLayout>
      <KnowledgeBreadcrumbs
        items={[
          { name: 'Home', path: '/' },
          { name: 'Resume questions', path: QUESTION_ROOT },
          { name: topic.name, path: `${QUESTION_ROOT}/topic/${topic.slug}` },
        ]}
      />
      <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_240px] lg:gap-20">
        <article className="min-w-0" aria-labelledby="question-title">
          <h1
            id="question-title"
            className="font-serif text-4xl leading-[1.15] tracking-tight sm:text-5xl"
          >
            {question.question}
          </h1>
          <p className="mt-5 text-sm text-muted-foreground">
            By{' '}
            <Link
              href={`${QUESTION_ROOT}/editorial-policy`}
              className={readingLink}
            >
              Resumely
            </Link>{' '}
            · Updated{' '}
            <time dateTime={question.updatedAt}>
              {new Intl.DateTimeFormat('en', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                timeZone: 'UTC',
              }).format(new Date(`${question.updatedAt}T00:00:00Z`))}
            </time>
          </p>
          <p
            id="answer"
            className="mt-8 border-l-2 border-foreground pl-6 text-lg leading-8 sm:text-xl sm:leading-9"
          >
            {question.answer}
          </p>
          <section id="practical-guidance" className="mt-10">
            <h2 className="font-serif text-2xl">How to apply this</h2>
            <p className="mt-4 leading-8 text-muted-foreground">
              {question.advice}
            </p>
          </section>
          <section
            id="example"
            className="mt-10 rounded-xl border border-border bg-muted/30 p-6 sm:p-8"
          >
            <h2 className="text-sm font-medium">An example</h2>
            <p className="mt-4 leading-8">{question.example}</p>
            <p className="mt-4 text-xs leading-5 text-muted-foreground">
              Illustrative example. Use only details that match your own
              experience.
            </p>
          </section>
          <section id="common-mistake" className="mt-10">
            <h2 className="font-serif text-2xl">A mistake to avoid</h2>
            <p className="mt-4 leading-8 text-muted-foreground">
              {question.avoid}
            </p>
          </section>
          <section id="sources" className="mt-12 border-t border-border pt-6">
            <h2 className="text-sm font-medium">Sources & context</h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Resumely’s guidance combines general resume-writing principles
              with original illustrative examples. Requirements vary by employer
              and location. Check the actual job posting first.
            </p>
            <ul className="mt-3 space-y-2 text-sm">
              {(question.topic === 'formatting' || question.topic === 'ats'
                ? [sources.formatting]
                : question.topic === 'experience' || question.topic === 'roles'
                  ? [sources.experience]
                  : [sources.guide]
              ).map((source) => (
                <li key={source.url}>
                  <a href={source.url} className={readingLink}>
                    {source.name}
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm">
              <Link
                href={`${QUESTION_ROOT}/editorial-policy`}
                className={readingLink}
              >
                Read our editorial approach
              </Link>{' '}
              ·{' '}
              <Link href="/support" className={readingLink}>
                Suggest a correction
              </Link>
            </p>
          </section>
        </article>
        <aside
          aria-label="More on this topic"
          className="border-t border-border pt-6 lg:border-t-0 lg:pt-0"
        >
          <div className="lg:sticky lg:top-24">
            <p className="text-sm font-medium">On this page</p>
            <nav
              aria-label="On this page"
              className="mt-4 flex flex-col gap-3 text-sm text-muted-foreground"
            >
              <a href="#answer" className={readingLink}>
                The answer
              </a>
              <a href="#practical-guidance" className={readingLink}>
                How to apply this
              </a>
              <a href="#example" className={readingLink}>
                Example
              </a>
              <a href="#common-mistake" className={readingLink}>
                Mistake to avoid
              </a>
              <a href="#sources" className={readingLink}>
                Sources & context
              </a>
            </nav>
            <h2 className="mt-10 text-sm font-medium">Related questions</h2>
            <ul className="mt-4 space-y-5 text-sm leading-6">
              {related.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={`${QUESTION_ROOT}/${item.slug}`}
                    className={readingLink}
                  >
                    {item.question}
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              href={`${QUESTION_ROOT}/topic/${topic.slug}`}
              className={`mt-6 inline-block text-sm ${readingLink}`}
            >
              All {topic.name.toLowerCase()} questions
            </Link>
          </div>
        </aside>
      </div>
      <KnowledgeCta />
    </KnowledgeLayout>
  );
}
