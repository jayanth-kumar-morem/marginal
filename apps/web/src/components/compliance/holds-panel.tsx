import Link from 'next/link';

import { JobStateBadge, StatusBadge } from '@/components/listings/status-badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { bits, tokens } from '@/lib/format';
import { exactlyOneBit, type RestrictedJob } from '@/lib/compliance';
import { listingTitle, money, term, who } from '@/lib/copy';
import { teaser } from '@/lib/listings';
import type { ListingRow } from '@/lib/listings';
import type { ViewMode } from '@/lib/view-mode';

/**
 * Section 1 of `/compliance` (D8, DRC-8): what was stopped, and what it cost.
 *
 * The two halves are different mechanisms and the page says so rather than lumping them together.
 * A **hold** is the operator's: an MNPI-flagged listing sits in `Held` and no appraisal can be
 * requested against it at all, so nothing was measured and nothing leaked. A **restricted
 * outcome** is the buyer's own: their restricted list matched inside the room, and the only thing
 * that came out is that it matched — one bit, which the contract debits so the reveal is paid for.
 */
export function HoldsPanel({
  held,
  restricted,
  mode,
}: {
  held: readonly ListingRow[];
  restricted: readonly RestrictedJob[];
  mode: ViewMode;
}) {
  const technical = mode === 'technical';
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">{technical ? 'Holds before appraisal' : 'On hold before any check'}</CardTitle>
          <CardDescription>
            {technical ? (
              <>
                A listing in <span className="font-mono text-xs">Held</span> refuses every appraisal
                request on chain, so no room ever read it. The hold is set by the screening result the
                seller&rsquo;s room reported, and only governance can clear it.
              </>
            ) : (
              'A report on hold can’t be checked at all, so no private room ever opened it for a buyer. It’s put on hold when its review before publishing flags it (for example, possible inside information), and only the marketplace’s governance can release it.'
            )}
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {held.length === 0 ? (
            <p className="px-6 pb-6 text-sm text-muted-foreground">
              {technical
                ? 'Nothing is held on this deployment. The MNPI fixture listing is what puts a listing here, and it is published by the demo corpus rather than by hand.'
                : 'Nothing is on hold right now.'}
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-14">#</TableHead>
                  <TableHead>{technical ? 'Good' : term(mode, 'listing')}</TableHead>
                  <TableHead>{term(mode, 'seller')}</TableHead>
                  <TableHead className="w-24">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {held.map(({ listing }) => (
                  <TableRow key={`${listing.id}v${listing.version}`}>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      <Link href={`/listing/${listing.id}`} className="underline">
                        {listing.id}
                      </Link>
                    </TableCell>
                    <TableCell className="text-xs">{technical ? teaser(listing) : listingTitle(mode, listing)}</TableCell>
                    <TableCell className="font-mono text-xs">
                      {who(mode, listing.seller)}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={listing.status} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{technical ? 'Restricted outcomes' : 'Stopped by the buyer’s own list'}</CardTitle>
          <CardDescription>
            {technical ? (
              <>
                The buyer&rsquo;s restricted list matched inside the room. The verdict reveals that and
                nothing else, and the contract debits exactly one bit of the listing&rsquo;s leakage
                budget for it.
              </>
            ) : (
              'A term on the buyer’s blocked list matched inside the private room, before anything was compared. The result reveals only that it matched, and that one tiny hint is charged against the report’s peek allowance.'
            )}
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {restricted.length === 0 ? (
            <p className="px-6 pb-6 text-sm text-muted-foreground">
              {technical ? (
                <>
                  No job on this deployment ended restricted. A fund&rsquo;s restricted list is uploaded
                  with the appraisal request, so this fills in once the demo desk appraises a name it
                  holds.
                </>
              ) : (
                'No check has been stopped this way yet.'
              )}
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-14">{technical ? 'Job' : term(mode, 'job')}</TableHead>
                  <TableHead>{term(mode, 'buyer')}</TableHead>
                  <TableHead className="text-right">{technical ? 'Debit' : 'Revealed'}</TableHead>
                  <TableHead className="text-right">{term(mode, 'refund')}</TableHead>
                  <TableHead className="w-24">{technical ? 'State' : term(mode, 'outcome')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {restricted.map(({ job, settlement }) => (
                  <TableRow key={job.id}>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      <Link href={`/jobs/${job.id}`} className="underline">
                        {job.id}
                      </Link>
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      {job.buyer === null ? '—' : who(mode, job.buyer)}
                    </TableCell>
                    <TableCell
                      className={`text-right font-mono text-xs tabular-nums ${
                        exactlyOneBit(settlement)
                          ? 'text-brand-primary'
                          : 'text-amber-700 dark:text-amber-400'
                      }`}
                      title={
                        exactlyOneBit(settlement)
                          ? 'Exactly one bit, as a restricted outcome should be.'
                          : 'More than one bit: this did not come from a restricted match alone.'
                      }
                    >
                      {technical
                        ? bits(settlement.leakage_debit_mbits)
                        : exactlyOneBit(settlement)
                          ? 'Only the match'
                          : 'More than the match'}
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs tabular-nums">
                      {technical ? tokens(settlement.refund) : money(mode, settlement.refund)}
                    </TableCell>
                    <TableCell>
                      <JobStateBadge state={job.state} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
