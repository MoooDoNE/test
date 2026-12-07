import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { setTimeout as sleep } from "node:timers/promises";
import { checkPages } from "./check.mjs";

const TOTAL = 8;
const INTERVAL_MS = 90 * 1000; // 確認と確認の間。短くしない・飛ばさない

const root = resolve(fileURLToPath(import.meta.url), "../..");

// ページを開いて確かめる: ファイルを読み直し、<body> の中に文字があるか見る
function openPage(file) {
  const html = readFileSync(join(root, file), "utf8");
  const body = html.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i);
  if (!body) return `${file}: <body> がありません`;
  const text = body[1]
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, "")
    .replace(/<[^>]*>/g, "")
    .trim();
  if (text === "") return `${file}: <body> の中に文字がありません`;
  return null;
}

const { files, problems } = checkPages(root);
if (problems.length > 0) {
  for (const p of problems) console.log(p);
  process.exit(1);
}
if (files.length === 0) {
  console.log("確認するページがありません");
  process.exit(1);
}

for (let k = 1; k <= TOTAL; k++) {
  const file = files[(k - 1) % files.length];
  const problem = openPage(file);
  if (problem) {
    console.log(problem);
    process.exit(1);
  }
  console.log(`[${k}/${TOTAL}] ${file}: OK`);
  if (k < TOTAL) await sleep(INTERVAL_MS);
}
console.log(`OK: ${TOTAL} 回`);
