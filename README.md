# test
Just For Testing

HTML の簡易チェックはリポジトリ直下で `npm run check` を実行します。
問題がある場合は、例えば `page.html: title がないか空です` と表示します。
完全チェックはリポジトリ直下で `npm run check:full` を実行します。
HTML を 8 回確認し、確認の間に 90 秒ずつ待つため時間がかかります。

- カウンターのページは `counter.html` をブラウザーで直接開くか、`index.html` の「Counter」リンクからたどって開きます。
- 数が 0 のときは「-1」が押せない表示になり、`decrement(0)` も 0 を返すので、数は 0 より下になりません（開いた直後や「リセット」の後に確かめられます）。
