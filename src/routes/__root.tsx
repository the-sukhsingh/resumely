import { Asset, createRootRoute, HeadContent, Outlet, Scripts, useHydrated, useLocation, useTags } from '@tanstack/react-router';
import Providers from '@/components/Providers';
import Navbar from '@/components/Navbar';
import NotFound from '@/app/not-found';
import { getInitialAuth } from '@/server/session';
import stylesheet from '@/app/globals.css?url';
import homeStylesheet from '@/app/home.css?url';
import geistFont from '@/assets/Geist-latin.woff2?url';
import geistMonoFont from '@/assets/GeistMono-latin.woff2?url';
import PublicNavbar from '@/components/homepage/PublicNavbar';
// Emit a separate, small browser entry without importing the application's runtime.
import publicHomeScript from '@/lib/public-home.ts?worker&url';
import type { CSSProperties } from 'react';

export const Route = createRootRoute({
  loader: () => getInitialAuth(),
  staleTime: Infinity,
  head: ({ matches, loaderData }) => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
      { title: 'Resumely - Create Resume that stands out' },
      { name: 'description', content: 'Build a professional, ATS-friendly resume in minutes. Live preview, customizable templates, and instant PDF download.' },
      { name: 'theme-color', content: '#ffffff', media: '(prefers-color-scheme: light)' },
      { name: 'theme-color', content: '#09090b', media: '(prefers-color-scheme: dark)' },
      { property: 'og:title', content: 'Resumely - Create Resume that stands out' },
      { property: 'og:type', content: 'website' },
      { property: 'og:image', content: 'https://resumely.tech/og-image.png' },
      { name: 'twitter:card', content: 'summary_large_image' },
      ...(matches.some(match => match.status === 'notFound' || match._notFound) || /^\/(resume(?:\/|$)|tracker(?:\/|$)|train(?:\/|$)|admin(?:\/|$)|auth(?:\/|$)|oauth(?:\/|$))/.test(matches.at(-1)?.pathname ?? '') ? [{ name: 'robots', content: 'noindex,nofollow' }] : []),
    ],
    links: [
      { rel: 'stylesheet', href: typeof window === 'undefined' && matches.at(-1)?.pathname === '/' && !loaderData?.session ? homeStylesheet : stylesheet },
      { rel: 'preload', href: geistFont, as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' },
      { rel: 'preload', href: geistMonoFont, as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' },
      { rel: 'icon', href: '/white.ico', media: '(prefers-color-scheme: light)' },
      { rel: 'icon', href: '/black.ico', media: '(prefers-color-scheme: dark)' },
    ],
  }),
  notFoundComponent: NotFound,
  component: Root,
});

function Root() {
  const initialAuth = Route.useLoaderData();
  const pathname = useLocation({ select: location => location.pathname });
  const hydrated = useHydrated();
  const publicLanding = pathname === '/' && !initialAuth.session && !hydrated;
  return <html lang="en" suppressHydrationWarning className="h-full antialiased no-scrollbar"
    style={publicLanding ? { '--font-geist-sans': 'system-ui, sans-serif', '--font-geist-mono': 'ui-monospace, monospace' } as CSSProperties : undefined}>
    <head>{publicLanding ? <PublicHead /> : <HeadContent />}</head>
    <body className={`min-h-full flex flex-col${publicLanding ? ' public-home' : ''}`}>
      <Providers initialAuth={initialAuth}>{publicLanding ? <PublicNavbar /> : <Navbar />}<Outlet /></Providers>
      {publicLanding ? <>
        <p id="home-auth-error" role="alert" hidden className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-xl border border-border bg-background p-4 text-sm text-foreground shadow-lg" />
        <script type="module" src={publicHomeScript} />
      </> : <Scripts />}
    </body>
  </html>;
}

function PublicHead() {
  const tags = useTags();
  return tags.filter(tag => !(tag.tag === 'link' && (tag.attrs?.rel === 'modulepreload' || tag.attrs?.as === 'script' || tag.attrs?.as === 'font')))
    .map((tag, index) => <Asset key={index} {...tag} />);
}
