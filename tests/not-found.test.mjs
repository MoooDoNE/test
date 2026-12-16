import { test } from "node:test";
import assert from "node:assert/strict";
import { fetchPage } from "./helpers.mjs";

test("存在しないパスにはリンク付きの404ページが返る", async () => {
  const { status, html } = await fetchPage("/missing/page");
  assert.equal(status, 404);
  assert.match(html, /<html\s+lang="ja"/);
  assert.match(html, /<a\s+href="\/index\.html">トップへ戻る<\/a>/);
  assert.match(html, /<a\s+href="\/quiz\.html">クイズ<\/a>/);
});
