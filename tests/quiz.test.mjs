import { test } from "node:test";
import assert from "node:assert/strict";
import { fetchPage, loadScript } from "./helpers.mjs";

test("サーバーの問題を正解数として採点する", async () => {
  const { status } = await fetchPage("/quiz.js");
  assert.equal(status, 200);
  const { score } = await loadScript("/quiz.js");
  const { questions } = await loadScript("/quiz-data.js");
  const correct = Array.from(questions, (question) => question.answer);

  assert.equal(score(correct, questions), questions.length);
  assert.equal(score([null, correct[1]], questions), 1);
  assert.equal(score([], questions), 0);
  assert.equal(score([...correct, 99], questions), questions.length);
  assert.equal(typeof score(correct, questions), "number");
});

test("null と不足した回答は正解値が未設定でも不正解になる", async () => {
  const { score } = await loadScript("/quiz.js");
  assert.equal(score([null], [{ answer: null }, { answer: undefined }]), 0);
});
