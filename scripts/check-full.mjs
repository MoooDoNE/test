import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as wait } from 'node:timers/promises';
import { checkPages } from './check.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
try {
  const { files, problems } = await checkPages(root);
  if (problems.length) {
    for (const { file, reason } of problems) console.error(`${file}: ${reason}`);
    process.exitCode = 1;
  } else {
    console.log(`OK: ${files.length} 件`);
    if (!files.length) throw new Error('HTML ファイルがありません');

    for (let i = 0; i < 8; i++) {
      if (i > 0) await wait(90_000);
      const file = files[i % files.length];
      const html = await readFile(path.join(root, file), 'utf8');
      const body = html.match(/<body\b[^>]*>([\s\S]*?)<\/body\s*>/i)?.[1];
      const text = body?.replace(/<!--[\s\S]*?-->|<script\b[^>]*>[\s\S]*?<\/script\s*>|<style\b[^>]*>[\s\S]*?<\/style\s*>|<[^>]*>/gi, '').trim();
      if (!text) throw new Error(`${file}: body 内に文字がありません`);
      console.log(`[${i + 1}/8] ${file}: OK`);
    }
    console.log('OK: 8 回');
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
