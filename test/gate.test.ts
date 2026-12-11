import assert from "node:assert/strict";
import { afterEach, test, vi } from "vitest";
import { createGate, frameCap } from "../src/gate.ts";

afterEach(() => vi.useRealTimers());

test("a burst of changes draws on the leading and trailing frames only", () => {
  vi.useFakeTimers({ toFake: ["performance", "setTimeout", "clearTimeout"] });
  const drew: number[] = [];
  const gate = createGate(40, () => drew.push(performance.now()));
  gate.request();
  vi.advanceTimersByTime(10);
  gate.request();
  gate.request();
  vi.advanceTimersByTime(29);
  assert.deepEqual(drew, [0]);
  vi.advanceTimersByTime(1);
  assert.deepEqual(drew, [0, 40]);
  vi.advanceTimersByTime(300);
  assert.deepEqual(drew, [0, 40], "a quiet view does not draw");
});

test("disconnect cancels the waiting frame, and a new frame respects the device's changed pace", () => {
  vi.useFakeTimers({ toFake: ["performance", "setTimeout", "clearTimeout"] });
  const drew: number[] = [];
  const gate = createGate(30, () => drew.push(performance.now()));
  gate.request();
  gate.request();
  gate.cancel();
  gate.cancel();
  gate.setMinMs(50);
  vi.advanceTimersByTime(35);
  assert.deepEqual(drew, [0]);
  gate.request();
  vi.advanceTimersByTime(14);
  assert.deepEqual(drew, [0]);
  vi.advanceTimersByTime(1);
  assert.deepEqual(drew, [0, 50]);
});

test("the frame cap preserves a lower request and limits memory- or core-constrained devices", () => {
  assert.equal(frameCap(), 30);
  assert.equal(frameCap(30, { deviceMemory: 2, hardwareConcurrency: 8 }), 20);
  assert.equal(frameCap(30, { deviceMemory: 8, hardwareConcurrency: 2 }), 20);
  assert.equal(frameCap(15, { hardwareConcurrency: 2 }), 15);
  assert.equal(frameCap(0), 1);
});
