/**
 * Every word the app shows in both registers (E20.5).
 *
 * The technical register is the protocol's own vocabulary and is what the existing `lib` notes
 * already say (`statusNote`, `outcomeNote`, `modeNote`), so those stay the single
 * source for it and this file only adds the plain counterpart. A page asks this file, with the
 * visitor's mode, and never hard-codes either.
 */
import { CONTEXT_TOO_SHORT, MIN_CONTEXT_CLAIMS } from "./appraise";
import { account, amount, bits, leakageUsedPercent, tokens } from "./format";
import { outcomeNote, STAGES } from "./jobs";
import { statusNote, teaser } from "./listings";
import type { Leakage, Listing, Settlement } from "./records";
import { modeNote } from "./rooms";
import { simulatedSummary } from "./simulated";
import { pick, type ViewMode, type Worded } from "./view-mode";

const w = (plain: string, technical: string): Worded => ({ plain, technical });

/** Names of things: pages, sections and nouns. */
export const TERMS = {
  home: w("Home", "Overview"),
  explore: w("Explore", "Market"),
  trust: w("Trust", "Proof"),
  oversight: w("Oversight", "Oversight"),
  market: w("Reports for sale", "Market"),
  listings: w("Reports for sale", "Listings"),
  listing: w("Report", "Listing"),
  sell: w("Sell a report", "Sell"),
  jobs: w("Checks", "Jobs"),
  job: w("Check", "Job"),
  appraise: w("Check its value to me", "Appraise"),
  verify: w("Check the math", "Verify"),
  rooms: w("Private rooms", "Rooms"),
  compliance: w("Compliance", "Compliance"),
  seller: w("Seller", "Seller"),
  buyer: w("Buyer", "Buyer"),
  appraiser: w("Compared by", "Appraiser"),
  ask: w("Asking price", "Ask"),
  status: w("Status", "Status"),
  leakage: w("Peek allowance", "Leakage budget"),
  certificate: w("Deletion receipt", "Forget certificate"),
  commitment: w("Fingerprint", "Commitment"),
  escrow: w("Held safely", "Escrow"),
  outcome: w("Result", "Outcome"),
  price: w("Price paid", "Price"),
  refund: w("Money back", "Refund"),
  room: w("Private room", "Room"),
  attestation: w("Room ID check", "Attestation"),
  auditTrail: w("Public log", "Audit chain"),
} as const satisfies Record<string, Worded>;

export type Term = keyof typeof TERMS;

/** One term in the visitor's register. */
export function term(mode: ViewMode, name: Term): string {
  return pick(mode, TERMS[name]);
}

/** Money: "$650" in plain words, "650 mUSDC" in the protocol's. */
export function money(mode: ViewMode, base: string): string {
  if (mode === "technical") return tokens(base);
  // Cents are written as cents: "$2.50", not "$2.5". Finer fractions are kept, never rounded.
  const figure = amount(base);
  return `$${/\.\d$/.test(figure) ? `${figure}0` : figure}`;
}

const LISTING_STATUS: Record<string, string> = {
  Active: "Open",
  Draft: "Being prepared",
  Provisioning: "Being prepared",
  Screening: "Being reviewed",
  Held: "On hold",
  Exhausted: "Fully checked",
  SoldOut: "Sold out",
};

const LISTING_NOTE: Record<string, string> = {
  Active: "Open: you can check what it's worth to you.",
  Draft: "Not published yet: the seller is still preparing it.",
  Provisioning: "Not published yet: the seller is still preparing it.",
  Screening: "Being reviewed before anyone can check it.",
  Held: "On hold by compliance, before anyone could check it.",
  Exhausted: "It has been checked as many times as its seller allows, so no more checks are possible.",
  SoldOut: "Every copy has been sold.",
};

/** A listing's status as a short label. */
export function listingStatus(mode: ViewMode, status: string): string {
  return mode === "technical" ? status : (LISTING_STATUS[status] ?? status);
}

/** What a listing's status means for a buyer, in a sentence. */
export function listingNote(mode: ViewMode, status: string): string {
  return mode === "technical"
    ? statusNote(status).note
    : (LISTING_NOTE[status] ?? "Not open for checks right now.");
}

const SIZE = ["Short note", "Brief", "Memo", "Long memo", "Report"];

