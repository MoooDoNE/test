# test
Just For Testing

- カウンターのページは `counter.html` をブラウザーで直接開くか、`index.html` の「Counter」リンクからたどって開きます。
- 数が 0 のときは「-1」が押せない表示になり、`decrement(0)` も 0 を返すので、数は 0 より下になりません（開いた直後や「リセット」の後に確かめられます）。

- メモは `notes.html` をブラウザーで直接開くか、`index.html` の「メモ」リンクから開きます。
- 保存したメモは、そのブラウザーの localStorage に残ります。

## 確認（npm run check / npm run check:full）

`npm run check` で、直下の `*.html` に `<html lang>`・空でない `<title>`・同じリポジトリ内へのリンク先のファイルがあるかを確かめます（Node.js のみ。追加のインストールは不要です）。問題があれば「ファイル名: 理由」を 1 行ずつ出して終了コード 1、無ければ「OK: n 件」を出して終了コード 0 になります。
`npm run check:full` は基本確認のあと、ページを 1 件ずつ開いて `<body>` に文字があるかを 8 回確かめ、約 12 分かかります（確認の間を 90 秒あけるため。本番では外のサービスへの問い合わせ間隔の決まりに合わせる想定）。PR のたびに CI（`.github/workflows/check.yml`）で流すのは `npm run check` だけです。`check:full` は時間がかかるので、必要なときに手で流します。
