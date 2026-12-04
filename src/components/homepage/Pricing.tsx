import Link from '@/components/navigation/Link';
import { Check, ArrowRight } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { signIn } from '@/lib/auth-client';
import { cn } from '@/lib/utils';
import ColoredButton from '@/components/custom/colored-button';
import BlinkingGrid from '@/components/custom/blinking-grid';

const plans = [
  {
    name: 'Starter Trial', price: '$0', cadence: 'Free on signup',
    description: 'Set up your career record and try your first tailored applications.',
    credits: '25 starter credits', cta: 'Start free', popular: false,
    features: ['1 Master Career Ledger', 'Full AI ATS rubric & keyword scan', 'Unlimited Vector LaTeX & PDF exports', 'Full Application Kanban tracker', 'Starter credits never expire'],
  },
  {
    name: 'Active Seeker', price: '$19', cadence: 'One-time purchase',
    description: 'For a focused search. Find the right fit, then make every application count.',
    credits: '400 role-tailored credits', cta: 'Get Active Seeker', popular: true,
    features: ['Synchronized Cover Letters', 'ATS Deep Semantic Rubric Audit', 'Unlimited Vector PDF & LaTeX exports', 'Credits never expire'],
  },
  {
    name: 'Pro Scale', price: '$39', cadence: 'One-time purchase',
    description: 'More room to explore multiple roles, career tracks, and opportunities.',
    credits: '1,000 role-tailored credits', cta: 'Get Pro Scale', popular: false,
    features: ['Multiple Career Tracks & Branches', 'Custom LaTeX & typography tuning', 'Priority parser throughput', 'Credits never expire'],
  },
];

export default function Pricing() {
  const { isAuthenticated } = useAuth();
  return <section id="pricing" className="relative w-full bg-background py-16 text-foreground sm:py-20 md:py-24">
    <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8">
      <div className="mb-12 max-w-2xl sm:mb-16">
        <h2 className="font-serif text-3xl font-normal leading-[1.18] tracking-[-0.02em] sm:text-4xl lg:text-[42px]">Pricing,<br />calibrated</h2>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-[15px]">No subscriptions. Pick the credits you need for your next chapter. Your unused balance stays yours.</p>
      </div>
      <div className="mx-auto grid max-w-md grid-cols-1 items-stretch gap-4 lg:max-w-none lg:grid-cols-3 lg:gap-5">
        {plans.map((plan, index) => <article key={plan.name} className={cn(
          'pricing-card relative isolate flex flex-col overflow-hidden rounded-3xl border bg-card p-6 sm:p-7',
          plan.popular ? 'pricing-card-featured bg-blue-50/40 dark:bg-blue-950/15' : 'border-border',
        )}>
          <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-52">
            <BlinkingGrid seed={index} cellSize={16} variant={plan.popular ? 'blue' : 'neutral'} maskClassName="[mask-image:linear-gradient(to_bottom,#000,transparent)]" />
          </div>
          <div className="flex min-h-7 flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-semibold tracking-tight">{plan.name}</h3>
            {plan.popular && <span className="rounded-full border border-blue-200 bg-blue-100/80 px-2.5 py-1 text-[11px] font-medium text-blue-900 dark:border-blue-400/30 dark:bg-blue-400/10 dark:text-blue-200">Most popular</span>}
          </div>
          <p className="mt-3 min-h-[4.5rem] text-sm leading-6 text-neutral-600 dark:text-neutral-400">{plan.description}</p>
          <div className="mt-6">
            <p className="text-5xl font-medium leading-none tracking-[-0.04em]">{plan.price}</p>
            <p className="mt-3 text-xs text-muted-foreground">{plan.cadence}</p>
          </div>
          <p className={cn('mt-6 border-b border-border pb-5 text-sm font-medium', plan.popular && 'text-blue-800 dark:text-blue-200')}>{plan.credits}</p>
          <ul className="mt-5 space-y-3 text-sm">
            {plan.features.map(feature => <li key={feature} className="flex items-start gap-2.5 leading-6">
              <Check aria-hidden="true" className="mt-1 size-4 shrink-0 text-muted-foreground" strokeWidth="1.75" />
              <span>{feature}</span>
            </li>)}
          </ul>
          <div className="mt-auto pt-8">
            {isAuthenticated ? <ColoredButton asChild color={plan.popular ? 'blue' : 'neutral'} className="h-11 w-full rounded-full text-sm">
              <Link href="/resume">{plan.cta}<ArrowRight aria-hidden="true" className="size-4" /></Link>
            </ColoredButton> : <ColoredButton type="button" color={plan.popular ? 'blue' : 'neutral'} onClick={() => signIn('google')} data-home-signin className="h-11 w-full rounded-full text-sm">
              {plan.cta}<ArrowRight aria-hidden="true" className="size-4" />
            </ColoredButton>}
          </div>
        </article>)}
      </div>
      <div className="mt-8 flex flex-col justify-between gap-4 text-xs leading-6 text-muted-foreground lg:flex-row">
        <p>Zero auto-renewals · Credits never expire · Master Ledger & PDF exports are always free</p>
        <p>Need team credits? <a href="mailto:sukhaji65@gmail.com" className="font-medium text-foreground underline underline-offset-4">Write to us <span aria-hidden="true">↗</span></a></p>
      </div>
    </div>
  </section>;
}
