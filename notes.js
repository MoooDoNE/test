const NOTES_KEY = "notes";
const saveErrorMessage = "保存できませんでした";

// 配列は新しいメモが先頭。日時は ISO 形式で保存する。
function loadNotes(storage = localStorage) {
  const value = storage.getItem(NOTES_KEY);
  return value ? JSON.parse(value) : [];
}

function saveNote(text, storage = localStorage, now = new Date()) {
  if (!text.trim()) return false;
  const notes = loadNotes(storage);
  notes.unshift({ text, savedAt: now.toISOString() });
  storage.setItem(NOTES_KEY, JSON.stringify(notes));
  return true;
}

function formatDate(value) {
  const date = new Date(value);
  const pad = (number) => String(number).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function renderNotes(notes, list) {
  list.replaceChildren();
  for (const note of notes) {
    const item = document.createElement("li");
    const time = document.createElement("time");
    time.dateTime = note.savedAt;
    time.textContent = formatDate(note.savedAt);
    const text = document.createElement("p");
    text.style.whiteSpace = "pre-wrap";
    text.textContent = note.text;
    item.append(time, text);
    list.append(item);
  }
}

if (typeof document !== "undefined") {
  const form = document.getElementById("note-form");
  const input = document.getElementById("note-text");
  const message = document.getElementById("message");
  const list = document.getElementById("notes-list");

  renderNotes(loadNotes(), list);
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    message.textContent = "";
    try {
      if (!saveNote(input.value)) return;
      input.value = "";
      renderNotes(loadNotes(), list);
    } catch (error) {
      message.textContent = saveErrorMessage;
    }
  });
}
