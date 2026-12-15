import { readdir, readFile, stat } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const files = (await readdir(root, { withFileTypes: true }))
  .filter((entry) => entry.isFile() && entry.name.endsWith('.html'))
  .map((entry) => entry.name)
  .sort();
let problems = 0;

function report(file, reason) {
  console.error(`${file}: ${reason}`);
  problems++;
}

for (const file of files) {
  const html = await readFile(resolve(root, file), 'utf8');
  const htmlTag = html.match(/<html\b[^>]*>/i)?.[0];
  if (!htmlTag || !/\slang\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/i.test(htmlTag)) {
    report(file, 'html に lang 属性がありません');
  }

  const title = html.match(/<title\b[^>]*>([\s\S]*?)<\/title\s*>/i);
  if (!title || !title[1].trim()) {
    report(file, 'title がないか空です');
  }

  for (const match of html.matchAll(/\bhref\s*=\s*"([^"<>]*\.html)"/gi)) {
    if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(match[1])) continue;
    const target = resolve(root, match[1]);
    if (!target.startsWith(root + '/') || !(await stat(target).then((s) => s.isFile(), () => false))) {
      report(file, `リンク先がありません: ${match[1]}`);
    }
  }
}

if (problems) {
  process.exitCode = 1;
} else {
  console.log(`OK: ${files.length} 件`);
}
