import { test } from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { fetchPage, loadScript } from "./helpers.mjs";

test("increment は 99 を上限にする", async () => {
  const { increment } = await loadScript("/counter.js");
  assert.equal(increment(98), 99);
  assert.equal(increment(99), 99);
});

test("99 では +1 が無効になり、減らすと再び有効になる", async () => {
  const { status, html } = await fetchPage("/counter.html");
  assert.equal(status, 200);
  assert.match(html, /<button\b[^>]*\bid="inc"[^>]*>\s*\+1\s*<\/button>/);
  const script = html.match(/<script>\s*([\s\S]*?)<\/script>/);
  assert.ok(script);

  const elements = Object.fromEntries(["count", "inc", "dec", "reset"].map(id => [id, {
    disabled: false,
    addEventListener(event, handler) { this.handler = handler; },
    click() { if (!this.disabled) this.handler(); },
  }]));
  const context = await loadScript("/counter.js", {
    document: { getElementById: id => elements[id] },
  });
  vm.runInContext(script[1], context);
  assert.equal(elements.dec.disabled, true);
  for (let i = 0; i < 99; i++) elements.inc.click();
  assert.equal(elements.count.textContent, "99");
  assert.equal(elements.inc.disabled, true);
  elements.inc.click();
  assert.equal(elements.count.textContent, "99");
  elements.dec.click();
  assert.equal(elements.count.textContent, "98");
  assert.equal(elements.inc.disabled, false);
  elements.reset.click();
  assert.equal(elements.count.textContent, "0");
  assert.equal(elements.dec.disabled, true);
});
