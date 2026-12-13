/**
 * Reading the chain from the browser (E13.1).
 *
 * There is no indexer in M1 (`tasks.md`, "What M1 cuts"): every page reads contract views over
 * plain JSON-RPC, exactly as the room does in `room/src/chain.ts`. This is the same client without
 * `Buffer`, so it runs in a browser and in `node:test` alike.
 *
 * Two conventions come from the contracts and are easy to get wrong: `u64` ids cross the wire as
 * **decimal strings** (they are `U64` in the interface), and `u128` amounts come back as decimal
 * strings too, so nothing here ever turns an amount into a `number`.
 */

export type Fetch = typeof globalThis.fetch;

/** What a page needs of the chain: one view call. */
export interface ChainPort {
  view<T>(contract: string, method: string, args?: unknown): Promise<T>;
}

/** Base64 of a UTF-8 string, without `Buffer`. */
export function base64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

interface RpcReply {
  result?: { result?: number[]; error?: string };
  error?: { message?: string; data?: unknown };
}

/**
 * The endpoints an RPC setting names. `MARGINAL_RPC_URL` may be one URL or several separated by
 * commas, and a hand-typed list is forgiven its spaces and its trailing comma.
 */
export function endpoints(rpcUrl: string): readonly string[] {
  const urls = rpcUrl
    .split(",")
    .map((url) => url.trim())
    .filter((url) => url !== "");
  if (urls.length === 0) throw new Error("no RPC endpoint is configured");
  return urls;
}

/** One endpoint: its URL and any header its API key travels in. */
export interface Endpoint {
  readonly url: string;
  readonly headers: Readonly<Record<string, string>>;
}

/**
 * An entry of an RPC setting as an {@link Endpoint}. A key that travels in the URL (dRPC, ZAN,
 * FastNEAR's `?apiKey=`) needs nothing more; one that travels in a header (Tatum's `x-api-key`)
 * follows the URL after a `|`, as `https://host|x-api-key: value`. Several headers are further
 * `|`-separated entries.
 */
export function endpointOf(entry: string): Endpoint {
  const [url, ...parts] = entry.split("|").map((part) => part.trim());
  const headers: Record<string, string> = {};
  for (const part of parts) {
    const at = part.indexOf(":");
    if (at < 1) throw new Error(`"${part}" is not a header: write it as "name: value"`);
    headers[part.slice(0, at).trim()] = part.slice(at + 1).trim();
  }
  return { url: url as string, headers };
}

/** What the contract itself said no to: an answer, so no other endpoint is asked the same thing. */
class ViewRefused extends Error {}

/** How long one RPC call may take before the next endpoint is asked instead. */
export const RPC_TIMEOUT_MS = 8_000;

