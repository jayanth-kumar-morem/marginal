import assert from "node:assert/strict";
import { test } from "node:test";

import {
  ACCESS_COOKIE,
  ACCESS_TTL_SECONDS,
  accessCookie,
  accessSettings,
  checkCode,
  FAIL_DELAY_MS,
  gate,
  handleAccess,
  isPublicPath,
  issueToken,
  nowSeconds,
  parseCodes,
  safeNext,
  verifyToken,
  type AccessSettings,
} from "./access";

const SECRET = "s".repeat(32);
const NOW = 1_800_000_000;

function gated(codes = "press:sunrise-42,partner:blue-otter"): AccessSettings {
  const settings = accessSettings({ MARGINAL_ACCESS_CODES: codes, MARGINAL_ACCESS_SECRET: SECRET });
  assert.equal(settings.mode, "gated");
  return settings;
}

test("codes parse as label:code pairs, or bare codes labelled by position", () => {
  assert.deepEqual([...(parseCodes("press:sunrise-42, ,partner : blue-otter") as Map<string, string>)], [
    ["press", "sunrise-42"],
    ["partner", "blue-otter"],
  ]);
  assert.deepEqual([...(parseCodes("alpha-one,bravo-two") as Map<string, string>)], [
    ["code1", "alpha-one"],
    ["code2", "bravo-two"],
  ]);
  assert.equal((parseCodes(undefined) as Map<string, string>).size, 0);
});

test("a bad code list is refused with a reason", () => {
  assert.match(parseCodes("bad label:sunrise-42") as string, /label "bad label"/);
  assert.match(parseCodes("press:short") as string, /shorter than 6/);
  assert.match(parseCodes("press:sunrise-42,press:other-code") as string, /appears twice/);
});

test("the gate is open only when asked, and fails closed when misconfigured", () => {
  assert.deepEqual(accessSettings({ MARGINAL_ACCESS: "open" }), { mode: "open" });
  assert.deepEqual(accessSettings({}), { mode: "closed", reason: "no access codes are configured" });
  assert.equal(accessSettings({ MARGINAL_ACCESS_CODES: "x:y" }).mode, "closed");
  const weak = accessSettings({ MARGINAL_ACCESS_CODES: "press:sunrise-42", MARGINAL_ACCESS_SECRET: "short" });
  assert.equal(weak.mode, "closed");
  assert.match((weak as { reason: string }).reason, /at least 32/);
  const missing = accessSettings({ MARGINAL_ACCESS_CODES: "press:sunrise-42" });
  assert.equal(missing.mode, "closed");
  assert.equal(gated().mode, "gated");
});

test("a typed code maps to its label, trimmed; a wrong one to null", async () => {
  const settings = gated();
  assert.equal(await checkCode(" blue-otter ", settings), "partner");
  assert.equal(await checkCode("sunrise-42", settings), "press");
  assert.equal(await checkCode("sunrise-43", settings), null);
  assert.equal(await checkCode("", settings), null);
  assert.equal(await checkCode("sunrise-42", { mode: "open" }), null);
  // Two labels sharing one code: the first configured wins.
  assert.equal(await checkCode("shared-code", gated("first:shared-code,second:shared-code")), "first");
});

test("a pass verifies until it expires, and only for a configured label", async () => {
  const settings = gated();
  const token = await issueToken("press", SECRET, NOW);
  assert.equal(token.split(".")[1], String(NOW + ACCESS_TTL_SECONDS));
  assert.equal(await verifyToken(token, settings, NOW), "press");
  assert.equal(await verifyToken(token, settings, NOW + ACCESS_TTL_SECONDS), null);
  // Revoking the code revokes the pass.
  assert.equal(await verifyToken(token, gated("partner:blue-otter"), NOW), null);
  assert.equal(await verifyToken(token, { mode: "open" }, NOW), null);
});

test("a tampered or malformed pass is refused", async () => {
  const settings = gated();
  const token = await issueToken("press", SECRET, NOW);
  const [label, expiry, mac] = token.split(".") as [string, string, string];
  assert.equal(await verifyToken(undefined, settings, NOW), null);
  assert.equal(await verifyToken("a.b", settings, NOW), null);
  assert.equal(await verifyToken(`${label}.x${expiry}.${mac}`, settings, NOW), null);
  assert.equal(await verifyToken(`${label}.${Number(expiry) + 1}.${mac}`, settings, NOW), null);
  assert.equal(await verifyToken(`partner.${expiry}.${mac}`, settings, NOW), null);
  assert.equal(await verifyToken(`${label}.${expiry}.${mac.slice(1)}`, settings, NOW), null);
  assert.equal(await verifyToken(`${label}.${expiry}.${mac}00`, settings, NOW), null);
  assert.equal(await verifyToken(await issueToken("press", "t".repeat(32), NOW), settings, NOW), null);
});

