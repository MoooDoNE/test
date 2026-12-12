import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as sleep } from 'node:timers/promises';
import { checkAll } from './check.mjs';

const TOTAL = 8; // 開いて確かめる回数
const INTERVAL_MS = 90 * 1000; // 確認と確認の間隔（90 秒）

// ページを読み直して <body> の中に文字があるかを見る。問題があれば理由を返す。
function openPage(root, file) {
  const html = readFileSync(join(root, file), 'utf8')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style)\b[\s\S]*?<\/\1\s*>/gi, '');
  const m = /<body\b[^>]*>([\s\S]*?)(?:<\/body\s*>|$)/i.exec(html);
  if (!m) return '<body> がありません';
  const text = m[1].replace(/<[^>]*>/g, '').replace(/&nbsp;/gi, ' ').trim();
  return text === '' ? '<body> の中に文字がありません' : null;
}

function fail(problems) {
  for (const { file, reason } of problems) console.log(`${file}: ${reason}`);
  process.exit(1);
}

async function main() {
  const root = join(dirname(fileURLToPath(import.meta.url)), '..');

  // 全部の確認（npm run check と同じ内容）
  const { problems } = checkAll(root);
  if (problems.length > 0) fail(problems);

  const files = readdirSync(root)
    .filter((name) => name.endsWith('.html') && statSync(join(root, name)).isFile())
    .sort();
  if (files.length === 0) fail([{ file: '.', reason: '確かめるページがありません' }]);

  // ページが TOTAL 件より少なければ最初のページから繰り返して TOTAL 回にする
  for (let k = 1; k <= TOTAL; k++) {
    const file = files[(k - 1) % files.length];
    const reason = openPage(root, file);
    if (reason) fail([{ file, reason }]);
    console.log(`[${k}/${TOTAL}] ${file}: OK`);
    if (k < TOTAL) await sleep(INTERVAL_MS); // 待っている間は何も出さない
  }

  console.log(`OK: ${TOTAL} 回`);
  process.exit(0);
}

main();