async function post(entry: string, fetchImpl: Fetch, method: string, params: unknown): Promise<RpcReply> {
  const { url, headers } = endpointOf(entry);
  const response = await fetchImpl(url, {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body: JSON.stringify({ jsonrpc: "2.0", id: "marginal", method, params }),
    signal: AbortSignal.timeout(RPC_TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`the RPC answered ${response.status}`);
  return (await response.json()) as RpcReply;
}

async function viewAt<T>(
  url: string,
  fetchImpl: Fetch,
  contract: string,
  method: string,
  args: unknown,
): Promise<T> {
  const reply = await post(url, fetchImpl, "query", {
    request_type: "call_function",
    finality: "final",
    account_id: contract,
    method_name: method,
    args_base64: base64(JSON.stringify(args)),
  });
  if (reply.error !== undefined) {
    throw new Error(reply.error.message ?? "the RPC refused the query");
  }
  const inner = reply.result;
  if (inner?.error !== undefined) throw new ViewRefused(inner.error);
  if (inner?.result === undefined) throw new Error("the RPC returned no result");
  return JSON.parse(new TextDecoder().decode(new Uint8Array(inner.result))) as T;
}

/**
 * Asks each endpoint in turn, starting at `first`, until one answers. Only an endpoint's own
 * failure moves on — it is down, or it has had enough of this host (a free public RPC answers 429
 * after a few hundred calls a minute, and one page here makes a hundred). What the contract said is
 * the answer wherever it is asked, so a refusal from the contract is thrown at once.
 */
/** How long an endpoint that failed (429, a 5xx, a timeout) is asked last rather than in its turn. */
export const COOLDOWN_MS = 30_000;

/**
 * State every bundle of this server process shares. Next compiles `instrumentation.ts` and each
 * route separately, each with its own copy of this module, so a module-level `Map` would be one per
 * bundle and the start-up warm-up (`warm.ts`) would fill a cache no page reads. One process-wide
 * object on `globalThis` is the same store for all of them.
 */
interface SharedState {
  readonly cooling: Map<string, number>;
  readonly pages: Map<string, Map<string, Kept>>;
}

/** The process-wide state on `holder` (`globalThis`), made by whichever bundle asks first. */
export function sharedState(holder: { __marginalChain?: SharedState }): SharedState {
  return (holder.__marginalChain ??= { cooling: new Map(), pages: new Map() });
}

const SHARED = sharedState(globalThis as { __marginalChain?: SharedState });

/** When each endpoint that failed may be asked in its turn again; shared by every client here. */
const COOLING = SHARED.cooling;

/**
 * The order to ask in: from `first` round the list, endpoints that recently failed moved to the
 * back. They are still asked last, so a list whose every endpoint is cooling still gets an answer
 * if any of them has recovered.
 */
export function askOrder(urls: readonly string[], first: number, at: number): readonly string[] {
  const turn = urls.map((_, index) => urls[(first + index) % urls.length] as string);
  const ready = (url: string) => (COOLING.get(url) ?? 0) <= at;
  return [...turn.filter(ready), ...turn.filter((url) => !ready(url))];
}

async function firstAnswer<T>(
  urls: readonly string[],
  first: number,
  what: string,
  ask: (url: string) => Promise<T>,
  now: () => number = Date.now,
): Promise<T> {
  let failure = "";
  for (const url of askOrder(urls, first, now())) {
    try {
      const answer = await ask(url);
      COOLING.delete(url);
      return answer;
    } catch (error: unknown) {
      failure = (error as Error).message;
      if (error instanceof ViewRefused) break;
      COOLING.set(url, now() + COOLDOWN_MS);
    }
  }
  throw new Error(`${what}: ${failure}`);
}

/**
 * A view client. A view that refuses (a panic, a missing contract) throws with the chain's own
 * message, so a page can show `E_BUDGET_EXHAUSTED` as itself rather than "failed".
 *
 * `rpcUrl` may name several endpoints ({@link endpoints}). Each call starts at the next one, so the
 * load is spread across them, and moves on from one that does not answer.
 */
export function chainClient(rpcUrl: string, fetchImpl: Fetch = globalThis.fetch): ChainPort {
  const urls = endpoints(rpcUrl);
  let next = 0;
  return {
    view<T>(contract: string, method: string, args: unknown = {}): Promise<T> {
      const first = next;
      next = (next + 1) % urls.length;
      return firstAnswer(urls, first, method, (url) => viewAt<T>(url, fetchImpl, contract, method, args));
    },
  };
}

/** How long a server-rendered page may reuse a view's answer: a few blocks. */
export const PAGE_VIEW_TTL_MS = 15_000;

interface Kept {
  readonly at: number;
  readonly answer: Promise<unknown>;
  /** The last answer that came back, kept to serve while a fresh one is asked for. */
  readonly last?: { readonly value: unknown };
}

/** How old a kept answer may be and still be served at once while a fresh one is fetched. */
export const PAGE_VIEW_STALE_MS = 5 * 60_000;

/**
 * A port that asks the chain once for what several readers ask within `ttlMs`, and never makes a
 * reader wait for an answer it already has.
 *
 * There is no indexer, so a page enumerates the market one view at a time: `/listings` is a hundred
 * calls and `/compliance` more than two hundred. So:
 * - within `ttlMs` an answer is reused, and readers who ask while a call is in flight share it;
 * - past `ttlMs` but within `staleMs`, the last answer is served at once and a fresh one is fetched
 *   behind it, so the next reader sees it (stale-while-revalidate);
 * - when the chain cannot be reached, the last answer is served however old it is, rather than an
 *   error page; with no answer yet, the error is the reader's and nothing is kept.
 *
 * It is for pages a server renders, where a few seconds' age is invisible. A browser that has just
 * signed something reads through {@link chainClient} directly, because it is waiting for exactly
 * the change a kept answer would hide.
 */
export function cached(
  port: ChainPort,
  ttlMs: number,
  kept: Map<string, Kept> = new Map(),
  now: () => number = Date.now,
  staleMs: number = PAGE_VIEW_STALE_MS,
): ChainPort {
  return {
    view<T>(contract: string, method: string, args: unknown = {}): Promise<T> {
      const key = `${contract}\n${method}\n${JSON.stringify(args)}`;
      const hit = kept.get(key);
      if (hit !== undefined && now() - hit.at < ttlMs) return hit.answer as Promise<T>;
      const last = hit?.last;
      const quick = last !== undefined && now() - (hit as Kept).at < staleMs;
      // The entry this call owns. A late answer only touches the store while it is still this one,
      // so a slow failure cannot evict, and a slow success cannot overwrite, a newer answer.
      const mine: { entry?: Kept } = {};
      const answer = port.view<T>(contract, method, args).then(
        (value) => {
          if (kept.get(key) === mine.entry) kept.set(key, { at: now(), answer: Promise.resolve(value), last: { value } });
          return value;
        },
        (error: unknown) => {
          const current = kept.get(key) === mine.entry;
          if (last === undefined) {
            if (current) kept.delete(key);
            throw error;
          }
          // Asked again by the next reader; served from what was last seen until then.
          if (current) kept.set(key, { at: (hit as Kept).at, answer: Promise.resolve(last.value), last });
          return last.value as T;
        },
      );
      mine.entry = { at: now(), answer: quick ? Promise.resolve(last.value) : answer, last };
      kept.set(key, mine.entry);
      return mine.entry.answer as Promise<T>;
    },
  };
}

/** One store per RPC setting, shared by every request this server process renders. */
const PAGE_STORES = SHARED.pages;

/** The port a server-rendered page reads through: {@link chainClient} behind {@link cached}. */
export function pageChain(rpcUrl: string, fetchImpl: Fetch = globalThis.fetch): ChainPort {
  let kept = PAGE_STORES.get(rpcUrl);
  if (kept === undefined) {
    kept = new Map();
    PAGE_STORES.set(rpcUrl, kept);
  }
  return cached(chainClient(rpcUrl, fetchImpl), PAGE_VIEW_TTL_MS, kept);
}

/**
 * The latest final block height. Pages that offer `refund_expired` need it: a deadline is a height,
 * not a time, so "has this job expired" cannot be answered from the clock.
 */
export function blockHeight(rpcUrl: string, fetchImpl: Fetch = globalThis.fetch): Promise<number> {
  return firstAnswer(endpoints(rpcUrl), 0, "block", async (url) => {
    const reply = (await post(url, fetchImpl, "block", { finality: "final" })) as {
      result?: { header?: { height?: number } };
    };
    const height = reply.result?.header?.height;
    if (typeof height !== "number") throw new Error("the RPC returned no block height");
    return height;
  });
}

/** The error message a view threw, reduced to the contract's own code when it carries one. */
export function errorCode(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error);
  return /\b(E_[A-Z0-9_]+)\b/.exec(message)?.[1] ?? message;
}

/**
 * Reads back what a signed call just created, asking again while the answer is still empty.
 *
 * A write and a read do not see the same chain at the same moment. The signer broadcasts with
 * `broadcast_tx_commit`, which returns once the transaction has **executed**; a view call asks for
 * **final** state, which trails execution by a block or two. So a single read-back misses what was
 * just made, and the page says it is not there — observed on a live sandbox, where the wizard
 * reported "the chain has no listing for this account yet" about a listing that was already on
 * chain and about to be screened.
 *
 * Retrying is the honest fix: nothing is assumed about what the write did, the chain is simply
 * asked again until it agrees or the attempts run out. An error is returned at once — only
 * emptiness is worth waiting through.
 */
export async function settled<T>(
  read: () => Promise<{ ok: T | null } | { error: string }>,
  attempts = 8,
  waitMs = 750,
  sleep: (ms: number) => Promise<void> = (ms) =>
    new Promise((resolve) => setTimeout(resolve, ms)),
): Promise<{ ok: T | null } | { error: string }> {
  let last: { ok: T | null } | { error: string } = { ok: null };
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    if (attempt > 0) await sleep(waitMs);
    last = await read();
    if ("error" in last || last.ok !== null) return last;
  }
  return last;
}
