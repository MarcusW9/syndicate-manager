# Copy judge calibration, round 4 (story text and whole messages)

The rubric gained story rules, a rhythm rule and a slogan rule on 2026-12-24, and a text read in one go is now one row (`docs/copy-judge/RUBRIC.md`). This round checks them on 20 texts the owner hasn't scored: 11 story, 5 teaching, 4 card. They are a shuffled mix of today's game, the text review on `claude/confident-cori-lxoz0o`, and the older versions that review replaced. Nothing is planted.

| File | What | Who opens it |
| --- | --- | --- |
| `set.csv` | The 20 texts | Everyone |
| `owner.csv` | The owner's sheet: a verdict and a note | The owner |
| `judge-r4-1.b64`, `judge-r4-2.b64` | The judge's two blind runs | Nobody, until the owner has scored |
| `key.b64` | Which version each text is | Nobody, until the owner has scored |

The owner scores S (ship) or F (not), with a few words when it is F, in chat: "Q07 F choppy". Then:

```bash
node scripts/kappa.mjs docs/audits/2026-12-24-copy-judge-r4/owner.csv docs/audits/2026-12-24-copy-judge-r4/judge-r4-1.b64 --key docs/audits/2026-12-24-copy-judge-r4/key.b64
```

Target: the `ship` row at 0.7 or more. With 20 texts that number is rough, so read each disagreement as well.

## Results so far

**The judge against itself (2026-12-24).** Two runs in fresh sessions, each a general agent following `.claude/agents/copy-judge.md`: ship or not the same on 18 of 20 (kappa 0.78, just under the 0.8 target). Run 1 saw the game's current wording of some texts while checking rules in `src/`, so it is not fully blind to the older versions.

**Hard to apply (to settle after the owner has scored, not before):** how much of the city a new player is assumed to know in story text (names, places, abbreviations); how strict the 40 words are at 45 to 50; what length limit applies to story text that isn't a brief.
