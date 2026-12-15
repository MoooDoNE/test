// 時間をかけた確認（Node.js の標準モジュールと scripts/check.mjs の export だけを使う）。
// 3 点の確認は check.mjs の処理を再利用し、加えて <body> に文字があるかを、ファイルを読み直して見る。
// 確認は 8 回、確認と確認の間は 90 秒あける（最後の確認の後は待たない）。
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { ROOT, listHtmlFiles, checkHtmlFile } from "./check.mjs";

const TOTAL = 8;
const INTERVAL_MS = 90000;

// <body> の中に（タグ・script・style・コメントを除いて）文字があるか
function bodyHasText(name, root = ROOT) {
  const html = readFileSync(join(root, name), "utf8");
  const m = html.match(/<body\b[^>]*>([\s\S]*?)(?:<\/body>|$)/i);
  if (!m) return false;
  const text = m[1]
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<(script|style)\b[\s\S]*?<\/\1\s*>/gi, "")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;|\s/g, "");
  return text.length > 0;
}

const files = listHtmlFiles();
if (files.length === 0) {
  console.log("直下に *.html がありません");
  process.exit(1);
}

// PR 1 の 3 点の確認は、ページ数にかかわらず直下の全ページに行う
const failures = [];
const brokenFiles = new Set();
for (const file of files) {
  for (const reason of checkHtmlFile(file)) {
    failures.push({ file, reason });
    brokenFiles.add(file);
  }
}

// 8 回の確認では、ファイルを読み直して <body> の文字を見る
for (let k = 1; k <= TOTAL; k++) {
  const file = files[(k - 1) % files.length];
  if (!bodyHasText(file)) {
    failures.push({ file, reason: "<body> の中に文字がありません" });
  } else if (!brokenFiles.has(file)) {
    console.log(`[${k}/${TOTAL}] ${file}: OK`);
  }
  if (k < TOTAL) await sleep(INTERVAL_MS);
}

if (failures.length > 0) {
  for (const f of failures) console.log(`${f.file}: ${f.reason}`);
  process.exit(1);
}
console.log(`OK: ${TOTAL} 回`);
