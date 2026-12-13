/**
 * The web app's build (SDD §3.23; E13.1).
 *
 * Two things here are load-bearing. The **headers** are T31's answer to a browser compromise: a
 * strict CSP with no third-party script, because this page holds a seller's plaintext before it is
 * sealed. And `transpilePackages` covers the workspace packages, which ship TypeScript sources
 * rather than a build.
 *
 * `@marginal/core-wasm` loads `core.wasm` with `node:fs` at module scope, so it is a **server-only**
 * dependency: it is listed in `serverExternalPackages` and imported only from route handlers.
 */
import { readFileSync } from "node:fs";

import type { NextConfig } from "next";

import { endpoints } from "./src/lib/chain";
import { walletSources } from "./src/lib/wallets";

/** The deploy manifest's fields this file needs, or nothing if there is none to read. */
function manifest(): { rpc?: string[]; network?: string } {
  const path = process.env.MARGINAL_MANIFEST;
  if (path === undefined) return {};
  try {
    return JSON.parse(readFileSync(path, "utf8")) as { rpc?: string[]; network?: string };
  } catch {
    // A manifest that cannot be read is not a reason to refuse to start: the defaults below are
    // testnet's, and a deployment that wants others sets MARGINAL_RPC_URL and MARGINAL_NETWORK.
    return {};
  }
}

/**
 * Where the browser may talk: its own origin, the chain RPC this deployment uses, and the wallets
 * `src/lib/wallets.ts` offers on its network. Pages read the chain from the client as well as the
 * server, so the CSP has to name the same endpoint `src/lib/config.ts` resolves — which means
 * reading the deploy manifest here too, since that is where a sandbox's ephemeral port lives.
 */
const read = manifest();
// `MARGINAL_RPC_URL` may list several endpoints separated by commas (`lib/chain.ts`); a CSP
// separates sources with spaces, so each one is named on its own.
const rpc = endpoints(process.env.MARGINAL_RPC_URL ?? read.rpc?.[0] ?? "https://test.rpc.fastnear.com").join(" ");
const network = process.env.MARGINAL_NETWORK ?? read.network ?? "testnet";
const wallets = walletSources(network);

const csp = [
  "default-src 'self'",
  // Next's runtime needs inline styles and, in dev, eval for fast refresh. 'wasm-unsafe-eval' lets
  // the browser compile WebAssembly (the Sell flow canonicalises and embeds a report in wasm) and
  // nothing else: JavaScript eval stays blocked in production.
  `script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'${process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  `img-src 'self' data: blob: ${wallets.img.join(" ")}`.trim(),
  `connect-src 'self' ${rpc} ${wallets.connect.join(" ")}`.trim(),
  "worker-src 'self' blob:",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ");

const nextConfig: NextConfig = {
  // `@marginal/sdk`'s crypto runs in the browser, so it is bundled. The verifier and the core
  // wasm are server-only and must stay **external**: `core.wasm` is loaded with `node:fs` relative
  // to its own file, which a bundle would move out from under it.
  transpilePackages: ["@marginal/sdk"],
  serverExternalPackages: ["@marginal/core-wasm", "@marginal/replay-ts"],
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
