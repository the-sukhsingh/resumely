import type { QuestionSummary } from '@/content/resume-questions/questions';
import { topics, type TopicSlug } from '@/content/resume-questions/topics';

const aliases: Record<string, string> = {
  cv: 'resume',
  resumes: 'resume',
  fresher: 'student',
  freshers: 'student',
  employment: 'work',
  layout: 'format',
  developer: 'engineer',
};
const stopWords = new Set([
  'a',
  'an',
  'the',
  'how',
  'what',
  'why',
  'is',
  'are',
  'do',
  'does',
  'should',
  'can',
  'i',
  'my',
  'on',
  'in',
  'and',
  'for',
  'with',
  'to',
  'of',
]);
const tokenize = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(/\s+/)
    .map((word) => aliases[word] ?? word)
    .filter((word) => word && !stopWords.has(word));

export function filterQuestions(
  questions: QuestionSummary[],
  query: string,
  topic?: TopicSlug,
) {
  const terms = tokenize(query);
  return questions.filter((item) => {
    if (topic && item.topic !== topic) return false;
    const text = tokenize(
      `${item.question} ${item.description} ${item.slug} ${topics.find((candidate) => candidate.slug === item.topic)?.name}`,
    ).join(' ');
    return terms.every((term) => text.includes(term));
  });
}
