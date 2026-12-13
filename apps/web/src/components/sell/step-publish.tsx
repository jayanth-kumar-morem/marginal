'use client';

/**
 * Step 7: the payout route and `publish_listing` (SDD §3.4, §3.9.4, D7).
 *
 * Publishing is what binds the listing to the good: the commitment from step 2, the ciphertext from
 * step 5, and the route the proceeds take. Clearing then opens a screening job, and the listing is
 * `Active` only once the room reports a pass.
 *
 * The cross-chain route is `DryQuote`, and it is exactly what its name says. The proceeds are paid
 * on NEAR; the foreign leg is a swap the seller's own wallet signs, because clearing never
 * originates a cross-chain swap for a seller (DR-12). The quote shown is **indicative, displayed
 * and never stored** — 1Click's terms forbid keeping their data (ToS §4.1(e)) — and a stale quote
 * shown as current would misprice a payout. If 1Click cannot be reached, this says so rather than
 * showing a number.
 */
import { Row, Rows } from '@/components/listings/detail-rows';
import { IconCheck } from '@tabler/icons-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Done, Mono, Problem, TextField } from '@/components/sell/fields';
import { ShowDetails } from '@/components/show-details';
import { useViewMode } from '@/components/view-mode';
import { near, short } from '@/lib/format';

export interface PayoutChoice {
  readonly route: 'NearAccount' | 'DryQuote';
  readonly account: string;
  readonly chain: string;
  readonly asset: string;
  readonly address: string;
  /** The destination asset's Intents id, which only the seller can supply. */
  readonly destinationAsset: string;
}

