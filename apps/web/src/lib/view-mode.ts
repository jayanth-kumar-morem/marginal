/**
 * Plain or Technical (E20.5).
 *
 * Every page has two readers: someone who wants to know what happened, and someone who wants to
 * check how. Plain mode is the default and speaks in outcomes ("Deal", "Full refund", "Deletion
 * receipt"). Technical mode adds the protocol's own words, hashes and units.
 *
 * The choice lives in a cookie rather than `localStorage`, so the server renders the right copy on
 * the first paint and nothing flashes.
 */

export type ViewMode = "plain" | "technical";

/** The cookie that carries the choice. */
export const VIEW_COOKIE = "marginal.view";

/** One string, in both registers. */
export interface Worded<T = string> {
  readonly plain: T;
  readonly technical: T;
}

/** The mode a cookie value names. Anything but "technical" is plain, which is the default. */
export function parseViewMode(value: string | null | undefined): ViewMode {
  return value === "technical" ? "technical" : "plain";
}

/** The mode from a whole `Cookie` header, as a route handler or middleware sees it. */
export function viewModeFromHeader(header: string | null | undefined): ViewMode {
  for (const part of (header ?? "").split(";")) {
    const [name, value] = part.trim().split("=");
    if (name === VIEW_COOKIE) return parseViewMode(value);
  }
  return "plain";
}

/** The `document.cookie` assignment that stores a mode for a year. */
export function viewCookie(mode: ViewMode): string {
  return `${VIEW_COOKIE}=${mode}; Path=/; Max-Age=31536000; SameSite=Lax`;
}

/** The other mode: what the toggle switches to. */
export function otherMode(mode: ViewMode): ViewMode {
  return mode === "plain" ? "technical" : "plain";
}

/** The wording for a mode. */
export function pick<T>(mode: ViewMode, worded: Worded<T>): T {
  return mode === "technical" ? worded.technical : worded.plain;
}
