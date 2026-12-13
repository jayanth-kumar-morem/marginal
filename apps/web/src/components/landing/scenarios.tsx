'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { IconArrowLeft, IconArrowRight, IconPlayerPlayFilled } from '@tabler/icons-react';

import { Button } from '@/components/ui/button';
import { PERSONAS, type Persona } from '@/lib/landing';
import { cn } from '@/lib/utils';

import { ColumnGrid, Kicker } from './column-grid';

const TONE: Record<Persona['tone'], string> = {
  brand: 'from-brand-primary/30 via-brand-tertiary/20 to-transparent',
  success: 'from-emerald-400/25 via-emerald-400/5 to-transparent',
  calm: 'from-sky-400/20 via-indigo-400/10 to-transparent',
};

const BADGE: Record<Persona['tone'], string> = {
  brand: 'bg-brand-primary/15 text-[#ff8aa2]',
  success: 'bg-emerald-400/15 text-emerald-300',
  calm: 'bg-sky-400/15 text-sky-300',
};

/**
 * The three tours, as a carousel of story cards (after cms-landing's `Slider`, with stories where
 * it had quotes: Marginal has no customers to quote yet, and does not invent any).
 */
export function Scenarios() {
  const track = useRef<HTMLDivElement>(null);
  const scroll = (direction: 1 | -1) =>
    track.current?.scrollBy({ left: direction * track.current.clientWidth * 0.8, behavior: 'smooth' });

  return (
    <section className="relative border-t border-white/[0.06] py-24 md:py-32">
      <ColumnGrid />
      <div className="relative mx-auto max-w-7xl px-6 lg:px-10">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <Kicker>Three people, one memo</Kicker>
            <h2 className="mt-6 max-w-2xl text-[clamp(2rem,4vw,3.4rem)] leading-[1.05] font-semibold tracking-[-0.03em] text-white">
              Take the tour <span className="font-serif font-normal italic text-white/70">as any of them.</span>
            </h2>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="icon" className="rounded-full border-white/15 bg-transparent text-white hover:bg-white/10" aria-label="Previous story" onClick={() => scroll(-1)}>
              <IconArrowLeft className="size-4" />
            </Button>
            <Button variant="outline" size="icon" className="rounded-full border-white/15 bg-transparent text-white hover:bg-white/10" aria-label="Next story" onClick={() => scroll(1)}>
              <IconArrowRight className="size-4" />
            </Button>
          </div>
        </div>

        <div
          ref={track}
          className="mt-12 -mx-6 flex snap-x snap-mandatory gap-5 overflow-x-auto px-6 pb-4 [scrollbar-width:none] lg:mx-0 lg:px-0"
        >
          {PERSONAS.map((persona, index) => (
            <article
              key={persona.id}
              className="group relative flex min-h-[420px] w-[86%] shrink-0 snap-start flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#0b1020] p-8 sm:w-[60%] lg:w-[calc((100%-2.5rem)/3)]"
            >
              <div className={cn('absolute inset-0 bg-gradient-to-b opacity-80 transition-opacity duration-500 group-hover:opacity-100', TONE[persona.tone])} />
              <div className="bg-noise absolute inset-0" />
              <div className="relative flex items-center justify-between">
                <span className="font-mono text-xs text-white/40">0{index + 1}</span>
                <span className={cn('rounded-full px-2.5 py-1 text-xs font-medium', BADGE[persona.tone])}>
                  {persona.outcome}
                </span>
              </div>
              <h3 className="relative mt-10 font-serif text-5xl text-white italic">{persona.name}</h3>
              <p className="relative mt-2 text-sm text-white/55">{persona.role}</p>
              <p className="relative mt-6 leading-relaxed text-white/75">{persona.story}</p>
              <Button asChild variant="secondary" className="relative mt-auto w-fit rounded-full bg-white text-[#0b1020] hover:bg-white/90">
                <Link href={`/home?tour=${persona.id}`}>
                  <IconPlayerPlayFilled className="size-3.5" /> Take {persona.id === 'seller' ? "Asha's" : `${persona.name}'s`} tour
                </Link>
              </Button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
