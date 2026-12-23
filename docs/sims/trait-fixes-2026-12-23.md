# Traits do what their cards say (2026-12-23)

## Rolls

One founder holds only that trait: 8 games of 10 weeks, up to 3 jobs a week, stealth, loud and con in turn, careful play (about 130 jobs a trait). "Net" is the trait's roll modifiers added up, per job. A throwaway script; read it as a direction, not to the decimal.

| trait | net before | net after |
| --- | --- | --- |
| Cautious | −0.75 | −0.04 |
| Redliner | −0.59 | −0.10 |
| Perfectionist | +1.02 | +0.28 |
| Silver Tongue | not measured (one choice in the game) | +0.38 |

## Fights

`node scripts/sim-trait-fights.mjs 150`: 1,350 hands-off fights a row, the same seeds in every row, threats 3 to 5. Before the change every trait row matched the row without it ("none", or "medic").

| crew | risk | won | down | dead | HP left | stabilised |
| --- | --- | --- | --- | --- | --- | --- |
| none | steady | 67.7% | 10.8% | 0.0% | 66.8% | 44 of 338 |
| none | committed | 82.5% | 22.6% | 1.7% | 58.4% | 29 of 181 |
| Veteran | steady | 67.8% | 10.7% | 0.0% | 66.9% | 46 of 339 |
| Veteran | committed | 82.7% | 22.5% | 1.7% | 58.5% | 29 of 185 |
| Synergy, all three | steady | 67.8% | 10.7% | 0.0% | 66.9% | 46 of 339 |
| Synergy, all three | committed | 82.7% | 22.4% | 1.7% | 58.6% | 29 of 183 |
| Veteran and Synergy | steady | 67.9% | 10.7% | 0.0% | 67.0% | 46 of 337 |
| Veteran and Synergy | committed | 82.6% | 22.4% | 1.8% | 58.7% | 31 of 180 |
| Steady Hands, no medic | steady | 67.7% | 10.8% | 0.0% | 69.4% | 49 of 338 |
| Steady Hands, no medic | committed | 82.5% | 22.6% | 1.7% | 60.5% | 35 of 181 |
| Medical 13, no medic | steady | 67.7% | 10.8% | 0.0% | 66.8% | 142 of 338 |
| Medical 13, no medic | committed | 82.5% | 22.6% | 1.7% | 58.4% | 84 of 181 |
| Medical 13 and Steady Hands | steady | 67.6% | 10.8% | 0.0% | 69.3% | 165 of 337 |
| Medical 13 and Steady Hands | committed | 81.2% | 23.7% | 1.4% | 59.8% | 160 of 376 |
| medic | steady | 80.5% | 6.7% | 0.0% | 90.8% | 147 of 256 |
| medic | committed | 90.1% | 13.0% | 0.6% | 83.0% | 168 of 580 |
| medic with Steady Hands | steady | 80.5% | 6.7% | 0.0% | 90.8% | 171 of 256 |
| medic with Steady Hands | committed | 90.1% | 13.1% | 0.4% | 83.2% | 188 of 470 |

- Veteran and Synergy: 0.1 to 0.2 points on wins, inside the noise. Safe to count.
- Steady Hands treating at any odds (tried first, not kept): on committed with no medic, 74.6% won and 2.6% dead against 82.5% and 1.7%, with 11 of 1,697 tries working. `FIGHT.steadyTries` 0.35 brings it back to the row without it.
- With Medical 13, Steady Hands on committed: 1.4% dead against 1.7%, 1.3 points fewer wins, about the noise.
