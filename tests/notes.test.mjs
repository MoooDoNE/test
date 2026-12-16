import assert from "node:assert/strict";
import test from "node:test";
import { loadScript } from "./helpers.mjs";

test("formatDate formats valid dates and handles invalid dates", async () => {
  const { formatDate } = await loadScript("/notes.js");
  const date = new Date(2024, 0, 2, 3, 4);
  assert.equal(formatDate(date.toISOString()), "2024-01-02 03:04");
  assert.equal(formatDate("not a date"), "日時不明");
  assert.equal(formatDate(""), "日時不明");
});
