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
