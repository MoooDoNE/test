// クイズの問題。問題の文・選択肢はここだけに置く。
// answer は正解の選択肢の添字（0 始まり）。採点（score）は別の PR で扱う。
var questions = [
  {
    text: "日本でいちばん高い山は？",
    choices: ["富士山", "北岳", "槍ヶ岳"],
    answer: 0
  },
  {
    text: "1 週間は何日？",
    choices: ["5 日", "7 日", "10 日"],
    answer: 1
  },
  {
    text: "水が凍る温度（1 気圧）は？",
    choices: ["10 ℃", "100 ℃", "0 ℃"],
    answer: 2
  }
];

if (typeof module !== "undefined" && module.exports) {
  module.exports = { questions: questions };
}
