'use client';

import { useState } from 'react';
import { IconArrowRight } from '@tabler/icons-react';

import { AUDIENCES } from '@/lib/landing';
import { cn } from '@/lib/utils';

import { ColumnGrid, Kicker } from './column-grid';

/**
 * Big rows that light up under the pointer (after cms-landing's `HoverHighlights`): the hovered
 * row goes to full strength, the rest recede, and its detail slides in beside it.
 */
export function WhoItsFor() {
  const [hovered, setHovered] = useState<string | null>(null);
  return (
    <section id="who" className="relative scroll-mt-20 border-t border-white/[0.06] py-24 md:py-32">
      <ColumnGrid />
      <div className="bg-scanlines pointer-events-none absolute inset-y-0 right-0 hidden w-[8vw] opacity-50 xl:block" />
      <div className="relative mx-auto max-w-7xl px-6 lg:px-10">
        <Kicker>Who it&apos;s for</Kicker>
        <ul className="mt-10" onMouseLeave={() => setHovered(null)}>
          {AUDIENCES.map((audience) => {
            const dim = hovered !== null && hovered !== audience.id;
            const on = hovered === audience.id;
            return (
              <li
                key={audience.id}
                onMouseEnter={() => setHovered(audience.id)}
                onFocus={() => setHovered(audience.id)}
                tabIndex={0}
                className="group grid cursor-default gap-3 border-b border-white/[0.08] py-7 outline-none md:grid-cols-[1.4fr_1fr] md:items-center"
              >
                <div className="flex items-center gap-4">
                  <span
                    className={cn(
                      'text-[clamp(1.8rem,3.6vw,3.2rem)] leading-none font-semibold tracking-[-0.03em] transition-[opacity,transform] duration-700',
                      dim ? 'opacity-25' : 'opacity-90',
                      on && 'translate-x-2 opacity-100',
                    )}
                  >
                    {audience.title}
                  </span>
                  <IconArrowRight
                    className={cn(
                      'size-7 shrink-0 text-brand-primary transition-[opacity,transform] duration-500',
                      on ? 'translate-x-0 opacity-100' : '-translate-x-3 opacity-0',
                    )}
                  />
                </div>
                <div
                  className={cn(
                    'flex items-center gap-3 transition-[opacity,transform] duration-700 md:justify-end',
                    on ? 'translate-y-0 opacity-100' : 'opacity-60 md:translate-y-2 md:opacity-0',
                  )}
                >
                  <p className="max-w-sm text-white/70">{audience.body}</p>
                  <span
                    className={cn(
                      'shrink-0 rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.15em]',
                      audience.when === 'Today'
                        ? 'bg-emerald-400/15 text-emerald-300'
                        : 'bg-white/10 text-white/60',
                    )}
                  >
                    {audience.when}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
