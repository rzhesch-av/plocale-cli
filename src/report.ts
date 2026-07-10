import type { Report } from "./analyze.ts";

const pad = (value: string, width: number): string => value.padEnd(width, " ");

const scriptSummary = (scripts: Record<string, number>): string =>
  Object.entries(scripts)
    .sort((a, b) => b[1] - a[1])
    .map(([name, count]) => `${name}:${count}`)
    .join(" ");

export function formatTable(report: Report): string {
  const lines: string[] = [];
  lines.push(`min ratio: ${report.minRatio.toFixed(2)}`);
  lines.push("");
  lines.push(`${pad("file", 34)}${pad("lines", 8)}${pad("letters", 9)}scripts`);
  for (const file of report.files) {
    lines.push(
      `${pad(file.file, 34)}${pad(String(file.lines), 8)}${pad(String(file.letters), 9)}${scriptSummary(file.scripts)}`,
    );
  }
  lines.push("");
  lines.push(`mixed lines: ${report.mixed.length}`);
  for (const finding of report.mixed.slice(0, 20)) {
    const top = (1 - finding.minority).toFixed(2);
    lines.push(`  ${finding.file}:${finding.line} [${finding.script} ${top}] ${finding.text}`);
  }
  return lines.join("\n");
}

export function toJson(report: Report): string {
  return JSON.stringify(
    {
      root: report.root,
      minRatio: report.minRatio,
      scripts: report.scripts,
      files: report.files,
      mixed: report.mixed,
    },
    null,
    2,
  );
}
