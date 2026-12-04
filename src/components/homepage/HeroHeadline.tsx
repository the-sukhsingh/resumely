import { useState } from 'react';

const TARGET_WORDS = ['roles', 'teams', 'offers'] as const;

export default function HeroHeadline() {
  const [wordIndex, setWordIndex] = useState(0);
  const currentTarget = TARGET_WORDS[wordIndex];

  return (
    <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-[68px] xl:text-[74px] tracking-[-0.035em] text-neutral-900 dark:text-neutral-50 leading-[1.18] sm:leading-[1.12] max-w-4xl mx-auto">
      <span className="block whitespace-nowrap">
        Resumes <span className="font-semibold text-neutral-950 dark:text-white">tailored</span> for
      </span>
      <span className="block whitespace-nowrap mt-0.5 sm:mt-1">
        the{' '}
        <button
          type="button"
          data-home-target
          onClick={() => setWordIndex(index => (index + 1) % TARGET_WORDS.length)}
          className="inline-block w-[5.25ch] text-center font-semibold text-neutral-950 dark:text-white cursor-pointer rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4"
          aria-label={`${currentTarget}: show the next resume target`}
        >
          {currentTarget}
        </button>{' '}
        you want.
      </span>
    </h1>
  );
}
