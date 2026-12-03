/** Public identity is independent of the signed-in app or preview request host. */
export const SITE_URL = 'https://resumely.tech';
export const absoluteUrl = (path: string) => new URL(path, SITE_URL).href;

export function serializeJsonLd(value: unknown) {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

export function publicPageHead(
  title: string,
  description: string,
  path: string,
  graph: unknown[] = [],
) {
  const fullTitle = `${title} | Resumely`;
  const url = absoluteUrl(path);
  return {
    meta: [
      { title: fullTitle },
      { name: 'description', content: description },
      { name: 'robots', content: 'index,follow,max-image-preview:large' },
      { property: 'og:title', content: fullTitle },
      { property: 'og:description', content: description },
      { property: 'og:url', content: url },
      {
        property: 'og:type',
        content: graph.some(
          (node) => (node as { '@type'?: string })['@type'] === 'Article',
        )
          ? 'article'
          : 'website',
      },
      { property: 'og:site_name', content: 'Resumely' },
      { property: 'og:image', content: absoluteUrl('/og-image.png') },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: fullTitle },
      { name: 'twitter:description', content: description },
      { name: 'twitter:image', content: absoluteUrl('/og-image.png') },
    ],
    links: [{ rel: 'canonical', href: url }],
    scripts: graph.length
      ? [
          {
            type: 'application/ld+json',
            children: serializeJsonLd({
              '@context': 'https://schema.org',
              '@graph': graph,
            }),
          },
        ]
      : [],
  };
}

export function breadcrumbGraph(items: { name: string; path: string }[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}
