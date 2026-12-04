import Link from '@/components/navigation/Link';
import { productFaqs } from '@/content/product-faqs';

export default function Faq() {
  return (
    <section
      id="faq"
      className="w-full bg-background py-16 text-foreground sm:py-20 md:py-24"
    >
      <div className="mx-auto grid max-w-[1240px] gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8">
        <div className="lg:col-span-5">
          <h2 className="font-serif text-3xl font-normal leading-tight tracking-tight sm:text-4xl">
            Questions,
            <br />
            answered
          </h2>
          <p className="mt-4 max-w-sm text-base leading-7 text-muted-foreground">
            Start with the essentials. Explore our resume library for writing
            advice, ATS explanations, and examples by role.
          </p>
          <Link
            href="/resume-questions"
            className="mt-6 inline-flex min-h-11 items-center rounded-full border border-border px-5 text-sm hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-4"
          >
            Browse resume questions{' '}
            <span aria-hidden="true" className="ml-3">
              ↗
            </span>
          </Link>
          <p className="mt-8 text-sm text-muted-foreground">
            Need help with your account?{' '}
            <Link href="/support" className="underline underline-offset-4">
              Contact support
            </Link>
            .
          </p>
        </div>
        <div className="divide-y divide-border/60 border-y border-border/60 lg:col-span-7">
          {productFaqs.map((faq) => (
            <details key={faq.id} name="product-questions" className="group">
              <summary className="flex min-h-20 cursor-pointer list-none items-center justify-between gap-5 rounded-lg py-5 text-left text-base font-medium leading-6 focus-visible:outline-2 focus-visible:outline-foreground focus-visible:outline-offset-4 sm:gap-8 sm:text-[17px] [&::-webkit-details-marker]:hidden">
                <span className="min-w-0">{faq.question}</span>
                <span
                  aria-hidden="true"
                  className="flex size-8 shrink-0 items-center justify-center rounded-full border border-border/60 text-muted-foreground transition-colors duration-150 group-hover:bg-muted/60 group-hover:text-foreground group-open:bg-muted/60 group-open:text-foreground"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    className="size-4"
                  >
                    <path d="M5 12h14" />
                    <path d="M12 5v14" className="faq-plus-stem" />
                  </svg>
                </span>
              </summary>
              <div className="faq-answer overflow-hidden">
                <p className="max-w-[62ch] pb-6 pr-1 text-sm leading-7 text-muted-foreground sm:pr-14 sm:text-[15px]">
                  {faq.answer}
                </p>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
