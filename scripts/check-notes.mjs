import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

class Element {
  constructor() { this.children = []; this.textContent = ""; this.value = ""; this.style = {}; }
  append(...children) { this.children.push(...children); }
  replaceChildren(...children) { this.children = children; }
  addEventListener(type, handler) { this[type] = handler; }
}

const elements = Object.fromEntries(["note-form", "note-text", "message", "notes-list"].map((id) => [id, new Element()]));
const data = new Map();
const storage = {
  getItem(key) { return data.get(key) ?? null; },
  setItem(key, value) { if (this.fail) throw new Error("storage full"); data.set(key, value); },
};
const context = {
  localStorage: storage,
  document: { getElementById: (id) => elements[id], createElement: () => new Element() },
};
const source = readFileSync(new URL("../notes.js", import.meta.url), "utf8");
const withoutDom = {};
runInNewContext(source, withoutDom);
assert.equal(withoutDom.formatDate(new Date(2024, 0, 2, 3, 4).toISOString()), "2024-01-02 03:04");
runInNewContext(source, context);
const { loadNotes, saveNote, formatDate } = context;

assert.equal(loadNotes().length, 0);
assert.equal(saveNote("", storage), false);
assert.equal(saveNote(" \n\t", storage), false);
assert.equal(data.size, 0);
const first = new Date(2024, 0, 2, 3, 4);
const second = new Date(2024, 0, 2, 3, 5);
assert.equal(saveNote("最初\n二行目", storage, first), true);
assert.equal(saveNote("次", storage, second), true);
assert.deepEqual(Array.from(loadNotes(), (note) => note.text), ["次", "最初\n二行目"]);
assert.equal(loadNotes()[1].savedAt, first.toISOString());
assert.equal(formatDate(first.toISOString()), "2024-01-02 03:04");

let prevented = false;
const submit = () => elements["note-form"].submit({ preventDefault() { prevented = true; } });
elements["note-text"].value = "画面から";
submit();
assert.equal(prevented, true);
assert.equal(elements["note-text"].value, "");
assert.equal(elements["notes-list"].children[0].children[1].textContent, "画面から");
assert.match(elements["notes-list"].children[0].children[0].textContent, /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/);
elements["note-text"].value = " \n";
submit();
assert.equal(loadNotes().length, 3);
storage.fail = true;
elements["note-text"].value = "失敗するメモ";
submit();
assert.equal(elements.message.textContent, "保存できませんでした");
assert.equal(elements["note-text"].value, "失敗するメモ");
assert.equal(loadNotes().length, 3);
storage.fail = false;
submit();
assert.equal(elements.message.textContent, "");
assert.equal(loadNotes()[0].text, "失敗するメモ");
console.log("OK: メモの保存・読み込み・表示・エラー処理");
