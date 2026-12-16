import test from "node:test";
import assert from "node:assert/strict";
import { loadScript } from "./helpers.mjs";

test("formatDate returns the fixed format for every weekday", async () => {
  const { formatDate } = await loadScript("/clock.js");
  const weekdays = ["日", "月", "火", "水", "木", "金", "土"];

  for (let day = 0; day < weekdays.length; day++) {
    const date = new Date(2026, 10, 22 + day);
    date.toLocaleDateString = () => { throw new Error("locale-dependent formatting"); };
    assert.equal(formatDate(date), `2026/11/${22 + day}(${weekdays[day]})`);
  }
});
