# test
Just For Testing

- カウンターのページは `counter.html` をブラウザーで直接開くか、`index.html` の「Counter」リンクからたどって開きます。
- 数が 0 のときは「-1」が押せない表示になり、`decrement(0)` も 0 を返すので、数は 0 より下になりません（開いた直後や「リセット」の後に確かめられます）。
- 直下の `*.html` は `npm run check` で確認できます（`<html lang>`・`<title>`・ページ間リンクの先の 3 点）。問題があればファイル名と理由を 1 行ずつ出して終了コード 1（例: `index.html: リンク先 missing.html がありません`）、無ければ「OK: n 件」を出して終了コード 0 です。
- `npm run check:full` は同じ確認に `<body>` の文字の確認を足して 8 回流し、確認の間を 90 秒あけるため約 12 分かかります。
