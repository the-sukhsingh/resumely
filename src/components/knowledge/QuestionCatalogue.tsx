import { useMemo, useState } from 'react';
import Link from '@/components/navigation/Link';
import { Search, ArrowUpRight } from 'lucide-react';
import type { QuestionSummary } from '@/content/resume-questions/questions';
import {
  QUESTION_ROOT,
  topics,
  type TopicSlug,
} from '@/content/resume-questions/topics';
import { readingLink } from './KnowledgeLayout';
import { filterQuestions } from '@/lib/question-search';

export default function QuestionCatalogue({
  questions,
  topic,
}: {
  questions: QuestionSummary[];
  topic?: TopicSlug;
}) {
  const [query, setQuery] = useState('');
  const result = useMemo(
    () => filterQuestions(questions, query, topic),
    [questions, query, topic],
  );
  const groups = topics
    .filter((item) => !topic || item.slug === topic)
    .map((item) => ({
      ...item,
      questions: result.filter((q) => q.topic === item.slug),
    }));

  return (
    <>
      <div className="my-10 max-w-2xl">
        <label
          htmlFor="question-search"
          className="mb-2 block text-sm font-medium"
        >
          Find a resume question
        </label>
        <div className="flex min-h-12 items-center gap-3 rounded-xl border border-border bg-muted/30 px-4 focus-within:ring-2 focus-within:ring-ring">
          <Search
            aria-hidden="true"
            className="size-4 shrink-0 text-muted-foreground"
          />
          <input
            id="question-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Try ATS, career change, GPA…"
            className="min-w-0 flex-1 bg-transparent py-3 text-base outline-none"
            autoComplete="off"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="min-h-11 px-2 text-sm underline underline-offset-4"
            >
              Clear
            </button>
          )}
        </div>
        <p role="status" className="mt-3 text-sm text-muted-foreground">
          {result.length} {result.length === 1 ? 'question' : 'questions'}
          {query.trim() ? ' found' : ' to explore'}
        </p>
      </div>
      {!topic && (
        <nav aria-label="Resume topics" className="mb-14 flex flex-wrap gap-2">
          {topics.map((item) => (
            <Link
              key={item.slug}
              href={`${QUESTION_ROOT}/topic/${item.slug}`}
              className="rounded-full border border-border px-4 py-2 text-sm hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              {item.name}
            </Link>
          ))}
        </nav>
      )}
      {result.length === 0 && (
        <div className="border-y border-border py-10">
          <h2 className="font-serif text-2xl">Try a broader question.</h2>
          <p className="mt-3 text-muted-foreground">
            Search for a topic such as experience, formatting, or skills, or{' '}
            <Link href="/support" className={readingLink}>
              suggest a question
            </Link>
            .
          </p>
        </div>
      )}
      <div className="space-y-14">
        {groups
          .filter((group) => group.questions.length > 0)
          .map((group) => (
            <section key={group.slug} aria-labelledby={`topic-${group.slug}`}>
              <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3 border-b border-border pb-4">
                <h2
                  id={`topic-${group.slug}`}
                  className="font-serif text-2xl sm:text-3xl"
                >
                  {group.name}
                </h2>
                {!topic && (
                  <Link
                    href={`${QUESTION_ROOT}/topic/${group.slug}`}
                    className={`text-sm text-muted-foreground ${readingLink}`}
                  >
                    Explore topic <span aria-hidden="true">↗</span>
                  </Link>
                )}
              </div>
              <ul className="grid gap-x-10 sm:grid-cols-2">
                {group.questions.map((item) => (
                  <li key={item.slug} className="border-b border-border/60">
                    <Link
                      href={`${QUESTION_ROOT}/${item.slug}`}
                      className="group flex min-h-20 items-start justify-between gap-5 rounded-sm py-5 focus-visible:outline-2 focus-visible:outline-offset-4"
                    >
                      <span>
                        <h3 className="text-base font-medium leading-6 group-hover:underline group-hover:underline-offset-4">
                          {item.question}
                        </h3>
                        <p className="mt-2 text-sm leading-6 text-muted-foreground">
                          {item.description}
                        </p>
                      </span>
                      <ArrowUpRight
                        aria-hidden="true"
                        className="mt-1 size-4 shrink-0 text-muted-foreground"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
      </div>
    </>
  );
}
