import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const files = (await readdir(root, { withFileTypes: true }))
  .filter((entry) => entry.isFile() && entry.name.toLowerCase().endsWith('.html'))
  .map((entry) => entry.name)
  .sort();
let problems = 0;

function report(file, reason) {
  console.error(`${file}: ${reason}`);
  problems++;
}

for (const file of files) {
  const html = (await readFile(path.join(root, file), 'utf8'))
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, '');
  const htmlTag = html.match(/<html\b[^>]*>/i)?.[0];
  const lang = htmlTag?.match(/\slang\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
  if (!lang || !(lang[1] ?? lang[2] ?? lang[3]).trim()) {
    report(file, 'html lang がありません');
  }

  const title = html.match(/<title\b[^>]*>([\s\S]*?)<\/title\s*>/i);
  if (!title || !title[1].trim()) report(file, 'title が空または存在しません');

  for (const tag of html.matchAll(/<[a-z][^>]*>/gi)) {
    const href = tag[0].match(/\shref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
    const target = href && (href[1] ?? href[2] ?? href[3]);
    if (!target || !/\.html$/i.test(target) || /^(?:[a-z][a-z\d+.-]*:|\/\/|\/)/i.test(target)) continue;
    const resolved = path.resolve(root, target);
    if (resolved !== root && !resolved.startsWith(`${root}${path.sep}`)) continue;
    const exists = await stat(resolved).then((entry) => entry.isFile(), () => false);
    if (!exists) report(file, `リンク先がありません: ${target}`);
  }
}

if (problems) process.exitCode = 1;
else console.log(`OK: ${files.length} 件`);
