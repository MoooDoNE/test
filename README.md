# test
Just For Testing

- カウンターのページは `counter.html` をブラウザーで直接開くか、`index.html` の「Counter」リンクからたどって開きます。
- 数が 0 のときは「-1」が押せない表示になり、`decrement(0)` も 0 を返すので、数は 0 より下になりません（開いた直後や「リセット」の後に確かめられます）。

- 速い HTML 確認は `npm run check` で実行します。
- 問題がある場合の出力例: `index.html: title が空または存在しません`
- 詳細な HTML 確認は `npm run check:full` で実行します。8 回の確認の間に 90 秒ずつ待つため、約 10 分半かかります。
