import { test } from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { fetchPage, loadScript } from "./helpers.mjs";

test("カウンターの上下限", async () => {
  const counter = await loadScript("/counter.js");
  assert.equal(counter.increment(98), 99);
  assert.equal(counter.increment(99), 99);
  assert.equal(counter.decrement(0), 0);
});

test("ページのボタンは上下限で無効になる", async () => {
  const { status, html } = await fetchPage("/counter.html");
  assert.equal(status, 200);
  assert.match(html, /<button\b[^>]*id="inc"[^>]*>\s*\+1\s*<\/button>/);
  const inlineScript = html.match(/<script>\s*([\s\S]*?)<\/script>/);
  assert.ok(inlineScript);

  const elements = Object.fromEntries(["count", "inc", "dec", "reset"].map(id => [id, {
    disabled: false,
    textContent: "",
    addEventListener(event, handler) { this[`${event}Handler`] = handler; },
    click() { if (!this.disabled) this.clickHandler(); },
  }]));
  const context = await loadScript("/counter.js", {
    document: { getElementById: id => elements[id] },
  });
  vm.runInContext(inlineScript[1], context);
  assert.equal(elements.count.textContent, "0");
  assert.equal(elements.dec.disabled, true);
  elements.dec.click();
  assert.equal(elements.count.textContent, "0");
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
