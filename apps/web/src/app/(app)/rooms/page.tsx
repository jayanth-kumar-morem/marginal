import { IconCheck, IconCpu, IconX } from '@tabler/icons-react';

import { Row, Rows } from '@/components/listings/detail-rows';
import { LoadError } from '@/components/load-error';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { pageChain } from '@/lib/chain';
import { loadConfig, serverRpcUrl } from '@/lib/config.server';
import { height, short, when } from '@/lib/format';
import { roomNote, term } from '@/lib/copy';
import { RTMR3_EVENTS, loadRooms, modeNote, type RoomRow } from '@/lib/rooms';
import { currentMode } from '@/lib/view-mode.server';

export const metadata = { title: 'Private rooms' };
export const dynamic = 'force-dynamic';

function detailed(rooms: readonly RoomRow[]) {
  return rooms.map((row) => {
          const mode = modeNote(row.attestation?.mode ?? row.room?.mode ?? null);
          const events = row.attestation === null ? [] : RTMR3_EVENTS;
          return (
            <Card key={row.key}>
              <CardHeader>
                <div className="flex flex-wrap items-center gap-2">
                  <CardTitle className="font-mono text-sm">{short(row.key, 12)}</CardTitle>
                  <Badge
                    variant="outline"
                    className={
                      mode.real
                        ? 'border-emerald-600/40 bg-emerald-600/10 text-emerald-700 dark:text-emerald-400'
                        : 'border-brand-primary/40 bg-brand-primary/10 text-brand-primary'
                    }
                  >
                    {row.attestation?.mode ?? row.room?.mode ?? 'unattested'}
                  </Badge>
                  {row.room !== null && (
                    <Badge variant="outline" className="font-mono text-[10px]">
                      class {row.room.class}
                    </Badge>
                  )}
                </div>
                <CardDescription>{mode.note}</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-6 lg:grid-cols-2">
                <Rows>
                  <Row label="box key">{short(row.key, 10)}</Row>
                  <Row label="PPID hash" note="The platform the TEE ran on, hashed.">
                    {row.attestation === null ? '—' : short(row.attestation.ppid_hash, 10)}
                  </Row>
                  <Row label="TCB status">
                    {row.attestation === null ? '—' : row.attestation.tcb_status}
                  </Row>
                  <Row label="quote">
                    {row.attestation === null ? '—' : short(row.attestation.quote_hash, 10)}
                  </Row>
                  <Row label="collateral">
                    {row.attestation === null ? '—' : short(row.attestation.collateral_hash, 10)}
                  </Row>
                  <Row label="verified">
                    {row.attestation === null
                      ? '—'
                      : `block ${height(row.attestation.verified_height)}`}
                  </Row>
                  <Row label="expires" note="A room re-registers every 24 hours.">
                    {row.attestation === null ? '—' : when(row.attestation.expires_at)}
                  </Row>
                  <Row label="eligible">
                    {row.denyReasons.length === 0
                      ? 'yes'
                      : row.denyReasons.map((reason) => <div key={reason}>{reason}</div>)}
                  </Row>
                </Rows>

                <div className="space-y-4">
                  <div>
                    <p className="pb-2 text-xs uppercase tracking-wide text-muted-foreground">
                      Measurement
                    </p>
                    <Rows>
                      <Row label="MRTD">
                        {row.attestation === null ? '—' : short(row.attestation.measurement.mrtd, 8)}
                      </Row>
                      <Row label="RTMR0">
                        {row.attestation === null ? '—' : short(row.attestation.measurement.rtmr0, 8)}
                      </Row>
                      <Row label="RTMR1">
                        {row.attestation === null ? '—' : short(row.attestation.measurement.rtmr1, 8)}
                      </Row>
                      <Row label="RTMR2">
                        {row.attestation === null ? '—' : short(row.attestation.measurement.rtmr2, 8)}
                      </Row>
                      <Row
                        label="compose hash"
                        note="The image and its compose file, reproducible from the git tag."
                      >
                        {row.attestation === null
                          ? '—'
                          : short(row.attestation.measurement.compose_hash, 8)}
                      </Row>
                      <Row label="key provider">
                        {row.attestation === null
                          ? '—'
                          : short(row.attestation.measurement.key_provider_digest, 8)}
                      </Row>
                    </Rows>
                  </div>

                  <div>
                    <p className="pb-2 text-xs uppercase tracking-wide text-muted-foreground">
                      RTMR3 events
                    </p>
                    {events.length === 0 ? (
                      <p className="text-xs text-muted-foreground">
                        No attestation record, so no event log.
                      </p>
                    ) : (
                      <ul className="space-y-0.5">
                        {events.map((event) => (
                          <li key={event} className="flex items-center gap-2 font-mono text-xs">
                            {mode.real ? (
                              <IconCheck className="size-3.5 text-emerald-600" />
                            ) : (
                              <IconX className="size-3.5 text-brand-primary" />
                            )}
                            {event}
                          </li>
                        ))}
                      </ul>
                    )}
                    <p className="pt-2 text-xs text-muted-foreground">
                      The order is dstack&rsquo;s own. <span className="font-mono">key-provider</span>{' '}
                      is the one that matters: it proves the room booted with no KMS, so no one
                      outside the enclave ever held the key.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        });
}

/** Plain mode: each room as a status card, with no identity internals. */
function PlainRooms({ rooms }: { rooms: readonly RoomRow[] }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {rooms.map((row, index) => {
        const ready = row.denyReasons.length === 0;
        return (
          <li key={row.key} className="relative overflow-hidden rounded-2xl border bg-card p-6">
            <div className="flex items-center justify-between">
              <span className="flex size-11 items-center justify-center rounded-xl bg-brand-primary/12 text-brand-primary">
                <IconCpu className="size-5" />
              </span>
              <span
                className={
                  ready
                    ? 'flex items-center gap-1.5 rounded-full border border-success/40 bg-success/10 px-2.5 py-0.5 text-xs text-success'
                    : 'rounded-full border px-2.5 py-0.5 text-xs text-muted-foreground'
                }
              >
                {ready ? <span className="size-1.5 animate-pulse rounded-full bg-success" /> : null}
                {ready ? 'Ready' : 'Not available'}
              </span>
            </div>
            <p className="pt-4 font-serif text-2xl">Private room {index + 1}</p>
            <p className="pt-1 text-sm leading-6 text-muted-foreground">
              {roomNote('plain', row.attestation?.mode ?? row.room?.mode ?? null)}
            </p>
            {row.attestation === null ? null : (
              <p className="pt-3 font-mono text-[11px] text-muted-foreground">
                Next check-in due {when(row.attestation.expires_at)}
              </p>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export default async function RoomsPage() {
  const config = loadConfig();
  const viewMode = await currentMode();
  const technical = viewMode === 'technical';
  const chain = pageChain(serverRpcUrl());
  let rooms: Awaited<ReturnType<typeof loadRooms>> | Error;
  try {
    rooms = await loadRooms(chain, config.clearing, config.keypolicy);
  } catch (error) {
    rooms = error instanceof Error ? error : new Error(String(error));
  }

  return (
    <main className="mx-auto w-full max-w-5xl space-y-6 px-6 py-8">
      <div className="max-w-2xl">
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-brand-primary">{term(viewMode, 'rooms')}</p>
        <h2 className="pt-2 text-3xl font-semibold tracking-tight md:text-4xl">
          {technical ? (
            'Rooms'
          ) : (
            <>
              Where the comparing <span className="font-serif font-normal italic">happens.</span>
            </>
          )}
        </h2>
        <p className="pt-2 text-sm leading-6 text-muted-foreground">
          {technical
            ? 'The attested programs this deployment will release a key to. A room is eligible only while its attestation is current, so this list is what could open a good right now — not what ever could.'
            : 'A private room is a private, isolated compute environment. It is the only place a report and a buyer’s notes are ever opened, for one comparison, and then both are deleted. It has to check in regularly to stay trusted.'}
        </p>
      </div>

      {rooms instanceof Error ? (
        <LoadError error={rooms} rpcUrl={config.rpcUrl} />
      ) : rooms.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{technical ? 'No eligible room' : 'No private room is open right now'}</CardTitle>
            <CardDescription>
              {technical
                ? `No room is registered and current on ${config.keypolicy}. Until one is, no key can be released and no listing can be appraised.`
                : 'New checks will wait until a room checks in again. Everything already on record, including every result and deletion receipt, is unaffected.'}
            </CardDescription>
          </CardHeader>
        </Card>
      ) : (
        <>
          {technical ? null : <PlainRooms rooms={rooms} />}
          {technical ? (
            detailed(rooms)
          ) : (
            <details className="group rounded-2xl border bg-card/50 p-5">
              <summary className="cursor-pointer list-none text-sm font-medium text-muted-foreground group-open:text-foreground">
                Show the details <span className="text-xs">(each room&rsquo;s full identity record)</span>
              </summary>
              <div className="space-y-6 pt-5">{detailed(rooms)}</div>
            </details>
          )}
        </>
      )}
    </main>
  );
}
