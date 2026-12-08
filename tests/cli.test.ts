import test from "node:test";
import assert from "node:assert/strict";

import { parseArgs } from "../src/cli.ts";

test("defaults to cwd and a 0.2 ratio", () => {
  const options = parseArgs([]);
  assert.deepEqual(options.paths, ["."]);
  assert.equal(options.minRatio, 0.2);
  assert.equal(options.json, false);
});

test("collects paths and flags", () => {
  const options = parseArgs(["prompts", "notes", "--json", "--min-ratio", "0.35"]);
  assert.deepEqual(options.paths, ["prompts", "notes"]);
  assert.equal(options.minRatio, 0.35);
  assert.equal(options.json, true);
});

test("rejects ratios outside the unit interval", () => {
  assert.throws(() => parseArgs(["--min-ratio", "0"]), /min-ratio/);
  assert.throws(() => parseArgs(["--min-ratio", "1.5"]), /min-ratio/);
});
