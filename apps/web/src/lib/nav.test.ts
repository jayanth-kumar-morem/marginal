import assert from "node:assert/strict";
import { test } from "node:test";

import { isActive, NAV, pageTitleForPath } from "./nav";

test("an item is active on its own path and its children only", () => {
  assert.equal(isActive("/jobs", "/jobs"), true);
  assert.equal(isActive("/jobs/12", "/jobs"), true);
  assert.equal(isActive("/jobsx", "/jobs"), false);
});

test("every page is titled in the visitor's register", () => {
  assert.deepEqual(pageTitleForPath("plain", "/listings"), { title: "Reports for sale", section: "Explore" });
  assert.deepEqual(pageTitleForPath("technical", "/listings"), { title: "Listings", section: "Market" });
  assert.deepEqual(pageTitleForPath("plain", "/jobs/4"), { title: "Checks", section: "Explore" });
  assert.deepEqual(pageTitleForPath("plain", "/verify"), { title: "Check the math", section: "Trust" });
  assert.deepEqual(pageTitleForPath("plain", "/listing/3"), { title: "Report", section: "Explore" });
  assert.deepEqual(pageTitleForPath("technical", "/appraise/3"), { title: "Appraise", section: "Market" });
  assert.deepEqual(pageTitleForPath("plain", "/nowhere"), { title: "Marginal" });
});

test("the nav starts at home and keeps every destination once", () => {
  const hrefs = NAV.flatMap((group) => group.items.map((item) => item.href));
  assert.equal(hrefs[0], "/home");
  assert.equal(new Set(hrefs).size, hrefs.length);
});
