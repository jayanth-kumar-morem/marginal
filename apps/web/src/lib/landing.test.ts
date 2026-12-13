import assert from "node:assert/strict";
import { test } from "node:test";

import { AUDIENCES, FAQS, jargonIn, landingText, NAV, PERSONAS, STEPS, TRUST } from "./landing";

test("the landing page uses none of the banned words", () => {
  assert.deepEqual(jargonIn(landingText()), []);
});

test("the jargon check catches a banned word in any case", () => {
  assert.deepEqual(jargonIn(["Runs on a GPU", "fine"]), ["gpu"]);
  assert.deepEqual(jargonIn(["see SDD §3"]), ["§"]);
});

test("every in-page link points at a section that exists", () => {
  const sections = new Set(["paradox", "how", "who", "trust", "faq"]);
  for (const link of NAV) assert.ok(sections.has(link.href.slice(1)), link.href);
});

test("ids are unique within each list, and the three personas are the tours", () => {
  for (const list of [STEPS, AUDIENCES, TRUST]) {
    const ids = list.map((item) => item.id);
    assert.equal(new Set(ids).size, ids.length);
  }
  assert.deepEqual(PERSONAS.map((persona) => persona.id), ["seller", "fund-a", "fund-b"]);
  assert.ok(FAQS.length >= 6);
});

test("nothing that isn't built yet is presented as available today", () => {
  const next = AUDIENCES.filter((audience) => audience.when === "Next").map((audience) => audience.id);
  assert.deepEqual(next, ["data", "newsrooms"]);
});

test("every screenshot is a local image that exists, with alt text", async () => {
  const { SHOTS } = await import("./landing");
  const { existsSync } = await import("node:fs");
  const { fileURLToPath } = await import("node:url");
  const publicDir = fileURLToPath(new URL("../../public", import.meta.url));
  assert.equal(new Set(SHOTS.map((shot) => shot.id)).size, SHOTS.length);
  for (const shot of SHOTS) {
    assert.match(shot.src, /^\/images\//);
    assert.ok(existsSync(publicDir + shot.src), shot.src);
    assert.ok(shot.alt.length > 20);
  }
});
