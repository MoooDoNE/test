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
    resultEl.textContent = `${answers.length}問に回答しました。`;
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
      currentQuestion++;
      render();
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
