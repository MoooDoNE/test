// 採点。answers は各問で選んだ選択肢の添字の配列、questions は quiz-data.js の問題の配列。
// 正解の数（整数）を返す。画面（DOM）には触れない。
function score(answers, questions) {
  var count = 0;
  for (var i = 0; i < questions.length; i++) {
    if (answers[i] != null && answers[i] === questions[i].answer) {
      count += 1;
    }
  }
  return count;
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { score: score };
}

if (typeof document !== "undefined") {
  (function () {
    var correctLabel = "正解"; // 正解のときに出す文字
    var incorrectLabel = "不正解"; // 不正解のときに出す文字
    var current = 0; // 現在の問の添字
    var answers = []; // 各問で選んだ選択肢の添字

    var progress = document.getElementById("progress");
    var questionText = document.getElementById("question");
    var choicesList = document.getElementById("choices");
    var feedback = document.getElementById("feedback");
    var nextButton = document.getElementById("next");
    var result = document.getElementById("result");
    var retryButton = document.getElementById("retry");

    function render() {
      var q = questions[current];
      progress.textContent = (current + 1) + " / " + questions.length;
      questionText.textContent = q.text;
      feedback.textContent = "";
      nextButton.hidden = true;
      choicesList.textContent = "";
      q.choices.forEach(function (choice, index) {
        var li = document.createElement("li");
        var button = document.createElement("button");
        button.type = "button";
        button.textContent = choice;
        button.addEventListener("click", function () {
          select(index);
        });
        li.appendChild(button);
        choicesList.appendChild(li);
      });
    }

    // 選んだ答えを記録し、その場で正解・不正解を表示してから「次へ」を出す。
    function select(index) {
      answers[current] = index;
      var correct = index === questions[current].answer;
      feedback.textContent = correct ? correctLabel : incorrectLabel;
      Array.prototype.forEach.call(choicesList.querySelectorAll("button"), function (b) {
        b.disabled = true;
      });
      nextButton.hidden = false;
    }

    function next() {
      current += 1;
      if (current >= questions.length) {
        showResult();
        return;
      }
      render();
    }

    // 3 問に答え終えた後の結果。正解数は score の返り値を使う。
    function showResult() {
      questionText.textContent = "";
      choicesList.textContent = "";
      feedback.textContent = "";
      nextButton.hidden = true;
      result.textContent = questions.length + " 問中 " + score(answers, questions) + " 問正解";
      result.hidden = false;
      retryButton.hidden = false;
    }

    // 選んだ答えの記録を空にして 1 問目に戻る。
    function retry() {
      answers = [];
      current = 0;
      result.hidden = true;
      retryButton.hidden = true;
      render();
    }

    nextButton.addEventListener("click", next);
    retryButton.addEventListener("click", retry);
    render();
  })();
}
