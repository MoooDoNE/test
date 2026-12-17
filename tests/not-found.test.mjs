import { test } from "node:test";
import assert from "node:assert/strict";
import { fetchPage } from "./helpers.mjs";

test("存在しないページに日本語の404ページとリンクが返る", async () => {
  const { status, html } = await fetchPage("/missing/page");
  assert.equal(status, 404);
  assert.match(html, /<html\s+lang="ja"/);
  assert.match(html, /<a\s+href="\/index\.html">トップへ戻る<\/a>/);
  assert.match(html, /<a\s+href="\/quiz\.html">クイズへ<\/a>/);
});
