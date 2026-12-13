import assert from "node:assert/strict";
import { test } from "node:test";

import type { JobRow } from "./jobs";
import type { ListingRow } from "./listings";
import type { ChainPort } from "./chain";
import { loadOverview, overview, sum, whole } from "./overview";
import type { Job, Listing, Settlement } from "./records";

const listing = (id: number, status: string): ListingRow => ({
  listing: { id, status } as unknown as Listing,
  leakage: null,
});

const job = (id: number, listingId: number, settlement: Partial<Settlement> | null): JobRow => ({
  job: { id, listing_id: listingId } as unknown as Job,
  settlement:
    settlement === null
      ? null
      : ({ price: "0", refund: "0", cert_hashes: [], ...settlement } as unknown as Settlement),
});

test("sums are exact beyond 2^53", () => {
  assert.equal(sum(["9007199254740993", "1"]), "9007199254740994");
  assert.equal(sum([]), "0");
});

test("the overview counts and sums only what the records say", () => {
  const listings = [listing(3, "Active"), listing(2, "Held"), listing(1, "Active")];
  const jobs = [
    job(5, 3, { outcome: "Deal", price: "350000000", refund: "20000000", cert_hashes: ["a"] }),
    job(4, 3, { outcome: "NoDeal", refund: "180000000", cert_hashes: ["b"] }),
    job(3, 1, null),
    job(2, 1, { outcome: "Timeout", refund: "200000000" }),
  ];
  const result = overview({ next_listing_id: 54, next_job_id: 177 }, listings, jobs);
  assert.equal(result.totalListings, 53);
  assert.equal(result.totalChecks, 176);
  assert.equal(result.window, 4);
  assert.equal(result.open, 2);
  assert.equal(result.listings, 3);
  assert.equal(result.checks, 4);
  assert.equal(result.deals, 1);
  assert.equal(result.noDeals, 1);
  assert.equal(result.paid, "350000000");
  assert.equal(result.refunded, "400000000");
  assert.equal(result.receipts, 2);
  assert.deepEqual(result.feed[0], { jobId: 5, listingId: 3, outcome: "Deal", amount: "350000000", receipts: 1 });
  assert.deepEqual(result.feed[1], { jobId: 4, listingId: 3, outcome: "NoDeal", amount: "180000000", receipts: 1 });
  assert.equal(result.feed.length, 3);
  assert.equal(overview({ next_listing_id: 1, next_job_id: 1 }, listings, jobs, 1).feed.length, 1);
});

test("whole tokens round down", () => {
  assert.equal(whole("350999999"), 350);
  assert.equal(whole("0"), 0);
  assert.equal(whole("1500", 3), 1);
});

test("the overview reads the config and the newest window", async () => {
  const calls: string[] = [];
  const chain: ChainPort = {
    view: async <T,>(_contract: string, method: string, args: unknown = {}): Promise<T> => {
      calls.push(method);
      const id = Number((args as { listing_id?: string; job_id?: string }).listing_id ?? (args as { job_id?: string }).job_id);
      const answers: Record<string, unknown> = {
        config: { next_listing_id: 2, next_job_id: 2 },
        get_listing: { id, status: "Active" },
        get_leakage: null,
        get_job: { id, listing_id: 1 },
        get_settlement: { outcome: "Deal", price: "5000000", refund: "0", cert_hashes: ["c"] },
      };
      return answers[method] as T;
    },
  };
  const { overview: result, jobs } = await loadOverview(chain, "clearing.test");
  assert.equal(jobs.length, 1);
  assert.equal(result.totalChecks, 1);
  assert.equal(result.paid, "5000000");
  assert.ok(calls.includes("get_settlement"));
});
