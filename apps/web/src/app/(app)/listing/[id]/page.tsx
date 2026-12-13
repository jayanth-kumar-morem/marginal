import Link from 'next/link';
import { notFound } from 'next/navigation';
import { IconArrowRight, IconEyeOff, IconFingerprint, IconLock, IconUser } from '@tabler/icons-react';

import { LeakageMeter } from '@/components/listings/leakage-meter';
import { ListingDetails } from '@/components/listings/listing-details';
import { StatusBadge } from '@/components/listings/status-badge';
import { LoadError } from '@/components/load-error';
import { BorderBeam } from '@/components/ui/border-beam';
import { pageChain } from '@/lib/chain';
import { listingNote, listingSubtitle, listingTitle, money, term, who } from '@/lib/copy';
import { loadConfig, serverRpcUrl } from '@/lib/config.server';
import { short } from '@/lib/format';
import { loadListing, loadPins, priceLine, statusNote } from '@/lib/listings';
import { currentMode } from '@/lib/view-mode.server';

export const metadata = { title: 'Report' };
export const dynamic = 'force-dynamic';

export default async function ListingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const listingId = Number(id);
  if (!Number.isInteger(listingId) || listingId < 1) notFound();

  const config = loadConfig();
  const mode = await currentMode();
  const chain = pageChain(serverRpcUrl());
  let loaded: Awaited<ReturnType<typeof loadListing>>;
  try {
    loaded = await loadListing(chain, config.clearing, listingId);
  } catch (error) {
    return (
      <main className="mx-auto w-full max-w-5xl px-6 py-8">
        <LoadError error={error} rpcUrl={config.rpcUrl} />
      </main>
    );
  }
  if (loaded === null) notFound();

  const { listing, leakage } = loaded;
  const pins = await loadPins(chain, config.keypolicy, listing).catch(() => null);
  const price = priceLine(listing);
  const appraisable = statusNote(listing.status).appraisable;
  const technical = mode === 'technical';

  return (
    <main className="mx-auto w-full max-w-5xl space-y-8 px-6 py-8 lg:py-10">
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={listing.status} />
            <span className="font-mono text-[11px] text-muted-foreground">
              {technical ? `v${listing.version} · ${listing.key_mode}` : listingSubtitle(mode, listing)}
            </span>
          </div>
          <h2 className="pt-3 font-serif text-5xl leading-[1.02] md:text-6xl">{listingTitle(mode, listing)}</h2>
          <p className="pt-3 text-base leading-7 text-muted-foreground">{listingNote(mode, listing.status)}</p>
          <p className="flex items-center gap-2 pt-4 text-sm text-muted-foreground">
            <IconUser className="size-4" /> {term(mode, 'seller')}: <span className="font-mono text-xs text-foreground">{who(mode, listing.seller)}</span>
          </p>
        </div>

        <div data-tour="price" className="relative overflow-hidden rounded-2xl border bg-gradient-to-br from-brand-primary/10 via-card to-card p-6">
          <p className="text-sm text-muted-foreground">{term(mode, 'ask')}</p>
          <p className="font-display text-5xl font-semibold tracking-tight tabular-nums">
            {price.ask === null ? price.rule : money(mode, price.ask)}
          </p>
          <p className="pt-2 text-xs leading-5 text-muted-foreground">
            {technical
              ? 'R1 posted price: a Deal clears when the appraised value meets the ask.'
              : 'You pay this only if the report turns out to be new to you. If it isn’t, your money comes back, less a small fee for the check.'}
          </p>
          <Link
            href={appraisable ? `/appraise/${listing.id}` : '/listings'}
            aria-disabled={!appraisable}
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-primary px-4 py-3 text-sm font-medium text-white transition hover:bg-brand-primary/90 aria-disabled:pointer-events-none aria-disabled:opacity-50"
          >
            {appraisable ? term(mode, 'appraise') : 'Not open for checks'} <IconArrowRight className="size-4" />
          </Link>
          <BorderBeam size={90} duration={8} colorFrom="#FF204E" colorTo="#5D0E41" />
        </div>
      </div>

      {technical ? (
        <ListingDetails listing={listing} leakage={leakage} pins={pins} />
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border bg-card p-5">
              <IconLock className="size-5 text-brand-primary" />
              <p className="pt-3 font-medium">Locked from everyone</p>
              <p className="pt-1 text-sm leading-6 text-muted-foreground">
                The report is sealed. Not the buyer, not Marginal: only the private room can open it, for one comparison.
              </p>
            </div>
            <div className="rounded-2xl border bg-card p-5">
              <IconEyeOff className="size-5 text-brand-primary" />
              <p className="pt-3 font-medium">Your notes stay yours</p>
              <p className="pt-1 text-sm leading-6 text-muted-foreground">
                What you already know is locked in your browser too. The seller never sees it.
              </p>
            </div>
            <div className="rounded-2xl border bg-card p-5">
              <IconFingerprint className="size-5 text-brand-primary" />
              <p className="pt-3 font-medium">A fingerprint you can check</p>
              <p className="pt-1 font-mono text-xs break-all text-muted-foreground">{short(listing.good_commitment, 14)}</p>
              <p className="pt-1 text-sm leading-6 text-muted-foreground">If you buy, the delivered report must match it.</p>
            </div>
          </div>

          {leakage === null ? null : (
            <div data-tour="allowance" className="flex flex-wrap items-center justify-between gap-6 rounded-2xl border bg-card p-6">
              <LeakageMeter leakage={leakage} />
              <p className="max-w-md text-sm leading-6 text-muted-foreground">
                Every check gives the buyer a tiny hint about the report. The seller caps the total in advance, and when it runs out, no more checks are possible.
              </p>
            </div>
          )}

          <details className="group rounded-2xl border bg-card/50 p-5">
            <summary className="cursor-pointer list-none text-sm font-medium text-muted-foreground group-open:text-foreground">
              Show the details <span className="text-xs">(for the technically curious)</span>
            </summary>
            <div className="pt-5">
              <ListingDetails listing={listing} leakage={leakage} pins={pins} />
            </div>
          </details>
        </>
      )}
    </main>
  );
}
