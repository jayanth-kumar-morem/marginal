'use client';

import { useEffect, useRef } from 'react';
import { IconCircleCheck, IconCircleMinus, IconHourglass } from '@tabler/icons-react';

import { useViewMode } from '@/components/view-mode';
import { Confetti, type ConfettiRef } from '@/components/ui/confetti';
import { money, outcomeText } from '@/lib/copy';
import type { Job, Settlement } from '@/lib/records';
import { cn } from '@/lib/utils';

/**
 * The result of a check, big: a deal (with confetti, once, unless motion is reduced), a no-deal with
 * the money that came back and what the check cost, or a check still in flight.
 */
export function OutcomeHero({ job, settlement }: { job: Job; settlement: Settlement | null }) {
  const { mode } = useViewMode();
  const confetti = useRef<ConfettiRef>(null);
  const deal = settlement?.outcome === 'Deal';

  useEffect(() => {
    if (!deal || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setTimeout(
      () => confetti.current?.fire({ particleCount: 90, spread: 70, origin: { y: 0.35 }, colors: ['#FF204E', '#A0153E', '#ffffff'] }),
      350,
    );
    return () => window.clearTimeout(timer);
  }, [deal]);

  const Icon = settlement === null ? IconHourglass : deal ? IconCircleCheck : IconCircleMinus;
  const headline =
    settlement === null
      ? mode === 'technical'
        ? `In flight: ${job.state}`
        : 'Still checking…'
      : deal
        ? mode === 'technical'
          ? 'Deal'
          : 'Deal. It was new to them.'
        : settlement.outcome === 'NoDeal'
          ? mode === 'technical'
            ? 'NoDeal'
            : 'No deal. They already knew it.'
          : settlement.outcome;

  return (
    <div
      data-tour="outcome"
      className={cn(
        'relative overflow-hidden rounded-3xl border p-7 md:p-9',
        deal
          ? 'border-success/30 bg-gradient-to-br from-success/15 via-card to-card'
          : 'bg-gradient-to-br from-brand-dark/40 via-card to-card',
      )}
    >
      <Confetti ref={confetti} manualstart className="pointer-events-none absolute inset-0 z-0 size-full" />
      <div className="relative z-10 grid gap-6 md:grid-cols-[1fr_auto] md:items-end">
        <div>
          <Icon className={cn('size-9', deal ? 'text-success' : 'text-muted-foreground')} />
          <h3 className="pt-3 font-serif text-4xl leading-tight md:text-5xl">{headline}</h3>
          <p className="max-w-xl pt-3 text-sm leading-6 text-muted-foreground">{outcomeText(mode, settlement)}</p>
        </div>
        {settlement === null ? null : (
          <dl className="grid grid-cols-2 gap-x-8 gap-y-3 md:text-right">
            <div>
              <dt className="text-xs text-muted-foreground">{deal ? 'Price paid' : 'Money back'}</dt>
              <dd className="font-display text-3xl font-semibold tabular-nums">
                {money(mode, deal ? settlement.price : settlement.refund)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">
                {mode === 'technical' ? 'Leakage comp. (π·d)' : 'Paid to the seller for the hint'}
              </dt>
              <dd className="font-display text-3xl font-semibold text-muted-foreground tabular-nums">
                {money(mode, settlement.leakage_comp)}
              </dd>
            </div>
          </dl>
        )}
      </div>
    </div>
  );
}
