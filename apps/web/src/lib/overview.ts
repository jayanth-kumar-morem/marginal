/**
 * What `/home` shows (E20.6): the market in a handful of numbers and a feed, aggregated from the
 * same views `/listings` and `/jobs` read. Nothing is cached or estimated: each figure is a count or
 * a sum over records the contracts returned, and the money sums are exact (BigInt over base units).
 */
import type { ChainPort } from "./chain";
import { TOKEN_DECIMALS } from "./format";
import { loadJobs, type JobRow } from "./jobs";
import { loadListings, type ListingRow } from "./listings";
import type { ClearingConfig } from "./records";

export interface FeedItem {
  readonly jobId: number;
  readonly listingId: number;
  readonly outcome: string;
  /** Base units: the price on a deal, the refund otherwise. */
  readonly amount: string;
  readonly receipts: number;
}

export interface Overview {
  /** Every listing and job the deployment has made, from the contract's own counters. */
  readonly totalListings: number;
  readonly totalChecks: number;
  /** How many of the newest jobs the rest of the figures cover. */
  readonly window: number;
  readonly open: number;
  readonly listings: number;
  readonly checks: number;
  readonly deals: number;
  readonly noDeals: number;
  /** Base units paid on deals. */
  readonly paid: string;
  /** Base units returned to buyers. */
  readonly refunded: string;
  /** Settlements that carry at least one deletion receipt. */
  readonly receipts: number;
  readonly feed: readonly FeedItem[];
}

/** Sum decimal base-unit strings exactly. */
export function sum(values: readonly string[]): string {
  return values.reduce((total, value) => total + BigInt(value), 0n).toString();
}

/** Whole tokens in a base-unit amount, rounded down, for a counter that animates a number. */
export function whole(base: string, decimals = TOKEN_DECIMALS): number {
  return Number(BigInt(base) / 10n ** BigInt(decimals));
}

/** The market at a glance. `rows` arrive newest first, which is the order the feed keeps. */
export function overview(
  config: Pick<ClearingConfig, "next_listing_id" | "next_job_id">,
  listings: readonly ListingRow[],
  jobs: readonly JobRow[],
  feedSize = 8,
): Overview {
  const settled = jobs.flatMap((row) => (row.settlement === null ? [] : [{ job: row.job, settlement: row.settlement }]));
  const deals = settled.filter((row) => row.settlement.outcome === "Deal");
  return {
    totalListings: config.next_listing_id - 1,
    totalChecks: config.next_job_id - 1,
    window: jobs.length,
    open: listings.filter((row) => row.listing.status === "Active").length,
    listings: listings.length,
    checks: jobs.length,
    deals: deals.length,
    noDeals: settled.filter((row) => row.settlement.outcome === "NoDeal").length,
    paid: sum(deals.map((row) => row.settlement.price)),
    refunded: sum(settled.map((row) => row.settlement.refund)),
    receipts: settled.filter((row) => row.settlement.cert_hashes.length > 0).length,
    feed: settled.slice(0, feedSize).map(({ job, settlement }) => ({
      jobId: job.id,
      listingId: job.listing_id,
      outcome: settlement.outcome,
      amount: settlement.outcome === "Deal" ? settlement.price : settlement.refund,
      receipts: settlement.cert_hashes.length,
    })),
  };
}

/**
 * Everything `/home` reads. It asks for the same newest-50 window `/listings` and `/jobs` do, so the
 * shared page cache answers most of it: reading every record would spend a free RPC's allowance in
 * one page load. All-time totals come from `config()`'s counters instead.
 */
export async function loadOverview(
  chain: ChainPort,
  clearing: string,
): Promise<{ overview: Overview; jobs: readonly JobRow[] }> {
  const [config, listings, jobs] = await Promise.all([
    chain.view<ClearingConfig>(clearing, "config"),
    loadListings(chain, clearing),
    loadJobs(chain, clearing),
  ]);
  return { overview: overview(config, listings, jobs), jobs };
}
