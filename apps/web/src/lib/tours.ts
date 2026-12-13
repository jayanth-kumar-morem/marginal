/**
 * The three guided tours (E20.7): Asha the seller, Fund A (a deal) and Fund B (no deal).
 *
 * A tour walks real pages over real on-chain records, read-only. It needs one listing that has both
 * a deal and a no-deal settled against it; `pickTourRecords` finds one in whatever the deployment
 * holds, so no id is hard-coded. The picks ride in the URL (`at=listing.deal.noDeal`) so every page
 * the tour visits can render the dock without another chain read.
 */
import type { JobRow } from "./jobs";
import type { ViewMode, Worded } from "./view-mode";
import { pick } from "./view-mode";

export type TourId = "seller" | "fund-a" | "fund-b";

export const TOUR_IDS: readonly TourId[] = ["seller", "fund-a", "fund-b"];

export interface TourPicks {
  readonly listing: number;
  readonly deal: number;
  readonly noDeal: number;
}

type Place = "listing" | "appraise" | "deal" | "noDeal" | "verify";

export interface TourStep {
  readonly place: Place;
  readonly title: Worded;
  readonly body: Worded;
}

const w = (plain: string, technical: string): Worded => ({ plain, technical });

const CHECK_THE_MATH: TourStep = {
  place: "verify",
  title: w("Anyone can check the math", "Replay every settlement"),
  body: w(
    "Every price and payment here can be re-checked from public records, by anyone, without trusting us.",
    "replay-ts re-derives each settlement from four contract views with the same marginal-core the contract ran.",
  ),
};

export const TOURS: Record<TourId, readonly TourStep[]> = {
  seller: [
    {
      place: "listing",
      title: w("Asha lists her memo", "A published listing"),
      body: w(
        "Buyers see only this: a topic, a length and an asking price. Never the memo itself, and no free sample.",
        "Only public metadata is on chain: the good's commitment, ciphertext hash, size class and the R1 ask.",
      ),
    },
    {
      place: "listing",
      title: w("She caps what checks can reveal", "The leakage budget"),
      body: w(
        "Each check reveals a tiny hint about the memo. Asha sets a total allowance up front, and is paid for every hint, deal or not.",
        "Each appraisal debits up to max_debit millibits from the listing's budget at π per bit; at zero the contract refuses new jobs (D4).",
      ),
    },
    {
      place: "deal",
      title: w("Fund A buys", "Job settled: Deal"),
      body: w(
        "Fund A's check cleared the price. Asha's money is held safely until delivery is confirmed.",
        "The valuation met the ask, so the price moved to the held bucket until the delivery receipt clears the challenge window.",
      ),
    },
    {
      place: "noDeal",
      title: w("Fund B doesn't, and she still earns", "Job settled: NoDeal"),
      body: w(
        "Fund B already knew most of it, so no sale. Asha still keeps the small fee for the hint it got.",
        "No deal: the buyer's refund is deposit − compute − π·d, and the leakage compensation goes to the seller.",
      ),
    },
    CHECK_THE_MATH,
  ],
  "fund-a": [
    {
      place: "listing",
      title: w("Fund A finds a memo", "A listing to appraise"),
      body: w(
        "It can't read the memo before paying, and the seller will never see Fund A's own notes.",
        "The good is sealed under its listing key; only an admitted room can open it, against a job commitment.",
      ),
    },
    {
      place: "appraise",
      title: w("It brings what it already knows", "Buyer context, sealed client-side"),
      body: w(
        "Fund A's notes are locked in its own browser before they leave, and only the private room can open them.",
        "The SDK canonicalises the context and seals it to the room's box key in the browser; the server only Borsh-encodes hashes.",
      ),
    },
    {
      place: "deal",
      title: w("Most of it was new: deal", "Outcome: Deal"),
      body: w(
        "The private room compared the two and found most of the memo was new to Fund A, so the price cleared and the memo was delivered.",
        "The room's verdict met the ask, so settle() paid the price into held and released the delivery to the buyer's key.",
      ),
    },
    {
      place: "deal",
      title: w("And a deletion receipt", "Forget certificates"),
      body: w(
        "The room hands back a receipt proving it deleted both the memo and Fund A's notes.",
        "Each settlement carries the room's forget-certificate hashes, recorded on chain with the outcome.",
      ),
    },
    CHECK_THE_MATH,
  ],
  "fund-b": [
    {
      place: "listing",
      title: w("Fund B finds the same memo", "The same listing"),
      body: w(
        "Same report, same asking price, but Fund B has already done a lot of this research itself.",
        "Same listing version, same R1 ask: the price depends only on the buyer's measured marginal value.",
      ),
    },
    {
      place: "noDeal",
      title: w("Little was new: no deal", "Outcome: NoDeal"),
      body: w(
        "The private room found Fund B already knew most of it. Paying full price for that would be unfair, so there's no deal.",
        "The valuation fell below the ask, so nothing was delivered and only d millibits were debited from the budget.",
      ),
    },
    {
      place: "noDeal",
      title: w("Money back, less a small fee", "The refund"),
      body: w(
        "Fund B's money comes back, less a small fee for the check, and it gets the same deletion receipt.",
        "refund = deposit − compute fee − π·d; the forget certificate is recorded either way.",
      ),
    },
    CHECK_THE_MATH,
  ],
};

