// サーバーが立ち上がっていて、トップのページが返ることだけを確かめる
import { test } from "node:test";
import assert from "node:assert/strict";
import { fetchPage } from "./helpers.mjs";

test("トップのページが返る", async () => {
  const { status, html } = await fetchPage("/");
  assert.equal(status, 200);
  assert.match(html, /<title>[^<]+<\/title>/);
});
