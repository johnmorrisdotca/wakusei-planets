import assert from "node:assert/strict";
import { test } from "vitest";
import { craftTrack } from "../src/craft-track.ts";
import { spacecraftPosition } from "../src/spacecraft.ts";

test("a path that has not been loaded says so", () => {
  assert.throws(() => spacecraftPosition("voyager1", Date.UTC(2026, 0, 1)), /voyager1/);
  assert.deepEqual(craftTrack("voyager1"), []);
  assert.deepEqual(craftTrack("roadster"), []);
});
