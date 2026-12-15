import { readdir, readFile, stat } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const localHtmlHref = /\shref\s*=\s*"([^"/?#]+\.html)"/gi;

// Return diagnostics so other checks can reuse the same validation without
// inheriting this script's console output or exit status.
export async function checkHtml(directory = resolve(dirname(fileURLToPath(import.meta.url)), '..')) {
  const files = (await readdir(directory, { withFileTypes: true }))
    .filter((entry) => entry.isFile() && entry.name.endsWith('.html'))
    .map((entry) => entry.name)
    .sort();
  const problems = [];

  for (const file of files) {
    const html = (await readFile(resolve(directory, file), 'utf8'))
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, '');
    const root = html.match(/<html\b(?:"[^"]*"|'[^']*'|[^'">])*>/i)?.[0] ?? '';
    if (!/\slang\s*=\s*(?:"[^"\s]+"|'[^'\s]+'|[^\s>"']+)/i.test(root)) {
      problems.push(`${file}: html の lang 属性がありません、または空です`);
    }
    const title = html.match(/<title\b[^>]*>([\s\S]*?)<\/title\s*>/i);
    if (!title || !title[1].trim()) {
      problems.push(`${file}: title がありません、または空です`);
    }
    for (const match of html.matchAll(localHtmlHref)) {
      const linkedFile = match[1];
      try {
        if (!(await stat(resolve(directory, linkedFile))).isFile()) throw new Error('not a file');
      } catch (error) {
        if (error.code && error.code !== 'ENOENT' && error.code !== 'ENOTDIR') throw error;
        problems.push(`${file}: リンク先 ${linkedFile} がありません`);
      }
    }
  }
  return { count: files.length, files, problems };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { count, problems } = await checkHtml();
  if (problems.length) {
    for (const problem of problems) console.error(problem);
    process.exitCode = 1;
  } else {
    console.log(`OK: ${count} 件`);
  }
}
