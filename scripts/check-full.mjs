import { readdir, readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { checkHtml } from './check.mjs';

const directory = resolve(dirname(fileURLToPath(import.meta.url)), '..');

try {
  const { problems } = await checkHtml(directory);
  if (problems.length) throw new Error(problems.join('\n'));

  const files = (await readdir(directory, { withFileTypes: true }))
    .filter((entry) => entry.isFile() && entry.name.endsWith('.html'))
    .map((entry) => entry.name)
    .sort();
  if (!files.length) throw new Error('HTML ファイルがありません');

  for (let i = 0; i < 8; i++) {
    if (i > 0) await delay(90_000);
    const file = files[i % files.length];
    const html = (await readFile(resolve(directory, file), 'utf8'))
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, '');
    const body = html.match(/<body\b[^>]*>([\s\S]*?)<\/body\s*>/i)?.[1];
    if (!body || !body.replace(/<[^>]*>/g, '').trim()) {
      throw new Error(`${file}: body に文字がありません`);
    }
    console.log(`[${i + 1}/8] ${file}: OK`);
  }
  console.log('OK: 8 回');
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
