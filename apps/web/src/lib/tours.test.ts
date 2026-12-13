import assert from "node:assert/strict";
import { test } from "node:test";

import type { JobRow } from "./jobs";
import { jargonIn } from "./landing";
import type { Job, Settlement } from "./records";
import { encodePicks, parseTour, pickTourRecords, stepHref, stepText, TOUR_IDS, TOURS } from "./tours";

const row = (id: number, listing: number, outcome: string | null): JobRow => ({
  job: { id, listing_id: listing } as unknown as Job,
  settlement: outcome === null ? null : ({ outcome } as unknown as Settlement),
});

const JOBS = [
  row(9, 7, "Deal"),
  row(8, 7, null),
  row(7, 5, "NoDeal"),
  row(6, 5, "Deal"),
  row(5, 5, "Deal"),
  row(4, 7, "NoDeal"),
  row(3, 2, "Deal"),
];

test("a tour needs a listing with both a deal and a no-deal, newest first", () => {
  assert.deepEqual(pickTourRecords(JOBS), { listing: 7, deal: 9, noDeal: 4 });
  assert.deepEqual(pickTourRecords(JOBS, 5), { listing: 5, deal: 6, noDeal: 7 });
  assert.deepEqual(pickTourRecords(JOBS, 2), { listing: 7, deal: 9, noDeal: 4 });
  assert.equal(pickTourRecords([row(1, 1, "Deal"), row(2, 2, "NoDeal")]), null);
  assert.equal(pickTourRecords([]), null);
});

test("picks round-trip through the URL, and anything malformed is refused", () => {
  const picks = { listing: 7, deal: 9, noDeal: 4 };
  assert.equal(encodePicks(picks), "7.9.4");
  assert.deepEqual(parseTour({ tour: "fund-b", step: "2", at: "7.9.4" }), { id: "fund-b", step: 2, picks });
  assert.deepEqual(parseTour({ tour: "seller", at: "7.9.4" })?.step, 0);
  assert.equal(parseTour({ tour: "nope", step: "0", at: "7.9.4" }), null);
  assert.equal(parseTour({ tour: "seller", step: "0" }), null);
  assert.equal(parseTour({ tour: "seller", step: "0", at: "7.9" }), null);
  assert.equal(parseTour({ tour: "seller", step: "0", at: "7.0.4" }), null);
  assert.equal(parseTour({ tour: "seller", step: "0", at: "7.x.4" }), null);
  assert.equal(parseTour({ tour: "seller", step: "99", at: "7.9.4" }), null);
  assert.equal(parseTour({ tour: "seller", step: "1.5", at: "7.9.4" }), null);
  assert.equal(parseTour({ tour: "seller", step: "-1", at: "7.9.4" }), null);
  assert.equal(parseTour({}), null);
});

test("every step links to a real page and carries the tour", () => {
  const picks = { listing: 7, deal: 9, noDeal: 4 };
  const pages = TOUR_IDS.flatMap((id) => TOURS[id].map((_, step) => stepHref(id, step, picks).split("?")[0]));
  assert.deepEqual(new Set(pages), new Set(["/listing/7", "/appraise/7", "/jobs/9", "/jobs/4", "/verify"]));
  assert.equal(stepHref("fund-a", 1, picks), "/appraise/7?tour=fund-a&step=1&at=7.9.4");
});

test("plain tour text is jargon-free, and both registers are written", () => {
  for (const id of TOUR_IDS) {
    for (const step of TOURS[id]) {
      const plain = stepText("plain", step);
      const technical = stepText("technical", step);
      assert.deepEqual(jargonIn([plain.title, plain.body]), [], `${id}: ${plain.title}`);
      assert.notEqual(plain.body, technical.body);
    }
  }
});
