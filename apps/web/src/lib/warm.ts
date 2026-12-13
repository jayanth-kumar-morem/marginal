/**
 * Filling the page cache when the server starts.
 *
 * Render's free plan puts the web service to sleep after a quiet spell, and the memory {@link
 * pageChain} keeps answers in goes with it. Whoever wakes it would otherwise wait for `/home`'s
 * hundred views. So the server asks for them itself as it boots: a visitor who arrives during the
 * warm-up shares the calls already in flight, and one who arrives after it gets kept answers.
 *
 * It reads its settings from the environment alone, never the manifest file: `instrumentation.ts`
 * imports it, and Next compiles that for the edge runtime too, where there is no filesystem.
 */
import { pageChain, type Fetch } from "./chain";
import { configFrom, serverRpc } from "./config";
import { loadOverview } from "./overview";

/** Reads what `/home`, `/listings` and `/jobs` read. Never throws: a failed warm-up is a cold page. */
export function warmPages(
  env: Record<string, string | undefined> = process.env,
  fetchImpl: Fetch = globalThis.fetch,
): Promise<boolean> {
  try {
    const config = configFrom(env);
    return loadOverview(pageChain(serverRpc(env, config), fetchImpl), config.clearing).then(
      () => true,
      () => false,
    );
  } catch {
    return Promise.resolve(false);
  }
}
