'use client';

import Link from 'next/link';
import { IconCircleCheck, IconCircleMinus, IconClock } from '@tabler/icons-react';

import { useViewMode } from '@/components/view-mode';
import { AnimatedList } from '@/components/ui/animated-list';
import { jobState, money, term } from '@/lib/copy';
import type { FeedItem } from '@/lib/overview';
import { cn } from '@/lib/utils';

function Item({ item }: { item: FeedItem }) {
  const { mode } = useViewMode();
  const deal = item.outcome === 'Deal';
  const Icon = deal ? IconCircleCheck : item.outcome === 'NoDeal' ? IconCircleMinus : IconClock;
  return (
    <Link
      href={`/jobs/${item.jobId}`}
      className="flex w-full items-center gap-4 rounded-2xl border bg-card/80 p-4 backdrop-blur transition hover:-translate-y-0.5 hover:border-brand-primary/40"
    >
      <span
        className={cn(
          'flex size-10 shrink-0 items-center justify-center rounded-xl',
          deal ? 'bg-success/15 text-success' : 'bg-muted text-muted-foreground',
        )}
      >
        <Icon className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">
          {jobState(mode, item.outcome)}
          <span className="font-normal text-muted-foreground">
            {' '}
            · {term(mode, 'listing')} #{item.listingId}
          </span>
        </p>
        <p className="truncate text-xs text-muted-foreground">
          {deal ? `${term(mode, 'price')} ${money(mode, item.amount)}` : `${term(mode, 'refund')} ${money(mode, item.amount)}`}
          {item.receipts > 0 ? ` · ${term(mode, 'certificate').toLowerCase()} ✓` : ''}
        </p>
      </div>
      <span className="font-mono text-[10px] text-muted-foreground">#{item.jobId}</span>
    </Link>
  );
}

/** The newest settlements, arriving one by one. */
export function ActivityFeed({ items }: { items: readonly FeedItem[] }) {
  if (items.length === 0) {
    return <p className="rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">No results yet.</p>;
  }
  return (
    <div className="relative max-h-[440px] overflow-hidden">
      <AnimatedList delay={900} className="gap-3">
        {[...items].reverse().map((item) => (
          <Item key={item.jobId} item={item} />
        ))}
      </AnimatedList>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-background" />
    </div>
  );
}
