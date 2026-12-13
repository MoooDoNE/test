// メモのページ。データは localStorage（ブラウザーの中）だけに置く。
var NOTES_KEY = "notes";
var MAX_LENGTH = 200;

// 200 字ちょうどまで保存できる（201 字以上は不可）
function isWithinLimit(text) {
  return typeof text === "string" && text.length <= MAX_LENGTH;
}

// 保存してよい入力か（空・空白だけは不可、200 字超も不可）
function canSave(text) {
  return typeof text === "string" && text.trim() !== "" && isWithinLimit(text);
}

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

// 識別子の無い旧メモに、保存順の位置から決めた識別子「legacy-<位置>」を付けて返す（元の配列は変えない）。
// loadNotes と deleteNote が同じ規則で付けるので、旧メモも 1 件ずつ指定して消せる。
function withIds(list) {
  return list.map(function (note, index) {
    if (note && typeof note === "object" && note.id === undefined) {
      return { id: "legacy-" + index, text: note.text, savedAt: note.savedAt };
    }
    return note;
  });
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
    return withIds(list).reverse();
  } catch (e) {
    return [];
  }
}

// 空・空白だけの入力は保存しない。保存できたら true、保存しなかった・失敗したら false。
function saveNote(storage, text, now) {
  try {
    if (!canSave(text)) return false;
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

// 指定した id のメモだけを消す。成功なら true、失敗（例外・壊れたデータ）なら false。
// 該当する id が無いときは何も消さず、ほかのメモは変えない（true）。
function deleteNote(storage, id) {
  try {
    var raw = storage.getItem(NOTES_KEY);
    if (!raw) return true;
    var list = JSON.parse(raw);
    if (!Array.isArray(list)) return false;
    var withId = withIds(list);
    var rest = withId.filter(function (note) {
      return !(note && note.id !== undefined && note.id === id);
    });
    if (rest.length !== list.length) {
      storage.setItem(NOTES_KEY, JSON.stringify(rest));
    }
    return true;
  } catch (e) {
    return false;
  }
}

// ---- 画面を描く処理（ブラウザーでだけ動く） ----
function render(storage, listEl, message) {
  var notes = loadNotes(storage);
  listEl.textContent = "";
  if (notes.length === 0) {
    var empty = document.createElement("li");
    empty.textContent = "メモはまだありません";
    listEl.appendChild(empty);
    return;
  }
  notes.forEach(function (note) {
    var li = document.createElement("li");
    var time = document.createElement("time");
    time.textContent = note.savedAt;
    var body = document.createElement("div");
    body.textContent = note.text;
    body.style.whiteSpace = "pre-wrap";
    var del = document.createElement("button");
    del.type = "button";
    del.textContent = "削除";
    del.addEventListener("click", function () {
      if (!window.confirm("このメモを削除しますか")) return;
      if (deleteNote(storage, note.id)) {
        if (message) message.textContent = "";
        render(storage, listEl, message);
      } else if (message) {
        message.textContent = "削除できませんでした";
      }
    });
    li.appendChild(time);
    li.appendChild(body);
    li.appendChild(del);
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
  var counter = document.getElementById("char-count");
  var listEl = document.getElementById("note-list");
  // localStorage が使えないときも、読み書きが失敗として扱われるだけで落ちない
  var safeStorage = storage || {
    getItem: function () { throw new Error("no storage"); },
    setItem: function () { throw new Error("no storage"); }
  };

  // 文字数を「n / 200」で出し、200 字超なら保存ボタンを押せなくする
  function updateCount() {
    counter.textContent = input.value.length + " / " + MAX_LENGTH;
    button.disabled = !isWithinLimit(input.value);
  }
  updateCount();
  input.addEventListener("input", updateCount);

  render(safeStorage, listEl, message);
  button.addEventListener("click", function () {
    if (input.value.trim() === "") {
      message.textContent = "";
      return;
    }
    if (saveNote(safeStorage, input.value)) {
      input.value = "";
      message.textContent = "";
      updateCount();
      render(safeStorage, listEl, message);
    } else {
      message.textContent = "保存できませんでした";
    }
  });
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    loadNotes: loadNotes,
    saveNote: saveNote,
    deleteNote: deleteNote,
    canSave: canSave,
    isWithinLimit: isWithinLimit,
    formatDate: formatDate
  };
}
if (typeof document !== "undefined") {
  startPage();
}
