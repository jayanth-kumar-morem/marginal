'use client';

import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

import { HandWrittenTitle } from '@/components/ui/hand-writing-text';
import { LayeredText } from '@/components/ui/layered-text';
import { NumberTicker } from '@/components/ui/number-ticker';
import ScrambleText from '@/components/ui/scramble-text';
import TextBlockAnimation from '@/components/ui/text-block-animation';
import { cn } from '@/lib/utils';

/** How long each slide stays up. */
const SLIDE_MS = 9_000;

type HeroSlide = {
  id: string;
  kicker: string;
  title: string;
  description: string;
  render: () => ReactNode;
};

const shell =
  'h-full w-full bg-[#070014]/70 p-8 text-white shadow-2xl shadow-black/40 backdrop-blur-[2px] lg:p-10 2xl:p-12';

function ProgressDots({ activeIndex, total }: { activeIndex: number; total: number }) {
  return (
    <div className="flex items-center gap-2" aria-hidden="true">
      {Array.from({ length: total }).map((_, index) => (
        <span
          key={index}
          className={cn(
            'h-1.5 rounded-full transition-all duration-500',
            index === activeIndex ? 'w-8 bg-primary' : 'w-2 bg-white/35',
          )}
        />
      ))}
    </div>
  );
}

function SlideFrame({ slide, activeIndex, total }: { slide: HeroSlide; activeIndex: number; total: number }) {
  return (
    <motion.div
      key={slide.id}
      initial={{ opacity: 0, y: 18, filter: 'blur(12px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      exit={{ opacity: 0, y: -18, filter: 'blur(12px)' }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className={cn(shell, 'flex flex-col')}
      aria-live="polite"
    >
      <div className="flex items-center justify-between gap-4">
        <p className="font-mono text-xs uppercase tracking-[0.28em] text-primary">{slide.kicker}</p>
        <ProgressDots activeIndex={activeIndex} total={total} />
      </div>

      <div className="flex min-h-0 flex-1 items-center justify-center py-8">
        <div className="w-full">{slide.render()}</div>
      </div>

      <div className="border-t border-white/15 pt-6">
        <TextBlockAnimation key={`${slide.id}-copy`} animateOnScroll={false} blockColor="#FF204E" duration={0.45} stagger={0.04}>
          <h2 className="max-w-3xl text-3xl font-semibold tracking-tight text-white md:text-4xl">{slide.title}</h2>
          <p className="mt-3 max-w-3xl text-base leading-7 text-white/75">{slide.description}</p>
        </TextBlockAnimation>
      </div>
    </motion.div>
  );
}

/**
 * The right-hand column of the access page: Marginal's story in seven animated slides (ported from
 * eu-ai-act-gov's `auth-hero-sequence`, with its sales calls to action removed, and the three
 * effects that do not compile under this repo's strict settings swapped for vendored ones that do).
 */
export function AuthHeroSequence({ className }: { className?: string }) {
  const [activeIndex, setActiveIndex] = useState(0);

  const slides = useMemo<HeroSlide[]>(
    () => [
      {
        id: 'promise',
        kicker: 'Marginal',
        title: "Pay only for what you didn't already know.",
        description: 'A private marketplace for research, tips and data.',
        render: () => (
          <TextBlockAnimation key="promise" animateOnScroll={false} blockColor="#FF204E" duration={0.55} stagger={0.06}>
            <h1 className="max-w-4xl text-5xl leading-[0.96] font-semibold tracking-tight text-white md:text-6xl 2xl:text-7xl">
              What is it worth <span className="font-serif font-normal italic">to you?</span>
            </h1>
          </TextBlockAnimation>
        ),
      },
      {
        id: 'paradox',
        kicker: '01 / The paradox',
        title: 'To value information, you have to see it.',
        description: "Once you've seen it, why pay? Kenneth Arrow named the problem in 1962.",
        render: () => (
          <div className="grid min-h-72 place-items-center">
            <NumberTicker
              value={1962}
              startValue={1900}
              className="font-serif text-[9rem] leading-none text-white italic tracking-tight"
            />
          </div>
        ),
      },
      {
        id: 'sealed',
        kicker: '02 / Sealed',
        title: 'Your notes never leave sealed.',
        description: 'Both sides lock what they bring before it leaves their own computer.',
        render: () => (
          <div className="grid min-h-72 place-items-center">
            <ScrambleText
              key="sealed"
              text="Nobody reads your notes. Not even us."
              speed={95}
              className="text-5xl leading-tight font-semibold tracking-tight text-white md:text-6xl"
            />
          </div>
        ),
      },
      {
        id: 'room',
        kicker: '03 / The private room',
        title: 'Only a price comes out.',
        description: 'A private room compares the report with what you already know, then forgets both.',
        render: () => (
          <HandWrittenTitle
            title="Only a price."
            subtitle="Nothing else leaves the room"
            className="py-10"
            titleClassName="text-5xl md:text-6xl 2xl:text-7xl text-white"
            subtitleClassName="mt-2 text-sm uppercase tracking-[0.24em] text-white/70"
            strokeClassName="text-primary opacity-80"
          />
        ),
      },
      {
        id: 'steps',
        kicker: '04 / Four steps',
        title: 'Seal. Compare. Price. Settle.',
        description: 'The same public rule for every buyer, and nobody can change it for one of them.',
        render: () => (
          <LayeredText
            lines={[
              { top: ' ', bottom: 'SEAL' },
              { top: 'SEAL', bottom: 'COMPARE' },
              { top: 'COMPARE', bottom: 'PRICE' },
              { top: 'PRICE', bottom: 'SETTLE' },
              { top: 'SETTLE', bottom: ' ' },
            ]}
            fontSize="70px"
            fontSizeMd="42px"
            lineHeight={64}
            lineHeightMd={40}
            className="py-8 text-white [text-shadow:0_12px_42px_rgba(255,32,78,0.35)]"
          />
        ),
      },
      {
        id: 'outcomes',
        kicker: '05 / Either way',
        title: 'A deal, or your money back.',
        description: 'And every time, a receipt proving the room deleted what it saw.',
        render: () => (
          <div className="grid min-h-72 place-items-center">
            <ScrambleText
              key="outcomes"
              text="Deal, or your money back."
              speed={80}
              className="text-center text-5xl leading-tight font-black tracking-[-0.04em] text-white md:text-6xl"
            />
          </div>
        ),
      },
      {
        id: 'checkable',
        kicker: '06 / Checkable',
        title: 'Anyone can check the math.',
        description: 'Every price and every payment can be re-checked from public records.',
        render: () => (
          <TextBlockAnimation key="checkable" animateOnScroll={false} blockColor="#FF204E" duration={0.5} stagger={0.12}>
            <p className="text-6xl leading-[0.95] font-semibold tracking-tight text-white md:text-7xl">Private.</p>
            <p className="font-serif text-6xl leading-[0.95] text-white/80 italic md:text-7xl">Fair.</p>
            <p className="text-6xl leading-[0.95] font-semibold tracking-tight text-primary md:text-7xl">Checkable.</p>
          </TextBlockAnimation>
        ),
      },
    ],
    [],
  );

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setTimeout(() => setActiveIndex((index) => (index + 1) % slides.length), SLIDE_MS);
    return () => window.clearTimeout(timer);
  }, [activeIndex, slides.length]);

  const slide = slides[activeIndex] ?? slides[0]!;
  return (
    <div className={cn('pointer-events-auto h-full w-full', className)}>
      <AnimatePresence mode="wait">
        <SlideFrame key={slide.id} slide={slide} activeIndex={activeIndex} total={slides.length} />
      </AnimatePresence>
    </div>
  );
}
