import { readFileSync, readdirSync, statSync } from "node:fs";
import { extname, join, relative, resolve } from "node:path";

import { MIN_LETTERS, lineStats, minorityRatio, type ScriptName } from "./scripts.ts";

export interface LineFinding {
  file: string;
  line: number;
  script: ScriptName;
  minority: number;
  text: string;
}

export interface FileReport {
  file: string;
  lines: number;
  letters: number;
  scripts: Record<string, number>;
  mixed: LineFinding[];
}

export interface Report {
  root: string;
  minRatio: number;
  files: FileReport[];
  mixed: LineFinding[];
  scripts: Record<string, number>;
}

const TEXT_EXTENSIONS = new Set([".txt", ".md", ".prompt", ".tmpl"]);

export function collectFiles(root: string): string[] {
  const found: string[] = [];
  const walk = (dir: string): void => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.name === "node_modules" || entry.name.startsWith(".")) {
        continue;
      }
      const full = join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
        continue;
      }
      if (TEXT_EXTENSIONS.has(extname(entry.name))) {
        found.push(full);
      }
    }
  };
  walk(root);
  return found.sort();
}

export function analyzeText(file: string, text: string, minRatio: number): FileReport {
  const report: FileReport = { file, lines: 0, letters: 0, scripts: {}, mixed: [] };
  const rows = text.split(/\r?\n/);
  rows.forEach((row, index) => {
    if (row.trim() === "") {
      return;
    }
    report.lines += 1;
    const stats = lineStats(row);
    if (stats.letters < MIN_LETTERS) {
      return;
    }
    report.letters += stats.letters;
    for (const [script, count] of stats.counts) {
      report.scripts[script] = (report.scripts[script] ?? 0) + count;
    }
    const share = minorityRatio(stats);
    if (share >= minRatio) {
      report.mixed.push({
        file,
        line: index + 1,
        script: stats.dominant,
        minority: share,
        text: row.trim(),
      });
    }
  });
  return report;
}

export function analyzePaths(paths: string[], minRatio: number): Report {
  const files: FileReport[] = [];
  for (const target of paths) {
    const full = resolve(target);
    const batch = statSync(full).isDirectory() ? collectFiles(full) : [full];
    for (const file of batch) {
      const label = relative(process.cwd(), file) || file;
      files.push(analyzeText(label, readFileSync(file, "utf8"), minRatio));
    }
  }
  const scripts: Record<string, number> = {};
  const mixed: LineFinding[] = [];
  for (const file of files) {
    mixed.push(...file.mixed);
    for (const [script, count] of Object.entries(file.scripts)) {
      scripts[script] = (scripts[script] ?? 0) + count;
    }
  }
  return { root: process.cwd(), minRatio, files, mixed, scripts };
}
