import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// dir 直下の *.html を確かめ、{ files, problems } を返す（出力・終了はしない）
export function checkPages(dir) {
  const root = resolve(dir);
  const files = readdirSync(root).filter((f) => f.endsWith(".html")).sort();
  const problems = [];

  for (const file of files) {
    const html = readFileSync(join(root, file), "utf8");

    if (!/<html\b[^>]*\blang\s*=\s*["']?[^\s"'>]+/i.test(html)) {
      problems.push(`${file}: <html lang="…"> がありません`);
    }

    const title = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
    if (!title || title[1].trim() === "") {
      problems.push(`${file}: <title> が空、またはありません`);
    }

    for (const m of html.matchAll(/\bhref\s*=\s*["']([^"']+)["']/gi)) {
      // 同じリポジトリ内のページへのリンク（xxx.html、#・?付きも可）だけを見る
      const target = m[1].split(/[#?]/)[0];
      if (/^[a-z][a-z0-9+.-]*:|^\/\//i.test(target)) continue;
      if (!target.endsWith(".html")) continue;
      if (!existsSync(join(root, target))) {
        problems.push(`${file}: リンク先 ${target} がありません`);
      }
    }
  }

  return { files, problems };
}

// 直接実行されたときだけ出力と終了コードを扱う
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = resolve(fileURLToPath(import.meta.url), "../..");
  const { files, problems } = checkPages(root);
  if (problems.length > 0) {
    for (const p of problems) console.log(p);
    process.exit(1);
  }
  console.log(`OK: ${files.length} 件`);
}
