import Link from 'next/link';

import { DeliveryPanel } from '@/components/jobs/delivery-panel';
import { ReplayPanel } from '@/components/jobs/replay-panel';
import { Row, Rows } from '@/components/listings/detail-rows';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { bits, height, short, tokens } from '@/lib/format';
import { buckets } from '@/lib/jobs';
import type { Job, Listing, Settlement } from '@/lib/records';
import { simulatedElements, simulatedSummary } from '@/lib/simulated';

/** A job's full on-chain record in the protocol's own words: Technical mode, or "Show the details". */
export function JobDetails({
  job,
  settlement,
  listing,
  now,
}: {
  job: Job;
  settlement: Settlement | null;
  listing: Listing | null;
  now: number;
}) {
  const flags = settlement === null ? 0 : settlement.simulated_flags;
  return (
    <div className="space-y-6">
      {flags !== 0 && (
        <Card className="border-brand-primary/30 bg-brand-primary/5">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">{simulatedSummary(flags)}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1 text-xs text-muted-foreground">
            {simulatedElements(flags).map((element) => (
              <p key={element.label}>
                <span className="font-mono">{element.label}</span> — {element.detail}
              </p>
            ))}
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">State</CardTitle>
            <CardDescription>
              A job is a record with a deadline. Past its deadline, anyone can refund the buyer — no
              operator action needed (D11).
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Rows>
              <Row label="state">{job.state}</Row>
              <Row label="privacy">{job.privacy}</Row>
              <Row label="requested">block {height(job.requested_height)}</Row>
              <Row label="deadline" note={now > job.deadline_height ? 'Passed.' : undefined}>
                block {height(job.deadline_height)}
              </Row>
              <Row label="chain head">block {height(now)}</Row>
              <Row label="commitment" note="What KeyPolicy and the room agreed the job was.">
                {short(job.job_commitment, 10)}
              </Row>
              <Row label="rooms">
                {job.assigned.length === 0
                  ? 'none assigned'
                  : job.assigned.map((key) => (
                      <div key={key}>
                        <Link href="/rooms" className="hover:underline">
                          {short(key, 10)}
                        </Link>
                      </div>
                    ))}
              </Row>
              <Row label="max debit" note="Reserved before the room ran; the debit cannot exceed it.">
                {bits(job.max_debit_mbits)}
              </Row>
            </Rows>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Money</CardTitle>
            <CardDescription>
              Every figure is the contract&rsquo;s own. Conservation is checked on every settlement
              (AC-4), and the verifier re-checks it from public data.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Rows>
              {buckets(job).map((bucket) => (
                <Row key={bucket.label} label={bucket.label}>
                  {tokens(bucket.amount)}
                </Row>
              ))}
              {settlement !== null && (
                <>
                  <Row label="price">{tokens(settlement.price)}</Row>
                  <Row label="refund">{tokens(settlement.refund)}</Row>
                  <Row label="leakage debit">{bits(settlement.leakage_debit_mbits)}</Row>
                  <Row label="seller's π">{tokens(settlement.leakage_comp)}</Row>
                  <Row label="payout">{settlement.payout}</Row>
                </>
              )}
            </Rows>
          </CardContent>
        </Card>
      </div>

      {settlement !== null && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Proof</CardTitle>
            <CardDescription>
              The certificate and the replay. Nothing here is taken on trust: the verifier recomputes
              the price, the conservation and the audit chain from the chain itself (D2).
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <Rows>
              <Row label="certificates">
                {settlement.cert_hashes.map((hash) => (
                  <div key={hash}>{short(hash, 12)}</div>
                ))}
              </Row>
              <Row label="delivery">
                {settlement.delivery_commitment === null
                  ? 'nothing was delivered'
                  : short(settlement.delivery_commitment, 12)}
              </Row>
              <Row label="receipt">
                {settlement.delivery_receipt === null ? 'not submitted' : short(settlement.delivery_receipt, 12)}
              </Row>
              {settlement.components_commitment !== null && (
                <Row
                  label="scores"
                  note="Sealed mode: the scores stayed in the room, and this is what a later opening is replayed against."
                >
                  {short(settlement.components_commitment, 12)}
                </Row>
              )}
              <Row label="audit seq">{settlement.audit_seq}</Row>
            </Rows>
            <ReplayPanel jobId={job.id} />

            {settlement.delivery_commitment !== null && listing !== null && (
              <div className="space-y-3 border-t pt-5">
                <div>
                  <p className="text-sm font-medium">The good</p>
                  <p className="pt-1 text-xs text-muted-foreground">
                    The delivery carries the key, not the good: you open the listing&rsquo;s own
                    ciphertext with it and check what comes out against the commitment the listing
                    published. Both happen in this tab.
                  </p>
                </div>
                <DeliveryPanel
                  jobId={job.id}
                  listingId={job.listing_id}
                  listingVersion={job.listing_version}
                  jobCommitment={job.job_commitment}
                  goodCommitment={listing.good_commitment}
                />
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
