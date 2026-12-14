// 時間をかけた確認（Node.js の標準モジュールだけを使う）。
//
// 1. scripts/check.mjs の checkAll() で速い確認をすべて行う（確認ロジックは複製しない）。
// 2. ページを 1 件ずつ、ファイルを読み直して <body> の中に文字があるかを確かめる。
//    確認は全部で 8 回。ページが 8 件より少なければ最初のページから繰り返す。
//    確認と確認の間は 90 秒あける（最後の確認の後は待たない）。

import { readFileSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { checkAll } from "./check.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const TOTAL = 8;
const WAIT_MS = 90000;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function bodyHasText(file) {
  const html = readFileSync(join(ROOT, file), "utf8");
  const m = html.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i);
  if (!m) return false;
  const text = m[1]
    .replace(/<script\b[\s\S]*?<\/script>/gi, "")
    .replace(/<style\b[\s\S]*?<\/style>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<[^>]*>/g, "")
    .trim();
  return text !== "";
}

const { pages, problems } = checkAll(ROOT);
if (problems.length > 0) {
  for (const p of problems) console.log(`${p.file}: ${p.reason}`);
  process.exit(1);
}
if (pages.length === 0) {
  console.log("確かめるページがありません");
  process.exit(1);
}

let failed = false;
for (let k = 1; k <= TOTAL; k++) {
  const file = pages[(k - 1) % pages.length];
  if (bodyHasText(file)) {
    console.log(`[${k}/${TOTAL}] ${file}: OK`);
  } else {
    console.log(`[${k}/${TOTAL}] ${file}: <body> の中に文字がありません`);
    failed = true;
  }
  if (k < TOTAL) await sleep(WAIT_MS);
}

if (failed) process.exit(1);
console.log(`OK: ${TOTAL} 回`);
process.exit(0);
