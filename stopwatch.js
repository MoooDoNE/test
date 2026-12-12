// ストップウォッチ。先頭の 2 関数は DOM に触れない（Node.js から require できる）

function elapsed(startedAt, pausedTotal, now) {
  return now - startedAt - pausedTotal;
}

// ms を mm:ss.cc に直す（cc は 1/100 秒）
function formatElapsed(ms) {
  const cs = Math.floor(ms / 10);
  const p = (n) => String(n).padStart(2, "0");
  return p(Math.floor(cs / 6000)) + ":" + p(Math.floor(cs / 100) % 60) + "." + p(cs % 100);
}

if (typeof module !== "undefined") {
  module.exports = { elapsed, formatElapsed };
}

if (typeof document !== "undefined") {
  const MAX_LAPS = 20;
  const $ = (id) => document.getElementById(id);
  let startedAt = 0, pausedTotal = 0, pausedAt = 0, timer = null;
  let state = "idle"; // idle | running | paused

  const current = () => elapsed(startedAt, pausedTotal, state === "paused" ? pausedAt : Date.now());
  const render = () => { $("time").textContent = formatElapsed(state === "idle" ? 0 : current()); };

  function toggle() {
    if (state === "idle") {
      startedAt = Date.now(); pausedTotal = 0;
    } else if (state === "paused") {
      pausedTotal += Date.now() - pausedAt;
    } else {
      pausedAt = Date.now(); state = "paused"; clearInterval(timer);
      sync(); render(); return;
    }
    state = "running";
    sync();
    timer = setInterval(render, 10);
  }

  // 状態に合うボタンだけ見せる
  function sync() {
    $("start").hidden = state !== "idle";
    $("pause").hidden = state !== "running";
    $("resume").hidden = state !== "paused";
  }

  function lap() {
    if (state === "idle") return;
    const li = document.createElement("li");
    li.textContent = formatElapsed(current());
    const list = $("laps");
    list.prepend(li); // 新しい順
    while (list.children.length > MAX_LAPS) list.lastElementChild.remove();
  }

  function reset() {
    clearInterval(timer);
    state = "idle";
    sync();
    $("laps").replaceChildren();
    render();
  }

  function setTheme(theme) {
    document.body.className = theme;
    localStorage.setItem("stopwatch-theme", theme);
  }

  for (const id of ["start", "pause", "resume"]) $(id).addEventListener("click", toggle);
  $("lap").addEventListener("click", lap);
  $("reset").addEventListener("click", reset);
  $("theme").addEventListener("click", () => setTheme(document.body.className === "dark" ? "light" : "dark"));
  setTheme(localStorage.getItem("stopwatch-theme") === "dark" ? "dark" : "light");

  document.addEventListener("keydown", (e) => {
    const t = e.target;
    if (t.closest("input, textarea, select") || t.isContentEditable) return;
    if (e.key === " ") { e.preventDefault(); toggle(); }
    else if (e.key === "l" || e.key === "L") lap();
    else if (e.key === "r" || e.key === "R") reset();
  });
  render();
}
