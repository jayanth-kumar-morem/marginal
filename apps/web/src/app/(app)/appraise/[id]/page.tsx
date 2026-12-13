import Link from 'next/link';
import { notFound } from 'next/navigation';

import { AppraiseForm } from '@/components/appraise/appraise-form';
import { ListingSummary } from '@/components/appraise/listing-summary';
import { LoadError } from '@/components/load-error';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { pageChain } from '@/lib/chain';
import { listingNote, listingTitle, term } from '@/lib/copy';
import { loadConfig, serverRpcUrl } from '@/lib/config.server';
import { loadListing, statusNote } from '@/lib/listings';
import { roomSealTarget } from '@/lib/sell';
import type { ClearingConfig } from '@/lib/records';
import { currentMode } from '@/lib/view-mode.server';

export const metadata = { title: 'Appraise' };
export const dynamic = 'force-dynamic';

/**
 * `/appraise/[id]` (E13.4, D1, D8, D10; SDD §3.23).
 *
 * "Upload notes, write the stated need, choose budget and mode (blind or scored, with the debit and
 * cost shown), seal, request." The listing and the fee schedule are read here, on the server,
 * because they are public; the buyer's own context, balance and signature stay in the browser.
 *
 * A listing that cannot be appraised is offered nothing at all — `statusNote` says which state it
 * is in and why, in the words of §3.5's state machine.
 */
export default async function AppraisePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const listingId = Number(id);
  if (!Number.isInteger(listingId) || listingId < 1) notFound();

  const config = loadConfig();
  const mode = await currentMode();
  const technical = mode === 'technical';
  const chain = pageChain(serverRpcUrl());
  const loaded = await Promise.all([
    loadListing(chain, config.clearing, listingId),
    chain.view<ClearingConfig>(config.clearing, 'config'),
    // The one room the buyer's context is sealed to; `null` when there is not exactly one, and the
    // form then says no check can run.
    roomSealTarget(chain, config.clearing, config.keypolicy, Math.floor(Date.now() / 1000)).then(
      (target) => target.publicKey,
      () => null,
    ),
  ]).catch((error: unknown) => error as Error);

  if (loaded instanceof Error) {
    return (
      <main className="mx-auto w-full max-w-5xl px-6 py-8">
        <LoadError error={loaded} rpcUrl={config.rpcUrl} />
      </main>
    );
  }
  const [row, clearing, roomBoxPk] = loaded;
  if (row === null) notFound();

  const { listing, leakage } = row;
  const status = statusNote(listing.status);

  return (
    <main className="mx-auto w-full max-w-5xl space-y-6 px-6 py-8">
      {technical ? (
        <div>
          <h2 className="font-display text-2xl font-semibold tracking-tight">
            Appraise listing {listing.id}
          </h2>
          <p className="pt-1 text-sm text-muted-foreground">
            Your own context, measured against this good inside an attested room. You pay for what you
            learn; the seller is paid for the bits it took to tell you.
          </p>
        </div>
      ) : (
        <div className="max-w-3xl">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
            {term(mode, 'appraise')}
          </p>
          <h2 className="pt-3 text-3xl font-semibold tracking-tight md:text-4xl">
            Is {listingTitle(mode, listing)}{' '}
            <span className="font-serif font-normal italic">new to you?</span>
          </h2>
          <p className="pt-3 text-base leading-7 text-muted-foreground">
            A private room measures how much this report would add for you. You pay the asking price
            only if it&rsquo;s worth at least that much; otherwise your money comes back, less a small
            fee for the check. You don&rsquo;t see the report unless you buy it.
          </p>
        </div>
      )}

      <ListingSummary listing={listing} leakage={leakage} mode={mode} />

      {!status.appraisable || leakage === null ? (
        <Card className="border-brand-primary/30">
          <CardHeader>
            <CardTitle className="text-base">
              {technical ? 'This listing cannot be appraised' : 'This report isn’t open for checks'}
            </CardTitle>
            <CardDescription>
              {technical
                ? leakage === null
                  ? 'It has no leakage account, so there is no budget to draw an appraisal from.'
                  : status.note
                : leakage === null
                  ? 'It has no peek allowance set up, so there is nothing a check could draw on.'
                  : listingNote(mode, listing.status)}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {technical ? (
              <p className="text-sm text-muted-foreground">
                Nothing is offered here until the listing is{' '}
                <span className="font-mono">Active</span>: a request would be refused on chain
                (E_LISTING_NOT_ACTIVE), and a form that pretended otherwise would be the wrong kind of
                demo.
              </p>
            ) : (
              <p className="text-sm text-muted-foreground">
                Checks open once the report is published and open. Asking now would only be refused.
              </p>
            )}
            <div className="flex gap-2">
              <Button asChild variant="outline" size="sm">
                <Link href={`/listing/${listing.id}`}>{technical ? 'See the listing' : 'See the report'}</Link>
              </Button>
              <Button asChild size="sm">
                <Link href="/listings">
                  {technical ? 'Back to the market' : `Back to ${term(mode, 'listings').toLowerCase()}`}
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <AppraiseForm
          clearing={config.clearing}
          rpcUrl={config.rpcUrl}
          listing={listing}
          leakage={leakage}
          feeBps={clearing.fees.clearing_fee_buyer_bps}
          roomBoxPk={roomBoxPk}
        />
      )}
    </main>
  );
}