export function StepPublish({
  clearing,
  roomKey,
  payout,
  publishFee,
  publishBase64,
  quote,
  quoting,
  quoteProblem,
  busy,
  problem,
  published,
  signable,
  onPayout,
  onQuote,
  onPublish,
}: {
  clearing: string;
  /** Under RoomSealed, the one room this listing is bound to; null under CKD (SDD §3.12.7). */
  roomKey: string | null;
  payout: PayoutChoice;
  publishFee: string;
  publishBase64: string | null;
  quote: string | null;
  quoting: boolean;
  quoteProblem: string | null;
  busy: boolean;
  problem: string | null;
  published: boolean;
  signable: boolean;
  onPayout: (payout: PayoutChoice) => void;
  onQuote: () => void;
  onPublish: () => void;
}) {
  const dry = payout.route === 'DryQuote';
  const technical = useViewMode().mode === 'technical';
  const record = (
    <Rows>
      <Row label="contract">{clearing}</Row>
      <Row label="method">publish_listing</Row>
      <Row label="storage deposit">{near(publishFee)}</Row>
      <Row label="publish" note="Borsh of a core PublishSpec, base64.">
        {publishBase64 === null ? '—' : <Mono>{short(publishBase64, 18)}</Mono>}
      </Row>
    </Rows>
  );
  return (
    <div className="space-y-5">
      {roomKey === null ? null : technical ? (
        <p className="rounded-md border border-amber-600/40 bg-amber-600/10 px-3 py-2 text-xs text-amber-700 dark:text-amber-400">
          Signing this publishes a RoomSealed listing bound to room{' '}
          <span className="break-all font-mono">{short(roomKey, 10)}</span>: if that room restarts
          the good has to be sealed again, no other room can ever deliver it, and there is no
          job-commitment proof behind a release. Step 6 has the whole of it.
        </p>
      ) : (
        <p className="rounded-md border border-amber-600/40 bg-amber-600/10 px-3 py-2 text-xs text-amber-700 dark:text-amber-400">
          Publishing locks this report to one private room: if that room restarts you&rsquo;ll need to
          lock and publish it again, and no other room can deliver it. Step 6 has the details.
        </p>
      )}
      {technical ? null : (
        <p className="text-sm leading-6 text-muted-foreground">
          Last step: choose where your earnings go, then publish. Your report is reviewed first, and
          opens to buyers once the review passes.
        </p>
      )}
      {/*
        A segmented control, not two actions: one of the two is always already chosen, and clicking
        that one does nothing. `aria-pressed` says which, and the tick makes it visible — without it
        the selected option looks like a button that is simply ignoring you.
      */}
      <div className="flex flex-wrap gap-2" role="group" aria-label="Payout route">
        <Button
          size="sm"
          variant={dry ? 'outline' : 'default'}
          aria-pressed={!dry}
          disabled={!dry}
          onClick={() => onPayout({ ...payout, route: 'NearAccount' })}
        >
          {dry ? null : <IconCheck className="mr-1 size-3.5" />}
          {technical ? 'Pay out on NEAR' : 'Get paid on NEAR'}
        </Button>
        <Button
          size="sm"
          variant={dry ? 'default' : 'outline'}
          aria-pressed={dry}
          disabled={dry}
          onClick={() => onPayout({ ...payout, route: 'DryQuote' })}
        >
          {dry ? <IconCheck className="mr-1 size-3.5" /> : null}
          {technical ? 'Pay out to another chain' : 'Get paid on another chain'}
        </Button>
      </div>

      {dry ? (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <TextField
              label={technical ? 'chain' : 'Chain'}
              value={payout.chain}
              onChange={(value) => onPayout({ ...payout, chain: value })}
            />
            <TextField
              label={technical ? 'asset' : 'Token'}
              value={payout.asset}
              onChange={(value) => onPayout({ ...payout, asset: value })}
            />
            <TextField
              label={technical ? 'your address' : 'Your address'}
              value={payout.address}
              onChange={(value) => onPayout({ ...payout, address: value })}
              hint={
                technical
                  ? "Your own wallet on that chain. It is recorded in the listing's route."
                  : 'Your own wallet on that chain. It’s recorded with your report.'
              }
            />
          </div>
          <TextField
            label={technical ? 'destination asset id (1Click)' : 'Token id for the estimate (1Click)'}
            value={payout.destinationAsset}
            onChange={(value) => onPayout({ ...payout, destinationAsset: value })}
            placeholder="nep141:…"
            hint={
              technical
                ? '1Click names assets by their Intents id. This app does not guess one: a quote for the wrong token would be a confidently wrong price.'
                : 'The exact id the 1Click exchange service uses for that token. We don’t guess it, because an estimate for the wrong token would be confidently wrong.'
            }
          />
          <div className="flex flex-wrap items-center gap-3">
            <Button size="sm" variant="outline" disabled={quoting} onClick={onQuote}>
              {quoting ? 'Asking 1Click…' : technical ? 'Get a dry quote' : 'Get an estimate'}
            </Button>
            {quote === null ? null : (
              <span className="flex items-center gap-2 text-sm">
                <Mono>{quote}</Mono>
                <Badge variant="outline">{technical ? 'displayed, never stored' : 'estimate only, not saved'}</Badge>
              </span>
            )}
          </div>
          {quoteProblem === null ? null : <Problem>{quoteProblem}</Problem>}
          {technical ? (
            <p className="text-xs text-muted-foreground">
              The address above is the one you gave. Deriving a payout address from the MPC network
              (the <span className="font-mono">ChainSig</span> route) is the mainnet canary&rsquo;s,
              not this demo&rsquo;s, so nothing here claims to have derived it.
            </p>
          ) : (
            <p className="text-xs text-muted-foreground">
              Earnings are paid on NEAR first. Moving them to the address above is a swap you sign with
              your own wallet; the estimate shows roughly what you&rsquo;d receive.
            </p>
          )}
        </div>
      ) : (
        <TextField
          label={technical ? 'NEAR account' : 'Your NEAR account'}
          value={payout.account}
          onChange={(value) => onPayout({ ...payout, account: value })}
          hint={
            technical
              ? 'Proceeds are transferred to this account in the settlement token.'
              : 'Where your earnings are sent.'
          }
        />
      )}

      {technical ? record : null}

      <Button size="sm" disabled={!signable || busy} onClick={onPublish}>
        {busy ? 'Publishing…' : technical ? 'Publish the listing' : 'Publish my report'}
      </Button>
      {technical ? null : (
        <p className="text-xs text-muted-foreground">
          Publishing costs a small storage fee of {near(publishFee)}.
        </p>
      )}
      {published ? (
        <Done>
          {technical
            ? 'Published. Clearing has opened a screening job; the listing goes `Active` when the room reports a pass, and `Held` if it does not.'
            : 'Published. Your report is now being reviewed: it opens to buyers once the review passes, and goes on hold if it doesn’t.'}
        </Done>
      ) : null}
      {problem === null ? null : <Problem>{problem}</Problem>}
      {technical ? null : <ShowDetails>{record}</ShowDetails>}
    </div>
  );
}