/** A listing's title: "Research memo #53" in plain words, "Listing 53 v1" otherwise. */
export function listingTitle(mode: ViewMode, listing: Listing): string {
  if (mode === "technical") return `Listing ${listing.id} v${listing.version}`;
  const kind = listing.asset_class === "Knowledge" ? "Research memo" : listing.asset_class;
  return `${kind} #${listing.id}`;
}

/** The line under a listing's title: its public metadata only. */
export function listingSubtitle(mode: ViewMode, listing: Listing): string {
  if (mode === "technical") return teaser(listing);
  const size = SIZE[Math.min(4, Math.floor(listing.ciphertext.size_class / 4))] as string;
  return `Topic ${listing.category} · ${size}`;
}

/**
 * How much of a listing's peek allowance is left. The allowance is the cap on what all checks of a
 * report can ever reveal about it, together; the protocol counts it in bits.
 */
export function peekLeft(mode: ViewMode, leakage: Leakage): string {
  if (mode === "technical") {
    return `${bits(leakage.spent_mbits)} spent · ${bits(leakage.remaining_mbits)} left`;
  }
  return `${100 - leakageUsedPercent(leakage)}% left`;
}

const JOB_STATE: Record<string, string> = {
  Requested: "Waiting for a room",
  PendingApproval: "Waiting for approval",
  Assigned: "In the private room",
  Computing: "Comparing",
  Deal: "Deal",
  Final: "Deal, complete",
  NoDeal: "No deal",
  Restricted: "Blocked by your list",
  InputRejected: "Couldn't be compared",
  Timeout: "Timed out, refunded",
  Revoked: "Stopped, refunded",
  DeliveryFailure: "Delivery failed, refunded",
  Fault: "Fault, refunded",
};

/** A job's state as a short label. */
export function jobState(mode: ViewMode, state: string): string {
  return mode === "technical" ? state : (JOB_STATE[state] ?? state);
}

/** What a settlement meant, in a sentence. */
export function outcomeText(mode: ViewMode, settlement: Settlement | null): string {
  if (mode === "technical") return outcomeNote(settlement);
  if (settlement === null) return "No result yet.";
  switch (settlement.outcome) {
    case "Deal":
      return "The report was worth the asking price to this buyer, so it was delivered. The seller is paid once delivery is confirmed.";
    case "NoDeal":
      return "The buyer already knew too much of it, so there was no deal. Their money came back, less a small fee for the check.";
    case "Restricted":
      return "The buyer's own blocked list matched before anything was compared, so nothing was measured.";
    case "InputRejected":
      return "The input couldn't be compared, so nothing was revealed and nothing was charged.";
    case "Timeout":
      return "The room didn't answer in time, so the buyer got everything back.";
    default:
      return `Result: ${settlement.outcome}.`;
  }
}

const BUCKET: Record<string, string> = {
  budget: "Your budget",
  compute: "Room fee",
  "leakage reserve": "Peek fee (set aside)",
  "fee reserve": "Service fee (set aside)",
  storage: "Storage",
  held: "Held for the seller",
  refund: "Coming back to you",
};

/** One line of a deposit's breakdown. */
export function bucketLabel(mode: ViewMode, label: string): string {
  return mode === "technical" ? label : (BUCKET[label] ?? label);
}

/** What a room's identity check means. Plain mode never names hardware or simulation. */
export function roomNote(mode: ViewMode, attestationMode: string | null): string {
  if (mode === "technical") return modeNote(attestationMode).note;
  return attestationMode === null
    ? "This room hasn't registered yet."
    : "A private, isolated compute environment. It opens what it's given for one comparison, then deletes it.";
}

/** What the header's chip says, and its longer explanation on hover and to screen readers. */
export const DEMO_DATA = {
  label: "Demo data",
  note: "The sellers, funds and figures shown are demonstration data.",
} as const;

/**
 * Whether the header shows the "Demo data" chip: in Plain mode, on a deployment whose records are
 * not real value (the same on-chain profile flag the Technical banner reads).
 */
export function showsDemoChip(mode: ViewMode, config: { simulatedProfile: boolean }): boolean {
  return mode === "plain" && config.simulatedProfile;
}

/** A settlement's simulated flags: named in Technical mode, left to the banner in Plain. */
export function simulatedLine(mode: ViewMode, flags: number): string | null {
  return mode === "technical" ? simulatedSummary(flags) : null;
}

