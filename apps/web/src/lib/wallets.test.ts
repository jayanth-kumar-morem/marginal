import assert from "node:assert/strict";
import { test } from "node:test";

import { walletFor, walletSources, walletsFor } from "./wallets";

test("MyNearWallet lives on each public network, and nowhere on a sandbox", () => {
  assert.equal(walletFor("mainnet"), "https://app.mynearwallet.com");
  assert.equal(walletFor("testnet"), "https://testnet.mynearwallet.com");
  assert.equal(walletFor("sandbox"), null);
});

test("every wallet is offered on a public network, browser wallets first", () => {
  assert.deepEqual(walletsFor("testnet"), [
    "my-near-wallet",
    "meteor-wallet",
    "hot-wallet",
    "intear-wallet",
    "nightly",
    "sender",
    "ledger",
  ]);
  assert.deepEqual(walletsFor("sandbox"), []);
});

test("the CSP sources cover every wallet that talks to the network", () => {
  const testnet = walletSources("testnet");
  assert.equal(testnet.connect[0], "https://testnet.mynearwallet.com");
  for (const origin of ["https://wallet.meteorwallet.app", "https://h4n.app", "wss://logout-bridge-service.intear.tech"]) {
    assert.ok(testnet.connect.includes(origin), origin);
  }
  assert.deepEqual(testnet.img, ["https://storage.herewallet.app"]);
  assert.equal(walletSources("mainnet").connect[0], "https://app.mynearwallet.com");
  assert.deepEqual(walletSources("sandbox"), { connect: [], img: [] });
});

test("a balance is the token's own ft_balance_of", async () => {
  const { tokenBalance } = await import("./wallets");
  const asked: unknown[] = [];
  const chain = {
    view: async <T,>(contract: string, method: string, args?: unknown): Promise<T> => {
      asked.push([contract, method, args]);
      return "2500000" as T;
    },
  };
  assert.equal(await tokenBalance(chain, "musdc.test", "fund-a.test"), "2500000");
  assert.deepEqual(asked, [["musdc.test", "ft_balance_of", { account_id: "fund-a.test" }]]);
});

test("an account's hue is stable and in range", async () => {
  const { accountHue } = await import("./wallets");
  assert.equal(accountHue("fund-a.testnet"), accountHue("fund-a.testnet"));
  assert.notEqual(accountHue("fund-a.testnet"), accountHue("fund-b.testnet"));
  assert.equal(accountHue(""), 0);
  for (const id of ["a", "asha.testnet", "x".repeat(64)]) assert.ok(accountHue(id) >= 0 && accountHue(id) < 360);
});
