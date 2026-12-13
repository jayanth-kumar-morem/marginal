import Link from 'next/link';

import { JobsList } from '@/components/jobs/jobs-list';
import { JobsTable } from '@/components/jobs/jobs-table';
import { LoadError } from '@/components/load-error';
import { pageChain } from '@/lib/chain';
import { term } from '@/lib/copy';
import { loadConfig, serverRpcUrl } from '@/lib/config.server';
import { loadJobs } from '@/lib/jobs';
import { currentMode } from '@/lib/view-mode.server';

export const metadata = { title: 'Checks' };
export const dynamic = 'force-dynamic';

export default async function JobsPage() {
  const config = loadConfig();
  const mode = await currentMode();
  let rows: Awaited<ReturnType<typeof loadJobs>> | Error;
  try {
    rows = await loadJobs(pageChain(serverRpcUrl()), config.clearing);
  } catch (error) {
    rows = error instanceof Error ? error : new Error(String(error));
  }
  const technical = mode === 'technical';

  return (
    <main className="mx-auto w-full max-w-6xl px-6 py-8">
      <div className="max-w-2xl pb-8">
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-brand-primary">{term(mode, 'jobs')}</p>
        <h2 className="pt-2 text-3xl font-semibold tracking-tight md:text-4xl">
          {technical ? (
            'Jobs'
          ) : (
            <>
              Every check, <span className="font-serif font-normal italic">in the open.</span>
            </>
          )}
        </h2>
        <p className="pt-2 text-sm leading-6 text-muted-foreground">
          {technical
            ? 'Every appraisal, provisioning and screening job this clearing contract has run. A job is a state record with a deadline, so nothing here depends on a transaction staying open.'
            : 'Each time a buyer checks a report, the result is recorded publicly: a deal or money back, and always a deletion receipt. Nobody’s notes or reports are shown, only the outcome.'}
        </p>
      </div>

      {rows instanceof Error ? (
        <LoadError error={rows} rpcUrl={config.rpcUrl} />
      ) : rows.length === 0 ? (
        <div className="rounded-2xl border border-dashed p-10 text-center">
          <p className="font-serif text-2xl">No checks yet.</p>
          <p className="pt-2 text-sm text-muted-foreground">
            Pick a report from{' '}
            <Link href="/listings" className="underline underline-offset-4">
              {term(mode, 'listings').toLowerCase()}
            </Link>{' '}
            to run the first one.
          </p>
        </div>
      ) : technical ? (
        <div className="overflow-hidden rounded-2xl border">
          <JobsTable rows={rows} />
        </div>
      ) : (
        <JobsList rows={rows} />
      )}
    </main>
  );
}
