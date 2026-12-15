import { readdir, readFile, stat } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
export async function listHtmlFiles() {
  return (await readdir(root, { withFileTypes: true }))
    .filter((entry) => entry.isFile() && entry.name.endsWith('.html'))
    .map((entry) => entry.name)
    .sort();
}

export function stripIgnoredHtml(html) {
  return html.replace(/<!--[\s\S]*?-->|<script\b[^>]*>[\s\S]*?<\/script\s*>|<style\b[^>]*>[\s\S]*?<\/style\s*>/gi, '');
}

async function main() {
  const files = await listHtmlFiles();
  let problems = 0;

  function report(file, reason) {
    console.error(`${file}: ${reason}`);
    problems++;
  }

  for (const file of files) {
    const html = await readFile(resolve(root, file), 'utf8');
    const checkedHtml = stripIgnoredHtml(html);
    const htmlTag = html.match(/<html\b[^>]*>/i)?.[0];
    if (!htmlTag || !/\slang\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/i.test(htmlTag)) {
      report(file, 'html に lang 属性がありません');
    }

    const title = checkedHtml.match(/<title\b[^>]*>([\s\S]*?)<\/title\s*>/i);
    if (!title || !title[1].trim()) {
      report(file, 'title がないか空です');
    }

    for (const match of checkedHtml.matchAll(/\bhref\s*=\s*"([^"<>]*\.html)"/gi)) {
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
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  await main();
}
