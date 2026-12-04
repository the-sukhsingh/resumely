import { Menu, Moon, Sun } from 'lucide-react';
import ColoredButton from '@/components/custom/colored-button';

const links = [
  { href: '/mcp', label: 'MCP' },
  { href: '/ats', label: 'ATS' },
  { href: '/resume-questions', label: 'Resume answers' },
];

/** The signed-out landing page uses native links and a native popover. */
export default function PublicNavbar() {
  return <nav data-home-nav className="fixed top-0 z-50 w-full border-b border-transparent transition-colors duration-200">
    <div className="max-w-5xl mx-auto px-4 sm:px-6">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 bg-background px-4 py-2 rounded-xl border border-border">Skip to content</a>
      <div className="flex h-12 items-center justify-between">
        <a href="/" className="font-mono font-medium tracking-tight text-xl">re.</a>
        <div className="hidden md:flex absolute left-1/2 -translate-x-1/2 items-center rounded-full border border-border/50 bg-muted/40 p-0.5 backdrop-blur-md">
          {links.map(link => <a key={link.href} href={link.href} className="rounded-full px-3.5 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2">{link.label}</a>)}
        </div>
        <div className="flex items-center gap-3">
          <ColoredButton type="button" data-home-signin color="blue" className="hidden md:inline-flex rounded-full h-8 px-4">Get Started</ColoredButton>
          <button type="button" data-home-theme aria-label="Toggle theme" className="relative inline-flex size-8 items-center justify-center rounded-full border border-border hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2">
            <Sun aria-hidden="true" className="size-4 dark:hidden" /><Moon aria-hidden="true" className="hidden size-4 dark:block" />
          </button>
          <button type="button" popoverTarget="home-navigation" aria-label="Open navigation menu" className="inline-flex size-9 items-center justify-center rounded-full hover:bg-muted md:hidden focus-visible:outline-2 focus-visible:outline-offset-2">
            <Menu aria-hidden="true" className="size-5" />
          </button>
        </div>
      </div>
      <div popover="auto" id="home-navigation" className="fixed top-14 left-auto right-4 m-0 w-[calc(100vw-2rem)] max-w-sm rounded-3xl border border-border bg-background p-4 text-foreground shadow-xl">
        <div className="space-y-1">
          {links.map(link => <a key={link.href} href={link.href} className="flex min-h-11 items-center rounded-2xl px-4 py-3 text-sm font-medium hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2">{link.label}</a>)}
          <ColoredButton type="button" data-home-signin color="neutral" className="mt-3 h-11 w-full rounded-full">Get Started</ColoredButton>
        </div>
      </div>
    </div>
  </nav>;
}
