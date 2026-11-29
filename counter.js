// カウンターの数の処理（DOM やグローバルの状態に触れない純粋な関数）

function increment(n) {
  return n + 1;
}

// 下限 0: 0 より下にはならない（decrement(0) は 0）
function decrement(n) {
  return Math.max(0, n - 1);
}

function reset() {
  return 0;
}