test("public paths are the landing page, the access page and assets", () => {
  for (const path of ["/", "/access", "/api/access", "/robots.txt", "/_next/static/x.js", "/images/hero.webp", "/opengraph-image"]) {
    assert.equal(isPublicPath(path), true, path);
  }
  for (const path of ["/home", "/listings", "/api/replay/1", "/accessible", "/jobs/3"]) {
    assert.equal(isPublicPath(path), false, path);
  }
});

test("next only ever points back into this site", () => {
  assert.equal(safeNext("/listings?x=1"), "/listings?x=1");
  assert.equal(safeNext(null), "/home");
  assert.equal(safeNext(undefined), "/home");
  assert.equal(safeNext("https://evil.example"), "/home");
  assert.equal(safeNext("//evil.example"), "/home");
  assert.equal(safeNext("/\\evil.example"), "/home");
  assert.equal(safeNext("/access"), "/home");
  assert.equal(safeNext("/access?next=/x"), "/home");
});

test("the gate passes, redirects or refuses", async () => {
  const settings = gated();
  const token = await issueToken("press", SECRET, NOW);
  assert.deepEqual(await gate("/listings", "", null, { mode: "open" }, NOW), { action: "pass" });
  assert.deepEqual(await gate("/", "", null, settings, NOW), { action: "pass" });
  assert.deepEqual(await gate("/listings", "", token, settings, NOW), { action: "pass" });
  assert.deepEqual(await gate("/listings", "?tour=seller", null, settings, NOW), {
    action: "redirect",
    to: "/access?next=%2Flistings%3Ftour%3Dseller",
  });
  assert.deepEqual(await gate("/api/replay/1", "", "junk", settings, NOW), { action: "unauthorized" });
  const closed: AccessSettings = { mode: "closed", reason: "x" };
  assert.deepEqual(await gate("/home", "", token, closed, NOW), { action: "redirect", to: "/access?next=%2Fhome" });
});

test("the pass cookie is HTTP-only and same-site, and Secure over https", () => {
  assert.equal(accessCookie("t", true), `${ACCESS_COOKIE}=t; Path=/; Max-Age=${ACCESS_TTL_SECONDS}; HttpOnly; SameSite=Lax; Secure`);
  assert.equal(accessCookie("", false, 0), `${ACCESS_COOKIE}=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax`);
});

function post(body: unknown, url = "https://marginal.example/api/access"): Request {
  return new Request(url, { method: "POST", body: typeof body === "string" ? body : JSON.stringify(body) });
}

test("the access route sets a pass for a good code", async () => {
  const settings = gated();
  const slept: number[] = [];
  const deps = { settings, now: NOW, sleep: async (ms: number) => void slept.push(ms) };
  const response = await handleAccess(post({ code: "sunrise-42", next: "/jobs/3" }), deps);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { next: "/jobs/3" });
  const cookie = response.headers.get("set-cookie") ?? "";
  assert.match(cookie, /; Secure$/);
  const token = cookie.split(";")[0]!.split("=")[1];
  assert.equal(await verifyToken(token, settings, NOW), "press");
  assert.deepEqual(slept, []);

  const local = await handleAccess(post({ code: "sunrise-42" }, "http://localhost:3100/api/access"), deps);
  assert.doesNotMatch(local.headers.get("set-cookie") ?? "", /Secure/);
  assert.deepEqual(await local.json(), { next: "/home" });
});

test("the access route slows down and refuses a wrong code", async () => {
  const slept: number[] = [];
  const deps = { settings: gated(), now: NOW, sleep: async (ms: number) => void slept.push(ms) };
  const wrong = await handleAccess(post({ code: "nope-nope" }), deps);
  assert.equal(wrong.status, 401);
  assert.match(((await wrong.json()) as { error: string }).error, /didn't work/);
  const missing = await handleAccess(post({ next: "/x" }), deps);
  assert.equal(missing.status, 401);
  assert.deepEqual(slept, [FAIL_DELAY_MS, FAIL_DELAY_MS]);
  assert.equal(wrong.headers.get("set-cookie"), null);
});

test("the access route answers an open or closed site, bad JSON, and sign-out", async () => {
  const sleep = async (): Promise<void> => undefined;
  const open = await handleAccess(post({ code: "x", next: "/rooms" }), { settings: { mode: "open" }, now: NOW, sleep });
  assert.deepEqual(await open.json(), { next: "/rooms" });
  const closed = await handleAccess(post({ code: "x" }), { settings: { mode: "closed", reason: "r" }, now: NOW, sleep });
  assert.equal(closed.status, 503);
  const bad = await handleAccess(post("{not json"), { settings: gated(), now: NOW, sleep });
  assert.equal(bad.status, 400);
  const out = await handleAccess(
    new Request("https://marginal.example/api/access", { method: "DELETE" }),
    { settings: gated(), now: NOW, sleep },
  );
  assert.match(out.headers.get("set-cookie") ?? "", /Max-Age=0/);
});

test("nowSeconds is whole seconds of the wall clock", () => {
  const before = Math.floor(Date.now() / 1000);
  const now = nowSeconds();
  assert.ok(Number.isInteger(now) && now >= before && now <= before + 1);
});
