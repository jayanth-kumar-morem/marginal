/**
 * The landing page's words (E20.2), kept apart from its layout so they can be reviewed in one
 * place and checked by a test: no jargon, nothing that claims more than the product does.
 *
 * Audience: anyone, and journalists in particular. Every sentence here should survive being quoted.
 */

export interface NavLink {
  readonly label: string;
  readonly href: string;
}

export interface Step {
  readonly id: string;
  readonly kicker: string;
  readonly title: string;
  readonly body: string;
}

export interface Audience {
  readonly id: string;
  readonly title: string;
  readonly body: string;
  /** "Today" for what works now; "Next" for a direction the product is built toward. */
  readonly when: "Today" | "Next";
}

export interface Persona {
  readonly id: "seller" | "fund-a" | "fund-b";
  readonly name: string;
  readonly role: string;
  readonly story: string;
  readonly outcome: string;
  readonly tone: "brand" | "success" | "calm";
}

export interface TrustPoint {
  readonly id: string;
  readonly title: string;
  readonly body: string;
}

export interface Faq {
  readonly q: string;
  readonly a: string;
}

export const NAV: readonly NavLink[] = [
  { label: "The paradox", href: "#paradox" },
  { label: "How it works", href: "#how" },
  { label: "Who it's for", href: "#who" },
  { label: "Trust", href: "#trust" },
  { label: "FAQ", href: "#faq" },
];

export const HERO = {
  pill: "Built on NEAR",
  title: ["Pay only for what", "you didn't already know."],
  body:
    "Marginal is a private marketplace for research, tips and data. Before you buy, your own " +
    "notes and the seller's report are compared in a private room. You pay for what's new to " +
    "you, and if that isn't worth the asking price, your money comes back.",
  primary: { label: "Enter the app", href: "/access" },
  secondary: { label: "See how it works", href: "#how" },
} as const;

export const PARADOX = {
  kicker: "The information paradox",
  quote:
    "Its value for the purchaser is not known until he has the information, but then he has in " +
    "effect acquired it without cost.",
  attribution: "Kenneth Arrow, economist, 1962",
  plain: [
    "To know what a piece of information is worth, you have to see it.",
    "Once you've seen it, why would you pay for it?",
  ],
  today:
    "So sellers give away teasers, buyers pay for reports they mostly knew already, and the " +
    "best information often never gets sold at all.",
  answer:
    "Marginal breaks the loop. Your notes and the seller's report meet in a private room that " +
    "neither side can see into. Only a price comes out, and then the room forgets both.",
} as const;

export const STEPS: readonly Step[] = [
  {
    id: "seal",
    kicker: "01 · Seal",
    title: "The seller locks the report",
    body:
      "The report is locked on the seller's own computer before it goes anywhere. Not even " +
      "Marginal can read it.",
  },
  {
    id: "compare",
    kicker: "02 · Compare privately",
    title: "Your notes meet the report in a private room",
    body:
      "You add what you already know. A private, isolated room compares the two and measures " +
      "how much of the report is genuinely new to you.",
  },
  {
    id: "price",
    kicker: "03 · A fair price",
    title: "The price follows what's new to you",
    body:
      "The more of it you already knew, the less it's worth to you, and the less you pay. The " +
      "pricing rule is public and the same for everyone.",
  },
  {
    id: "settle",
    kicker: "04 · Deal or refund",
    title: "Get the report, or get your money back",
    body:
      "If it's worth the asking price, you get the report and the seller gets paid. If not, your " +
      "money comes back, less a small fee for the check. Either way, you get a receipt proving the " +
      "room deleted everything.",
  },
];

export const AUDIENCES: readonly Audience[] = [
  {
    id: "funds",
    title: "Research desks and funds",
    body: "Stop paying for research that repeats what your team already knows.",
    when: "Today",
  },
  {
    id: "experts",
    title: "Analysts and experts",
    body: "Sell what you know without giving it away in a free sample first.",
    when: "Today",
  },
  {
    id: "compliance",
    title: "Compliance teams",
    body: "Screen purchases before they happen and keep a tamper-evident record of every one.",
    when: "Today",
  },
  {
    id: "data",
    title: "Data and AI teams",
    body: "Price a dataset by how much it actually improves your own results.",
    when: "Next",
  },
  {
    id: "newsrooms",
    title: "Newsrooms",
    body: "Weigh a tip or a leak against what you already have, before anything changes hands.",
    when: "Next",
  },
];

export const PERSONAS: readonly Persona[] = [
  {
    id: "seller",
    name: "Asha",
    role: "Independent analyst, selling a research memo",
    story:
      "Asha locks her memo and sets an asking price. She never shows a free sample, and she is " +
      "paid a little every time someone checks it, even when they don't buy.",
    outcome: "Paid for her work",
    tone: "brand",
  },
  {
    id: "fund-a",
    name: "Fund A",
    role: "A research desk that didn't know this yet",
    story:
      "Fund A's notes barely touch the memo's findings. The private room finds most of it is " +
      "new to them, so the price clears and the memo is delivered.",
    outcome: "Deal: memo delivered",
    tone: "success",
  },
  {
    id: "fund-b",
    name: "Fund B",
    role: "A desk that had already worked it out",
    story:
      "Fund B's notes already cover the memo. The room sees there's little new for them, so " +
      "there's no deal: its money back, less a small checking fee, and proof the room forgot " +
      "everything.",
    outcome: "No deal: money back",
    tone: "calm",
  },
];

/** Real screenshots of the app (test data only), for the "look inside" section. */
export interface Shot {
  readonly id: string;
  readonly label: string;
  readonly caption: string;
  readonly src: string;
  readonly alt: string;
}

