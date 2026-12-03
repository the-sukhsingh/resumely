import { createServerFn } from '@tanstack/react-start';

// Keep the full editorial corpus on the server; the hub only sends its catalogue.
export const getQuestionCatalogue = createServerFn({ method: 'GET' }).handler(
  async () => {
    const { questions, questionSummary } =
      await import('@/content/resume-questions/questions');
    return questions.map(questionSummary);
  },
);

export const getResumeQuestion = createServerFn({ method: 'GET' })
  .validator((slug: string) => {
    if (typeof slug !== 'string' || !/^[a-z0-9-]{1,100}$/.test(slug)) return '';
    return slug;
  })
  .handler(async ({ data: slug }) => {
    const { questionBySlug, questions, questionSummary } =
      await import('@/content/resume-questions/questions');
    const question = questionBySlug(slug);
    if (!question) return null;
    const peers = questions.filter(
      (item) => item.topic === question.topic && item.slug !== slug,
    );
    // Rotate from the current entry so related links are spread across each cluster.
    const position = questions
      .filter((item) => item.topic === question.topic)
      .findIndex((item) => item.slug === slug);
    const related = [...peers.slice(position), ...peers.slice(0, position)]
      .slice(0, 4)
      .map(questionSummary);
    return { question, related };
  });
