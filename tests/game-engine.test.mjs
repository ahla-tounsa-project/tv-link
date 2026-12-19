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
