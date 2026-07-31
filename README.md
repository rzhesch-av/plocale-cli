# plocale-cli

Point it at a folder of prompt files and it reports which lines mix scripts, so a half-translated prompt does not slip into production.

```console
$ node --experimental-strip-types src/cli.ts prompts/ --min-ratio 0.2
min ratio: 0.20

file                              lines   letters  scripts
prompts/support.txt               42      3180     latin:3010 cyrillic:170
prompts/triage.prompt             18      940      latin:910 han:30

mixed lines: 1
  prompts/support.txt:17 [latin 0.62] refund policy applies to возврат too
```

Exit code is 1 when at least one line was flagged, 2 on a bad flag, 0 when the corpus is clean. That is enough to wire it into a cron job or a pre-commit hook.

## How it works

- Each code point is bucketed into a script block: latin, cyrillic, greek, han, kana, hangul, arabic, hebrew, thai, devanagari.
- Punctuation, digits and whitespace are ignored, so `--min-ratio` compares letters only.
- A line is flagged when its minority script share is at or above the ratio. Default is 0.2.
- Lines with fewer than four letters are skipped; short labels produce noisy ratios.

## Options

| flag | default | meaning |
| --- | --- | --- |
| `--min-ratio <n>` | `0.2` | minority share in (0, 1] that flags a line |
| `--json` | off | dump the whole report as JSON |
| `-h`, `--help` | | print usage |

Paths default to the current directory. Directories are walked for `.txt`, `.md`, `.prompt` and `.tmpl` files, skipping dot entries and `node_modules`.

## Output

The table lists every scanned file with its line count, letter count and script totals. The mixed block prints at most 20 findings as `file:line [dominant ratio] text`. `--json` keeps the same fields plus per-file findings.

## Project layout

- `src/scripts.ts` maps code points to script names and scores a single line.
- `src/analyze.ts` walks paths and aggregates per-file and corpus totals.
- `src/report.ts` renders the table and the JSON form.
- `src/cli.ts` parses flags and sets the exit code.

## Development

```console
$ node --experimental-strip-types --test tests/
$ node --experimental-strip-types src/cli.ts --help
```

No dependencies; everything runs on Node 22 built-ins.

## Limits

Script detection is range based, so mixed Latin/Cyrillic lookalikes are caught but transliterated text is not. Binary and PDF inputs are out of scope.
