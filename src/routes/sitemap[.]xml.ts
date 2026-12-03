import { createFileRoute } from '@tanstack/react-router';
import sitemap from '@/app/sitemap';
const escape = (value: string) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
export const Route = createFileRoute('/sitemap.xml')({ server: { handlers: { GET: () => new Response(
  '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + sitemap().map(item => `<url><loc>${escape(item.url)}</loc><lastmod>${item.lastModified.toISOString()}</lastmod><changefreq>${item.changeFrequency}</changefreq><priority>${item.priority}</priority></url>`).join('') + '</urlset>',
  { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
) } } });
