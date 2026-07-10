import { pathToFileURL } from "node:url";

import { analyzePaths } from "./analyze.ts";
import { formatTable, toJson } from "./report.ts";

export interface Options {
  paths: string[];
  minRatio: number;
  json: boolean;
}

export class HelpRequested extends Error {
  constructor() {
    super("help");
    this.name = "HelpRequested";
  }
}

export const USAGE = [
  "plocale <paths...> [options]",
  "",
  "Options:",
  "  --min-ratio <n>  minority script share that flags a line (default 0.2)",
  "  --json           print the report as JSON",
  "  -h, --help       show this text",
].join("\n");

export function parseArgs(argv: string[]): Options {
  const paths: string[] = [];
  let minRatio = 0.2;
  let json = false;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--json") {
      json = true;
      continue;
    }
    if (arg === "--min-ratio") {
      const raw = argv[i + 1];
      if (raw === undefined) {
        throw new Error("--min-ratio needs a value");
      }
      const value = Number.parseFloat(raw);
      if (!Number.isFinite(value) || value <= 0 || value > 1) {
        throw new Error("--min-ratio must be inside (0, 1]");
      }
      minRatio = value;
      i += 1;
      continue;
    }
    if (arg === "--help" || arg === "-h") {
      throw new HelpRequested();
    }
    if (arg.startsWith("-")) {
      throw new Error(`unknown flag: ${arg}`);
    }
    paths.push(arg);
  }
  if (paths.length === 0) {
    paths.push(".");
  }
  return { paths, minRatio, json };
}

export function run(argv: string[]): number {
  let options: Options;
  try {
    options = parseArgs(argv);
  } catch (error) {
    if (error instanceof HelpRequested) {
      console.log(USAGE);
      return 0;
    }
    console.error(`plocale: ${(error as Error).message}`);
    return 2;
  }
  const report = analyzePaths(options.paths, options.minRatio);
  console.log(options.json ? toJson(report) : formatTable(report));
  return report.mixed.length > 0 ? 1 : 0;
}

const entry = process.argv[1];
if (entry !== undefined && import.meta.url === pathToFileURL(entry).href) {
  process.exitCode = run(process.argv.slice(2));
}
