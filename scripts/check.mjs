import { readdirSync, readFileSync, existsSync, realpathSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const rootDir =resolve(dirname(fileURLToPath(import.meta.url)), '..');

// href="xxx.html" を拾う（グループ 1 がファイル名。#・? の続きは無視し、: や / を含むものは対象外）
const HTML_HREF_PATTERN = /\bhref\s*=\s*["']([^"'#?:/]+\.html)(?:[#?][^"']*)?["']/gi;

/**
 * 対象ディレクトリ直下の *.html を確かめる。
 * 返り値: { problems: [{ file, reason }], pages: [ファイル名...] }
 * 出力も process.exit も行わない。
 */
export function checkPages(dir = rootDir) {
  const pages = readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isFile() && e.name.endsWith('.html'))
    .map((e) => e.name)
    .sort();
  const problems = [];
  for (const file of pages) {
    const html = readFileSync(join(dir, file), 'utf8');
    if (!/<html\b[^>]*\blang\s*=\s*["']?[^\s"'>]+/i.test(html)) {
      problems.push({ file, reason: '<html> に lang 属性がありません' });
    }
    const title = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
    if (!title || title[1].trim() === '') {
      problems.push({ file, reason: '<title> が空、またはありません' });
    }
    const checkedTargets = new Set();
    for (const m of html.matchAll(HTML_HREF_PATTERN)) {
      const target = m[1];
      if (checkedTargets.has(target)) continue;
      checkedTargets.add(target);
      if (!existsSync(join(dir, target))) {
        problems.push({ file, reason: `リンク先 ${target} がありません` });
      }
    }
  }
  return { problems, pages };
}

function isDirectRun() {
  if (!process.argv[1]) return false;
  try {
    return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
}

if (isDirectRun()) {
  const { problems, pages } = checkPages();
  if (problems.length > 0) {
    for (const p of problems) console.log(`${p.file}: ${p.reason}`);
    process.exit(1);
  }
  console.log(`OK: ${pages.length} 件`);
  process.exit(0);
}
