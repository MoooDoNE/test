import { readdir, readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { setTimeout as wait } from 'node:timers/promises';

const root = dirname(dirname(fileURLToPath(import.meta.url)));

try {
  const fast = spawnSync(process.execPath, [resolve(root, 'scripts/check.mjs')], { stdio: 'inherit' });
  if (fast.error || fast.status !== 0) throw fast.error ?? new Error('高速チェックに失敗しました');

  const files = (await readdir(root, { withFileTypes: true }))
    .filter((entry) => entry.isFile() && entry.name.endsWith('.html'))
    .map((entry) => entry.name)
    .sort();
  if (!files.length) throw new Error('HTML ファイルがありません');

  for (let i = 0; i < 8; i++) {
    if (i > 0) await wait(90_000);
    const file = files[i % files.length];
    const html = await readFile(resolve(root, file), 'utf8');
    const body = html.match(/<body\b[^>]*>([\s\S]*?)<\/body\s*>/i)?.[1];
    const text = body?.replace(/<!--[\s\S]*?-->/g, '')
      .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, '')
      .replace(/<[^>]*>/g, '').trim();
    if (!text) throw new Error(`${file}: body に文字がありません`);
    console.log(`[${i + 1}/8] ${file}: OK`);
  }
  console.log('OK: 8 回');
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
