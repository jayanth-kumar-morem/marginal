'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import { IconArrowLeft, IconArrowRight, IconWallet, IconX } from '@tabler/icons-react';

import { useViewMode } from '@/components/view-mode';
import { PERSONAS } from '@/lib/landing';
import { parseTour, stepHref, stepText, TOURS } from '@/lib/tours';
import { cn } from '@/lib/utils';

/**
 * The guided tour's coach card (E20.7). It floats over whichever real page the tour is on and reads
 * everything from the URL, so the page underneath stays the ordinary page.
 */
export function TourDock() {
  const params = useSearchParams();
  const pathname = usePathname() ?? '/';
  const { mode } = useViewMode();
  const tour = parseTour({ tour: params.get('tour'), step: params.get('step'), at: params.get('at') });
  if (tour === null) return null;

  const steps = TOURS[tour.id];
  const step = steps[tour.step];
  const persona = PERSONAS.find((candidate) => candidate.id === tour.id);
  if (step === undefined || persona === undefined) return null;
  const text = stepText(mode, step);
  const last = tour.step === steps.length - 1;

  return (
    <AnimatePresence mode="wait">
      <motion.aside
        key={`${tour.id}-${tour.step}`}
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 12 }}
        transition={{ type: 'spring', stiffness: 260, damping: 26 }}
        aria-label={`${persona.name}'s tour, step ${tour.step + 1} of ${steps.length}`}
        className="fixed inset-x-3 bottom-3 z-50 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:w-[380px]"
      >
        <div className="relative overflow-hidden rounded-2xl border border-brand-primary/30 bg-background/95 shadow-2xl shadow-brand-primary/10 backdrop-blur-xl">
          <div className="h-1 bg-muted">
            <motion.div
              className="h-full bg-gradient-to-r from-brand-primary to-brand-secondary"
              initial={false}
              animate={{ width: `${((tour.step + 1) / steps.length) * 100}%` }}
            />
          </div>
          <div className="p-5">
            <div className="flex items-start justify-between gap-3">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-brand-primary">
                {persona.name} · {tour.step + 1}/{steps.length}
              </p>
              <Link href={pathname} aria-label="End the tour" className="-mt-1 -mr-1 rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground">
                <IconX className="size-4" />
              </Link>
            </div>
            <h2 className="pt-2 font-serif text-2xl leading-tight">{text.title}</h2>
            <p className="pt-2 text-sm leading-6 text-muted-foreground">{text.body}</p>

            <div className="mt-4 flex items-center justify-between gap-2">
              {tour.step > 0 ? (
                <Link
                  href={stepHref(tour.id, tour.step - 1, tour.picks)}
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  <IconArrowLeft className="size-4" /> Back
                </Link>
              ) : (
                <span />
              )}
              <Link
                href={last ? '/listings' : stepHref(tour.id, tour.step + 1, tour.picks)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-lg bg-brand-primary px-3.5 py-2 text-sm font-medium text-white transition hover:bg-brand-primary/90',
                )}
              >
                {last ? (
                  <>
                    <IconWallet className="size-4" /> Try it yourself
                  </>
                ) : (
                  <>
                    Next <IconArrowRight className="size-4" />
                  </>
                )}
              </Link>
            </div>
          </div>
        </div>
      </motion.aside>
    </AnimatePresence>
  );
}