/**
 * A listing with both a deal and a no-deal, newest first, so a tour has one of each to show. With
 * `prefer` (MARGINAL_TOUR_LISTING), that listing wins if it qualifies.
 */
export function pickTourRecords(jobs: readonly JobRow[], prefer?: number): TourPicks | null {
  const byListing = new Map<number, { deal?: number; noDeal?: number }>();
  for (const { job, settlement } of jobs) {
    if (settlement === null) continue;
    const entry = byListing.get(job.listing_id) ?? {};
    if (settlement.outcome === "Deal") entry.deal ??= job.id;
    if (settlement.outcome === "NoDeal") entry.noDeal ??= job.id;
    byListing.set(job.listing_id, entry);
  }
  const ready = [...byListing.entries()].flatMap(([listing, entry]) =>
    entry.deal !== undefined && entry.noDeal !== undefined ? [{ listing, deal: entry.deal, noDeal: entry.noDeal }] : [],
  );
  return ready.find((picks) => picks.listing === prefer) ?? ready[0] ?? null;
}

/** The `at` URL value for a set of picks. */
export function encodePicks(picks: TourPicks): string {
  return `${picks.listing}.${picks.deal}.${picks.noDeal}`;
}

/** Parse a tour from a URL's search params; null for anything malformed. */
export function parseTour(params: {
  tour?: string | null;
  step?: string | null;
  at?: string | null;
}): { id: TourId; step: number; picks: TourPicks } | null {
  const id = TOUR_IDS.find((candidate) => candidate === params.tour);
  if (id === undefined) return null;
  const ids = (params.at ?? "").split(".").map(Number);
  if (ids.length !== 3 || !ids.every((n) => Number.isSafeInteger(n) && n > 0)) return null;
  const step = Number(params.step ?? "0");
  if (!Number.isInteger(step) || step < 0 || step >= TOURS[id].length) return null;
  const [listing, deal, noDeal] = ids as [number, number, number];
  return { id, step, picks: { listing, deal, noDeal } };
}

/** The page a step shows, carrying the tour along. */
export function stepHref(id: TourId, step: number, picks: TourPicks): string {
  const place = (TOURS[id][step] as TourStep).place;
  const path = {
    listing: `/listing/${picks.listing}`,
    appraise: `/appraise/${picks.listing}`,
    deal: `/jobs/${picks.deal}`,
    noDeal: `/jobs/${picks.noDeal}`,
    verify: "/verify",
  }[place];
  return `${path}?tour=${id}&step=${step}&at=${encodePicks(picks)}`;
}

/** A step in the visitor's register. */
export function stepText(mode: ViewMode, step: TourStep): { title: string; body: string } {
  return { title: pick(mode, step.title), body: pick(mode, step.body) };
}
