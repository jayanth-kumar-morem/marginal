import Link from 'next/link';
import { IconArrowRight, IconArrowUpRight } from '@tabler/icons-react';

import { Button } from '@/components/ui/button';
import { HERO } from '@/lib/landing';

import { ColumnGrid } from './column-grid';
import { ReceiptCard, RefundCard, ResultCard } from './product-cards';

/**
 * The opening screen (after cms-landing's `HomeNew` hero): an announcement pill with a spinning
 * border, a two-line headline whose second line turns serif, and a stack of the app's own cards
 * floating in from below.
 */
export function Hero() {
  return (
    <section className="relative isolate overflow-hidden pt-28 pb-20 md:pt-36 md:pb-28">
      <div className="bg-aurora absolute inset-0 -z-10 opacity-80" />
      <div className="bg-grid absolute inset-0 -z-10 opacity-60" />
      <ColumnGrid className="-z-10" />

      <div className="mx-auto grid max-w-7xl items-center gap-16 px-6 lg:grid-cols-[1.05fr_1fr] lg:px-10">
        <div className="flex flex-col gap-8">
          <span className="landing-pill animate-element animate-delay-300 w-fit">
            <span className="relative z-10 flex items-center gap-2 rounded-[calc(0.5rem-1px)] bg-[#0b1020] px-3 py-1.5 text-sm text-white/80">
              <span className="size-1.5 animate-pulse rounded-full bg-emerald-400" />
              {HERO.pill}
            </span>
          </span>

          <h1 className="animate-element animate-delay-100 text-[clamp(2.75rem,6.2vw,5.4rem)] leading-[0.95] font-semibold tracking-[-0.035em] text-balance text-white">
            {HERO.title[0]}{' '}
            <span className="font-serif font-normal italic tracking-[-0.02em] text-transparent bg-clip-text bg-gradient-to-r from-white via-[#ffb3c2] to-brand-primary">
              {HERO.title[1]}
            </span>
          </h1>

          <p className="animate-element animate-delay-200 max-w-xl text-lg leading-relaxed text-white/65">
            {HERO.body}
          </p>

          <div className="animate-element animate-delay-400 flex flex-wrap items-center gap-3">
            <Button asChild size="lg" className="h-12 rounded-full px-6 text-base">
              <Link href={HERO.primary.href}>
                {HERO.primary.label} <IconArrowUpRight className="size-5" />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="ghost"
              className="h-12 rounded-full px-6 text-base text-white/80 hover:bg-white/10 hover:text-white"
            >
              <a href={HERO.secondary.href}>
                {HERO.secondary.label} <IconArrowRight className="size-5" />
              </a>
            </Button>
          </div>
        </div>

        <div className="relative mx-auto h-[440px] w-full max-w-[520px] sm:h-[480px]">
          <ResultCard className="landing-float-in absolute top-0 right-0 z-20 w-[78%] [animation-delay:0.5s]" />
          <RefundCard className="landing-float-in absolute top-[46%] left-0 z-10 w-[70%] [animation-delay:0.9s]" />
          <ReceiptCard className="landing-float-in absolute right-[6%] bottom-0 z-30 w-[52%] [animation-delay:1.3s]" />
        </div>
      </div>
    </section>
  );
}
