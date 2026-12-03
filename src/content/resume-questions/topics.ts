export const CONTENT_DATE = '2026-12-04';
export const QUESTION_ROOT = '/resume-questions';
export const topics = [
  {
    slug: 'basics',
    name: 'Resume basics',
    description:
      'Start a resume, choose what belongs, and make your first draft useful.',
  },
  {
    slug: 'formatting',
    name: 'Format & design',
    description:
      'Choose a readable layout, page length, typography, and file format.',
  },
  {
    slug: 'ats',
    name: 'ATS & keywords',
    description:
      'Understand parsing, keyword matching, and the limits of automated scores.',
  },
  {
    slug: 'experience',
    name: 'Work experience',
    description:
      'Turn responsibilities into evidence with clear, truthful achievement bullets.',
  },
  {
    slug: 'education',
    name: 'Education & early careers',
    description:
      'Present degrees, internships, coursework, and your first professional experience.',
  },
  {
    slug: 'skills',
    name: 'Skills & projects',
    description:
      'Show what you can do through relevant skills, projects, and credentials.',
  },
  {
    slug: 'career-changes',
    name: 'Career changes & gaps',
    description:
      'Explain transitions, breaks, self-employment, and nontraditional career paths.',
  },
  {
    slug: 'personal-details',
    name: 'Personal details & links',
    description:
      'Decide which contact details, profiles, and personal information to share.',
  },
  {
    slug: 'applications',
    name: 'Tailoring & applications',
    description:
      'Adapt your resume, submit the right version, and keep applications organized.',
  },
  {
    slug: 'review',
    name: 'Review & troubleshooting',
    description: 'Find errors, test exports, and use AI assistance with care.',
  },
  {
    slug: 'international',
    name: 'CVs & international applications',
    description:
      'Adapt to country, employer, and academic conventions without assuming one universal rule.',
  },
  {
    slug: 'roles',
    name: 'Examples by role',
    description:
      'Find evidence, skills, and example bullets suited to a specific profession.',
  },
] as const;
export type TopicSlug = (typeof topics)[number]['slug'];
export const topicBySlug = (slug: string) =>
  topics.find((topic) => topic.slug === slug);

export const sources = {
  formatting: {
    name: 'CareerOneStop: resume formatting',
    url: 'https://www.careeronestop.org/JobSearch/Resumes/ResumeGuide/formatting.aspx',
  },
  experience: {
    name: 'CareerOneStop: work experience',
    url: 'https://www.careeronestop.org/JobSearch/Resumes/ResumeGuide/work-experience.aspx',
  },
  guide: {
    name: 'CareerOneStop: resume guide',
    url: 'https://www.careeronestop.org/JobSearch/Resumes/ResumeGuide/introduction.aspx',
  },
};
