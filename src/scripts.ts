export type ScriptName =
  | "latin"
  | "cyrillic"
  | "greek"
  | "han"
  | "kana"
  | "hangul"
  | "arabic"
  | "hebrew"
  | "thai"
  | "devanagari"
  | "other";

export interface ScriptRange {
  readonly name: ScriptName;
  readonly start: number;
  readonly end: number;
}

export const SCRIPT_RANGES: readonly ScriptRange[] = [
  { name: "latin", start: 0x0041, end: 0x024f },
  { name: "greek", start: 0x0370, end: 0x03ff },
  { name: "cyrillic", start: 0x0400, end: 0x04ff },
  { name: "hebrew", start: 0x0590, end: 0x05ff },
  { name: "arabic", start: 0x0600, end: 0x06ff },
  { name: "devanagari", start: 0x0900, end: 0x097f },
  { name: "thai", start: 0x0e00, end: 0x0e7f },
  { name: "kana", start: 0x3040, end: 0x30ff },
  { name: "han", start: 0x3400, end: 0x9fff },
  { name: "hangul", start: 0xac00, end: 0xd7af },
];

export function scriptOf(codePoint: number): ScriptName {
  for (const range of SCRIPT_RANGES) {
    if (codePoint >= range.start && codePoint <= range.end) {
      return range.name;
    }
  }
  return "other";
}

export interface LineStats {
  readonly letters: number;
  readonly counts: ReadonlyMap<ScriptName, number>;
  readonly dominant: ScriptName;
  readonly dominantRatio: number;
}

export const MIN_LETTERS = 4;

export function lineStats(line: string): LineStats {
  const counts = new Map<ScriptName, number>();
  let letters = 0;
  for (const char of line) {
    const script = scriptOf(char.codePointAt(0) ?? 0);
    if (script === "other") {
      continue;
    }
    letters += 1;
    counts.set(script, (counts.get(script) ?? 0) + 1);
  }
  let dominant: ScriptName = "other";
  let best = 0;
  for (const [script, count] of counts) {
    if (count > best) {
      dominant = script;
      best = count;
    }
  }
  return {
    letters,
    counts,
    dominant,
    dominantRatio: letters === 0 ? 0 : best / letters,
  };
}

export function minorityRatio(stats: LineStats): number {
  if (stats.letters === 0) {
    return 0;
  }
  return 1 - stats.dominantRatio;
}
