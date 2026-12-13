'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

import { ContextFields } from '@/components/appraise/context-fields';
import { ModeChoice } from '@/components/appraise/mode-choice';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ShowDetails } from '@/components/show-details';
import { useViewMode } from '@/components/view-mode';
import { useWallet } from '@/components/wallet';
import {
  askApi,
  buildRequest,
  contextClaims,
  deliveryKeyPair,
  findNewJob,
  judgeChoices,
  loadBalance,
  parseTokens,
  parseRestricted,
  randomKeyHex,
  requestProblems,
  sealContext,
  type Privacy,
  type Quotes,
} from '@/lib/appraise';
import { chainClient, errorCode, settled } from '@/lib/chain';
import { money, requestProblemText, term } from '@/lib/copy';
import { amount, tokens } from '@/lib/format';
import type { Leakage, Listing } from '@/lib/records';
import { postedAsk } from '@/lib/records';
import { contextKey, uploadBlob } from '@/lib/sell';
import { putDeliveryKey } from '@marginal/sdk';

/** 100 TGas: `request_appraisal` reserves leakage, funds five buckets and assigns rooms. */
const GAS = '100000000000000';

/**
 * The buyer's side of an appraisal (E13.4, D1, D8, D10; SDD §3.23).
 *
 * The order is the one §3.23 sets out: the context and the need, the budget, the privacy mode with
 * its real debit and cost, then seal and request. Nothing is signed until every refusal the
 * contract would make has been checked here first and shown in the contract's own words.
 *
 * `request_appraisal` is not payable: it is funded from the buyer's escrow balance inside clearing,
 * which is why the balance is read and shown next to the budget.
 */
