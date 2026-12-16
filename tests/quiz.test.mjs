import { test } from "node:test";
import assert from "node:assert/strict";
import { loadScript } from "./helpers.mjs";

async function loadQuiz() {
  const { questions } = await loadScript("/quiz-data.js");
  const { score } = await loadScript("/quiz.js");
  return { questions, score };
}

test("全問正解を数える", async () => {
  const { questions, score } = await loadQuiz();
  assert.equal(score(questions.map((question) => question.answer), questions), questions.length);
});

test("null と不足した回答を不正解に数える", async () => {
  const { questions, score } = await loadQuiz();
  assert.equal(score([questions[0].answer, null], questions), 1);
  assert.equal(score([], questions), 0);
  assert.equal(score([null], [{ answer: null }]), 0);
  assert.equal(score([], [{ answer: undefined }]), 0);
});

test("問題数を超える回答は採点しない", async () => {
  const { questions, score } = await loadQuiz();
  const answers = questions.map((question) => question.answer);
  assert.equal(score([...answers, 0, 1], questions), questions.length);
});
