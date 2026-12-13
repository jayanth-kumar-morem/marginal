import assert from "node:assert/strict";
import { test } from "node:test";

import {
  bucketLabel,
  jobState,
  listingNote,
  listingStatus,
  listingSubtitle,
  listingTitle,
  money,
  outcomeText,
  peekLeft,
  roomNote,
  simulatedLine,
  term,
  TERMS,
} from "./copy";
import { outcomeNote, buckets } from "./jobs";
import { BANNED_WORDS, jargonIn } from "./landing";
import { statusNote, teaser } from "./listings";
import type { Job, Leakage, Listing, Settlement } from "./records";
import { modeNote } from "./rooms";
import { SIM_ATTESTATION } from "./simulated";

const listing = {
  id: 53,
  version: 1,
  asset_class: "Knowledge",
  category: 7,
  value_class: "M",
  ciphertext: { uri_hash: "", sha256: "", size_class: 12 },
} as unknown as Listing;

const leakage: Leakage = {
  budget_mbits: 160_000,
  reserved_mbits: 0,
  spent_mbits: 40_000,
  remaining_mbits: 120_000,
  price_per_bit: "1000",
};

const settle = (outcome: string): Settlement => ({ outcome } as unknown as Settlement);

const OUTCOMES = ["Deal", "NoDeal", "Restricted", "InputRejected", "Timeout", "Odd"];
const STATUSES = ["Active", "Draft", "Provisioning", "Screening", "Held", "Exhausted", "SoldOut", "Weird"];
const STATES = [
  "Requested", "PendingApproval", "Assigned", "Computing", "Deal", "Final", "NoDeal",
  "Restricted", "InputRejected", "Timeout", "Revoked", "DeliveryFailure", "Fault", "Weird",
];

test("every term has both registers, and the plain one is jargon-free", () => {
  for (const [name, worded] of Object.entries(TERMS)) {
    assert.ok(worded.plain !== "" && worded.technical !== "", name);
  }
  assert.deepEqual(jargonIn(Object.values(TERMS).map((worded) => worded.plain)), []);
  assert.equal(term("plain", "certificate"), "Deletion receipt");
  assert.equal(term("technical", "certificate"), "Forget certificate");
});

test("money is dollars in plain words and tokens in technical ones", () => {
  assert.equal(money("plain", "650000000"), "$650");
  assert.equal(money("technical", "650000000"), "650 mUSDC");
  assert.equal(money("plain", "1500"), "$0.0015");
  assert.equal(money("plain", "2500000"), "$2.50");
  assert.equal(money("plain", "783900000"), "$783.90");
});

test("listing words: technical defers to the existing notes, plain covers every status", () => {
  for (const status of STATUSES) {
    assert.equal(listingStatus("technical", status), status);
    assert.equal(listingNote("technical", status), statusNote(status).note);
    assert.ok(listingStatus("plain", status) !== "");
    assert.ok(listingNote("plain", status) !== "");
  }
  assert.equal(listingStatus("plain", "Active"), "Open");
  assert.equal(listingStatus("plain", "Weird"), "Weird");
  assert.match(listingNote("plain", "Weird"), /Not open/);
  const plain = [...STATUSES.map((status) => listingNote("plain", status)), ...STATUSES.map((s) => listingStatus("plain", s))];
  assert.deepEqual(jargonIn(plain), []);
});

test("a listing is titled and described from public metadata only", () => {
  assert.equal(listingTitle("plain", listing), "Research memo #53");
  assert.equal(listingTitle("technical", listing), "Listing 53 v1");
  assert.equal(listingTitle("plain", { ...listing, asset_class: "Dataset" }), "Dataset #53");
  assert.equal(listingSubtitle("plain", listing), "Topic 7 · Long memo");
  assert.equal(
    listingSubtitle("plain", { ...listing, ciphertext: { ...listing.ciphertext, size_class: 40 } }),
    "Topic 7 · Report",
  );
  assert.equal(listingSubtitle("technical", listing), teaser(listing));
});

test("the peek allowance is a percentage in plain words and bits in technical ones", () => {
  assert.equal(peekLeft("plain", leakage), "75% left");
  assert.equal(peekLeft("technical", leakage), "40 bits spent · 120 bits left");
});

test("job states and outcomes have plain words for every case", () => {
  for (const state of STATES) {
    assert.equal(jobState("technical", state), state);
    assert.ok(jobState("plain", state) !== "");
  }
  assert.equal(jobState("plain", "NoDeal"), "No deal");
  for (const outcome of OUTCOMES) {
    assert.equal(outcomeText("technical", settle(outcome)), outcomeNote(settle(outcome)));
  }
  assert.equal(outcomeText("plain", null), "No result yet.");
  assert.equal(outcomeText("plain", settle("Odd")), "Result: Odd.");
  const plain = [...STATES.map((s) => jobState("plain", s)), ...OUTCOMES.map((o) => outcomeText("plain", settle(o)))];
  assert.deepEqual(jargonIn(plain), []);
});

test("a deposit's buckets have plain names", () => {
  const job = { buckets: { budget: "1", compute: "1", comp_reserved: "1", fee_reserved: "1", storage: "1", held: "1", refund: "1" } } as unknown as Job;
  for (const bucket of buckets(job)) {
    assert.equal(bucketLabel("technical", bucket.label), bucket.label);
    assert.notEqual(bucketLabel("plain", bucket.label), bucket.label);
  }
  assert.equal(bucketLabel("plain", "other"), "other");
});

