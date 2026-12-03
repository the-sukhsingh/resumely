import type { ReactNode } from 'react';
import Link from '@/components/navigation/Link';

export const readingLink =
  'underline decoration-border underline-offset-4 hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-4';

export default function KnowledgeLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <main
        id="main-content"
        className="mx-auto max-w-6xl px-5 pb-20 pt-24 sm:px-8 sm:pt-32"
      >
        {children}
      </main>
      <footer className="border-t border-border px-5 py-8 text-sm text-muted-foreground">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-5">
          <Link href="/" className="font-mono text-foreground">
            re. / Resumely
          </Link>
          <nav
            aria-label="Resource footer"
            className="flex flex-wrap gap-x-6 gap-y-3"
          >
            <Link href="/resume-questions" className={readingLink}>
              Resume questions
            </Link>
            <Link
              href="/resume-questions/editorial-policy"
              className={readingLink}
            >
              How we write
            </Link>
            <Link href="/support" className={readingLink}>
              Contact & corrections
            </Link>
            <Link href="/privacy" className={readingLink}>
              Privacy
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}

export function KnowledgeBreadcrumbs({
  items,
}: {
  items: { name: string; path?: string }[];
}) {
  return (
    <nav aria-label="Breadcrumb" className="mb-8 text-sm text-muted-foreground">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-2">
        {items.map((item, index) => (
          <li key={item.name} className="inline-flex items-center gap-2">
            {index > 0 && <span aria-hidden="true">/</span>}
            {item.path ? (
              <Link href={item.path} className={readingLink}>
                {item.name}
              </Link>
            ) : (
              <span aria-current="page">{item.name}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function KnowledgeCta() {
  return (
    <aside className="mt-16 flex flex-col justify-between gap-6 border-y border-border py-8 sm:flex-row sm:items-center">
      <div>
        <h2 className="font-serif text-2xl">Put the advice to work.</h2>
        <p className="mt-2 max-w-lg text-sm leading-6 text-muted-foreground">
          Build a resume from your real experience, or check an existing PDF for
          clarity and job fit.
        </p>
      </div>
      <div className="flex flex-wrap gap-3 text-sm">
        <Link
          href="/resume"
          className="inline-flex min-h-11 items-center rounded-full bg-primary px-5 font-medium text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-4"
        >
          Build your resume
        </Link>
        <Link
          href="/ats"
          className={`inline-flex min-h-11 items-center px-2 ${readingLink}`}
        >
          Check your resume
        </Link>
      </div>
    </aside>
  );
}
