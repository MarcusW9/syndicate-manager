# Copy judge calibration, round 2 (held out)

Round 1 (`docs/audits/2026-12-18-copy-judge/`) put the owner and the judge at a verdict kappa of 0.31. The rubric was tuned on what the owner said (`docs/copy-judge/RUBRIC.md`, 2026-12-19: a line must read naturally to ship). This round checks the tuned rubric on 30 lines neither the owner nor the judge has seen, so it measures whether the judge learned the owner's standard rather than round 1's lines.

| File | What | Who opens it |
| --- | --- | --- |
| `set.csv` | The 30 lines, shuffled (seed 20261219), with register, screen and what each points at | Everyone |
| `owner.csv` | The owner's sheet: a verdict and a note per line | The owner |
| `judge-r2-1.b64`, `judge-r2-2.b64` | The judge's two blind runs on the tuned rubric | Nobody, until the owner has scored |
| `key.b64` | Where each line came from | Nobody, until the owner has scored |

The lines are a mix of what the game says today, house-voice rewrites of other game lines, and lines planted to break one criterion each. Nothing in `owner.csv` says which is which.

## Scoring (the owner, the quick way)

For each line, put **S** (Ship), **F** (Fix) or **R** (Rewrite) in `verdict`, or just paste "M07 F stop-start" in chat. When it isn't Ship, add a few words on what's wrong. Leave out whether a rule is true unless you know it.

## Then

```bash
node scripts/kappa.mjs docs/audits/2026-12-19-copy-judge-r2/owner.csv docs/audits/2026-12-19-copy-judge-r2/judge-r2-1.b64 --key docs/audits/2026-12-19-copy-judge-r2/key.b64
```

Target: a verdict kappa of at least 0.7, owner against judge.

## Results so far

**The judge against itself (2026-12-19), tuned rubric:** verdict kappa 0.83 (87% the same verdict). Both runs scored every planted line's criterion below 2 (12 of 12). One run passed two planted lines as Ship anyway (a single 1 on J or P is allowed to ship).

What the runs found hard: whether a line that never says what its button does is P = 0 or P = 1 when it is also nearly empty; P for a line in code words that is neither empty nor misleading; L = 0 or L = 1 for a 60-word run-on sentence against a 120-word wall. To settle after the owner's scores, not before, so this round stays one rubric.

**The owner against the judge (2026-12-22).** The owner scored all 30 by verdict. Verdict kappa 0.47 against run 1 and 0.36 against run 2 (round 1 was 0.31), still short of 0.7. On ship or not ship alone, the owner and run 1 agree on 21 of 30.

1. **Card text: the owner wants no pronoun subject and the plain effect first.** Five game lines the judge shipped or passed as Fix, the owner marked Fix or Rewrite for "they", "their", "ours" or "it" on a trait, gear or room card (M02, M14, M15, M18) or for odd flavour ("a curtain each if you are lucky", M01). The owner's fixes: "Knows the Docks inside and out", "Receives +1 on a roll with two others", "Provides cover for two", "Provides half cover". The rubric has no rule for this.
2. **The owner's Rewrite means "I'd redo it"**, not only "broken": four lines the judge called Fix the owner called Rewrite (M02, M15, M19, M23). Ship against not ship is what decides shipping; Fix against Rewrite costs kappa without changing what happens to the line.
3. **Small faults the owner lets through:** an em dash (M28: "better with no em dash", Ship), a stop-start descriptive line (M30, Ship), a bare "×2" chip (M26, Ship). And a menu that doesn't exist (M03, Ship), which only the code can tell.
4. **Flavour on defences:** the owner wanted "close to the raiders" and "Park someone here" cut to "Provides half cover" / "Provides full cover" (M22, M25), lines the judge shipped.
