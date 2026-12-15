import { readdir, readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as wait } from 'node:timers/promises';

await import('./check.mjs');
if (process.exitCode) process.exit(1);

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const files = (await readdir(root)).filter((name) => name.endsWith('.html')).sort();
if (!files.length) {
  console.error('HTML ファイルがありません');
  process.exit(1);
}

for (let i = 0; i < 8; i++) {
  if (i > 0) await wait(90_000);
  const file = files[i % files.length];
  const html = (await readFile(join(root, file), 'utf8'))
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, '');
  const body = html.match(/<body\b[^>]*>([\s\S]*?)<\/body\s*>/i)?.[1];
  if (!body || !body.replace(/<[^>]*>/g, '').trim()) {
    console.error(`${file}: body 内に文字がありません`);
    process.exit(1);
  }
  console.log(`[${i + 1}/8] ${file}: OK`);
}
console.log('OK: 8 回');
