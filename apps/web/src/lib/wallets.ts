/**
 * Which NEAR wallets a visitor can sign with, and where they talk to (E20.4).
 *
 * One list drives both the wallet modal (`components/wallet.tsx`) and the CSP (`next.config.ts`),
 * so a wallet added here can never be blocked by a policy that forgot it.
 */

/** A wallet-selector module this app ships. HERE is left out: HOT replaced it, and its module
 * pulls in a legacy `near-api-js` that conflicts with this app's. */
export type WalletId =
  | "my-near-wallet"
  | "meteor-wallet"
  | "hot-wallet"
  | "intear-wallet"
  | "nightly"
  | "sender"
  | "ledger";

interface WalletInfo {
  readonly id: WalletId;
  /** Origins the wallet's code calls from this page (fetch, WebSocket). */
  readonly connect: readonly string[];
  /** Origins it loads images from. */
  readonly img: readonly string[];
}

/**
 * In the order the modal lists them: browser wallets first, then extensions, then hardware.
 * Extensions (Nightly, Sender) and Ledger (WebHID) talk to nothing from the page.
 */
const WALLETS: readonly WalletInfo[] = [
  { id: "my-near-wallet", connect: [], img: [] },
  { id: "meteor-wallet", connect: ["https://wallet.meteorwallet.app"], img: [] },
  {
    id: "hot-wallet",
    connect: ["https://h4n.app", "wss://h4n.app", "https://*.herewallet.app", "https://hot-labs.org"],
    img: ["https://storage.herewallet.app"],
  },
  {
    id: "intear-wallet",
    connect: [
      "https://wallet.intear.tech",
      "https://logout-bridge-service.intear.tech",
      "wss://logout-bridge-service.intear.tech",
    ],
    img: [],
  },
  { id: "nightly", connect: [], img: [] },
  { id: "sender", connect: [], img: [] },
  { id: "ledger", connect: [], img: [] },
];

/** Where MyNearWallet lives, per network. A network no wallet knows (a sandbox) has none. */
export function walletFor(network: string): string | null {
  if (network === "mainnet") return "https://app.mynearwallet.com";
  if (network === "testnet") return "https://testnet.mynearwallet.com";
  return null;
}

/** The wallets offered on a network: all of them on testnet and mainnet, none elsewhere. */
export function walletsFor(network: string): WalletId[] {
  return walletFor(network) === null ? [] : WALLETS.map((wallet) => wallet.id);
}

/** The CSP sources the wallets need: `connect` for their calls, `img` for their icons. */
export function walletSources(network: string): { connect: string[]; img: string[] } {
  const mnw = walletFor(network);
  if (mnw === null) return { connect: [], img: [] };
  return {
    connect: [mnw, ...WALLETS.flatMap((wallet) => wallet.connect)],
    img: WALLETS.flatMap((wallet) => wallet.img),
  };
}

/** A connected account's test-dollar balance (NEP-141 `ft_balance_of`), in base units. */
export function tokenBalance(
  chain: { view<T>(contract: string, method: string, args?: unknown): Promise<T> },
  token: string,
  accountId: string,
): Promise<string> {
  return chain.view<string>(token, "ft_balance_of", { account_id: accountId });
}

/** A hue (0–359) drawn from an account id, so two accounts' avatars look different at a glance. */
export function accountHue(id: string): number {
  let sum = 0;
  for (const char of id) sum = (sum * 31 + char.charCodeAt(0)) % 360;
  return sum;
}
