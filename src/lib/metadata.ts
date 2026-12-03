type Metadata = { title?: string; description?: string; alternates?: { canonical?: string; types?: Record<string, string> }; robots?: { index?: boolean; follow?: boolean }; referrer?: string };
export function metadataHead(metadata: Metadata) {
  return {
    meta: [
      ...(metadata.title ? [{ title: metadata.title.includes('Resumely') ? metadata.title : `${metadata.title} | Resumely` }] : []),
      ...(metadata.description ? [{ name: 'description', content: metadata.description }] : []),
      ...(metadata.robots ? [{ name: 'robots', content: `${metadata.robots.index === false ? 'noindex' : 'index'},${metadata.robots.follow === false ? 'nofollow' : 'follow'}` }] : []),
      ...(metadata.referrer ? [{ name: 'referrer', content: metadata.referrer }] : []),
    ],
    links: [
      ...(metadata.alternates?.canonical ? [{ rel: 'canonical', href: new URL(metadata.alternates.canonical, import.meta.env.VITE_APP_URL || 'https://resumely.tech').href }] : []),
      ...Object.entries(metadata.alternates?.types ?? {}).map(([type, href]) => ({ rel: 'alternate', type, href })),
    ],
  };
}
