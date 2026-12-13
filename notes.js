// メモのページ。データは localStorage（ブラウザーの中）だけに置く。
var NOTES_KEY = "notes";
// 識別子の末尾に付ける乱数の長さ。toString(36) の先頭の "0." の 2 文字は除く
var idSuffixLength = 6;
var randomPrefixLength = 2;

function pad2(n) {
  return (n < 10 ? "0" : "") + n;
}

// 日時を「YYYY-MM-DD HH:mm」（ローカル時刻）にする
function formatDate(date) {
  return (
    date.getFullYear() + "-" + pad2(date.getMonth() + 1) + "-" + pad2(date.getDate()) +
    " " + pad2(date.getHours()) + ":" + pad2(date.getMinutes())
  );
}

// 保存済みのメモを新しい順で返す。読み込みで例外が出ても、壊れていても [] を返す。
// メモの形: { id, text, savedAt }（savedAt は表示用の文字列）
function loadNotes(storage) {
  try {
    var raw = storage.getItem(NOTES_KEY);
    if (!raw) return [];
    var list = JSON.parse(raw);
    if (!Array.isArray(list)) return [];
    // 保存は古い順に積むので、逆にして新しい順にする
    return list.slice().reverse();
  } catch (e) {
    return [];
  }
}

// 空・空白だけの入力は保存しない。保存できたら true、保存しなかった・失敗したら false。
function saveNote(storage, text, now) {
  try {
    if (typeof text !== "string" || text.trim() === "") return false;
    var raw = storage.getItem(NOTES_KEY);
    var list = [];
    if (raw) {
      var parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) list = parsed;
    }
    var date = now || new Date();
    list.push({
      id: date.getTime() + "-" + Math.random().toString(36).slice(randomPrefixLength, randomPrefixLength + idSuffixLength),
      text: text,
      savedAt: formatDate(date)
    });
    storage.setItem(NOTES_KEY, JSON.stringify(list));
    return true;
  } catch (e) {
    return false;
  }
}

// ---- 画面を描く処理（ブラウザーでだけ動く） ----
function render(storage, listEl) {
  var notes = loadNotes(storage);
  listEl.textContent = "";
  notes.forEach(function (note) {
    var li = document.createElement("li");
    var time = document.createElement("time");
    time.textContent = note.savedAt;
    var body = document.createElement("div");
    body.textContent = note.text;
    body.style.whiteSpace = "pre-wrap";
    li.appendChild(time);
    li.appendChild(body);
    listEl.appendChild(li);
  });
}

function startPage() {
  var storage;
  try {
    storage = window.localStorage;
  } catch (e) {
    storage = null;
  }
  var input = document.getElementById("note-input");
  var button = document.getElementById("save-button");
  var message = document.getElementById("message");
  var listEl = document.getElementById("note-list");
  // localStorage が使えないときも、読み書きが失敗として扱われるだけで落ちない
  var safeStorage = storage || {
    getItem: function () { throw new Error("no storage"); },
    setItem: function () { throw new Error("no storage"); }
  };

  render(safeStorage, listEl);
  button.addEventListener("click", function () {
    if (input.value.trim() === "") {
      message.textContent = "";
      return;
    }
    if (saveNote(safeStorage, input.value)) {
      input.value = "";
      message.textContent = "";
      render(safeStorage, listEl);
    } else {
      message.textContent = "保存できませんでした";
    }
  });
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { loadNotes: loadNotes, saveNote: saveNote, formatDate: formatDate };
}
if (typeof document !== "undefined") {
  startPage();
}
