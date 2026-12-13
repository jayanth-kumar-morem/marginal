import assert from "node:assert/strict";
import { test } from "node:test";

import { DELETE, POST } from "./route";

process.env.MARGINAL_ACCESS_CODES = "press:sunrise-42";
process.env.MARGINAL_ACCESS_SECRET = "s".repeat(32);

const url = "https://marginal.example/api/access";

test("the route issues a pass for a good code and waits on a wrong one", async () => {
  const good = await POST(new Request(url, { method: "POST", body: JSON.stringify({ code: "sunrise-42" }) }));
  assert.equal(good.status, 200);
  assert.match(good.headers.get("set-cookie") ?? "", /^marginal\.access=press\./);
  const started = Date.now();
  const wrong = await POST(new Request(url, { method: "POST", body: JSON.stringify({ code: "nope-nope" }) }));
  assert.equal(wrong.status, 401);
  assert.ok(Date.now() - started >= 500);
});

test("the route signs a visitor out", async () => {
  const out = await DELETE(new Request(url, { method: "DELETE" }));
  assert.match(out.headers.get("set-cookie") ?? "", /Max-Age=0/);
});
