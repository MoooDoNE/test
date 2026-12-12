const questions = [
  {
    question: "日本の首都はどこですか？",
    choices: ["東京", "大阪", "京都"],
    answer: 0
  },
  {
    question: "地球に最も近い恒星は何ですか？",
    choices: ["シリウス", "太陽", "北極星"],
    answer: 1
  },
  {
    question: "水が凍る温度は何度ですか？（標準気圧）",
    choices: ["100度", "50度", "0度"],
    answer: 2
  }
];

if (typeof module !== "undefined" && module.exports) {
  module.exports = questions;
}
