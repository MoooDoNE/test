# test
Just For Testing

HTML の通常確認は `npm run check`、長時間確認は `npm run check:full` で実行します。
長時間確認はページを計 8 回確認し、確認の間に 90 秒待つため時間がかかります。

- カウンターのページは `counter.html` をブラウザーで直接開くか、`index.html` の「Counter」リンクからたどって開きます。
- 数が 0 のときは「-1」が押せない表示になり、`decrement(0)` も 0 を返すので、数は 0 より下になりません（開いた直後や「リセット」の後に確かめられます）。