export const SHOTS: readonly Shot[] = [
  {
    id: "home",
    label: "Home",
    caption: "Everything at a glance: what's for sale, what sold, and what came back.",
    src: "/images/app-home.jpg",
    alt: "The Marginal home screen with totals paid to sellers, open reports and three guided tours.",
  },
  {
    id: "reports",
    label: "Reports for sale",
    caption: "Sealed reports with an asking price. Nobody can read them, including us.",
    src: "/images/app-reports.jpg",
    alt: "A grid of sealed research memos, each with an asking price and how much checking is left.",
  },
  {
    id: "deal",
    label: "A deal",
    caption: "New to the buyer: the price clears, the report is delivered, and a deletion receipt is issued.",
    src: "/images/app-deal.jpg",
    alt: "A check that ended in a deal: price paid, four completed stages and a deletion receipt.",
  },
  {
    id: "no-deal",
    label: "No deal",
    caption: "Already known: no sale, the money comes back less a small fee, with the same receipt.",
    src: "/images/app-no-deal.jpg",
    alt: "A check that ended with no deal: money back to the buyer and a deletion receipt.",
  },
];

export const TRUST: readonly TrustPoint[] = [
  {
    id: "room",
    title: "A private room, not a person",
    body:
      "The comparison runs in a private, isolated compute environment. No one at Marginal reads " +
      "your notes or the seller's report.",
  },
  {
    id: "price-only",
    title: "Only a price comes out",
    body:
      "The room reports a result and a price, never the contents. And a limit on how many " +
      "checks one report allows stops anyone from piecing it together.",
  },
  {
    id: "held",
    title: "Money is held until delivery",
    body:
      "Your payment waits in an open contract on the NEAR blockchain. It only moves when the " +
      "rules say so: to the seller on a deal, back to you otherwise.",
  },
  {
    id: "receipt",
    title: "A deletion receipt every time",
    body: "Every check ends with a signed receipt saying the room deleted what it saw.",
  },
  {
    id: "math",
    title: "Anyone can check the math",
    body:
      "Every price and every payment can be re-checked by anyone, from public records, without " +
      "trusting us.",
  },
];

export const FAQS: readonly Faq[] = [
  {
    q: "What can I do in the app today?",
    a:
      "Browse sealed reports, follow three guided tours through real recorded checks, and " +
      "re-check every result yourself. The sellers, funds and figures inside are demonstration data.",
  },
  {
    q: "Can Marginal read my notes or the report?",
    a:
      "No. Both are locked before they leave your device, and only the private room opens them, " +
      "for one comparison, before deleting them.",
  },
  {
    q: "What if I already knew most of it?",
    a:
      "Then it's worth less to you. If it's worth less than the asking price, there's no deal " +
      "and your money comes back, less a small fee for the check itself.",
  },
  {
    q: "Can't buyers just keep checking to learn the report bit by bit?",
    a:
      "Each report has a limit on how much any number of checks can reveal. Once it's used up, " +
      "no more checks are allowed, and the seller is paid for every one that happened.",
  },
  {
    q: "Who decides the price?",
    a:
      "A public rule. The seller sets an asking price; the room measures how much is new to " +
      "you; the rule turns that into what you pay. Nobody can change it for one buyer.",
  },
  {
    q: "What do I need to try it?",
    a:
      "An access code to look around. To buy or sell yourself, a NEAR wallet such as Meteor, " +
      "HOT or MyNearWallet.",
  },
  {
    q: "Why a blockchain?",
    a:
      "So the money and the rules sit somewhere neither side controls, and anyone can check " +
      "every payment after the fact.",
  },
  {
    q: "What kinds of information can be sold?",
    a:
      "Today: written research, such as memos and expert answers. Datasets and other kinds of " +
      "information are next.",
  },
];

export const CTA = {
  title: "See it work in two minutes.",
  body: "Take the tour as a seller, a buyer who learns something new, or a buyer who doesn't.",
  primary: { label: "Enter the app", href: "/access" },
} as const;

/**
 * Words the public pages must never use: protocol jargon a general reader can't follow, and claims
 * the deployment can't back (a GPU, or hardware the room does not yet run on).
 */
export const BANNED_WORDS: readonly string[] = [
  "leakage",
  "mbit",
  "attestation",
  "attested",
  "tdx",
  "ckd",
  "rtmr",
  "borsh",
  "enclave",
  "gpu",
  "simulated",
  "groth16",
  "zero-knowledge",
  "§",
];

/** Every sentence on the landing page, for the jargon check. */
export function landingText(): string[] {
  return [
    ...NAV.map((link) => link.label),
    HERO.pill,
    ...HERO.title,
    HERO.body,
    PARADOX.kicker,
    PARADOX.quote,
    ...PARADOX.plain,
    PARADOX.today,
    PARADOX.answer,
    ...STEPS.flatMap((step) => [step.kicker, step.title, step.body]),
    ...AUDIENCES.flatMap((audience) => [audience.title, audience.body]),
    ...PERSONAS.flatMap((persona) => [persona.name, persona.role, persona.story, persona.outcome]),
    ...SHOTS.flatMap((shot) => [shot.label, shot.caption, shot.alt]),
    ...TRUST.flatMap((point) => [point.title, point.body]),
    ...FAQS.flatMap((faq) => [faq.q, faq.a]),
    CTA.title,
    CTA.body,
  ];
}

/** The banned words that appear in some text, case-insensitively. */
export function jargonIn(texts: readonly string[]): string[] {
  const joined = texts.join("\n").toLowerCase();
  return BANNED_WORDS.filter((word) => joined.includes(word));
}
