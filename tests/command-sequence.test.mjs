import test from "node:test";
import assert from "node:assert/strict";
import { processCommandSnapshot } from "../web/shared/command-sequence.js";

test("does not replay the stored command on the first snapshot after refresh", () => {
  assert.deepEqual(
    processCommandSnapshot({ action: "right", seq: 8 }, 0, true),
    { lastSequence: 8, action: null }
  );
});

test("accepts a new sequential command after the initial snapshot", () => {
  assert.deepEqual(
    processCommandSnapshot({ action: "select", seq: 9 }, 8, false),
    { lastSequence: 9, action: "select" }
  );
});

test("ignores duplicate and out-of-order command sequence numbers", () => {
  assert.deepEqual(
    processCommandSnapshot({ action: "left", seq: 9 }, 9, false),
    { lastSequence: 9, action: null }
  );
  assert.deepEqual(
    processCommandSnapshot({ action: "left", seq: 7 }, 9, false),
    { lastSequence: 9, action: null }
  );
});

test("rejects unknown actions and invalid sequence numbers", () => {
  assert.deepEqual(
    processCommandSnapshot({ action: "launch-app", seq: 10 }, 9, false),
    { lastSequence: 9, action: null }
  );
  assert.deepEqual(
    processCommandSnapshot({ action: "home", seq: 0 }, 9, false),
    { lastSequence: 9, action: null }
  );
  assert.deepEqual(
    processCommandSnapshot({ action: "home", seq: 1.5 }, 9, false),
    { lastSequence: 9, action: null }
  );
});
