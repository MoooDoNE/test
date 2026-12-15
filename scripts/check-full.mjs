import { spawnSync } from 'node:child_process';
import { readdir, readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const check = spawnSync(process.execPath, [resolve(root, 'scripts/check.mjs')], { stdio: 'inherit' });
if (check.status !== 0) process.exit(1);

try {
  const files = (await readdir(root, { withFileTypes: true }))
    .filter((entry) => entry.isFile() && entry.name.endsWith('.html'))
    .map((entry) => entry.name)
    .sort();
  if (!files.length) throw new Error('HTML ファイルがありません');

  for (let i = 0; i < 8; i++) {
    if (i > 0) await wait(90_000);
    const file = files[i % files.length];
    const html = await readFile(resolve(root, file), 'utf8');
    const body = html.replace(/<!--[\s\S]*?-->/g, '')
      .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, '')
      .match(/<body\b[^>]*>([\s\S]*?)<\/body\s*>/i)?.[1];
    if (!body || !body.replace(/<[^>]*>/g, '').trim()) {
      throw new Error(`${file}: body 内に文字がありません`);
    }
    console.log(`[${i + 1}/8] ${file}: OK`);
  }
  console.log('OK: 8 回');
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
