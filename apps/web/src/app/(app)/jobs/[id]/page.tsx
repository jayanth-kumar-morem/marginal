import Link from 'next/link';
import { notFound } from 'next/navigation';

import { CheckProgress, ReceiptTicket } from '@/components/jobs/check-progress';
import { JobActions } from '@/components/jobs/job-actions';
import { JobDetails } from '@/components/jobs/job-details';
import { LiveRefresh } from '@/components/jobs/live-refresh';
import { OutcomeHero } from '@/components/jobs/outcome-hero';
import { JobStateBadge } from '@/components/listings/status-badge';
import { LoadError } from '@/components/load-error';
import { blockHeight, pageChain } from '@/lib/chain';
import { listingTitle, term, who } from '@/lib/copy';
import { loadConfig, serverRpcUrl } from '@/lib/config.server';
import { account } from '@/lib/format';
import { jobActions, loadJob, stagesDone } from '@/lib/jobs';
import { loadListing } from '@/lib/listings';
import { currentMode } from '@/lib/view-mode.server';

export const metadata = { title: 'Check' };
export const dynamic = 'force-dynamic';

export default async function JobPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const jobId = Number(id);
  if (!Number.isInteger(jobId) || jobId < 1) notFound();

  const config = loadConfig();
  const mode = await currentMode();
  const chain = pageChain(serverRpcUrl());
  let loaded: Awaited<ReturnType<typeof loadJob>>;
  try {
    loaded = await loadJob(chain, config.clearing, jobId);
  } catch (error) {
    return (
      <main className="mx-auto w-full max-w-5xl px-6 py-8">
        <LoadError error={error} rpcUrl={config.rpcUrl} />
      </main>
    );
  }
  if (loaded === null) notFound();

  const { job, settlement } = loaded;
  const now = await blockHeight(serverRpcUrl()).catch(() => job.requested_height);
  // The listing carries the commitment a delivery is checked against (§3.19).
  const listing = (await loadListing(chain, config.clearing, job.listing_id).catch(() => null))?.listing ?? null;
  const actions = jobActions(job, now);
  const technical = mode === 'technical';
  const details = <JobDetails job={job} settlement={settlement} listing={listing} now={now} />;

  return (
    <main className="mx-auto w-full max-w-5xl space-y-6 px-6 py-8 lg:py-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <JobStateBadge state={job.state} />
            <span className="font-mono text-[11px] text-muted-foreground">
              {technical ? `${job.kind} · ${job.privacy} · ${job.mode}` : `${term(mode, 'job')} #${job.id}`}
            </span>
          </div>
          <h2 className="pt-3 text-3xl font-semibold tracking-tight md:text-4xl">
            {technical ? `Job ${job.id}` : 'A buyer checked '}
            {technical ? null : (
              <Link href={`/listing/${job.listing_id}`} className="font-serif font-normal italic underline-offset-4 hover:underline">
                {listing === null ? `report #${job.listing_id}` : listingTitle(mode, listing)}
              </Link>
            )}
          </h2>
          <p className="pt-2 text-sm text-muted-foreground">
            {technical ? (
              <>
                of{' '}
                <Link href={`/listing/${job.listing_id}`} className="underline">
                  listing {job.listing_id}v{job.listing_version}
                </Link>
                {job.buyer === null ? '' : ` for ${account(job.buyer)}`}
              </>
            ) : job.buyer === null ? null : (
              <>
                {term(mode, 'buyer')}: <span className="font-mono text-xs">{who(mode, job.buyer)}</span>
              </>
            )}
          </p>
        </div>
        <JobActions clearing={config.clearing} jobId={job.id} approve={actions.approve} refund={actions.refund} />
        <LiveRefresh live={actions.live} />
      </div>

      <OutcomeHero job={job} settlement={settlement} />
      <CheckProgress done={stagesDone(job.state, settlement)} />
      {settlement === null ? null : <ReceiptTicket hashes={settlement.cert_hashes} jobId={job.id} />}

      {technical ? (
        details
      ) : (
        <details className="group rounded-2xl border bg-card/50 p-5">
          <summary className="cursor-pointer list-none text-sm font-medium text-muted-foreground group-open:text-foreground">
            Show the details <span className="text-xs">(the full record, check the math, open a delivered report)</span>
          </summary>
          <div className="pt-5">{details}</div>
        </details>
      )}
    </main>
  );
}
