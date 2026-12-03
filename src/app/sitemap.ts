import { SITE_URL } from '@/lib/seo';
import { questions } from '@/content/resume-questions/questions';
import {
  CONTENT_DATE,
  QUESTION_ROOT,
  topics,
} from '@/content/resume-questions/topics';

export default function sitemap() {
  const lastModified = new Date('2026-10-20T00:00:00.000Z');

  return [
    ...[
      {
        path: QUESTION_ROOT,
        date: questions.reduce(
          (latest, question) =>
            question.updatedAt > latest ? question.updatedAt : latest,
          CONTENT_DATE,
        ),
      },
      { path: `${QUESTION_ROOT}/editorial-policy`, date: CONTENT_DATE },
      ...topics.map((topic) => ({
        path: `${QUESTION_ROOT}/topic/${topic.slug}`,
        date: questions
          .filter((question) => question.topic === topic.slug)
          .reduce(
            (latest, question) =>
              question.updatedAt > latest ? question.updatedAt : latest,
            CONTENT_DATE,
          ),
      })),
      ...questions.map((question) => ({
        path: `${QUESTION_ROOT}/${question.slug}`,
        date: question.updatedAt,
      })),
    ].map(({ path, date }) => ({
      url: `${SITE_URL}${path}`,
      lastModified: new Date(`${date}T00:00:00.000Z`),
      changeFrequency: 'monthly',
      priority: path === QUESTION_ROOT ? 0.9 : 0.7,
    })),
    {
      url: `${SITE_URL}/`,
      lastModified: new Date(`${CONTENT_DATE}T00:00:00.000Z`),
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: `${SITE_URL}/ats`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/mcp`,
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/privacy`,
      lastModified,
      changeFrequency: 'yearly',
      priority: 0.4,
    },
    {
      url: `${SITE_URL}/terms`,
      lastModified,
      changeFrequency: 'yearly',
      priority: 0.4,
    },
    {
      url: `${SITE_URL}/security`,
      lastModified,
      changeFrequency: 'yearly',
      priority: 0.4,
    },
    {
      url: `${SITE_URL}/support`,
      lastModified: new Date('2026-12-02T00:00:00.000Z'),
      changeFrequency: 'monthly',
      priority: 0.4,
    },
  ];
}
