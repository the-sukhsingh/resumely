import { absoluteUrl } from './seo';
type Metadata = { title?: string; description?: string; alternates?: { canonical?: string; types?: Record<string, string> }; robots?: { index?: boolean; follow?: boolean }; referrer?: string };
export function metadataHead(metadata: Metadata) {
  return {
    meta: [
      ...(metadata.title ? [{ title: metadata.title.includes('Resumely') ? metadata.title : `${metadata.title} | Resumely` }] : []),
      ...(metadata.description ? [{ name: 'description', content: metadata.description }] : []),
      ...(metadata.title ? [{ property: 'og:title', content: metadata.title.includes('Resumely') ? metadata.title : `${metadata.title} | Resumely` }, { name: 'twitter:title', content: metadata.title }] : []),
      ...(metadata.description ? [{ property: 'og:description', content: metadata.description }, { name: 'twitter:description', content: metadata.description }] : []),
      ...(metadata.alternates?.canonical ? [{ property: 'og:url', content: absoluteUrl(metadata.alternates.canonical) }] : []),
      ...(metadata.robots ? [{ name: 'robots', content: `${metadata.robots.index === false ? 'noindex' : 'index'},${metadata.robots.follow === false ? 'nofollow' : 'follow'}` }] : []),
      ...(metadata.referrer ? [{ name: 'referrer', content: metadata.referrer }] : []),
    ],
    links: [
      ...(metadata.alternates?.canonical ? [{ rel: 'canonical', href: absoluteUrl(metadata.alternates.canonical) }] : []),
      ...Object.entries(metadata.alternates?.types ?? {}).map(([type, href]) => ({ rel: 'alternate', type, href })),
    ],
  };
}
