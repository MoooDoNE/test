import { readFileSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as sleep } from 'node:timers/promises';
import { checkPages } from './check.mjs';

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const TOTAL = 8;
const WAIT_MS = 90 * 1000;

// 先に速い確認（scripts/check.mjs の checkPages）を行う
const { problems, pages } = checkPages();
if (problems.length > 0) {
  for (const p of problems) console.log(`${p.file}: ${p.reason}`);
  process.exit(1);
}
if (pages.length === 0) {
  console.log('NG: 確かめるページがありません');
  process.exit(1);
}

// ファイルを読み直し、<body> の中に文字があるかを見る
function hasBodyText(file) {
  const html = readFileSync(join(rootDir, file), 'utf8');
  const m = html.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i);
  if (!m) return false;
  const text = m[1]
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, '')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .trim();
  return text !== '';
}

let failed = false;
for (let k = 1; k <= TOTAL; k++) {
  if (k > 1) await sleep(WAIT_MS);
  const file = pages[(k - 1) % pages.length];
  const ok = hasBodyText(file);
  console.log(`[${k}/${TOTAL}] ${file}: ${ok ? 'OK' : 'NG（<body> に文字がありません）'}`);
  if (!ok) failed = true;
}

if (failed) process.exit(1);
console.log(`OK: ${TOTAL} 回`);
process.exit(0);
