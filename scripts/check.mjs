import { readdir, readFile, stat } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export async function listHtmlFiles() {
  return (await readdir(root, { withFileTypes: true }))
    .filter((entry) => entry.isFile() && entry.name.endsWith('.html'))
    .map((entry) => entry.name)
    .sort();
}

export function stripNonMarkup(html) {
  return html.replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, '');
}

const htmlTags = /<[a-z][a-z\d:-]*(?:\s+(?:"[^"]*"|'[^']*'|[^'">])*)?\s*\/?>/gi;
const attributes = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;

function tagAttributes(tag) {
  return tag.replace(/^<[a-z][a-z\d:-]*/i, '').matchAll(attributes);
}

async function check() {
  const files = await listHtmlFiles();
  let errors = 0;
  function report(file, reason) {
    console.error(`${file}: ${reason}`);
    errors++;
  }

  for (const file of files) {
    const html = await readFile(resolve(root, file), 'utf8');
    const markup = stripNonMarkup(html);
    const htmlTag = markup.match(/<html\b[^>]*>/i)?.[0];
    if (!htmlTag || !Array.from(tagAttributes(htmlTag)).some((attribute) =>
      attribute[1].toLowerCase() === 'lang' && attribute[0].includes('='))) {
      report(file, 'html 要素に lang 属性がありません');
    }
    const title = markup.match(/<title\b[^>]*>([\s\S]*?)<\/title\s*>/i);
    if (!title || !title[1].trim()) {
      report(file, 'title がないか空です');
    }
    for (const tag of markup.matchAll(htmlTags)) {
      for (const attribute of tagAttributes(tag[0])) {
        if (attribute[1].toLowerCase() !== 'href') continue;
        const target = attribute[2] ?? attribute[3] ?? attribute[4] ?? '';
        if (!/\.html$/i.test(target) || /^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(target)) continue;
        const path = resolve(root, target.replace(/^\//, ''));
        if (!path.startsWith(`${root}/`)) continue;
        const exists = await stat(path).then((entry) => entry.isFile(), () => false);
        if (!exists) report(file, `リンク先が存在しません: ${target}`);
      }
    }
  }

  if (errors) process.exitCode = 1;
  else console.log(`OK: ${files.length} 件`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await check();
}
