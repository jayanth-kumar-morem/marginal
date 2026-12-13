import Link from 'next/link';
import { redirect } from 'next/navigation';
import {
  IconArrowUpRight,
  IconBuildingStore,
  IconCertificate,
  IconCoin,
  IconHandStop,
  IconReceiptRefund,
  IconSparkles,
} from '@tabler/icons-react';

import { ActivityFeed } from '@/components/home/activity-feed';
import { StatTile } from '@/components/home/stat-tile';
import { TourCards } from '@/components/home/tour-cards';
import { LoadError } from '@/components/load-error';
import { Technical } from '@/components/view-mode';
import { pageChain } from '@/lib/chain';
import { money, term } from '@/lib/copy';
import { loadConfig, serverRpcUrl } from '@/lib/config.server';
import { loadOverview, whole } from '@/lib/overview';
import { pickTourRecords, stepHref, TOUR_IDS } from '@/lib/tours';
import { currentMode } from '@/lib/view-mode.server';

export const metadata = { title: 'Home' };
export const dynamic = 'force-dynamic';

/** `/home` (E20.6): the market at a glance, and the door to the three guided tours. */
export default async function HomePage({ searchParams }: { searchParams: Promise<{ tour?: string }> }) {
  const config = loadConfig();
  const mode = await currentMode();
  const chain = pageChain(serverRpcUrl());
  const loaded = await loadOverview(chain, config.clearing).catch(
    (error: unknown) => (error instanceof Error ? error : new Error(String(error))),
  );
  if (loaded instanceof Error) {
    return (
      <main className="mx-auto w-full max-w-6xl px-6 py-8">
        <LoadError error={loaded} rpcUrl={config.rpcUrl} />
      </main>
    );
  }

  const { overview: stats, jobs } = loaded;
  const picks = pickTourRecords(jobs, Number(process.env.MARGINAL_TOUR_LISTING));
  const { tour } = await searchParams;
  const persona = TOUR_IDS.find((id) => id === tour);
  if (picks !== null && persona !== undefined) redirect(stepHref(persona, 0, picks));
  const technical = mode === 'technical';

  return (
    <main className="mx-auto w-full max-w-6xl space-y-10 px-6 py-8 lg:py-12">
      <section className="relative overflow-hidden rounded-3xl border bg-card p-8 lg:p-12">
        <div className="bg-aurora pointer-events-none absolute inset-0 opacity-70" />
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-40" />
        <div className="relative max-w-3xl">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-brand-primary">
            {technical ? `${config.profile} · ${config.network}` : 'Welcome to Marginal'}
          </p>
          <h2 className="pt-4 text-4xl leading-[1.02] font-semibold tracking-tight md:text-6xl">
            Information, priced by
            <br />
            <span className="font-serif font-normal italic text-brand-primary">what&rsquo;s new to you.</span>
          </h2>
          <p className="max-w-2xl pt-5 text-base leading-7 text-muted-foreground">
            {technical
              ? 'Sealed goods are appraised inside an attested room against the buyer’s own context; the contract prices the measured marginal value and settles, with forget certificates on every outcome.'
              : 'Sellers lock their research. Buyers bring what they already know. A private room compares the two and only a price comes out: a deal if it’s new to you, your money back if it isn’t.'}
          </p>
          <div className="flex flex-wrap gap-3 pt-7">
            <Link
              href="/listings"
              className="inline-flex items-center gap-2 rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-medium text-white shadow-lg shadow-brand-primary/25 transition hover:bg-brand-primary/90"
            >
              {term(mode, 'listings')} <IconArrowUpRight className="size-4" />
            </Link>
            <Link
              href="/sell"
              className="inline-flex items-center gap-2 rounded-xl border bg-background/60 px-5 py-2.5 text-sm font-medium backdrop-blur transition hover:bg-muted"
            >
              {term(mode, 'sell')}
            </Link>
          </div>
        </div>
      </section>

      <section aria-labelledby="tours" className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground">Guided tours</p>
            <h3 id="tours" className="pt-1 font-serif text-3xl">Three people, one memo.</h3>
          </div>
          <p className="hidden max-w-sm text-right text-sm text-muted-foreground md:block">
            Each tour walks real pages and real records. Nothing is staged.
          </p>
        </div>
        <TourCards available={picks !== null} />
      </section>

      <section aria-labelledby="numbers" className="space-y-4">
        <h3 id="numbers" className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
          {technical
            ? `Newest ${stats.window} jobs (contract views)`
            : `The latest ${stats.window} checks`}
        </h3>
        <div className="grid auto-rows-[minmax(150px,auto)] gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatTile
            className="sm:col-span-2 lg:row-span-2"
            icon={<IconCoin className="size-5" />}
            label={technical ? 'Paid on deals' : 'Paid to sellers'}
            value={whole(stats.paid)}
            prefix={technical ? '' : '$'}
            suffix={technical ? ' mUSDC' : ''}
            note={
              technical
                ? `Sum of settlement.price over ${stats.deals} Deal outcomes.`
                : `Across ${stats.deals} deals, each paid only for what was new to the buyer.`
            }
            hero
          />
          <StatTile icon={<IconBuildingStore className="size-5" />} label={technical ? 'Active listings' : 'Reports open now'} value={stats.open} note={`of ${stats.totalListings} ${technical ? 'listings ever published' : 'reports listed so far'}`} />
          <StatTile icon={<IconSparkles className="size-5" />} label={technical ? 'Jobs, all time' : 'Checks run so far'} value={stats.totalChecks} note={technical ? 'clearing.next_job_id − 1' : 'Each one a buyer checking a report'} />
          <StatTile icon={<IconHandStop className="size-5" />} label={technical ? 'NoDeal' : 'No deal, money back'} value={stats.noDeals} note={`${money(mode, stats.refunded)} ${technical ? 'refunded in total' : 'returned to buyers'}`} />
          <StatTile icon={<IconCertificate className="size-5" />} label={term(mode, 'certificate') + 's'} value={stats.receipts} note={technical ? 'Settlements with ≥1 cert hash' : 'Proof the room deleted what it saw'} />
        </div>
      </section>

      <section aria-labelledby="activity" className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        <div className="space-y-3">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground">Latest results</p>
          <h3 id="activity" className="font-serif text-3xl leading-tight">
            Every check ends one of two ways.
          </h3>
          <p className="text-sm leading-6 text-muted-foreground">
            {technical
              ? 'Newest settlements first. Each links to its job page, where the buckets, verdict and replay are shown.'
              : 'If the report was new to the buyer, it’s a deal and the report is delivered. If not, their money comes back, less a small fee for the check. Either way, the room hands back a deletion receipt.'}
          </p>
          <Technical>
            <p className="font-mono text-xs text-muted-foreground">
              <IconReceiptRefund className="mr-1 inline size-3.5" />
              refunds total {money(mode, stats.refunded)}
            </p>
          </Technical>
        </div>
        <ActivityFeed items={stats.feed} />
      </section>
    </main>
  );
}
