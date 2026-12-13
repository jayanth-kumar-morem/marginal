/**
 * The invite-code gate (E20.3).
 *
 * The landing page is public. Everything behind it (the market, the checks, the proofs) needs an
 * access code, which is handed out one per person or outlet, so one can be revoked without
 * touching the others. A visitor who enters a valid code gets a signed cookie naming the code's
 * label and an expiry. Revoking a code invalidates every cookie issued under it, because a cookie is
 * accepted only while its label is still configured.
 *
 * This is an access gate, not an identity system: the wallet stays the only identity the contracts
 * see, and the server still holds no key that acts for anyone.
 *
 * Everything here uses WebCrypto only, so the same code runs in the edge middleware and in the
 * Node route handler.
 */

/** The cookie that carries a visitor's pass. */
export const ACCESS_COOKIE = "marginal.access";

/** How long a pass lasts: 30 days. */
export const ACCESS_TTL_SECONDS = 30 * 24 * 60 * 60;

/** The shortest secret the gate accepts: 32 characters, so a weak one cannot be configured. */
export const MIN_SECRET_LENGTH = 32;

/**
 * How this deployment is gated.
 * - `open`: no gate (a sandbox, or a deployment that chose `MARGINAL_ACCESS=open`).
 * - `gated`: codes and a secret are configured.
 * - `closed`: the gate is on but not configured, so nobody gets in. Failing closed is deliberate:
 *   a deployment that forgot its codes must not fall open.
 */
export type AccessSettings =
  | { readonly mode: "open" }
  | { readonly mode: "closed"; readonly reason: string }
  | {
      readonly mode: "gated";
      /** label → code */
      readonly codes: ReadonlyMap<string, string>;
      readonly secret: string;
    };

const LABEL = /^[A-Za-z0-9_-]{1,40}$/;

/**
 * Parses `MARGINAL_ACCESS_CODES`: comma-separated `label:code` pairs, or bare codes, which get the
 * labels `code1`, `code2`, … by position.
 */
export function parseCodes(value: string | undefined): Map<string, string> | string {
  const codes = new Map<string, string>();
  const entries = (value ?? "")
    .split(",")
    .map((entry) => entry.trim())
    .filter((entry) => entry !== "");
  for (const [index, entry] of entries.entries()) {
    const colon = entry.indexOf(":");
    const label = colon === -1 ? `code${index + 1}` : entry.slice(0, colon).trim();
    const code = colon === -1 ? entry : entry.slice(colon + 1).trim();
    if (!LABEL.test(label)) return `access code label "${label}" must be 1-40 letters, digits, - or _`;
    if (code.length < 6) return `access code "${label}" is shorter than 6 characters`;
    if (codes.has(label)) return `access code label "${label}" appears twice`;
    codes.set(label, code);
  }
  return codes;
}

/** The gate's settings, from the environment. */
export function accessSettings(env: Record<string, string | undefined>): AccessSettings {
  if (env.MARGINAL_ACCESS === "open") return { mode: "open" };
  const codes = parseCodes(env.MARGINAL_ACCESS_CODES);
  if (typeof codes === "string") return { mode: "closed", reason: codes };
  if (codes.size === 0) return { mode: "closed", reason: "no access codes are configured" };
  const secret = env.MARGINAL_ACCESS_SECRET ?? "";
  if (secret.length < MIN_SECRET_LENGTH) {
    return {
      mode: "closed",
      reason: `MARGINAL_ACCESS_SECRET must be at least ${MIN_SECRET_LENGTH} characters`,
    };
  }
  return { mode: "gated", codes, secret };
}

const encoder = new TextEncoder();

async function sha256(text: string): Promise<Uint8Array> {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", encoder.encode(text)));
}

/** Byte equality that takes the same time wherever the first difference is. */
function sameBytes(a: Uint8Array, b: Uint8Array): boolean {
  let diff = a.length ^ b.length;
  for (let index = 0; index < a.length; index += 1) diff |= a[index]! ^ (b[index] ?? 0);
  return diff === 0;
}

/**
 * The label of the code a visitor typed, or null. Every configured code is compared, through its
 * hash, so neither the length nor the position of a match shows in the timing.
 */
export async function checkCode(typed: string, settings: AccessSettings): Promise<string | null> {
  if (settings.mode !== "gated") return null;
  const given = await sha256(typed.trim());
  let found: string | null = null;
  for (const [label, code] of settings.codes) {
    if (sameBytes(given, await sha256(code)) && found === null) found = label;
  }
  return found;
}

