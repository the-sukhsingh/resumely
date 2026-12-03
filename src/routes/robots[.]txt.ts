import { createFileRoute } from '@tanstack/react-router';
import robots from '@/app/robots';
export const Route = createFileRoute('/robots.txt')({ server: { handlers: { GET: () => {
  const data = robots();
  const text = data.rules.map(rule => [
    ...[rule.userAgent].flat().map(agent => `User-agent: ${agent}`),
    ...[rule.allow].flat().map(path => `Allow: ${path}`),
    ...rule.disallow.map(path => `Disallow: ${path}`),
  ].join('\n')).join('\n\n') + `\n\nSitemap: ${data.sitemap}\n`;
  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
} } } });
