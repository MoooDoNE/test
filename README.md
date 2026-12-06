# test
Just For Testing

- カウンターのページは `counter.html` をブラウザーで直接開くか、`index.html` の「Counter」リンクからたどって開きます。
- 数が 0 のときは「-1」が押せない表示になり、`decrement(0)` も 0 を返すので、数は 0 より下になりません（開いた直後や「リセット」の後に確かめられます）。

## 確認（npm run check / npm run check:full）

`npm run check` は直下の `*.html` の `<html lang>`・`<title>`・リンク先を確かめ、問題があれば終了コード 1、無ければ `OK: n 件` で終了コード 0 になります（Node.js のみ）。
`npm run check:full` は基本確認のあと、ページを 1 件ずつ開いて `<body>` に文字があるかを 8 回確かめ、約 12 分かかります（確認の間を 90 秒あけるため。本番では外のサービスへの問い合わせ間隔の決まりに合わせる想定）。PR のたびに CI（`.github/workflows/check.yml`）で両方を流します。
