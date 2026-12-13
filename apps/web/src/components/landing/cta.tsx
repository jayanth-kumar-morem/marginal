import Link from 'next/link';
import { IconArrowUpRight } from '@tabler/icons-react';

import { Button } from '@/components/ui/button';
import { CTA } from '@/lib/landing';

import { ColumnGrid } from './column-grid';
import { Reveal } from './reveal';

/** The closing statement and the one button that matters. */
export function ClosingCta() {
  return (
    <section className="relative isolate overflow-hidden border-t border-white/[0.06] py-28 md:py-40">
      <div className="bg-aurora absolute inset-0 -z-10 opacity-70" />
      <div className="bg-noise absolute inset-0 -z-10" />
      <ColumnGrid className="-z-10" />
      <Reveal className="relative mx-auto max-w-4xl px-6 text-center">
        <h2 className="text-[clamp(2.5rem,6vw,5rem)] leading-[0.98] font-semibold tracking-[-0.035em] text-white">
          {CTA.title.split(' ').slice(0, 3).join(' ')}{' '}
          <span className="font-serif font-normal italic">{CTA.title.split(' ').slice(3).join(' ')}</span>
        </h2>
        <p className="mx-auto mt-6 max-w-xl text-lg text-white/65">{CTA.body}</p>
        <Button asChild size="lg" className="mt-10 h-12 rounded-full px-7 text-base">
          <Link href={CTA.primary.href}>
            {CTA.primary.label} <IconArrowUpRight className="size-5" />
          </Link>
        </Button>
      </Reveal>
    </section>
  );
}
