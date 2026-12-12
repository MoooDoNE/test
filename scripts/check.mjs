import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// 開始タグを走査して { name, attrs } の配列を返す（属性値の中身は属性として扱わない）
const TAG = /<([a-zA-Z][a-zA-Z0-9-]*)((?:\s+[^\s"'<>/=]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'=<>`]+))?)*)\s*\/?>/g;
const ATTR = /([^\s"'<>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;

function parseTags(html) {
  const tags = [];
  for (const m of html.matchAll(TAG)) {
    const attrs = new Map();
    for (const a of m[2].matchAll(ATTR)) {
      const name = a[1].toLowerCase();
      if (!attrs.has(name)) attrs.set(name, a[2] ?? a[3] ?? a[4] ?? '');
    }
    tags.push({ name: m[1].toLowerCase(), attrs, end: m.index + m[0].length });
  }
  return tags;
}

// dir 直下の *.html を検査する。
// 戻り値: { count: 検査したページ数, problems: [{ file, reason }] }
export function checkAll(dir) {
  const root = resolve(dir);
  const files = readdirSync(root)
    .filter((name) => name.endsWith('.html') && statSync(join(root, name)).isFile())
    .sort();
  const problems = [];

  for (const file of files) {
    // コメントは検査対象から外す（コメント内のタグを実物と誤認しない）
    const html = readFileSync(join(root, file), 'utf8').replace(/<!--[\s\S]*?-->/g, '');

    const tags = parseTags(html);
    const htmlTag = tags.find((t) => t.name === 'html');
    if (!htmlTag || (htmlTag.attrs.get('lang') ?? '').trim() === '') {
      problems.push({ file, reason: '<html lang="…"> がありません' });
    }

    // 属性値の中の "<title>" は開始タグとして走査されないので、実際の <title> 要素だけを見る
    const titleTag = tags.find((t) => t.name === 'title');
    const titleClose = titleTag ? html.toLowerCase().indexOf('</title>', titleTag.end) : -1;
    if (titleClose < 0 || html.slice(titleTag.end, titleClose).trim() === '') {
      problems.push({ file, reason: '<title> が空、または ありません' });
    }

    for (const tag of tags) {
      const href = tag.attrs.get('href');
      if (href === undefined) continue;
      const target = href.split(/[#?]/)[0];
      // 外部 URL（http: mailto: // など）と、.html 以外は対象外
      if (!target || /^([a-z][a-z0-9+.-]*:|\/\/)/i.test(target)) continue;
      if (!target.endsWith('.html')) continue;
      const path = target.startsWith('/') ? join(root, target) : join(dirname(join(root, file)), target);
      if (!existsSync(path)) {
        problems.push({ file, reason: `リンク先 ${target} がありません` });
      }
    }
  }

  return { count: files.length, problems };
}

function main() {
  const dir = join(dirname(fileURLToPath(import.meta.url)), '..');
  const { count, problems } = checkAll(dir);
  if (problems.length > 0) {
    for (const { file, reason } of problems) console.log(`${file}: ${reason}`);
    process.exit(1);
  }
  console.log(`OK: ${count} 件`);
  process.exit(0);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
