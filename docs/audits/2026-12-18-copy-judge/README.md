# Copy judge calibration, round 1 (2026-12-18)

Does the `copy-judge` agent score lines the way the owner would? Plan: `drafts/PROPOSAL-copy-judge.md`, section 3. Rubric: `docs/copy-judge/RUBRIC.md`.

## Files

| File | What | Who opens it |
| --- | --- | --- |
| `set.csv` | The 60 lines, shuffled: id, register, screen, what it points at, text | Anyone |
| `owner.csv` | The same lines with empty U, J, C, P, L, F columns (`-` where a criterion doesn't apply to the register) | **The owner fills it in** |
| `judge-1.b64`, `judge-2.b64` | The judge's two blind runs (CSV stored base64, so they can't be read at a glance) | Nobody, until the owner has scored |
| `key.b64` | Where each line came from (game, a session version, or planted to break a criterion) | Nobody, until the owner has scored |

The lines are a mix of what the game says today, versions written in the 2026-12-16/17 sessions, and lines written on purpose to break one criterion each. They are shuffled, and nothing in `owner.csv` says which is which.

## Scoring (the owner)

1. Read `docs/copy-judge/RUBRIC.md` once, anchors included.
2. Open `owner.csv` in a spreadsheet (Google Sheets, Numbers or Excel: File › Import).
3. For each line, put 0, 1 or 2 under each criterion that hasn't got a `-`. Imagine the line on its screen, read once by someone in their first hour with the game. Score what is there, not what you'd write.
4. `notes` is optional: a few words on any score you weren't sure of.
5. Don't look at `judge-*.b64` or `key.b64` until you've finished. Save as CSV over `owner.csv`.

About an hour for all 60. It can be done in sittings.

## Then

```bash
node scripts/kappa.mjs docs/audits/2026-12-18-copy-judge/owner.csv docs/audits/2026-12-18-copy-judge/judge-1.b64 --key docs/audits/2026-12-18-copy-judge/key.b64
```

Targets: weighted kappa of at least 0.6 on every criterion, and at least 0.7 on U, C and the verdict. Where they disagree, the owner and Claude read the lines and sharpen the rubric. Then a fresh, held-out set of 30 lines (round 2) checks that the rubric learned the standard, not these 60.

## The judge against itself

```bash
node scripts/kappa.mjs docs/audits/2026-12-18-copy-judge/judge-1.b64 docs/audits/2026-12-18-copy-judge/judge-2.b64
```

Target 0.8. If the judge can't agree with itself, it can't agree with the owner.

## Results so far

**The judge against itself (2026-12-18).** Two blind runs in fresh sessions, run as a general agent told to follow `.claude/agents/copy-judge.md` (a new agent file only registers when a session starts). Quadratic-weighted kappa:

| U | J | C | P | L | F | verdict |
| --- | --- | --- | --- | --- | --- | --- |
| 0.91 | 0.92 | 0.95 | 0.84 | 0.94 | **0.72** | 0.94 |

- Every criterion meets the 0.8 target except **F (flavour pays its way)**, at 0.72.
- Both runs scored the criterion each planted line was written to break below 2: 19 of 19. The 20th planted line is flavour meant to cost nothing, so it has no criterion to catch.

**What the two runs found hard (for tuning after the owner's round, not before, so this round stays one rubric):**
1. **One fault, several criteria.** Should jargon that also blocks understanding and also replaces the plain word lose points on U, J and F together?
2. **P = 0 or P = 1** when a line points at one thing but leaves out what it is or what to do.
3. **An untranslated word in a story line** (U).
4. **C when the rule can't be checked** in the code yet (for example, a setting not built). The runs scored 2 and noted the gap.

**The owner against the judge:** waiting for `owner.csv`.
