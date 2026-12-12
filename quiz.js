(function () {
  var current = 0; // 現在の問の添字

  var progress = document.getElementById("progress");
  var questionText = document.getElementById("question");
  var choicesList = document.getElementById("choices");

  function render() {
    var q = questions[current];
    progress.textContent = (current + 1) + " / " + questions.length;
    questionText.textContent = q.text;
    choicesList.textContent = "";
    q.choices.forEach(function (choice) {
      var li = document.createElement("li");
      var button = document.createElement("button");
      button.type = "button";
      button.textContent = choice;
      button.addEventListener("click", next);
      li.appendChild(button);
      choicesList.appendChild(li);
    });
  }

  function next() {
    current += 1;
    if (current >= questions.length) {
      // 最後の問の後の表示は別の PR で作る。ここでは何も描画せず終える。
      choicesList.textContent = "";
      return;
    }
    render();
  }

  render();
})();
