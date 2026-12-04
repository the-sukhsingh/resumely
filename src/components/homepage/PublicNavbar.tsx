import { Moon, Sun } from 'lucide-react';
import Link from '@/components/navigation/Link';
import { ModeToggle } from '@/components/theme/ThemeToggle';

type Props = { enhanced?: boolean; scrolled?: boolean };

/** Shared signed-out header; the direct landing page keeps its small native script. */
export default function PublicNavbar({ enhanced = false, scrolled = false }: Props) {
  const NavigationLink = enhanced ? Link : 'a';
  return <nav data-home-nav className={`fixed top-0 z-50 w-full border-b border-transparent transition-colors duration-200${scrolled ? ' home-nav-scrolled' : ''}`}>
    <div className="max-w-5xl mx-auto px-2 min-[400px]:px-4 sm:px-6">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 bg-background px-4 py-2 rounded-xl border border-border">Skip to content</a>
      <div className="flex h-12 items-center justify-between gap-1">
        <NavigationLink href="/" className="shrink-0 font-mono font-medium tracking-tight text-lg sm:text-xl">re.</NavigationLink>
        <div className="flex items-center gap-1.5 sm:gap-3">
          {enhanced ? <ModeToggle /> : <button type="button" data-home-theme aria-label="Toggle theme" className="relative inline-flex size-7 shrink-0 items-center justify-center rounded-full border border-border hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 sm:size-8">
            <Sun aria-hidden="true" className="size-4 dark:hidden" /><Moon aria-hidden="true" className="hidden size-4 dark:block" />
          </button>}
        </div>
      </div>
    </div>
  </nav>;
}
