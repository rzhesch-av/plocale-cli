import test from "node:test";
import assert from "node:assert/strict";

import { analyzeText } from "../src/analyze.ts";
import { lineStats, scriptOf } from "../src/scripts.ts";

const cp = (char: string): number => char.codePointAt(0) ?? 0;

test("maps code points to script blocks", () => {
  assert.equal(scriptOf(cp("a")), "latin");
  assert.equal(scriptOf(cp("д")), "cyrillic");
  assert.equal(scriptOf(cp("漢")), "han");
  assert.equal(scriptOf(cp("7")), "other");
});

test("scores a single line", () => {
  const stats = lineStats("refund policy возврат");
  assert.equal(stats.letters, 19);
  assert.equal(stats.dominant, "latin");
  assert.ok(stats.dominantRatio > 0.6);
});

test("flags mixed lines above the ratio", () => {
  const text = "plain english only\nrefund policy возврат\n";
  const report = analyzeText("prompts/a.txt", text, 0.2);
  assert.equal(report.lines, 2);
  assert.equal(report.mixed.length, 1);
  assert.equal(report.mixed[0].line, 2);
  assert.equal(report.mixed[0].script, "latin");
});

test("keeps quiet when the ratio is high", () => {
  const report = analyzeText("prompts/a.txt", "refund policy возврат\n", 0.5);
  assert.equal(report.mixed.length, 0);
});

test("skips lines with too few letters", () => {
  const report = analyzeText("prompts/a.txt", "ok д\n", 0.1);
  assert.equal(report.mixed.length, 0);
});
