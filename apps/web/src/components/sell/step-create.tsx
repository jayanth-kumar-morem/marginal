'use client';

/**
 * Step 4: `create_listing`, then `begin_provisioning` (SDD §3.4, §3.12.3).
 *
 * The listing is created in `Draft` with no commitment and no ciphertext — those arrive with
 * `publish_listing` in step 7. Under CKD, `begin_provisioning` then opens a provisioning job for a
 * room, and the listing sits in `Provisioning` until that room reports the listing key it derived
 * through MPC CKD. **This page cannot do that for it**: the key is derived inside an attested room
 * from a key the MPC network holds, and clearing will only accept the report under the room's own
 * signature. So this step ends by waiting, and says so.
 *
 * Under the RoomSealed fallback there is no provisioning at all — the contract refuses it
 * (`E_RULE_DISABLED`) because there is no listing key to derive — so the button is not offered and
 * the room the listing will bind to is named instead (SDD §3.12.7).
 */
import { Row, Rows } from '@/components/listings/detail-rows';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Done, Mono, Problem } from '@/components/sell/fields';
import { StatusBadge } from '@/components/listings/status-badge';
import { ShowDetails } from '@/components/show-details';
import { useViewMode } from '@/components/view-mode';
import { listingNote } from '@/lib/copy';
import { short } from '@/lib/format';
import { statusNote } from '@/lib/listings';
import type { KeyMode, Listing } from '@/lib/records';
import { near } from '@/lib/format';

export function StepCreate({
  clearing,
  keyMode,
  roomKey,
  specBase64,
  listing,
  busy,
  problem,
  signable,
  listingFee,
  onCreate,
  onProvision,
  onRefresh,
}: {
  clearing: string;
  keyMode: KeyMode;
  /** Under RoomSealed, the one room this listing binds to; null under CKD, and while unresolved. */
  roomKey: string | null;
  specBase64: string | null;
  listing: Listing | null;
  busy: string | null;
  problem: string | null;
  signable: boolean;
  listingFee: string;
  onCreate: () => void;
  onProvision: () => void;
  onRefresh: () => void;
}) {
  const { mode } = useViewMode();
  const technical = mode === 'technical';
  const status = listing === null ? null : statusNote(listing.status);
  const ckd = keyMode === 'Ckd';
  const request = (
    <Rows>
      <Row label="contract">{clearing}</Row>
      <Row label="method">create_listing</Row>
      <Row label="key release" note="The deployment's, not the seller's: it decides who can open the good.">
        {ckd ? (
          'Ckd — a room derives the listing key through MPC chain key derivation'
        ) : roomKey === null ? (
          'RoomSealed — waiting on the one attested room this listing would bind to'
        ) : (
          <>
            RoomSealed — bound to room <Mono>{short(roomKey, 10)}</Mono>
          </>
        )}
      </Row>
      <Row label="storage deposit" note="Clearing charges the storage a listing costs it.">
        {near(listingFee)}
      </Row>
      <Row label="spec" note="Borsh of a core ListingSpec, base64. Built by the core, never by this page.">
        {specBase64 === null ? '—' : <Mono>{short(specBase64, 18)}</Mono>}
      </Row>
    </Rows>
  );
  const record =
    listing === null ? null : (
      <Rows>
        <Row label="listing id">
          <span className="flex flex-wrap items-center gap-2">
            <Mono>{listing.id}</Mono>
            <Badge variant="outline">{listing.status}</Badge>
          </span>
        </Row>
        <Row label="version">{listing.version}</Row>
        <Row label="key path" note="The CKD path the listing key is derived at.">
          {short(listing.key_path_hash, 10)}
        </Row>
        <Row label="pk_L" note="The listing key's public half, written by the room's report.">
          {listing.pk_l === null
            ? ckd
              ? 'not provisioned yet'
              : 'none: a RoomSealed listing has no listing key'
            : <Mono>{listing.pk_l}</Mono>}
        </Row>
      </Rows>
    );
  return (
    <div className="space-y-4">
      {technical ? (
        request
      ) : (
        <p className="text-sm leading-6 text-muted-foreground">
          This registers a draft of your report on the marketplace, signed by your wallet. Nothing is
          for sale yet. It costs a small storage fee of {near(listingFee)}.{' '}
          {ckd
            ? 'A private room then makes a key for your report, which you’ll lock it with next.'
            : 'Your report is locked to one particular private room, so it needs no key of its own.'}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" disabled={!signable || specBase64 === null || busy !== null} onClick={onCreate}>
          {busy === 'create' ? (technical ? 'Creating…' : 'Registering…') : technical ? 'Create the listing' : 'Register the draft'}
        </Button>
        {ckd ? (
          <Button
            size="sm"
            variant="outline"
            disabled={!signable || listing === null || busy !== null}
            onClick={onProvision}
          >
            {busy === 'provision' ? 'Asking…' : technical ? 'Begin provisioning' : 'Ask for a key'}
          </Button>
        ) : null}
        <Button size="sm" variant="ghost" disabled={listing === null || busy !== null} onClick={onRefresh}>
          Refresh
        </Button>
      </div>

      {technical ? (
        record
      ) : listing === null ? null : (
        <p className="flex flex-wrap items-center gap-2 text-sm">
          <span className="font-medium">Report #{listing.id}</span>
          <StatusBadge status={listing.status} />
        </p>
      )}

      {listing === null || status === null ? null : (
        <p className="text-xs text-muted-foreground">{technical ? status.note : listingNote(mode, listing.status)}</p>
      )}
      {ckd && listing?.pk_l === null ? (
        technical ? (
          <p className="text-xs text-muted-foreground">
            Waiting on a room. The listing key is derived inside an attested room through MPC chain
            key derivation, and clearing accepts the result only under that room&rsquo;s signature —
            so nothing this page does can move the listing on. Refresh to see when it lands. With no
            eligible room registered, <span className="font-mono">begin_provisioning</span> has no
            room to assign and refuses: <span className="font-mono">/rooms</span> says whether there
            is one.
          </p>
        ) : (
          <p className="text-xs text-muted-foreground">
            Waiting for a private room to make your report&rsquo;s key. It happens on its own, and
            nothing on this page can hurry it: press Refresh to see when it&rsquo;s ready. If no
            private room is available, asking for a key is refused; the Private rooms page shows
            whether one is.
          </p>
        )
      ) : null}
      {listing === null || (ckd && listing.pk_l === null) ? null : (
        <Done>
          {technical
            ? ckd
              ? 'The room has reported its key, so the good can be sealed to it.'
              : 'The listing is in Draft, and the good is sealed to the room directly: step 5 is next.'
            : ckd
              ? 'Your report’s key is ready, so you can lock your report next.'
              : 'Your draft is registered. Next, lock your report.'}
        </Done>
      )}
      {problem === null ? null : <Problem>{problem}</Problem>}
      {signable ? null : (
        <p className="text-xs text-muted-foreground">
          {technical
            ? 'No browser wallet signs for this network, so this step cannot be sent from here.'
            : 'This browser has no wallet for this network, so this step can’t be signed from here.'}
        </p>
      )}
      {technical ? null : (
        <ShowDetails>
          {request}
          {record}
        </ShowDetails>
      )}
    </div>
  );
}
