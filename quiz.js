function score(answers, questions) {
  return questions.reduce(function (total, question, index) {
    return total + (answers[index] === question.answer ? 1 : 0);
  }, 0);
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { score };
}

if (typeof document !== "undefined") {
const feedbackDelayMs = 1000;
let currentQuestion = 0;
let answers = [];
const progressEl = document.getElementById("progress");
const questionEl = document.getElementById("question");
const choicesEl = document.getElementById("choices");
const resultEl = document.getElementById("result");
const restartEl = document.getElementById("restart");

function render() {
  choicesEl.replaceChildren();
  if (currentQuestion === questions.length) {
    progressEl.textContent = "";
    questionEl.textContent = "";
    resultEl.textContent = `${questions.length} 問中 ${score(answers, questions)} 問正解。`;
    restartEl.hidden = false;
    return;
  }

  const question = questions[currentQuestion];
  progressEl.textContent = `${currentQuestion + 1} / ${questions.length}`;
  questionEl.textContent = question.question;
  resultEl.textContent = "";
  restartEl.hidden = true;
  question.choices.forEach(function (choice, index) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = choice;
    button.addEventListener("click", function () {
      answers.push(index);
      resultEl.textContent = index === question.answer ? "正解" : "不正解";
      choicesEl.querySelectorAll("button").forEach(function (choiceButton) {
        choiceButton.disabled = true;
      });
      setTimeout(function () {
        currentQuestion++;
        render();
      }, feedbackDelayMs);
    });
    choicesEl.appendChild(button);
  });
}

restartEl.addEventListener("click", function () {
  currentQuestion = 0;
  answers = [];
  render();
});

render();
}
