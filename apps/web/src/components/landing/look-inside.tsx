'use client';

import { useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'motion/react';

import { SHOTS } from '@/lib/landing';
import { cn } from '@/lib/utils';

import { ColumnGrid, Kicker } from './column-grid';
import { Reveal } from './reveal';

/** Real screens from the preview, in a browser frame, one tab each. */
export function LookInside() {
  const [active, setActive] = useState(0);
  const shot = SHOTS[active] ?? SHOTS[0]!;
  return (
    <section id="inside" className="relative scroll-mt-20 border-t border-white/[0.06] py-24 md:py-32">
      <ColumnGrid />
      <div className="relative mx-auto max-w-7xl px-6 lg:px-10">
        <Reveal>
          <Kicker>A look inside</Kicker>
        </Reveal>
        <Reveal delay={0.1}>
          <h2 className="mt-6 max-w-3xl text-[clamp(2rem,4vw,3.4rem)] leading-[1.04] font-semibold tracking-[-0.03em] text-white">
            The real thing, <span className="font-serif font-normal italic text-brand-primary">not a mock-up.</span>
          </h2>
        </Reveal>

        <div role="tablist" aria-label="Screens" className="mt-10 flex flex-wrap gap-2">
          {SHOTS.map((item, index) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={index === active}
              aria-controls="inside-panel"
              onClick={() => setActive(index)}
              className={cn(
                'rounded-full border px-4 py-1.5 text-sm transition-colors focus-visible:ring-2 focus-visible:ring-brand-primary focus-visible:outline-none',
                index === active ? 'border-brand-primary/60 bg-brand-primary/15 text-white' : 'border-white/10 text-white/60 hover:text-white',
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
        <p className="mt-4 max-w-2xl text-white/60">{shot.caption}</p>

        <Reveal delay={0.15}>
          <div id="inside-panel" role="tabpanel" className="mt-8 overflow-hidden rounded-2xl border border-white/10 bg-[#0b0f1c] shadow-2xl shadow-brand-primary/10">
            <div className="flex items-center gap-1.5 border-b border-white/10 px-4 py-3">
              <span className="size-2.5 rounded-full bg-white/15" />
              <span className="size-2.5 rounded-full bg-white/15" />
              <span className="size-2.5 rounded-full bg-white/15" />
              <span className="ml-3 truncate rounded-md bg-white/5 px-3 py-0.5 font-mono text-[11px] text-white/40">marginal.7blocklabs.com</span>
            </div>
            <div className="relative aspect-[16/10]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={shot.id}
                  initial={{ opacity: 0, scale: 1.01 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35 }}
                  className="absolute inset-0"
                >
                  <Image src={shot.src} alt={shot.alt} fill sizes="(min-width: 1280px) 1200px, 100vw" className="object-cover object-top" />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
