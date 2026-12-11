const notesKey = "notes";

function loadNotes() {
  const stored = localStorage.getItem(notesKey);
  return stored === null ? [] : JSON.parse(stored);
}

function saveNote(text) {
  if (!text.trim()) return false;
  const notes = loadNotes();
  notes.unshift({ text, createdAt: new Date().toISOString() });
  localStorage.setItem(notesKey, JSON.stringify(notes));
  return true;
}

function formatDate(value) {
  const date = new Date(value);
  const pad = (number) => String(number).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function renderNotes(notes) {
  const list = document.getElementById("notes");
  list.replaceChildren();
  for (const note of notes) {
    const item = document.createElement("li");
    const time = document.createElement("time");
    time.dateTime = note.createdAt;
    time.textContent = formatDate(note.createdAt);
    const text = document.createElement("p");
    text.textContent = note.text;
    text.style.whiteSpace = "pre-wrap";
    item.append(time, text);
    list.append(item);
  }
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

document.getElementById("note-form").addEventListener("submit", function (event) {
  event.preventDefault();
  const input = document.getElementById("note-text");
  const message = document.getElementById("message");
  try {
    if (!saveNote(input.value)) return;
    input.value = "";
    message.textContent = "";
    refreshNotes();
  } catch (error) {
    message.textContent = "保存できませんでした";
  }
});

refreshNotes();
