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

**The quick way (owner, 2026-12-19: the full scheme is cumbersome by hand).** Give each line a verdict, Ship, Fix or Rewrite (S, F or R in the `verdict` column), and a few words on what's wrong when it isn't Ship. Claude turns the words into criteria where they name one ("unclear", "jargon", "too long", "bad rhythm"). A line with only a verdict counts towards the verdict's kappa, which is the number that decides whether the judge can be trusted. The per-criterion kappas then come from the lines where a note names a criterion. Leave C blank unless you know the rule: it is about what the code does, and a blank C doesn't count against Ship.


## Then

```bash
node scripts/kappa.mjs docs/audits/2026-12-18-copy-judge/owner.csv docs/audits/2026-12-18-copy-judge/judge-v2-1.b64 --key docs/audits/2026-12-18-copy-judge/key.b64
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

**Round 1 redone on the updated rubric (2026-12-18, `judge-v2-1.b64`, `judge-v2-2.b64`).** The owner's feedback on lines L01 to L04 set the house voice for teaching text (WRITING_GUIDE.md). RUBRIC.md gained four scoring rules from it: casual words that keep the meaning exact score F = 2; an em dash in a sentence scores L = 1; a vague pronoun scores U = 1, or U = 0 when the reader can't tell at all; "X lets you…" scores P = 1. Both judge runs were redone blind on that rubric, this time with the registered `copy-judge` agent. The first-rubric runs stay as the record. Score `owner.csv` against the updated rubric, so that the owner and the judge use the same standard.

| U | J | C | P | L | F | verdict |
| --- | --- | --- | --- | --- | --- | --- |
| 0.96 | 0.93 | 0.91 | 0.95 | 0.88 | 0.91 | 0.97 |

- Every criterion now meets the 0.8 target. F rose from 0.72 to 0.91.
- Both runs again caught 19 of 19 planted faults.
- Still hard to apply: one fault (slang) losing points on U, J and F together; the "about 40 words" limit for L on teaching lines of 44 to 48 words that keep to one idea a sentence; C on rules the code doesn't have yet.

**The owner against the judge (2026-12-19).** The owner scored all 60: L42 to L60 as criteria, the rest as a verdict and a note ("The quick way"). Run against the updated-rubric judge runs:

| | U | J | C | P | L | F | verdict |
| --- | --- | --- | --- | --- | --- | --- | --- |
| owner vs judge-v2-1 | 0.61 | 0.61 | 1.00 (6 lines) | 0.63 | 0.30 | 0.40 | **0.31** |
| owner vs judge-v2-2 | 0.56 | 0.79 | 1.00 (6 lines) | 0.26 | 0.53 | 0.27 | **0.30** |

The verdict's kappa is 0.30 to 0.31 ("fair"), short of the 0.7 target. The per-criterion numbers rest on few lines (the owner named a criterion on 19 to 29). The disagreements split three ways:

1. **The owner is stricter on how a line reads (about 21 lines: owner Fix, judge Ship).** These are game lines and session drafts that are clear and correct but stop-start, oddly worded or off the house voice: "the room only sleeps three", "starting out", "a letter on a face", "the read", "Nobody is carrying these", "Watch live lets you", "12.5% faster or what?". The rubric lets a clear, correct line ship however it reads. This is the main gap.
2. **The judge catches what reading alone can't (5 planted lines: owner Ship, judge Rewrite).** Wrong facts (L12 capsules "twice as fast", L53 the Elders' Table wage): only the code can tell. The owner doubted four other lines and three of them were planted wrong (L15, L31, L32); L57 is right.
3. **Real differences of taste (to settle in the rubric):** a warm line that says nothing about the button it points at (L38: owner "Great", judge Rewrite); long but followable sentences (L35, L58: owner fine or L 1, judge Rewrite at L 0); a bare number readout (L55: owner "fine maybe", judge Rewrite).

**A judge miss:** both runs scored L16 and L43 ("switch tips on in Settings") C = 2, but the game has no Settings screen. The rubric's "C when the rule isn't built yet" gap.


