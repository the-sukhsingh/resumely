import { createFileRoute } from '@tanstack/react-router';
import { publicPageHead } from '@/lib/seo';
import KnowledgeLayout, {
  KnowledgeBreadcrumbs,
  readingLink,
} from '@/components/knowledge/KnowledgeLayout';
import Link from '@/components/navigation/Link';
import { sources } from '@/content/resume-questions/topics';

export const Route = createFileRoute('/resume-questions/editorial-policy')({
  head: () =>
    publicPageHead(
      'How We Write Resume Answers',
      'Read the sourcing, AI assistance, example, correction, and maintenance policy for Resumely’s resume question library.',
      '/resume-questions/editorial-policy',
    ),
  component: EditorialPolicy,
});

function EditorialPolicy() {
  return (
    <KnowledgeLayout>
      <div className="max-w-3xl">
        <KnowledgeBreadcrumbs
          items={[
            { name: 'Resume questions', path: '/resume-questions' },
            { name: 'How we write' },
          ]}
        />
        <h1 className="font-serif text-4xl tracking-tight sm:text-5xl">
          Useful answers. Honest limits.
        </h1>
        <p className="mt-6 text-lg leading-8 text-muted-foreground">
          The Resumely resume library helps you make practical writing
          decisions. It is published by Resumely, the resume-building
          application, and is not an independent assessment of our product.
        </p>
        <div className="mt-10 space-y-9 text-base leading-8 text-muted-foreground">
          <section>
            <h2 className="font-serif text-2xl text-foreground">
              Who writes these answers?
            </h2>
            <p className="mt-3">
              This library was prepared with AI assistance for Resumely. The
              organizational byline identifies the publisher; it does not imply
              review by a certified career coach, recruiter, or subject-matter
              expert. We do not claim first-hand hiring research or guaranteed
              application outcomes.
            </p>
          </section>
          <section>
            <h2 className="font-serif text-2xl text-foreground">
              Sources and examples
            </h2>
            <p className="mt-3">
              Answers use general writing guidance and link to relevant
              background reading from CareerOneStop. External references provide
              context; they do not endorse Resumely or substantiate every
              original example. Examples are illustrative and must be adapted to
              your true experience. Numbers, titles, qualifications, and
              achievements should never be invented.
            </p>
            <ul className="mt-3 space-y-2">
              {Object.values(sources).map((source) => (
                <li key={source.url}>
                  <a href={source.url} className={readingLink}>
                    {source.name}
                  </a>
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h2 className="font-serif text-2xl text-foreground">
              Employer instructions come first
            </h2>
            <p className="mt-3">
              Resume conventions vary by employer, country, profession, and
              application system. Follow the current posting and official
              application instructions, especially for licensing, academic, and
              government roles. A third-party ATS score is a diagnostic aid, not
              an employer’s decision or a universal passing threshold.
            </p>
          </section>
          <section>
            <h2 className="font-serif text-2xl text-foreground">
              Updates and corrections
            </h2>
            <p className="mt-3">
              Each answer displays its content date. Dates change when the
              guidance changes, rather than on every site build. To report an
              error or request a new question,{' '}
              <Link href="/support" className={readingLink}>
                contact Resumely support
              </Link>{' '}
              and include the page address and supporting information.
            </p>
          </section>
        </div>
      </div>
    </KnowledgeLayout>
  );
}
