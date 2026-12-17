import { test } from "node:test";
import assert from "node:assert/strict";
import { fetchPage, loadScript } from "./helpers.mjs";

test("サーバーから時計のスクリプトを取得する", async () => {
  const { status, html } = await fetchPage("/clock.js");
  assert.equal(status, 200);
  assert.match(html, /function formatDate/);
});

test("日付を日本語の曜日付きで表示する", async () => {
  const { formatDate } = await loadScript("/clock.js");
  const weekdays = ["日", "月", "火", "水", "木", "金", "土"];
  for (let day = 0; day < weekdays.length; day++) {
    assert.equal(formatDate(new Date(2026, 10, 22 + day)), `2026/11/${22 + day}(${weekdays[day]})`);
  }
  assert.equal(formatDate(new Date(2026, 0, 2)), "2026/1/2(金)");
});

test("時刻を 12 時間制と 24 時間制で表示する", async () => {
  const { formatTime } = await loadScript("/clock.js");
  assert.equal(formatTime(new Date(2026, 0, 1, 0, 5, 3), false), "午前 12:05:03");
  assert.equal(formatTime(new Date(2026, 0, 1, 9, 5, 3), true), "09:05:03");
  assert.equal(formatTime(new Date(2026, 0, 1, 12, 5, 3), false), "午後 12:05:03");
  assert.equal(formatTime(new Date(2026, 0, 1, 23, 5, 3), false), "午後 11:05:03");
});
