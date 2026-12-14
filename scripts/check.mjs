import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const files = (await readdir(root, { withFileTypes: true }))
  .filter((entry) => entry.isFile() && /\.html$/i.test(entry.name))
  .map((entry) => entry.name)
  .sort();
let errors = 0;

function report(file, reason) {
  console.error(`${file}: ${reason}`);
  errors++;
}

for (const file of files) {
  const html = await readFile(path.join(root, file), 'utf8');
  const content = html.replace(/<!--[\s\S]*?-->|<script\b[^>]*>[\s\S]*?<\/script\s*>|<style\b[^>]*>[\s\S]*?<\/style\s*>/gi, '');
  const htmlTag = content.match(/<html\b[^>]*>/i)?.[0];
  const lang = htmlTag?.match(/\slang\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
  if (!lang || !(lang[1] ?? lang[2] ?? lang[3]).trim()) {
    report(file, 'html の lang がありません');
  }
  const title = content.match(/<title\b[^>]*>([\s\S]*?)<\/title\s*>/i);
  if (!title || !title[1].trim()) report(file, 'title が空か存在しません');

  for (const match of content.matchAll(/<a\b[^>]*\shref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))[^>]*>/gi)) {
    const href = match[1] ?? match[2] ?? match[3];
    if (/^(?:[a-z][a-z\d+.-]*:|\/\/|#|\?)/i.test(href)) continue;
    const pathname = href.split(/[?#]/, 1)[0];
    let target;
    try {
      const decodedPath = decodeURIComponent(pathname);
      if (!/\.html$/i.test(decodedPath)) continue;
      target = path.resolve(root, decodedPath.replace(/^\/+/, ''));
    } catch {
      report(file, `リンク先が不正です: ${href}`);
      continue;
    }
    if (target !== root && !target.startsWith(root + path.sep)) continue;
    try {
      if (!(await stat(target)).isFile()) throw new Error('not a file');
    } catch {
      report(file, `リンク先が存在しません: ${href}`);
    }
  }
}

if (errors) process.exitCode = 1;
else console.log(`OK: ${files.length} 件`);
