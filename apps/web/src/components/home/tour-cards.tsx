import Link from 'next/link';
import { IconArrowRight } from '@tabler/icons-react';

import { PERSONAS } from '@/lib/landing';
import { cn } from '@/lib/utils';

const TONE = {
  brand: 'from-brand-primary/20 to-brand-tertiary/10 text-brand-primary',
  success: 'from-success/20 to-success/5 text-success',
  calm: 'from-brand-dark/40 to-brand-dark/10 text-sky-400',
} as const;

/** The three personas, each a door into its tour. */
export function TourCards({ available }: { available: boolean }) {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {PERSONAS.map((persona, index) => (
        <Link
          key={persona.id}
          href={available ? `/home?tour=${persona.id}` : '/listings'}
          aria-disabled={!available}
          className="group relative flex flex-col overflow-hidden rounded-2xl border bg-card p-6 transition hover:-translate-y-1 hover:border-brand-primary/40 hover:shadow-xl hover:shadow-brand-primary/5"
        >
          <div className={cn('pointer-events-none absolute inset-0 bg-gradient-to-br opacity-60', TONE[persona.tone])} />
          <div className="relative flex items-center justify-between">
            <span className={cn('font-mono text-[10px] uppercase tracking-[0.2em]', TONE[persona.tone])}>
              Tour {index + 1}
            </span>
            <span className="rounded-full border bg-background/60 px-2.5 py-0.5 text-[11px] text-muted-foreground backdrop-blur">
              {persona.outcome}
            </span>
          </div>
          <p className="relative pt-6 font-serif text-4xl">{persona.name}</p>
          <p className="relative pt-1 text-sm font-medium">{persona.role}</p>
          <p className="relative flex-1 pt-3 text-sm leading-6 text-muted-foreground">{persona.story}</p>
          <span className="relative mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-foreground">
            {available ? 'Take the tour' : 'Browse reports'}
            <IconArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </span>
        </Link>
      ))}
    </div>
  );
}
