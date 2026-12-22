# Copy judge calibration, round 3 (card text)

Round 2 (`docs/audits/2026-12-19-copy-judge-r2/`) put the owner and the judge at a verdict kappa of 0.36 to 0.47. Most of the gap was a card style the rubric didn't have. The owner asked for the judge and the writer to take that style (2026-12-22: `WRITING_GUIDE.md` "Card text", `docs/copy-judge/RUBRIC.md` card rules), then a retest on new text. This round is 30 trait and gear cards neither has seen.

| File | What | Who opens it |
| --- | --- | --- |
| `set.csv` | The 30 cards, shuffled (seed 20261222) | Everyone |
| `owner.csv` | The owner's sheet: a verdict and a note per line | The owner |
| `judge-r3-1.b64`, `judge-r3-2.b64` | The judge's two blind runs | Nobody, until the owner has scored |
| `key.b64` | Where each line came from | Nobody, until the owner has scored |

A mix of trait cards as the game has them, cards rewritten in the new card style, and lines planted to break one rule each.

## Scoring (the owner)

S (Ship) or not (F or R; either is fine, since only Ship or not is measured), with a few words when it isn't S. Paste in chat as "N07 F they get".

## Then

```bash
node scripts/kappa.mjs docs/audits/2026-12-22-copy-judge-r3/owner.csv docs/audits/2026-12-22-copy-judge-r3/judge-r3-1.b64 --key docs/audits/2026-12-22-copy-judge-r3/key.b64
```

Target: the `ship` row at 0.7 or more.

## Results (2026-12-22)

**The judge against itself:** ship or not 1.00 (30 of 30 the same), verdict 0.96. Both runs caught all 9 planted faults.

**The owner against the judge:** ship or not **0.13** (16 of 30 the same), verdict 0.34 to 0.41. Worse than round 2, and the cause is the new card rule:

1. **"They" on a card is fine with the owner.** The owner shipped eight cards the judge failed only for "They get…" as the subject (N04, N05, N10, N18, N22, N28, N29, and the planted N21). The rule drawn from round 2 ("no pronoun subject") read too much into notes that were about "it", "one", "ours" and clumsy phrasing. What the owner does fail: "it" for a runner (N26: "IT IT IT"), "one" (N14), "so they" tacked on (N11).
2. **The em dash fails again** (N25, F). Round 2's M28 was the exception, not the rule.
3. **Consistency across cards:** the owner wants colons used the same way on every card (N27).
4. **Facts and effects the owner can't see:** the owner shipped "Respected on the street" (N24), which leaves out every effect, and asked whether N02 and N05 are true. As in rounds 1 and 2, this is where the judge adds what reading can't.

**The owner on point 1 (2026-12-22):** "they is preferably kept out, so that's my issue". The rule stands; the eight "They get" cards the owner shipped were the owner's slip, not the judge's. Without them, the owner and the judge agree on ship or not on 24 of 30. The other changes from this round went into the rubric: an em dash is L = 1 again (Fix), and a card that mixes sentences and colon lead-ins is F = 1.
