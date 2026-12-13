import { warmPages } from "./lib/warm";

/**
 * Next calls `register` once as the server starts. On the Node runtime it warms the page cache
 * (`lib/warm.ts`) without waiting for it, so the server is ready to answer at once.
 */
export function register(): void {
  if (process.env.NEXT_RUNTIME === "nodejs") void warmPages();
}
