import test from "node:test";
import assert from "node:assert/strict";
import { moveQuizSelection } from "../web/shared/quiz-navigation.js";

test("left and right stay in the same row", () => {
  assert.equal(moveQuizSelection(1, "left"), 0);
  assert.equal(moveQuizSelection(0, "left"), 0);
  assert.equal(moveQuizSelection(0, "right"), 1);
  assert.equal(moveQuizSelection(1, "right"), 1);
  assert.equal(moveQuizSelection(3, "left"), 2);
  assert.equal(moveQuizSelection(2, "right"), 3);
});

test("up and down stay in the same column", () => {
  assert.equal(moveQuizSelection(2, "up"), 0);
  assert.equal(moveQuizSelection(3, "up"), 1);
  assert.equal(moveQuizSelection(0, "up"), 0);
  assert.equal(moveQuizSelection(1, "up"), 1);
  assert.equal(moveQuizSelection(0, "down"), 2);
  assert.equal(moveQuizSelection(1, "down"), 3);
  assert.equal(moveQuizSelection(2, "down"), 2);
  assert.equal(moveQuizSelection(3, "down"), 3);
});

test("unknown commands and invalid positions are safe", () => {
  assert.equal(moveQuizSelection(2, "select"), 2);
  assert.equal(moveQuizSelection(-1, "left"), 0);
  assert.equal(moveQuizSelection(4, "right"), 0);
});
