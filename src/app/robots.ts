import { SITE_URL } from '@/lib/seo';

const PRIVATE_DISALLOW = [
  '/api/',
  '/admin',
  '/auth',
  '/resume$',
  '/resume/',
  '/tracker',
  '/train',
  '/r/',
  '/oauth/',
];

const PUBLIC_ALLOW = [
  '/',
  '/ats',
  '/mcp',
  '/privacy',
  '/terms',
  '/security',
  '/support',
  '/llms.txt',
  '/resume-questions',
];

export default function robots() {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: PRIVATE_DISALLOW,
      },
      {
        userAgent: [
          'OAI-SearchBot',
          'ChatGPT-User',
          'Claude-User',
          'PerplexityBot',
        ],
        allow: PUBLIC_ALLOW,
        disallow: PRIVATE_DISALLOW,
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
