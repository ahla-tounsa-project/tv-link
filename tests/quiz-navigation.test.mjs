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


test("maps Android TV directional and select keys", async () => {
  const { mapTvRemoteKey } = await import("../web/shared/quiz-navigation.js");
  assert.equal(mapTvRemoteKey("ArrowUp"), "up");
  assert.equal(mapTvRemoteKey("ArrowDown"), "down");
  assert.equal(mapTvRemoteKey("ArrowLeft"), "left");
  assert.equal(mapTvRemoteKey("ArrowRight"), "right");
  assert.equal(mapTvRemoteKey("Enter"), "select");
  assert.equal(mapTvRemoteKey("", 23), "select");
});

test("maps TV back and home keys and ignores unknown keys", async () => {
  const { mapTvRemoteKey } = await import("../web/shared/quiz-navigation.js");
  assert.equal(mapTvRemoteKey("Escape"), "back");
  assert.equal(mapTvRemoteKey("", 4), "back");
  assert.equal(mapTvRemoteKey("Home"), "home");
  assert.equal(mapTvRemoteKey("PageDown"), "next");
  assert.equal(mapTvRemoteKey("Unidentified", 0), null);
});


test("maps Android TV center, space and home key codes", async () => {
  const { mapTvRemoteKey } = await import("../web/shared/quiz-navigation.js");
  assert.equal(mapTvRemoteKey("", 66), "select");
  assert.equal(mapTvRemoteKey("", 62), "select");
  assert.equal(mapTvRemoteKey("", 3), "home");
});
