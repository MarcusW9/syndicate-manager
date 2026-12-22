# The backup call (G1, first slice)

Built 2026-12-22, overnight, on the owner's go-ahead ("plan it out to work autonomously overnight"). From `drafts/OPTIONS-core-loop.md` G1 and the mockup `docs/mockups/2026-12-19-day-hub/34-backup-or-not.png`. The aim: a runner's strength felt in play. A strong crew reads "Risk alone: Low" and gets left to it; a strong helper reads safer than a weak one.

## Agreed with the owner (2026-12-19 to 2026-12-21)

- **Where:** on the way-out call that already exists (going loud, then Run and gun / Dig in / Drop it). Dig in becomes the backup sheet; no new call, no Start day clock.
- **The sheet:** the crew and their risk alone; **They handle it** first, picked by default at Low or Moderate and nothing picked at High or Extreme (owner, 2026-12-22; nobody leaves their own work); then "Or send a runner from your tong", one row each with the risk with them and the round they get there; the red key follows the pick.
- **The risk word:** one word only, no second line. It counts **someone going down, dying or being left behind** in the fight played ahead (`harm`). Loss alone (death or left behind) would read Low on every row on cautious and steady, where the game keeps everyone alive, so going down is in it too.
- **Distances:** a district table, 2 rounds in the same district, 3 next door, 4 further.
- **Fights inside buildings:** built separately first (map variety phase 5, #407-#414); the call says the floor when the fight is on one.
- **Who is coming:** the call names the side ("drones", "corporate security", "the police", "hired guns"), else "the enemies"; never "their people". Glass Heights is corporate security, never guards.
- **Save shape:** no change.

## Defaults Claude chose overnight (the owner may overturn any)

1. **One runner a send.** The old Dig in sent the two quickest at once; the sheet sends the one picked. `HELP.max` (2) still holds for raids and posts.
2. **The lift adds nothing.** Help on a tower floor comes by the district table alone.
3. **The table** (`data/contracts.js HELP_ROUNDS`), from WORLD.md's geography (the Heights on the ridge, the Basin in the bowl below beside Old Town, Old Town and the Night Market in the canyons, the Docks and the Silt at the waterline):

   | From \ to | Old Town | Docks | Night Market | Glass Heights | Basin | Silt |
   | --- | --- | --- | --- | --- | --- | --- |
   | Old Town | 2 | 3 | 3 | 3 | 3 | 4 |
   | Docks | 3 | 2 | 3 | 4 | 4 | 3 |
   | Night Market | 3 | 3 | 2 | 4 | 4 | 4 |
   | Glass Heights | 3 | 4 | 4 | 2 | 3 | 4 |
   | Basin | 3 | 4 | 4 | 3 | 2 | 4 |
   | Silt | 4 | 3 | 4 | 4 | 4 | 2 |

   Changes from the old rule (2 same, 3 across, 4 to or from the Heights): Old Town and the Basin to the Heights 4 → 3; Old Town–Silt, Night Market–Basin, Night Market–Silt, Docks–Basin and Basin–Silt 3 → 4. Posts and raids use the same table.
4. **Run and gun shows its risk too**, read the same way, so the three ways out can be weighed.
5. **Hands-off orders** (`ordersDecision('wayout')`): committed runs (as before); cautious and steady hold alone when the risk alone is Low or Moderate (Joss's line, `JOSS_ACCEPTS`), else send whoever makes it safest if anyone does, else run.
6. **Rows:** at most six runners (`BACKUP.rows`), the quickest first, then the best shot.
7. **The read:** each row is the fight built as it would start, three line-ups of 24 fights each (`BACKUP.builds`, `BACKUP.runs`), all rows on the same seeds, so rows differ only by who comes and when. About 0.1-0.3 s the first time a call shows, then cached.
8. **The risk words** are the game's own (`riskLabel` of 1 - harm, the share of fights where nobody is hurt: Low from 75%, Moderate (shown "mid", as elsewhere) from 50%, High from 30%, else Extreme).
9. **A fresh tong reads Extreme a lot.** Early crews go down in most of these fights; help is what changes the word (in the sim, best help often takes Extreme to Moderate). A grown tong sees Low and Moderate rows and holds alone.

## What it touches

- `core/fight.js`: `oddsKey` keys on who is on the way and when (`b.reinforce`, `helpShot`, `run`, `ride`); before this, a read with a different helper came back from the cache with the first helper's answer. Tallies count `harm`.
- `core/runfight.js`: `buildBreakout` (the fight as `startFight` builds it, writing nothing into the state), `backupRead`, `foesWord`, `BACKUP`; `wayOutHelpers` lists everyone free (up to six), with where they come from; `startFight` takes `helperId`.
- `core/incidents.js`: the way-out choices (`hold` and `hold:<runner id>`, each with `risk`, `harm`, `delay`) and `ordersDecision('wayout')` by the read.
- `core/mission.js`: `describePending` (the read, the call's line with the side named, the floor) and `resolveWayOut`.
- `core/contracts.js` + `data/contracts.js`: `helpArrival` from `HELP_ROUNDS`.
- `ui/jobscreen.js renderWayOut`, `ui/actions.js` (`backup-pick`), `ui/styles.css` (`.bk-*`).
- Copy: `data/fightText.js` (`foes.*`, `wayout.inside`), `data/districtIncidents.js` (the six breakout lines with `{foes}`).
- Tests: `tests/wayout.test.js` (rewritten for the new rule), `tests/contracts.test.js` (the table). Sim: `scripts/sim-backup-call.mjs`. Capture: `scripts/capture-backup.mjs`.

## Next, not in this slice

- G2: runners from the tong who turn up uncalled (luck only adds; never in round 1).
- A runner on other work as a helper (with the cost of leaving it short); today only free runners can be sent.
- The call in other fights than the way out (a runner caught alone mid-job), and the Start day hub.
