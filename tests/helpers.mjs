// 試験の共通の道具。BASE_URL（既定 http://127.0.0.1:4173）で立ち上げたサーバーから読む。
import vm from "node:vm";

export const baseURL = process.env.BASE_URL ?? "http://127.0.0.1:4173";

// ページを取得して、状態の番号と本文を返す
export async function fetchPage(path) {
  const res = await fetch(new URL(path, baseURL));
  return { status: res.status, html: await res.text() };
}

// ブラウザー向けの JS をサーバーから読み、関数を取り出す（画面には触れない）
export async function loadScript(path, globals = {}) {
  const { status, html: code } = await fetchPage(path);
  if (status !== 200) throw new Error(`${path} を読めません（${status}）`);
  const context = vm.createContext({ ...globals });
  vm.runInContext(code, context);
  return context;
}