const STAGE_WORDS: Record<(typeof STAGES)[number], Worded> = {
  requested: w("Buyer asked for a check", "Job requested, deposit escrowed"),
  compared: w("Private room compared", "Room computed the verdict"),
  settled: w("Result and payment", "Settled on chain"),
  receipt: w("Deletion receipt issued", "Forget certificate recorded"),
};

/** A stage of a check, in the visitor's register. */
export function stageLabel(mode: ViewMode, stage: (typeof STAGES)[number]): string {
  return pick(mode, STAGE_WORDS[stage]);
}

const JOB_KIND: Record<string, string> = {
  Appraisal: "Value check",
  Screening: "Compliance review",
  Provisioning: "Preparing a report",
  Redelivery: "Re-delivery",
  Dispute: "Dispute",
  Session: "Session",
};

/** What kind of job this is, in the visitor's register. */
export function jobKind(mode: ViewMode, kind: string): string {
  return mode === "technical" ? kind : (JOB_KIND[kind] ?? kind);
}

const REPLAY_CHECK: Record<string, string> = {
  job: "The check exists",
  settlement: "The check finished",
  "outcome and state agree": "The result matches the record",
  "buckets emptied": "No money left stranded",
  "held and refund": "Money held and returned correctly",
  "leakage debit": "The hint stayed within the allowance",
  "seller compensation": "The seller got the right amount for the hint",
  "price rule": "The price follows the public rule",
  "room signature": "The private room signed the result",
  "sealed proof": "The private result's proof holds",
  "certificate anchor": "The deletion receipt is on record",
  "audit chain": "The public log is unbroken",
};

/** One of the verifier's checks, by the name a visitor would give it. */
export function replayCheckName(mode: ViewMode, name: string): string {
  return mode === "technical" ? name : (REPLAY_CHECK[name] ?? name);
}

const SELL_STEP: Record<string, string> = {
  File: "Upload",
  Canonicalise: "Preview",
  Parameters: "Price",
  Create: "Register",
  Seal: "Lock",
  Pins: "Access",
  "Key release": "Confirm",
  Publish: "Publish",
};

/** A step of `/sell`, by the title `sellSteps` gives it: "Lock" in plain words, "Seal" otherwise. */
export function sellStepTitle(mode: ViewMode, title: string): string {
  return mode === "technical" ? title : (SELL_STEP[title] ?? title);
}

/** `requestProblems`' refusals, keyed by their exact technical wording. */
const REQUEST_PROBLEM: Record<string, string> = {
  "Connect a wallet: the buyer signs this call and it spends the buyer's escrow.":
    "Connect a wallet: you sign the request, and the check is paid from your balance.",
  "This listing's pricing rule is not one M1 can price (E_RULE_DISABLED).":
    "This report uses a pricing method that isn't supported yet.",
  "The budget is not an amount of the settlement token (at most six decimals).":
    "Your limit isn't an amount of money (use at most six decimal places).",
  "The budget is below the ask, so no deal could ever be struck (E_RULE_PARAMS).":
    "Your limit is below the asking price, so there could never be a deal.",
  "This mode would leak more bits than the listing has left (E_BUDGET_EXHAUSTED).":
    "This option would use more of the report's peek allowance than it has left.",
  "Your escrow balance is below what this job funds (E_BALANCE_LOW).":
    "Your balance is too low for this check. Top it up first.",
  [CONTEXT_TOO_SHORT]:
    `Add more of what you already know: at least ${MIN_CONTEXT_CLAIMS} full sentences of five words or more, so there's something to compare the report against.`,
};

/** Why a check can't be requested yet, in the visitor's register. */
export function requestProblemText(mode: ViewMode, problem: string): string {
  return mode === "technical" ? problem : (REQUEST_PROBLEM[problem] ?? problem);
}

/**
 * A NEAR account as a person reads it: in Plain mode its own name, without the parent accounts it
 * was created under (`dunmore-assets`, not `dunmore-assets.marginal-sim.testnet`); in Technical mode
 * the full id, elided as {@link account} does.
 */
export function who(mode: ViewMode, id: string, max = 24): string {
  if (mode === "technical") return account(id, max);
  const name = id.split(".")[0] as string;
  return name.length <= max ? name : `${name.slice(0, max - 1)}…`;
}
