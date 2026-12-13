'use client';

import Link from 'next/link';
import { IconArrowUpRight, IconLock } from '@tabler/icons-react';

import { LeakageMeter } from '@/components/listings/leakage-meter';
import { StatusBadge } from '@/components/listings/status-badge';
import { useViewMode } from '@/components/view-mode';
import { listingSubtitle, listingTitle, money, who } from '@/lib/copy';
import { short } from '@/lib/format';
import { priceLine, type ListingRow } from '@/lib/listings';

/** The market as cards: what a buyer decides on, and nothing of the report itself. */
export function ListingCards({ rows }: { rows: readonly ListingRow[] }) {
  const { mode } = useViewMode();
  return (
    <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {rows.map(({ listing, leakage }) => {
        const price = priceLine(listing);
        return (
          <li key={`${listing.id}v${listing.version}`}>
            <Link
              href={`/listing/${listing.id}`}
              className="group relative flex h-full flex-col overflow-hidden rounded-2xl border bg-card p-5 transition hover:-translate-y-0.5 hover:border-brand-primary/40 hover:shadow-xl hover:shadow-brand-primary/5"
            >
              <div className="flex items-start justify-between gap-3">
                <StatusBadge status={listing.status} />
                <IconArrowUpRight className="size-4 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground" />
              </div>
              <p className="pt-4 font-serif text-2xl leading-tight">{listingTitle(mode, listing)}</p>
              <p className="pt-0.5 text-sm text-muted-foreground">{listingSubtitle(mode, listing)}</p>

              {/* The sealed body: a fingerprint, never content. */}
              <div className="relative my-4 overflow-hidden rounded-xl border border-dashed bg-muted/40 px-3 py-2.5">
                <div className="bg-scanlines pointer-events-none absolute inset-0 opacity-30" />
                <p className="relative flex items-center gap-2 font-mono text-[11px] text-muted-foreground">
                  <IconLock className="size-3.5 shrink-0 text-brand-primary" />
                  <span className="truncate blur-[0.5px] transition group-hover:blur-0">
                    sealed · {short(listing.good_commitment, 10)}
                  </span>
                </p>
              </div>

              <div className="mt-auto flex items-end justify-between gap-4">
                <div>
                  <p className="text-xs text-muted-foreground">Asking price</p>
                  <p className="font-display text-2xl font-semibold tabular-nums">
                    {price.ask === null ? price.rule : money(mode, price.ask)}
                  </p>
                  <p className="truncate pt-0.5 text-[11px] text-muted-foreground">by {who(mode, listing.seller, 20)}</p>
                </div>
                {leakage === null ? null : <LeakageMeter leakage={leakage} compact />}
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
