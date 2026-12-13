import { PARADOX } from '@/lib/landing';

import { ColumnGrid, Kicker } from './column-grid';
import { ParadoxDiagram } from './illustrations';
import { Reveal } from './reveal';

/** The problem, stated once and plainly (after cms-landing's `Statement` block). */
export function Paradox() {
  return (
    <section id="paradox" className="relative scroll-mt-20 border-t border-white/[0.06] py-24 md:py-36">
      <ColumnGrid />
      <div className="relative mx-auto grid max-w-7xl gap-14 px-6 lg:grid-cols-[1.2fr_1fr] lg:items-center lg:px-10">
        <div>
          <Reveal>
            <Kicker>{PARADOX.kicker}</Kicker>
          </Reveal>
          <Reveal delay={0.1}>
            <h2 className="mt-6 text-[clamp(2.2rem,4.6vw,4rem)] leading-[1.02] font-semibold tracking-[-0.03em] text-white">
              {PARADOX.plain[0]}{' '}
              <span className="font-serif font-normal italic text-brand-primary">{PARADOX.plain[1]}</span>
            </h2>
          </Reveal>
          <Reveal delay={0.2}>
            <figure className="mt-10 max-w-xl border-l-2 border-brand-primary/70 pl-6">
              <blockquote className="font-serif text-xl leading-snug text-white/80 italic md:text-2xl">
                &ldquo;{PARADOX.quote}&rdquo;
              </blockquote>
              <figcaption className="mt-3 font-mono text-xs uppercase tracking-[0.18em] text-white/45">
                {PARADOX.attribution}
              </figcaption>
            </figure>
          </Reveal>
          <Reveal delay={0.3}>
            <p className="mt-10 max-w-xl text-lg leading-relaxed text-white/60">{PARADOX.today}</p>
            <p className="mt-4 max-w-xl text-lg leading-relaxed text-white">{PARADOX.answer}</p>
          </Reveal>
        </div>
        <Reveal delay={0.2} className="mx-auto w-full max-w-md">
          <ParadoxDiagram className="w-full" />
        </Reveal>
      </div>
    </section>
  );
}
