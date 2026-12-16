// カウンターの数の処理（DOM やグローバルの状態に触れない純粋な関数）

// 1 回の増減の幅（変わらない定数）
const step = 1;

function increment(n) {
  return Math.min(99, n + step);
}

// 下限 0: 0 より下にはならない（decrement(0) は 0）
function decrement(n) {
  return Math.max(0, n - step);
}

function reset() {
  return 0;
}
