// 採点。answers は各問で選んだ選択肢の添字の配列、questions は quiz-data.js の問題の配列。
// 正解の数（整数）を返す。画面（DOM）には触れない。
function score(answers, questions) {
  var count = 0;
  for (var i = 0; i < questions.length; i++) {
    if (answers[i] === questions[i].answer) {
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
        // 最後の問の後の表示は別の PR で作る。ここでは何も描画せず終える。
        choicesList.textContent = "";
        feedback.textContent = "";
        nextButton.hidden = true;
        return;
      }
      render();
    }

    nextButton.addEventListener("click", next);
    render();
  })();
}
