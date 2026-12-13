'use client';

import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { IconCircleCheckFilled, IconLock } from '@tabler/icons-react';

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { TRUST } from '@/lib/landing';

import { ColumnGrid, Kicker } from './column-grid';
import { CompareIllustration } from './illustrations';
import { ReceiptCard, ResultCard } from './product-cards';

function HeldCard() {
  return (
    <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#0d1224] p-6">
      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/50">Held safely</p>
      <p className="mt-3 font-serif text-4xl text-white italic">$350.00</p>
      <div className="mt-5 grid grid-cols-3 gap-2 text-center text-[11px]">
        {['Paid in', 'Waiting', 'Released'].map((stage, index) => (
          <div key={stage} className={index < 2 ? 'rounded-lg bg-brand-primary/15 py-2 text-[#ff8aa2]' : 'rounded-lg bg-white/5 py-2 text-white/40'}>
            {stage}
          </div>
        ))}
      </div>
      <p className="mt-4 flex items-center gap-2 text-xs text-white/55">
        <IconLock className="size-3.5" /> Moves only when the contract&apos;s rules say so
      </p>
    </div>
  );
}

function MathCard() {
  const checks = ['Signatures match', 'Price follows the public rule', 'Every dollar accounted for', 'Deletion receipt on record'];
  return (
    <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#0d1224] p-6">
      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/50">Check the math · check #128</p>
      <ul className="mt-4 space-y-3">
        {checks.map((check) => (
          <li key={check} className="flex items-center gap-3 text-sm text-white/80">
            <IconCircleCheckFilled className="size-5 text-emerald-400" /> {check}
          </li>
        ))}
      </ul>
    </div>
  );
}

const MEDIA: Record<string, () => React.ReactNode> = {
  room: () => <CompareIllustration className="w-full max-w-md" />,
  'price-only': () => <ResultCard className="w-full max-w-sm" />,
  held: () => <HeldCard />,
  receipt: () => <ReceiptCard className="w-full max-w-sm" />,
  math: () => <MathCard />,
};

/** "Why you can trust it": an accordion whose open item picks the picture beside it (after
 * cms-landing's `MediaContentAccordion`). */
export function Trust() {
  const [open, setOpen] = useState<string>(TRUST[0]!.id);
  const reduce = useReducedMotion();
  const media = MEDIA[open] ?? MEDIA.room!;
  return (
    <section id="trust" className="relative scroll-mt-20 border-t border-white/[0.06] py-24 md:py-32">
      <ColumnGrid />
      <div className="relative mx-auto grid max-w-7xl gap-14 px-6 lg:grid-cols-2 lg:px-10">
        <div>
          <Kicker>Why you can trust it</Kicker>
          <h2 className="mt-6 text-[clamp(2rem,4vw,3.4rem)] leading-[1.05] font-semibold tracking-[-0.03em] text-white">
            You don&apos;t have to <span className="font-serif font-normal italic text-white/70">take our word for it.</span>
          </h2>
          <Accordion
            type="single"
            value={open}
            onValueChange={(value) => value !== '' && setOpen(value)}
            className="mt-10"
          >
            {TRUST.map((point) => (
              <AccordionItem key={point.id} value={point.id} className="border-white/10">
                <AccordionTrigger className="py-5 text-lg text-white hover:no-underline data-[state=closed]:text-white/55">
                  {point.title}
                </AccordionTrigger>
                <AccordionContent>
                  <p className="pb-5 text-base leading-relaxed text-white/65">{point.body}</p>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
        <div className="relative flex min-h-[420px] items-center justify-center overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-brand-tertiary/25 via-[#0b1020] to-brand-dark/40 p-8">
          <div className="bg-grid absolute inset-0 opacity-50" />
          <AnimatePresence mode="wait">
            <motion.div
              key={open}
              className="relative flex w-full justify-center"
              initial={reduce ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -16 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            >
              {media()}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
