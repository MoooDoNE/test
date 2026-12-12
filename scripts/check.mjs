import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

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

    if (!/<html(?:\s[^>]*)?\slang\s*=\s*["'][^"']*\S[^"']*["']/i.test(html)) {
      problems.push({ file, reason: '<html lang="…"> がありません' });
    }

    const title = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
    if (!title || title[1].trim() === '') {
      problems.push({ file, reason: '<title> が空、または ありません' });
    }

    for (const m of html.matchAll(/<a(?:\s[^>]*)?\shref\s*=\s*["']([^"']*)["']/gi)) {
      const target = m[1].split(/[#?]/)[0];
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
