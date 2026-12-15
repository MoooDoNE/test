# test
Just For Testing

直下の HTML の言語、タイトル、ページへのリンクを確認するには `npm run check` を実行します。確認処理は `scripts/check.mjs` の `checkHtml(directory)` から再利用でき、対象件数と問題の一覧を返します。
問題がある場合の出力例: `index.html: リンク先 missing.html がありません`
`npm run check:full` は body 内の文字を 90 秒間隔で 8 回確認するため、時間がかかります。

- カウンターのページは `counter.html` をブラウザーで直接開くか、`index.html` の「Counter」リンクからたどって開きます。
- 数が 0 のときは「-1」が押せない表示になり、`decrement(0)` も 0 を返すので、数は 0 より下になりません（開いた直後や「リセット」の後に確かめられます）。
