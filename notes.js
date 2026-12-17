const notesKey = "notes";

function loadNotes() {
  const stored = localStorage.getItem(notesKey);
  if (stored === null) return [];
  let notes;
  try {
    notes = JSON.parse(stored);
  } catch (error) {
    return [];
  }
  return Array.isArray(notes) ? notes : [];
}

function isEmptyNote(text) {
  return !text.trim();
}

function saveNote(text) {
  if (isEmptyNote(text) || text.length > 200) return false;
  const notes = loadNotes();
  notes.unshift({ text, createdAt: new Date().toISOString() });
  localStorage.setItem(notesKey, JSON.stringify(notes));
  return true;
}

function deleteNote(target) {
  const notes = loadNotes();
  const index = notes.findIndex((note) => note && note.createdAt === target.createdAt && note.text === target.text);
  if (index === -1) return false;
  notes.splice(index, 1);
  localStorage.setItem(notesKey, JSON.stringify(notes));
  return true;
}

function formatDate(value) {
  const date = new Date(value);
  if (value === "" || Number.isNaN(date.getTime())) return "日時不明";
  const pad = (number) => String(number).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function renderNotes(notes) {
  const list = document.getElementById("notes");
  list.replaceChildren();
  if (notes.length === 0) {
    const item = document.createElement("li");
    item.textContent = "メモはまだありません";
    list.append(item);
  }
  notes.forEach((note) => {
    const item = document.createElement("li");
    const time = document.createElement("time");
    time.dateTime = note.createdAt;
    time.textContent = formatDate(note.createdAt);
    const text = document.createElement("p");
    text.textContent = note.text;
    text.style.whiteSpace = "pre-wrap";
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "削除";
    button.addEventListener("click", () => {
      if (!confirm("このメモを削除しますか")) return;
      try {
        const deleted = deleteNote(note);
        if (refreshNotes()) {
          document.getElementById("message").textContent = deleted ? "" : "メモが見つかりませんでした";
        }
      } catch (error) {
        document.getElementById("message").textContent = "保存できませんでした";
      }
    });
    item.append(time, text, button);
    list.append(item);
  });
}

function refreshNotes() {
  try {
    renderNotes(loadNotes());
    return true;
  } catch (error) {
    document.getElementById("message").textContent = "保存できませんでした";
    return false;
  }
}

function initializeNotes() {
  const input = document.getElementById("note-text");
  const updateCount = () => {
    document.getElementById("note-count").textContent = `${input.value.length} / 200`;
    document.getElementById("save-note").disabled = input.value.length > 200;
  };
  input.addEventListener("input", updateCount);
  document.getElementById("note-form").addEventListener("submit", function (event) {
    event.preventDefault();
    const input = document.getElementById("note-text");
    const message = document.getElementById("message");
    try {
      if (!saveNote(input.value)) return;
      input.value = "";
      updateCount();
      message.textContent = "";
      refreshNotes();
    } catch (error) {
      message.textContent = "保存できませんでした";
    }
  });

  updateCount();
  refreshNotes();
}

if (typeof document !== "undefined") initializeNotes();

if (typeof module !== "undefined" && module.exports) {
  module.exports = { formatDate, isEmptyNote, loadNotes, saveNote, deleteNote };
}
