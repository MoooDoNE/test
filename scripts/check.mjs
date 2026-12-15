import { readdir, readFile, stat } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const files = (await readdir(root)).filter((name) => name.endsWith('.html')).sort();
let errors = 0;

function problem(file, reason) {
  console.error(`${file}: ${reason}`);
  errors++;
}

for (const file of files) {
  const html = (await readFile(join(root, file), 'utf8'))
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, '');
  const tag = html.match(/<html\b[^>]*>/i)?.[0];
  const hasLang = tag && /\slang\s*=\s*(?:"[^"\s][^"]*"|"[^"]*[^"\s][^"]*"|'[^'\s][^']*'|'[^']*[^'\s][^']*'|[^\s>"']+)/i.test(tag);
  if (!hasLang) {
    problem(file, 'html の lang 属性がありません');
  }
  const title = html.match(/<title\b[^>]*>([\s\S]*?)<\/title\s*>/i);
  if (!title || !title[1].trim()) {
    problem(file, 'title が空または存在しません');
  }
  for (const match of html.matchAll(/\bhref\s*=\s*(["'])([^"'/?#]+\.html)\1/gi)) {
    const linkedFile = match[2];
    const exists = await stat(join(root, linkedFile)).then((entry) => entry.isFile(), () => false);
    if (!exists) problem(file, `リンク先 ${linkedFile} が存在しません`);
  }
}

if (errors) process.exitCode = 1;
else console.log(`OK: ${files.length} 件`);