test("plain room words never name hardware or simulation", () => {
  for (const attestation of ["OnChainDcap", "AttesterQuorum", "Simulated", null]) {
    assert.equal(roomNote("technical", attestation), modeNote(attestation).note);
    assert.deepEqual(jargonIn([roomNote("plain", attestation)]), []);
  }
  assert.match(roomNote("plain", null), /hasn't registered/);
  assert.ok(BANNED_WORDS.includes("gpu"));
});

test("a record's simulated flags are named in technical mode only", () => {
  assert.equal(simulatedLine("plain", SIM_ATTESTATION), null);
  assert.match(simulatedLine("technical", SIM_ATTESTATION) as string, /simulated attestation/);
});

test("every stage of a check has both registers", async () => {
  const { STAGES } = await import("./jobs");
  const { stageLabel } = await import("./copy");
  for (const stage of STAGES) assert.notEqual(stageLabel("plain", stage), stageLabel("technical", stage));
  assert.deepEqual(jargonIn(STAGES.map((stage) => stageLabel("plain", stage))), []);
});

test("job kinds have plain names", async () => {
  const { jobKind } = await import("./copy");
  assert.equal(jobKind("plain", "Appraisal"), "Value check");
  assert.equal(jobKind("technical", "Appraisal"), "Appraisal");
  assert.equal(jobKind("plain", "Unknown"), "Unknown");
});

test("the verifier's checks have plain names", async () => {
  const { replayCheckName } = await import("./copy");
  const names = ["job", "settlement", "outcome and state agree", "buckets emptied", "held and refund", "leakage debit", "seller compensation", "price rule", "room signature", "sealed proof", "certificate anchor", "audit chain"];
  for (const name of names) {
    assert.equal(replayCheckName("technical", name), name);
    assert.notEqual(replayCheckName("plain", name), name);
  }
  assert.deepEqual(jargonIn(names.map((name) => replayCheckName("plain", name))), []);
  assert.equal(replayCheckName("plain", "new check"), "new check");
});

test("every step of /sell has a plain name in both key modes", async () => {
  const { sellStepTitle } = await import("./copy");
  const { sellSteps } = await import("./sell");
  const titles = [...sellSteps("Ckd"), ...sellSteps("RoomSealed")].map((step) => step.title);
  for (const title of titles) {
    assert.equal(sellStepTitle("technical", title), title);
  }
  assert.deepEqual(
    sellSteps("Ckd").map((step) => sellStepTitle("plain", step.title)),
    ["Upload", "Preview", "Price", "Register", "Lock", "Access", "Publish"],
  );
  assert.equal(sellStepTitle("plain", sellSteps("RoomSealed")[5]?.title ?? ""), "Confirm");
  assert.deepEqual(jargonIn(titles.map((title) => sellStepTitle("plain", title))), []);
  assert.equal(sellStepTitle("plain", "New step"), "New step");
});

test("every refusal of an appraisal request has plain words", async () => {
  const { requestProblemText } = await import("./copy");
  const { requestProblems } = await import("./appraise");
  const quote = { privacy: "Sealed", debit_mbits: 2_000, comp: "1", fee: "1", total: "500" } as const;
  // Every refusal requestProblems can make, from the two inputs that between them trip all seven.
  const problems = [
    ...requestProblems({ connected: false, budget: null, ask: null, quote, remainingMbits: 1_000, balance: "1", contextClaims: 0 }),
    ...requestProblems({ connected: true, budget: "1", ask: "2", quote: null, remainingMbits: 0, balance: null, contextClaims: 30 }),
  ];
  assert.equal(new Set(problems).size, 7);
  for (const problem of problems) {
    assert.equal(requestProblemText("technical", problem), problem);
    assert.notEqual(requestProblemText("plain", problem), problem, problem);
  }
  const plain = problems.map((problem) => requestProblemText("plain", problem));
  assert.deepEqual(jargonIn(plain), []);
  assert.ok(plain.every((text) => !/E_[A-Z_]+|\bM1\b/.test(text)));
  assert.equal(requestProblemText("plain", "Something new."), "Something new.");
});

test("the demo chip shows in Plain mode on a deployment whose records are not real value", async () => {
  const { DEMO_DATA, showsDemoChip } = await import("./copy");
  assert.equal(showsDemoChip("plain", { simulatedProfile: true }), true);
  assert.equal(showsDemoChip("plain", { simulatedProfile: false }), false);
  assert.equal(showsDemoChip("technical", { simulatedProfile: true }), false);
  assert.deepEqual(jargonIn([DEMO_DATA.label, DEMO_DATA.note]), []);
  assert.doesNotMatch(DEMO_DATA.note, /testnet|preview|test money/i);
});

test("an account reads as its own name in Plain mode and in full in Technical mode", async () => {
  const { who } = await import("./copy");
  const { account } = await import("./format");
  const id = "dunmore-assets.marginal-sim.testnet";
  assert.equal(who("plain", id), "dunmore-assets");
  assert.equal(who("technical", id), account(id, 24));
  assert.equal(who("plain", "asha"), "asha");
  assert.equal(who("plain", "a-very-long-research-desk-name.near", 10), "a-very-lo…");
});

test("too little context reads as plain words in Plain mode", async () => {
  const { requestProblemText } = await import("./copy");
  const { CONTEXT_TOO_SHORT } = await import("./appraise");
  const plain = requestProblemText("plain", CONTEXT_TOO_SHORT);
  assert.match(plain, /at least 30 full sentences/);
  assert.deepEqual(jargonIn([plain]), []);
  assert.equal(requestProblemText("technical", CONTEXT_TOO_SHORT), CONTEXT_TOO_SHORT);
});
