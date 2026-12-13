import Link from 'next/link';

import { ListingCards } from '@/components/listings/listing-cards';
import { ListingsTable } from '@/components/listings/listings-table';
import { LoadError } from '@/components/load-error';
import { Button } from '@/components/ui/button';
import { pageChain } from '@/lib/chain';
import { term } from '@/lib/copy';
import { loadConfig, serverRpcUrl } from '@/lib/config.server';
import { loadListings } from '@/lib/listings';
import { currentMode } from '@/lib/view-mode.server';

export const metadata = { title: 'Reports for sale' };
/** Always read the chain: a market page cached for a minute is a market page that lies. */
export const dynamic = 'force-dynamic';

export default async function ListingsPage() {
  const config = loadConfig();
  const mode = await currentMode();
  let rows: Awaited<ReturnType<typeof loadListings>> | Error;
  try {
    rows = await loadListings(pageChain(serverRpcUrl()), config.clearing);
  } catch (error) {
    rows = error instanceof Error ? error : new Error(String(error));
  }

  return (
    <main className="mx-auto w-full max-w-7xl px-6 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-8">
        <div className="max-w-2xl">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-brand-primary">{term(mode, 'market')}</p>
          <h2 className="pt-2 text-3xl font-semibold tracking-tight md:text-4xl">
            {mode === 'technical' ? (
              'Listings'
            ) : (
              <>
                Sealed research, <span className="font-serif font-normal italic">priced for you.</span>
              </>
            )}
          </h2>
          <p className="pt-2 text-sm leading-6 text-muted-foreground">
            {mode === 'technical'
              ? 'Sealed goods, priced by what they add to the buyer who appraises them. Nothing here reveals a good: these are the public metadata the contract stores.'
              : 'Nobody can read these reports, including us. Pick one and check what it’s worth to you: you only pay if it’s new to you.'}
          </p>
        </div>
        <Button asChild>
          <Link href="/sell">{term(mode, 'sell')}</Link>
        </Button>
      </div>

      {rows instanceof Error ? (
        <LoadError error={rows} rpcUrl={config.rpcUrl} />
      ) : rows.length === 0 ? (
        <div className="rounded-2xl border border-dashed p-10 text-center">
          <p className="font-serif text-2xl">Nothing for sale yet.</p>
          <p className="pt-2 text-sm text-muted-foreground">
            Be the first: <Link href="/sell" className="underline underline-offset-4">{term(mode, 'sell').toLowerCase()}</Link>.
          </p>
        </div>
      ) : mode === 'technical' ? (
        <div className="overflow-hidden rounded-2xl border">
          <ListingsTable rows={rows} />
        </div>
      ) : (
        <ListingCards rows={rows} />
      )}
    </main>
  );
}
