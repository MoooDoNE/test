// カウンターの数の処理（DOM やグローバルの状態に触れない純粋な関数）

// 1 回の増減の幅（変わらない定数）
const step = 1;

function increment(n) {
  return n + step;
}

function decrement(n) {
  return n - step;
}
