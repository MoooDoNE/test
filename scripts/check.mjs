// リポジトリ直下の *.html を確かめるスクリプト（Node.js の標準機能のみ）。
// 直接実行: node scripts/check.mjs
// import して使う: listHtmlFiles() / checkFile(name) / checkAll()
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

/** リポジトリ直下の *.html のファイル名一覧（昇順）を返す。 */
export function listHtmlFiles(root = ROOT) {
  return readdirSync(root, { withFileTypes: true })
    .filter((e) => e.isFile() && e.name.endsWith(".html"))
    .map((e) => e.name)
    .sort();
}

/** 1 ファイルを検査し、問題の文字列（「ファイル名: 理由」）の配列を返す。問題が無ければ空配列。 */
export function checkFile(name, root = ROOT) {
  const html = readFileSync(join(root, name), "utf8");
  const problems = [];

  if (!/<html\b[^>]*\blang\s*=\s*["'][^"']+["']/i.test(html)) {
    problems.push(`${name}: <html lang="…"> がありません`);
  }

  const title = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
  if (!title || title[1].trim() === "") {
    problems.push(`${name}: <title> が空、または ありません`);
  }

  for (const m of html.matchAll(/\bhref\s*=\s*["']([^"']+\.html)(?:[#?][^"']*)?["']/gi)) {
    const href = m[1];
    if (/^[a-z][a-z0-9+.-]*:|^\/\//i.test(href)) continue; // 外部リンクは対象外
    if (!existsSync(resolve(root, dirname(name), href))) {
      problems.push(`${name}: リンク先 ${href} のファイルがありません`);
    }
  }
  return problems;
}

/** 全ページを検査し、{ count, problems } を返す。出力も終了もしない。 */
export function checkAll(root = ROOT) {
  const files = listHtmlFiles(root);
  return { count: files.length, problems: files.flatMap((f) => checkFile(f, root)) };
}

// 直接実行されたときだけ結果を出して終了コードを設定する
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { count, problems } = checkAll();
  if (problems.length > 0) {
    for (const p of problems) console.log(p);
    process.exitCode = 1;
  } else {
    console.log(`OK: ${count} 件`);
  }
}
