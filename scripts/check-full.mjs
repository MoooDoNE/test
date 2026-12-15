import { readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { setTimeout as wait } from 'node:timers/promises';
import { listHtmlFiles, stripIgnoredHtml } from './check.mjs';

const root = dirname(dirname(fileURLToPath(import.meta.url)));

function normalizeWhitespaceReferences(text) {
  return text
    .replace(/&#(?:x([\da-f]+)|(\d+));?/gi, (reference, hex, decimal) => {
      const codePoint = Number.parseInt(hex ?? decimal, hex ? 16 : 10);
      if (codePoint > 0x10ffff) return reference;
      const character = String.fromCodePoint(codePoint);
      return /\s/u.test(character) ? character : reference;
    })
    .replace(/&(?:emsp13|emsp14|emsp|ensp|hairsp|MediumSpace|NewLine|NonBreakingSpace|numsp|puncsp|Tab|ThickSpace|thinsp|ThinSpace|VeryThinSpace);|&nbsp;?/g, ' ');
}

try {
  const fast = spawnSync(process.execPath, [resolve(root, 'scripts/check.mjs')], { stdio: 'inherit' });
  if (fast.error || fast.status !== 0) throw fast.error ?? new Error('高速チェックに失敗しました');

  const files = await listHtmlFiles();
  if (!files.length) throw new Error('HTML ファイルがありません');

  for (let i = 0; i < 8; i++) {
    if (i > 0) await wait(90_000);
    const file = files[i % files.length];
    const html = await readFile(resolve(root, file), 'utf8');
    const body = stripIgnoredHtml(html).match(/<body\b[^>]*>([\s\S]*?)<\/body\s*>/i)?.[1];
    const text = body && normalizeWhitespaceReferences(body.replace(/<[^>]*>/g, '')).trim();
    if (!text) throw new Error(`${file}: body に文字がありません`);
    console.log(`[${i + 1}/8] ${file}: OK`);
  }
  console.log('OK: 8 回');
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
