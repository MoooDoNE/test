// リポジトリ直下の *.html を確かめる速い確認（Node.js の標準モジュールだけを使う）。
// 確認の処理は export し、直接実行されたときだけ結果を出力して終了する。
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

// 直下の *.html のファイル名の一覧（並び順は名前順）
export function listHtmlFiles(root = ROOT) {
  return readdirSync(root, { withFileTypes: true })
    .filter((e) => e.isFile() && e.name.endsWith(".html"))
    .map((e) => e.name)
    .sort();
}

// 1 ページ分の確認。問題の理由の配列を返す（問題が無ければ空配列）。
export function checkHtmlFile(name, root = ROOT) {
  const html = readFileSync(join(root, name), "utf8");
  return checkHtmlSource(html, root);
}

export function checkHtmlSource(html, root = ROOT) {
  const problems = [];

  const langRe = /<html\b[^>]*\blang\s*=\s*["']?[^"'\s>]+/i;
  if (!langRe.test(html)) {
    problems.push("<html lang> がありません");
  }

  const title = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
  if (!title || title[1].trim() === "") {
    problems.push("<title> が空か、ありません");
  }

  // 同じリポジトリのページへのリンク（href="xxx.html"）の先のファイルがあるか
  const hrefRe = /\bhref\s*=\s*["']([^"'#?]+\.html)(?:[#?][^"']*)?["']/gi;
  for (const m of html.matchAll(hrefRe)) {
    const linkedFile = m[1];
    if (/^[a-z][a-z0-9+.-]*:/i.test(linkedFile) || linkedFile.startsWith("//")) continue;
    if (!existsSync(join(root, linkedFile))) {
      problems.push(`リンク先 ${linkedFile} がありません`);
    }
  }
  return problems;
}

// 直下の全ページを確認し、{ files, problems: [{ file, reason }] } を返す。
export function checkAll(root = ROOT) {
  const files = listHtmlFiles(root);
  const problems = [];
  for (const file of files) {
    for (const reason of checkHtmlFile(file, root)) problems.push({ file, reason });
  }
  return { files, problems };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const { files, problems } = checkAll();
  if (problems.length > 0) {
    for (const p of problems) console.log(`${p.file}: ${p.reason}`);
    process.exit(1);
  }
  console.log(`OK: ${files.length} 件`);
}
