// リポジトリ直下の *.html を確かめる速い確認（Node.js の標準モジュールだけを使う）。
//
// 公開する関数（契約 check-module-shape）:
//   listHtmlFiles(dir = リポジトリ直下) -> string[]
//     dir 直下の *.html のファイル名を昇順で返す。
//   checkPage(file, dir = リポジトリ直下) -> { file: string, reason: string }[]
//     1 ページの 3 点（lang・title・内部リンク先）を確かめ、問題の配列を返す。無ければ []。
//   checkAll(dir = リポジトリ直下) -> { pages: string[], problems: { file, reason }[] }
//     ページ一覧の取得と全ページの確認をまとめて行う。問題が無ければ problems は []。
//   ROOT: string  リポジトリ直下の絶対パス（定数）
// import しただけでは出力も process.exit もしない。直接実行されたときだけ結果を出して終了する。

import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// リポジトリ直下の絶対パス（他のスクリプトも同じ値を使えるよう export する）
export const ROOT =resolve(dirname(fileURLToPath(import.meta.url)), "..");

// href="…" の中身（グループ 1）を拾う
const HREF_PATTERN = /\bhref\s*=\s*["']([^"']+)["']/gi;
// 外部のリンク（https:、mailto: などのスキーム付き、または // から始まるもの）を見分ける
const EXTERNAL_LINK_PATTERN = /^[a-z][a-z0-9+.-]*:|^\/\//i;

export function listHtmlFiles(dir = ROOT) {
  return readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isFile() && e.name.endsWith(".html"))
    .map((e) => e.name)
    .sort();
}

export function checkPage(file, dir = ROOT) {
  const html = readFileSync(join(dir, file), "utf8");
  const problems = [];
  const addProblem = (reason) => problems.push({ file, reason });

  if (!/<html\b[^>]*\blang\s*=\s*["'][^"']+["']/i.test(html)) {
    addProblem("<html> に lang 属性がありません");
  }

  const title = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
  if (!title || title[1].trim() === "") {
    addProblem("<title> が無いか空です");
  }

  for (const m of html.matchAll(HREF_PATTERN)) {
    const target = m[1].split(/[#?]/)[0];
    if (!target.endsWith(".html") || EXTERNAL_LINK_PATTERN.test(target)) continue;
    // "/index.html" のように "/" から始まるリンクは、リポジトリの直下から数える
    if (!existsSync(join(dir, target.replace(/^\/+/, "")))) {
      addProblem(`リンク先 ${target} がありません`);
    }
  }
  return problems;
}

export function checkAll(dir = ROOT) {
  const pages = listHtmlFiles(dir);
  const problems = pages.flatMap((f) => checkPage(f, dir));
  return { pages, problems };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { pages, problems } = checkAll();
  if (problems.length > 0) {
    for (const p of problems) console.log(`${p.file}: ${p.reason}`);
    process.exit(1);
  }
  console.log(`OK: ${pages.length} 件`);
  process.exit(0);
}
