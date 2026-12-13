import assert from "node:assert/strict";
import { test } from "node:test";

import {
  otherMode,
  parseViewMode,
  pick,
  VIEW_COOKIE,
  viewCookie,
  viewModeFromHeader,
} from "./view-mode";

test("plain is the default, and only 'technical' turns it off", () => {
  assert.equal(parseViewMode(undefined), "plain");
  assert.equal(parseViewMode(null), "plain");
  assert.equal(parseViewMode(""), "plain");
  assert.equal(parseViewMode("Technical"), "plain");
  assert.equal(parseViewMode("technical"), "technical");
});

test("the mode is read out of a whole Cookie header", () => {
  assert.equal(viewModeFromHeader(null), "plain");
  assert.equal(viewModeFromHeader("a=1; b=2"), "plain");
  assert.equal(viewModeFromHeader(`a=1; ${VIEW_COOKIE}=technical; b=2`), "technical");
  assert.equal(viewModeFromHeader(`${VIEW_COOKIE}=plain`), "plain");
});

test("the cookie is path-wide, long-lived and same-site", () => {
  assert.equal(viewCookie("technical"), "marginal.view=technical; Path=/; Max-Age=31536000; SameSite=Lax");
});

test("the toggle flips, and pick follows the mode", () => {
  assert.equal(otherMode("plain"), "technical");
  assert.equal(otherMode("technical"), "plain");
  const worded = { plain: "Deletion receipt", technical: "Forget certificate" };
  assert.equal(pick("plain", worded), "Deletion receipt");
  assert.equal(pick("technical", worded), "Forget certificate");
});

test("a server component reads the mode from the request's cookie", async () => {
  const { currentMode } = await import("./view-mode.server");
  const jar = (value?: string) => async () => ({
    get: (name: string) => (name === VIEW_COOKIE && value !== undefined ? { value } : undefined),
  });
  assert.equal(await currentMode(jar("technical")), "technical");
  assert.equal(await currentMode(jar()), "plain");
});
