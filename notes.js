const NOTES_KEY = "notes";
const saveErrorMessage = "保存できませんでした";
const deleteErrorMessage = "削除できませんでした。";

// 配列は新しいメモが先頭。日時は ISO 形式で保存する。
function loadNotes(storage = localStorage) {
  const value = storage.getItem(NOTES_KEY);
  return value ? JSON.parse(value) : [];
}

function saveNote(text, storage = localStorage, now = new Date()) {
  if (!text.trim() || text.length > 200) return false;
  const notes = loadNotes(storage);
  notes.unshift({ text, savedAt: now.toISOString() });
  storage.setItem(NOTES_KEY, JSON.stringify(notes));
  return true;
}

function deleteNote(note, storage = localStorage) {
  const notes = loadNotes(storage);
  const index = notes.findIndex((entry) => entry.text === note.text && entry.savedAt === note.savedAt);
  if (index === -1) return false;
  notes.splice(index, 1);
  storage.setItem(NOTES_KEY, JSON.stringify(notes));
  return true;
}

function formatDate(value) {
  const date = new Date(value);
  const pad = (number) => String(number).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function renderNotes(notes, list, message) {
  list.replaceChildren();
  if (notes.length === 0) {
    const empty = document.createElement("li");
    empty.textContent = "メモはまだありません";
    list.append(empty);
  }
  for (const note of notes) {
    const item = document.createElement("li");
    const time = document.createElement("time");
    time.dateTime = note.savedAt;
    time.textContent = formatDate(note.savedAt);
    const text = document.createElement("p");
    text.style.whiteSpace = "pre-wrap";
    text.textContent = note.text;
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "削除";
    button.addEventListener("click", function () {
      if (!confirm("このメモを削除しますか")) return;
      try {
        deleteNote(note);
        message.textContent = "";
        renderNotes(loadNotes(), list, message);
      } catch (error) {
        message.textContent = deleteErrorMessage;
      }
    });
    item.append(time, text, button);
    list.append(item);
  }
}

if (typeof document !== "undefined") {
  const form = document.getElementById("note-form");
  const input = document.getElementById("note-text");
  const message = document.getElementById("message");
  const list = document.getElementById("notes-list");
  const count = document.getElementById("note-count");
  const saveButton = document.getElementById("save-button");

  function updateCount() {
    count.textContent = `${input.value.length} / 200`;
    saveButton.disabled = input.value.length > 200;
  }

  renderNotes(loadNotes(), list, message);
  updateCount();
  input.addEventListener("input", updateCount);
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    message.textContent = "";
    try {
      if (!saveNote(input.value)) return;
      input.value = "";
      updateCount();
      renderNotes(loadNotes(), list, message);
    } catch (error) {
      message.textContent = saveErrorMessage;
    }
  });
}
