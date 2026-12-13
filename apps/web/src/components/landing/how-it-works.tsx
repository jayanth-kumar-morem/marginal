'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

import { STEPS } from '@/lib/landing';
import { cn } from '@/lib/utils';

import { ColumnGrid, Kicker } from './column-grid';
import {
  CompareIllustration,
  PriceIllustration,
  SealIllustration,
  SettleIllustration,
} from './illustrations';

const ART = [SealIllustration, CompareIllustration, PriceIllustration, SettleIllustration];

/**
 * Four steps that scroll past a sticky picture, which changes with the step in view (after
 * cms-landing's `StickyHighlights`).
 */
export function HowItWorks() {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLLIElement | null)[]>([]);
  const reduce = useReducedMotion();

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset.index));
        }
      },
      { rootMargin: '-45% 0px -45% 0px' },
    );
    for (const element of refs.current) if (element) observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const Art = ART[active] ?? SealIllustration;

  return (
    <section id="how" className="relative scroll-mt-20 border-t border-white/[0.06] py-24 md:py-32">
      <ColumnGrid />
      <div className="relative mx-auto max-w-7xl px-6 lg:px-10">
        <Kicker>How it works</Kicker>
        <h2 className="mt-6 max-w-3xl text-[clamp(2rem,4vw,3.4rem)] leading-[1.05] font-semibold tracking-[-0.03em] text-white">
          Four steps. <span className="font-serif font-normal italic text-white/70">Nobody sees what they shouldn&apos;t.</span>
        </h2>

        <div className="mt-16 grid gap-12 lg:grid-cols-2">
          <div className="hidden lg:block">
            <div className="sticky top-28 aspect-[4/3] overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-white/[0.05] to-transparent">
              <div className="bg-scanlines absolute inset-0 opacity-60" />
              <AnimatePresence mode="wait">
                <motion.div
                  key={active}
                  className="absolute inset-0 flex items-center justify-center p-10"
                  initial={reduce ? false : { opacity: 0, scale: 0.96, filter: 'blur(8px)' }}
                  animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                  exit={reduce ? undefined : { opacity: 0, scale: 1.02, filter: 'blur(8px)' }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                >
                  <Art className="h-full w-full" />
                </motion.div>
              </AnimatePresence>
              <div className="absolute bottom-5 left-6 flex gap-1.5">
                {STEPS.map((step, index) => (
                  <span
                    key={step.id}
                    className={cn(
                      'h-1 rounded-full transition-all duration-500',
                      index === active ? 'w-8 bg-brand-primary' : 'w-3 bg-white/20',
                    )}
                  />
                ))}
              </div>
            </div>
          </div>

          <ol className="flex flex-col">
            {STEPS.map((step, index) => {
              const StepArt = ART[index] ?? SealIllustration;
              return (
                <li
                  key={step.id}
                  ref={(element) => {
                    refs.current[index] = element;
                  }}
                  data-index={index}
                  className={cn(
                    'border-l border-white/10 py-10 pl-8 transition-[opacity,border-color] duration-500 lg:min-h-[52vh] lg:py-16',
                    index === active ? 'border-brand-primary opacity-100' : 'opacity-100 lg:opacity-40',
                  )}
                >
                  <p className="font-mono text-xs uppercase tracking-[0.2em] text-brand-primary">{step.kicker}</p>
                  <h3 className="mt-4 text-2xl font-semibold tracking-tight text-white md:text-3xl">
                    {step.title}
                  </h3>
                  <p className="mt-4 max-w-md text-base leading-relaxed text-white/60 md:text-lg">{step.body}</p>
                  <StepArt className="mt-8 w-full max-w-sm lg:hidden" />
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
