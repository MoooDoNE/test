# test
Just For Testing

HTML の簡易確認は `npm run check` で実行します。
問題がある場合の出力例: `about.html: title が空か存在しません`
追加の body 確認は `npm run check:full` で実行します。8 回の確認の間に 90 秒待つため時間がかかります。

- カウンターのページは `counter.html` をブラウザーで直接開くか、`index.html` の「Counter」リンクからたどって開きます。
- 数が 0 のときは「-1」が押せない表示になり、`decrement(0)` も 0 を返すので、数は 0 より下になりません（開いた直後や「リセット」の後に確かめられます）。
