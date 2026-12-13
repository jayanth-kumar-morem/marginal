'use client';

/**
 * Step 6 under the RoomSealed fallback (SDD §3.12.7).
 *
 * There is nothing to pin: no listing key is derived and no key is released, so KeyPolicy has no
 * measurement set to match a release against. What belongs here instead is the disclosure §3.12.7
 * makes a condition of using the mode at all — "limitations, disclosed whenever the mode is used" —
 * so this is the last step before the seller signs `publish_listing`, and it is a wall of plain
 * words rather than a footnote.
 *
 * The words themselves are `lib/sell.ts`'s {@link roomSealedDisclosure}, because they are bound by
 * AC-29 and so are tested rather than typed here.
 */
import { Row, Rows } from '@/components/listings/detail-rows';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Done, Mono, Problem } from '@/components/sell/fields';
import { ShowDetails } from '@/components/show-details';
import { useViewMode } from '@/components/view-mode';
import { roomNote } from '@/lib/copy';
import { short } from '@/lib/format';
import { roomSealedDisclosure, type SealTarget } from '@/lib/sell';

export function StepRoomSealed({
  keypolicy,
  target,
  problem,
  acknowledged,
  onAcknowledge,
}: {
  keypolicy: string;
  target: SealTarget | null;
  problem: string | null;
  acknowledged: boolean;
  onAcknowledge: () => void;
}) {
  const { mode } = useViewMode();
  const technical = mode === 'technical';
  if (target === null) {
    return (
      <div className="space-y-4">
        <p className="rounded-md border border-border/60 bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
          {technical
            ? 'This deployment releases keys under the RoomSealed fallback, which needs exactly one attested room to seal to. Until one is found there is nothing to disclose and nothing to publish.'
            : 'Your report is locked to exactly one private room, and none is available yet. Until one is, there is nothing to publish.'}
        </p>
        {problem === null ? null : <Problem>{problem}</Problem>}
      </div>
    );
  }
  const record = (
    <>
      <Rows>
        <Row label="room" note="The one room this listing is bound to. No other can open it.">
          <Mono>{short(target.roomKey, 12)}</Mono>
        </Row>
        <Row label="box_pk" note="The X25519 key DEK_g was sealed to, from KeyPolicy's record.">
          <Mono>{short(target.publicKey, 12)}</Mono>
        </Row>
        <Row label="quote hash" note="Compare it with this room's record on /rooms.">
          <span className="flex flex-wrap items-center gap-2">
            <Mono>{short(target.quoteHash, 12)}</Mono>
            <Badge variant={target.attestationMode === 'OnChainDcap' ? 'outline' : 'destructive'}>
              {target.attestationMode}
            </Badge>
          </span>
        </Row>
        <Row label="measurement" note="The measurement set hash the same record carries.">
          <Mono>{short(target.measurementHash, 12)}</Mono>
        </Row>
        <Row label="attestation expires" note="Unix seconds, from KeyPolicy's own record.">
          {target.expiresAt}
        </Row>
      </Rows>

      <div className="space-y-2 rounded-md border border-amber-600/40 bg-amber-600/10 px-3 py-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-amber-700 dark:text-amber-400">
          What RoomSealed costs you
        </p>
        {roomSealedDisclosure(target).map((limitation) => (
          <div key={limitation.title} className="space-y-0.5">
            <p className="text-xs font-medium">{limitation.title}</p>
            <p className="text-xs text-muted-foreground">{limitation.detail}</p>
          </div>
        ))}
        <p className="text-xs text-muted-foreground">
          <Mono>{keypolicy}</Mono> stores no pins for this listing: under this mode it releases no
          key, so there is nothing for a pin to match.
        </p>
      </div>
    </>
  );

  if (!technical) {
    return (
      <div className="space-y-4">
        <div className="space-y-3 rounded-2xl border border-amber-600/40 bg-amber-600/10 p-5">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-amber-700 dark:text-amber-400">
            Before you publish
          </p>
          <p className="text-sm leading-6">
            Your report is locked to one particular private room. That works, with
            three limits you should know about:
          </p>
          <div className="space-y-0.5">
            <p className="text-sm font-medium">If that room restarts, you lock and publish again</p>
            <p className="text-sm text-muted-foreground">
              The room keeps its key only in memory. After a restart it has a new one, so this report
              has to be locked and published again before anyone can check it.
            </p>
          </div>
          <div className="space-y-0.5">
            <p className="text-sm font-medium">Only that room can deliver it</p>
            <p className="text-sm text-muted-foreground">
              No other room can open it. If that room is unavailable, nobody else can check or
              deliver your report until you lock and publish it again.
            </p>
          </div>
          
          <p className="text-xs text-muted-foreground">{roomNote(mode, target.attestationMode)}</p>
        </div>
        <Button size="sm" variant="outline" disabled={acknowledged} onClick={onAcknowledge}>
          {acknowledged ? 'Understood' : 'I understand'}
        </Button>
        {acknowledged ? <Done>Next: publish your report.</Done> : null}
        {problem === null ? null : <Problem>{problem}</Problem>}
        <ShowDetails hint="the room, its record and the full disclosure">{record}</ShowDetails>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {record}

      <Button size="sm" variant="outline" disabled={acknowledged} onClick={onAcknowledge}>
        {acknowledged ? 'Understood' : 'I understand these limitations'}
      </Button>
      {acknowledged ? <Done>On to publishing, straight from Draft.</Done> : null}
      {problem === null ? null : <Problem>{problem}</Problem>}
    </div>
  );
}