function hex(bytes: ArrayBuffer): string {
  return Array.from(new Uint8Array(bytes), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function sign(secret: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  return hex(await crypto.subtle.sign("HMAC", key, encoder.encode(message)));
}

/** A pass for `label`, valid until `now + ttl` (both in seconds): `label.expiry.hmac`. */
export async function issueToken(
  label: string,
  secret: string,
  now: number,
  ttl: number = ACCESS_TTL_SECONDS,
): Promise<string> {
  const body = `${label}.${now + ttl}`;
  return `${body}.${await sign(secret, body)}`;
}

/**
 * The label a pass was issued under, if the pass is well-formed, correctly signed, unexpired, and
 * its code is still configured. Otherwise null.
 */
export async function verifyToken(
  token: string | null | undefined,
  settings: AccessSettings,
  now: number,
): Promise<string | null> {
  if (settings.mode !== "gated" || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [label, expiry, mac] = parts as [string, string, string];
  if (!settings.codes.has(label) || !/^\d+$/.test(expiry) || Number(expiry) <= now) return null;
  const expected = await sign(settings.secret, `${label}.${expiry}`);
  return sameBytes(encoder.encode(mac), encoder.encode(expected)) ? label : null;
}

const PUBLIC_EXACT = new Set([
  "/",
  "/access",
  "/api/access",
  "/robots.txt",
  "/sitemap.xml",
  "/manifest.webmanifest",
  "/icon.svg",
  "/favicon.ico",
]);

const PUBLIC_PREFIXES = ["/_next/", "/images/", "/opengraph-image", "/twitter-image"];

/** Paths anyone may open: the landing page, the access page, and the assets they need. */
export function isPublicPath(pathname: string): boolean {
  return PUBLIC_EXACT.has(pathname) || PUBLIC_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

/**
 * Where to send a visitor after the access page: a path on this site, or `/home`. Anything that
 * could leave the site (`//evil.example`, `https://…`, `/\evil`) is refused.
 */
export function safeNext(next: string | null | undefined): string {
  if (typeof next !== "string" || !next.startsWith("/") || next.startsWith("//") || next.includes("\\")) {
    return "/home";
  }
  return next === "/access" || next.startsWith("/access?") ? "/home" : next;
}

/** What the gate does with one request. */
export type GateDecision =
  | { readonly action: "pass" }
  | { readonly action: "redirect"; readonly to: string }
  | { readonly action: "unauthorized" };

/**
 * The gate itself. Public paths and an open deployment pass. A valid pass passes. Otherwise an
 * API call is refused with a 401 and a page is sent to the access page, remembering where it was
 * going.
 */
export async function gate(
  pathname: string,
  search: string,
  token: string | null | undefined,
  settings: AccessSettings,
  now: number,
): Promise<GateDecision> {
  if (settings.mode === "open" || isPublicPath(pathname)) return { action: "pass" };
  if ((await verifyToken(token, settings, now)) !== null) return { action: "pass" };
  if (pathname.startsWith("/api/")) return { action: "unauthorized" };
  return { action: "redirect", to: `/access?next=${encodeURIComponent(pathname + search)}` };
}

/** The `Set-Cookie` value of a pass: HTTP-only, same-site, and Secure unless on plain http. */
export function accessCookie(token: string, secure: boolean, maxAge: number = ACCESS_TTL_SECONDS): string {
  return `${ACCESS_COOKIE}=${token}; Path=/; Max-Age=${maxAge}; HttpOnly; SameSite=Lax${secure ? "; Secure" : ""}`;
}

/** How long a wrong code waits before it is answered, to slow down guessing. */
export const FAIL_DELAY_MS = 600;

/** What the access route needs from its surroundings, so a test can supply them. */
export interface AccessDeps {
  readonly settings: AccessSettings;
  readonly now: number;
  readonly sleep: (ms: number) => Promise<void>;
}

/**
 * `POST /api/access` takes `{code, next}` and answers `{next}` with a pass cookie, or an error a
 * person can read. `DELETE` signs the visitor out.
 */
export async function handleAccess(request: Request, deps: AccessDeps): Promise<Response> {
  const secure = new URL(request.url).protocol === "https:";
  if (request.method === "DELETE") {
    return Response.json({ ok: true }, { headers: { "set-cookie": accessCookie("", secure, 0) } });
  }
  let body: { code?: unknown; next?: unknown };
  try {
    body = (await request.json()) as { code?: unknown; next?: unknown };
  } catch {
    return Response.json({ error: "Send a code." }, { status: 400 });
  }
  const next = safeNext(typeof body.next === "string" ? body.next : null);
  const { settings } = deps;
  if (settings.mode === "open") return Response.json({ next });
  if (settings.mode === "closed") {
    return Response.json(
      { error: "Access isn't set up on this site yet. Please try again later." },
      { status: 503 },
    );
  }
  const label = typeof body.code === "string" ? await checkCode(body.code, settings) : null;
  if (label === null) {
    await deps.sleep(FAIL_DELAY_MS);
    return Response.json(
      { error: "That code didn't work. Check it and try again." },
      { status: 401 },
    );
  }
  const token = await issueToken(label, settings.secret, deps.now);
  return Response.json({ next }, { headers: { "set-cookie": accessCookie(token, secure) } });
}

/** Seconds since the epoch. */
export function nowSeconds(): number {
  return Math.floor(Date.now() / 1000);
}
