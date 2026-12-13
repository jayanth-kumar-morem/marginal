'use client';

import Link from 'next/link';
import { IconArrowUpRight } from '@tabler/icons-react';

import { JobStateBadge } from '@/components/listings/status-badge';
import { useViewMode } from '@/components/view-mode';
import { jobKind, money, term, who } from '@/lib/copy';
import type { JobRow } from '@/lib/jobs';

/** Every check, newest first, as a readable list: what was checked, by whom, and how it ended. */
export function JobsList({ rows }: { rows: readonly JobRow[] }) {
  const { mode } = useViewMode();
  return (
    <ul className="divide-y overflow-hidden rounded-2xl border bg-card">
      {rows.map(({ job, settlement }) => {
        const deal = settlement?.outcome === 'Deal';
        return (
          <li key={job.id}>
            <Link
              href={`/jobs/${job.id}`}
              className="group grid grid-cols-[auto_1fr_auto] items-center gap-4 px-5 py-4 transition-colors hover:bg-muted/50"
            >
              <span className="font-mono text-xs text-muted-foreground">#{job.id}</span>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">
                  {jobKind(mode, job.kind)}
                  <span className="font-normal text-muted-foreground">
                    {' '}
                    · {term(mode, 'listing')} #{job.listing_id}
                  </span>
                </p>
                <p className="truncate pt-0.5 text-xs text-muted-foreground">
                  {job.buyer === null ? 'No buyer' : who(mode, job.buyer, 28)}
                </p>
              </div>
              <div className="flex items-center gap-4">
                {settlement === null ? null : (
                  <span className="hidden text-right text-sm tabular-nums sm:block">
                    <span className="block text-[10px] text-muted-foreground">
                      {deal ? term(mode, 'price') : term(mode, 'refund')}
                    </span>
                    {money(mode, deal ? settlement.price : settlement.refund)}
                  </span>
                )}
                <JobStateBadge state={job.state} />
                <IconArrowUpRight className="size-4 text-muted-foreground opacity-0 transition group-hover:opacity-100" />
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
