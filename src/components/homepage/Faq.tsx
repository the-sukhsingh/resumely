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
        <div className="divide-y divide-border border-y border-border lg:col-span-7">
          {productFaqs.map((faq) => (
            <details
              key={faq.id}
              name="product-questions"
              className="group py-5"
            >
              <summary className="cursor-pointer rounded-sm pr-4 text-base font-medium leading-7 focus-visible:outline-2 focus-visible:outline-offset-4">
                {faq.question}
              </summary>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-muted-foreground">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
