import { test } from "node:test";
import assert from "node:assert/strict";
import { fetchPage, loadScript } from "./helpers.mjs";

test("メモの日時を表示する", async () => {
  const page = await fetchPage("/");
  assert.equal(page.status, 200);
  const { formatDate } = await loadScript("/notes.js");
  assert.equal(formatDate("2024-02-03T04:05:00"), "2024-02-03 04:05");
  assert.equal(formatDate("日時として読めない値"), "日時不明");
  assert.equal(formatDate(""), "日時不明");
});
