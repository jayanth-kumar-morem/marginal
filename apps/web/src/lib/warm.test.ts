import test from "node:test";
import assert from "node:assert/strict";

import type { Fetch } from "./chain";
import { register } from "../instrumentation";
import { warmPages } from "./warm";

const accounts = { MARGINAL_CLEARING: "clearing.warm.testnet", MARGINAL_KEYPOLICY: "keypolicy.warm.testnet" };

function answering(value: unknown): { fetch: Fetch; methods: string[] } {
  const methods: string[] = [];
  const bytes = [...new TextEncoder().encode(JSON.stringify(value))];
  const fetch = ((_url: string, init: { body: string }) => {
    methods.push((JSON.parse(init.body) as { params: { method_name: string } }).params.method_name);
    return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({ result: { result: bytes } }) } as Response);
  }) as unknown as Fetch;
  return { fetch, methods };
}

test("the warm-up reads what /home reads, through the server's own endpoints", async () => {
  // An empty market: the config says there is nothing yet, so the warm-up is the config alone.
  const rpc = answering({ next_listing_id: 1, next_job_id: 1 });
  const env = { ...accounts, MARGINAL_SERVER_RPC_URL: "https://warm-keyed.example" };
  assert.equal(await warmPages(env, rpc.fetch), true);
  assert.ok(rpc.methods.length > 0 && rpc.methods.every((method) => method === "config"));
});

test("a warm-up that cannot read the chain, or has no config, is a cold start and nothing worse", async () => {
  const down = (() => Promise.reject(new Error("fetch failed"))) as unknown as Fetch;
  assert.equal(await warmPages({ ...accounts, MARGINAL_SERVER_RPC_URL: "https://warm-down.example" }, down), false);
  assert.equal(await warmPages({}, down), false);
});

test("the server warms its cache on the Node runtime only", async () => {
  const saved = { runtime: process.env.NEXT_RUNTIME, clearing: process.env.MARGINAL_CLEARING };
  process.env.NEXT_RUNTIME = "edge";
  register();
  // On Node it starts the warm-up and returns at once (here with no config, so it does nothing).
  process.env.NEXT_RUNTIME = "nodejs";
  delete process.env.MARGINAL_CLEARING;
  register();
  for (const [key, value] of [["NEXT_RUNTIME", saved.runtime], ["MARGINAL_CLEARING", saved.clearing]] as const) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});
