import test from "node:test";
import assert from "node:assert/strict";
import { GAME_CATALOG, createGameState, moveGameSelection, answerGameQuestion, advanceGame } from "../web/shared/game-engine.js";

test("catalog exposes three distinct playable games", () => {
  assert.deepEqual(GAME_CATALOG.map(game => game.id), ["trivia", "true-false", "quick-math"]);
  for (const game of GAME_CATALOG) assert.equal(createGameState(game.id).questions.length, 5);
});

test("answering awards a point once and advancing resets the selection", () => {
  let state = createGameState("trivia");
  state = answerGameQuestion(state);
  assert.equal(state.score, 0);
  state = advanceGame(state);
  state = { ...state, selected: 2 };
  state = answerGameQuestion(state);
  assert.equal(state.score, 1);
  assert.equal(answerGameQuestion(state).score, 1);
  state = advanceGame(state);
  assert.equal(state.index, 2);
  assert.equal(state.selected, 0);
  assert.equal(state.answered, false);
});

test("true/false selection stays within its two answers", () => {
  const state = createGameState("true-false");
  assert.equal(moveGameSelection(state, "right"), 1);
  assert.equal(moveGameSelection(state, "left"), 0);
});

test("unknown game identifiers are rejected", () => {
  assert.throws(() => createGameState("unknown"), /Unknown game/);
});

test("quick math accepts the correct answer and scores exactly once", () => {
  let state = createGameState("quick-math");
  state = { ...state, selected: 2 };
  state = answerGameQuestion(state);
  assert.equal(state.lastCorrect, true);
  assert.equal(state.score, 1);
  assert.equal(answerGameQuestion(state).score, 1);
});

test("four-choice navigation follows the two-column TV layout without leaving its bounds", () => {
  let state = createGameState("trivia");
  state = { ...state, selected: moveGameSelection(state, "right") };
  assert.equal(state.selected, 1);
  state = { ...state, selected: moveGameSelection(state, "right") };
  assert.equal(state.selected, 1);
  state = { ...state, selected: moveGameSelection(state, "down") };
  assert.equal(state.selected, 3);
  state = { ...state, selected: moveGameSelection(state, "down") };
  assert.equal(state.selected, 3);
  state = { ...state, selected: moveGameSelection(state, "left") };
  assert.equal(state.selected, 2);
  state = { ...state, selected: moveGameSelection(state, "up") };
  assert.equal(state.selected, 0);
});
