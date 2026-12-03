import { createRootRoute, HeadContent, Outlet, Scripts } from '@tanstack/react-router';
import Providers from '@/components/Providers';
import Navbar from '@/components/Navbar';
import NotFound from '@/app/not-found';
import { getInitialAuth } from '@/server/session';
import stylesheet from '@/app/globals.css?url';

export const Route = createRootRoute({
  loader: () => getInitialAuth(),
  staleTime: Infinity,
  head: ({ matches }) => ({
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
      { rel: 'stylesheet', href: stylesheet },
      { rel: 'icon', href: '/white.ico', media: '(prefers-color-scheme: light)' },
      { rel: 'icon', href: '/dark.ico', media: '(prefers-color-scheme: dark)' },
    ],
  }),
  notFoundComponent: NotFound,
  component: Root,
});

function Root() {
  const initialAuth = Route.useLoaderData();
  return <html lang="en" suppressHydrationWarning className="h-full antialiased no-scrollbar">
    <head><HeadContent /></head>
    <body className="min-h-full flex flex-col">
      <Providers initialAuth={initialAuth}><Navbar /><Outlet /></Providers>
      <Scripts />
    </body>
  </html>;
}
