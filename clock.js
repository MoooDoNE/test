// 時計の処理（formatTime / formatDate は画面に依らない関数）

const CLOCK_STORAGE_KEY = "clock-use24h";

function pad2(number) {
  return String(number).padStart(2, "0");
}

// 環境の地域設定によらず固定の形にする
// 24 時間制: 09:05:03 / 12 時間制: 午前 9:05:03
function formatTime(date, use24h) {
  const hours = date.getHours();
  const minutes = pad2(date.getMinutes());
  const seconds = pad2(date.getSeconds());
  if (use24h) {
    return `${pad2(hours)}:${minutes}:${seconds}`;
  }
  const period = hours < 12 ? "午前" : "午後";
  const hours12 = hours % 12 === 0 ? 12 : hours % 12;
  return `${period} ${hours12}:${minutes}:${seconds}`;
}

// 環境の地域設定によらず日本語の曜日を表示する
function formatDate(date) {
  const weekdays = ["日", "月", "火", "水", "木", "金", "土"];
  return `${date.getFullYear()}/${date.getMonth() + 1}/${date.getDate()}(${weekdays[date.getDay()]})`;
}

// 画面の処理（ブラウザーでだけ動く）
if (typeof document !== "undefined") {
  let use24h = false;
  try {
    use24h = localStorage.getItem(CLOCK_STORAGE_KEY) === "true";
  } catch (e) {
    // 保存を読めない環境では 12 時間制のまま
  }

  const dateEl = document.getElementById("date");
  const timeEl = document.getElementById("time");
  const toggleEl = document.getElementById("toggle");

  const renderClock = function () {
    const now = new Date();
    dateEl.textContent = formatDate(now);
    timeEl.textContent = formatTime(now, use24h);
    toggleEl.textContent = use24h ? "12 時間制にする" : "24 時間制にする";
  };

  toggleEl.addEventListener("click", function () {
    use24h = !use24h;
    try {
      localStorage.setItem(CLOCK_STORAGE_KEY, String(use24h));
    } catch (e) {
      // 保存できなくても表示は切り替える
    }
    renderClock();
  });

  renderClock();
  setInterval(renderClock, 1000);
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { formatTime, formatDate };
}
