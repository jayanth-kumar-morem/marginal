import assert from "node:assert/strict";
import { test } from "node:test";

import { NextRequest } from "next/server";

import { issueToken, nowSeconds } from "./lib/access";
import { config, middleware } from "./middleware";

const SECRET = "s".repeat(32);
process.env.MARGINAL_ACCESS_CODES = "press:sunrise-42";
process.env.MARGINAL_ACCESS_SECRET = SECRET;

function request(path: string, cookie?: string): NextRequest {
  return new NextRequest(`https://marginal.example${path}`, {
    headers: cookie === undefined ? {} : { cookie: `marginal.access=${cookie}` },
  });
}

test("the landing page is public", async () => {
  const response = await middleware(request("/"));
  assert.equal(response.headers.get("x-middleware-next"), "1");
});

test("a page without a pass goes to the access page, remembering where it was going", async () => {
  const response = await middleware(request("/jobs/3?tour=fund-a"));
  assert.equal(response.status, 307);
  assert.equal(response.headers.get("location"), "https://marginal.example/access?next=%2Fjobs%2F3%3Ftour%3Dfund-a");
});

test("an API call without a pass is refused", async () => {
  const response = await middleware(request("/api/replay/1"));
  assert.equal(response.status, 401);
});

test("a valid pass lets the visitor through", async () => {
  const token = await issueToken("press", SECRET, nowSeconds());
  const response = await middleware(request("/listings", token));
  assert.equal(response.headers.get("x-middleware-next"), "1");
});

test("the matcher skips Next's assets and files with extensions", () => {
  const pattern = new RegExp(`^${config.matcher[0]!}$`);
  assert.equal(pattern.test("/listings"), true);
  assert.equal(pattern.test("/_next/static/chunk.js"), false);
  assert.equal(pattern.test("/images/hero.webp"), false);
});
