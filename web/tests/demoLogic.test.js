import test from "node:test";
import assert from "node:assert/strict";
import { validateDemoInput } from "../src/utils/validators.js";
import { INITIAL_DEMO_STATE } from "../src/data/demoSeed.js";

test("validateDemoInput rejects blank strings for all demo modes", () => {
  assert.equal(validateDemoInput("   ", "tasks").valid, false);
  assert.equal(validateDemoInput("", "memory").valid, false);
  assert.equal(validateDemoInput("\t ", "chat").valid, false);
});

test("validateDemoInput enforces minimum length of 2 characters", () => {
  const res = validateDemoInput("a", "tasks");
  assert.equal(res.valid, false);
  assert.match(res.error, /at least 2/i);
});

test("validateDemoInput trims valid entries and checks max lengths", () => {
  const validTask = validateDemoInput("  Review notes  ", "tasks");
  assert.equal(validTask.valid, true);
  assert.equal(validTask.value, "Review notes");

  const longMemory = "x".repeat(141);
  assert.equal(validateDemoInput(longMemory, "memory").valid, false);

  const validChat = "x".repeat(200);
  assert.equal(validateDemoInput(validChat, "chat").valid, true);
});

test("INITIAL_DEMO_STATE provides populated seed arrays", () => {
  assert.ok(INITIAL_DEMO_STATE.tasks.length >= 3);
  assert.ok(INITIAL_DEMO_STATE.chat.length >= 1);
  assert.ok(INITIAL_DEMO_STATE.memories.length >= 2);
});