export function AppraiseForm({
  clearing,
  rpcUrl,
  listing,
  leakage,
  feeBps,
  roomBoxPk,
}: {
  clearing: string;
  rpcUrl: string;
  listing: Listing;
  leakage: Leakage;
  feeBps: number;
  /** The room's `box_pk`, hex, that the context is sealed to; `null` when no room can take it. */
  roomBoxPk: string | null;
}) {
  const wallet = useWallet();
  const router = useRouter();
  const { mode } = useViewMode();
  const technical = mode === 'technical';
  const ask = postedAsk(listing.rule);

  const [notes, setNotes] = useState('');
  const [restricted, setRestricted] = useState('');
  const [need, setNeed] = useState('');
  const [budgetText, setBudgetText] = useState(ask === null ? '' : amount(ask));
  const [privacy, setPrivacy] = useState<Privacy>('Sealed');
  const [nJudges, setNJudges] = useState(0);
  const [quotes, setQuotes] = useState<Quotes | null>(null);
  const [quoteError, setQuoteError] = useState<string | null>(null);
  const [balance, setBalance] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const budget = parseTokens(budgetText);
  // The debit does not depend on the budget, so a half-typed figure still gets a real preview.
  const quoteBudget = budget ?? ask ?? '0';

  useEffect(() => {
    let live = true;
    askApi<Quotes>({
      op: 'quote',
      input: {
        appraiser: listing.appraiser,
        schema_hash: listing.schema_hash,
        rule: listing.rule,
        budget: quoteBudget,
        n_judges: nJudges,
        price_per_bit: leakage.price_per_bit,
        clearing_fee_buyer_bps: feeBps,
      },
    })
      .then((both) => {
        if (!live) return;
        setQuotes(both);
        setQuoteError(null);
      })
      .catch((error: unknown) => {
        if (live) setQuoteError(errorCode(error));
      });
    return () => {
      live = false;
    };
  }, [listing, quoteBudget, nJudges, leakage.price_per_bit, feeBps]);

  useEffect(() => {
    const buyer = wallet.accountId;
    if (buyer === null) {
      setBalance(null);
      return;
    }
    let live = true;
    loadBalance(chainClient(rpcUrl), clearing, buyer, listing.token)
      .then((held) => {
        if (live) setBalance(held);
      })
      .catch(() => {
        if (live) setBalance(null);
      });
    return () => {
      live = false;
    };
  }, [wallet.accountId, rpcUrl, clearing, listing.token]);

  const quote = privacy === 'Open' ? (quotes?.open ?? null) : (quotes?.sealed ?? null);
  const unpriceable = quotes !== null && privacy === 'Open' && quotes.open === null;
  const refusals = requestProblems({
    connected: wallet.accountId !== null,
    budget,
    ask,
    quote,
    remainingMbits: leakage.remaining_mbits,
    balance,
    contextClaims: contextClaims(notes),
  });
  const noRoom = roomBoxPk === null;
  const problems = [
    ...refusals,
    ...(noRoom ? ['No private room is available to seal the context to, so no check can run right now.'] : []),
    ...(unpriceable ? ['Choose Sealed: this build cannot price an open verdict here.'] : []),
    ...(quoteError === null ? [] : [`The quote was refused: ${quoteError}.`]),
  ];
  // The same refusals, worded for the visitor. Only the words change: the button still checks
  // `problems` itself.
  const shown = technical
    ? problems
    : [
        ...refusals.map((problem) => requestProblemText(mode, problem)),
        ...(noRoom ? ['No private room is free to run a check right now. Try again in a few minutes.'] : []),
        ...(unpriceable ? ['Choose “Only the result”: the scores option can’t be priced for this report yet.'] : []),
        ...(quoteError === null ? [] : [`The cost couldn’t be worked out: ${quoteError}.`]),
      ];

  const submit = async () => {
    const buyer = wallet.accountId;
    if (buyer === null || budget === null || roomBoxPk === null) return;
    setBusy(true);
    try {
      // Sealed here, before anything is signed: the notes leave this tab only as a bundle the room
      // alone can open, and the delivery's secret key never leaves it at all.
      const [sealed, delivery] = await Promise.all([
        sealContext({ notes, need, restricted: parseRestricted(restricted) }, roomBoxPk),
        deliveryKeyPair(),
      ]);
      const request = buildRequest({
        listing,
        budget,
        privacy,
        nJudges,
        deliveryPk: delivery.publicKey,
        contextAuthPk: randomKeyHex(),
        sealedContextKey: sealed.sealedContextKey,
      });
      const encoded = await askApi<{ base64: string }>({ op: 'encode', request });
      const hash = await wallet.send({
        contract: clearing,
        method: 'request_appraisal',
        args: { request: encoded.base64 },
        gas: GAS,
      });
      if (technical) toast.success('Request signed', { description: hash });
      else toast.success('Check requested', { description: 'Opening your check…' });
      // Re-asking, because a view trails the write that was just confirmed: looking once said
      // "no job to open yet" about a job that already existed and had in fact already settled.
      const found = await settled<number>(() =>
        findNewJob(chainClient(rpcUrl), clearing, listing.id, buyer).then((ok) => ({ ok })),
      );
      const id = 'ok' in found ? found.ok : null;
      if (id === null) {
        if (technical) {
          toast.error('No job to open yet', {
            description:
              'The newest job is not this request: an agent cap may have blocked it (the attempt is on the audit chain), or another buyer got in first.',
          });
        } else {
          toast.error('Your check isn’t showing yet', {
            description:
              'The newest check isn’t this one: a spending limit may have stopped it (the attempt is in the public log), or another buyer got in first. Look for it under Checks.',
          });
        }
        router.push('/jobs');
        return;
      }
      // The room reads the context under the job's id, and retries the job until it is there; the
      // delivery key is kept under the same id, which is where `/jobs/[id]` looks for it.
      await Promise.all([putDeliveryKey(id, delivery.secretKey), uploadBlob(contextKey(id), sealed.bundle)]);
      router.push(`/jobs/${id}`);
    } catch (error: unknown) {
      toast.error(technical ? 'request_appraisal' : 'The check couldn’t be requested', {
        description: errorCode(error),
      });
    } finally {
      setBusy(false);
    }
  };

  const judges = (
    <div className="space-y-2">
      <Label htmlFor="judges">{technical ? 'Judges' : 'Outside reviewers'}</Label>
      <div className="flex gap-2">
        {judgeChoices(listing).map((count) => (
          <Button
            key={count}
            type="button"
            size="sm"
            variant={count === nJudges ? 'default' : 'outline'}
            disabled={busy}
            onClick={() => setNJudges(count)}
          >
            {count}
          </Button>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">
        {technical
          ? listing.external_judges_allowed
            ? 'A judge can only take value off what the measurement found (AC-41). In Scored (open) mode each judge publishes a factor, so each one is debited.'
            : 'The seller does not allow external judges on this listing.'
          : listing.external_judges_allowed
            ? 'A reviewer can only lower the measured value, never raise it. With “Show the scores”, each reviewer’s score is published too, which costs a little more.'
            : 'The seller doesn’t allow outside reviewers on this report.'}
      </p>
    </div>
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">{technical ? 'What you bring' : 'What you bring to the check'}</CardTitle>
          <CardDescription>
            {technical ? (
              <>
                Your context and your need are what the good is measured against. They are sealed to the
                room&rsquo;s attested key and no one else ever holds them, including this app&rsquo;s
                server.
              </>
            ) : (
              'The report is measured against what you write here. It’s meant for the private room alone: not the seller, and not Marginal’s server.'
            )}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <ContextFields
            notes={notes}
            restricted={restricted}
            need={need}
            onNotes={setNotes}
            onRestricted={setRestricted}
            onNeed={setNeed}
            disabled={busy}
          />
          <p className="text-xs text-muted-foreground">
            {technical
              ? 'Sealed in this browser: the bundle under a fresh DEK_c, DEK_c in a sealed box to the room’s box_pk, uploaded under jobs/<id>/context once the job exists. The gateway stores it and cannot read it.'
              : 'These are locked here in your browser before they’re sent. Only the private room can open them, for this one check.'}
          </p>
        </CardContent>
      </Card>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{technical ? 'Budget' : 'Your limit'}</CardTitle>
            <CardDescription>
              {technical
                ? 'B, the most the good can be priced at. The job is funded from your escrow balance inside clearing, not from an attached deposit.'
                : 'The most you’ll pay for this report. It can’t be below the asking price. The check is paid from your balance on Marginal, not from your wallet directly.'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-2">
              <Label htmlFor="budget">{technical ? 'Budget' : 'Your limit ($)'}</Label>
              <Input
                id="budget"
                inputMode="decimal"
                value={budgetText}
                disabled={busy}
                onChange={(event) => setBudgetText(event.target.value)}
              />
            </div>
            <dl className={`grid grid-cols-2 gap-x-6 gap-y-1 text-xs ${technical ? 'font-mono' : ''}`}>
              <div>
                <dt className="text-[10px] uppercase tracking-wide text-muted-foreground">
                  {technical ? 'ask' : term(mode, 'ask')}
                </dt>
                <dd className="tabular-nums">{ask === null ? '—' : technical ? tokens(ask) : money(mode, ask)}</dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-wide text-muted-foreground">
                  {technical ? 'your escrow' : 'Your balance'}
                </dt>
                <dd className="tabular-nums">
                  {balance === null ? '—' : technical ? tokens(balance) : money(mode, balance)}
                </dd>
              </div>
            </dl>
            {wallet.accountId !== null && balance !== null && (
              <p className="text-xs text-muted-foreground">
                {technical ? (
                  <>
                    Top up at <span className="font-mono">deposit</span> on clearing before requesting if
                    the escrow is short.
                  </>
                ) : (
                  'If your balance is short, top it up before you ask for a check.'
                )}
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">{technical ? 'Privacy and leakage' : 'What the check reveals'}</CardTitle>
            <CardDescription>
              {technical
                ? 'Every appraisal reveals something and pays the seller π per bit. This is the debit before you sign, not after.'
                : 'Every check gives away a tiny hint about the report, and the seller is paid for it. Here’s what each option costs, before you sign.'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <ModeChoice
              quotes={quotes}
              privacy={privacy}
              onChange={setPrivacy}
              remainingMbits={leakage.remaining_mbits}
            />
            {technical ? judges : <ShowDetails summary="Advanced settings">{judges}</ShowDetails>}
            <p className="text-xs text-muted-foreground">
              {technical ? (
                <>
                  Escrow needed excludes the appraiser&rsquo;s compute fee, which comes from
                  clearing&rsquo;s registry and no view exposes.
                </>
              ) : (
                '“You need” leaves out the private room’s own fee, which this page can’t read in advance.'
              )}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">{technical ? 'Seal and request' : 'Ask for the check'}</CardTitle>
            <CardDescription>
              {technical
                ? 'Signed by your own wallet. The contract re-checks everything below.'
                : 'Signed by your own wallet. The marketplace checks everything again.'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {shown.length > 0 && (
              <ul className="space-y-1 text-xs text-muted-foreground">
                {shown.map((problem) => (
                  <li key={problem}>· {problem}</li>
                ))}
              </ul>
            )}
            <Button
              className="w-full"
              disabled={busy || problems.length > 0 || quote === null}
              onClick={() => void submit()}
            >
              {busy
                ? technical
                  ? 'Sealing and requesting…'
                  : 'Asking…'
                : technical
                  ? 'Seal and request'
                  : 'Ask for the check'}
            </Button>
            {wallet.accountId === null && wallet.available && (
              <Button variant="outline" className="w-full" onClick={wallet.connect}>
                Connect a wallet
              </Button>
            )}
            {!wallet.available && (
              <p className="text-xs text-muted-foreground">
                {technical
                  ? 'No browser wallet knows this network, so this page is read-only here. Use the testnet deployment to sign.'
                  : 'This browser has no wallet for this network, so this page is read-only here.'}
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
