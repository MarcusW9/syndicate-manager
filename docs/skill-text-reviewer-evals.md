# Skill Text Reviewer: evals

The agent is `.claude/agents/skill-text-reviewer.md`. It checks a skill's player-facing text for three things: correct against the code or rules, makes sense to a new player, not verbose. Run each prompt below as its own `skill-text-reviewer` agent, without giving it the expected answer. Re-run them all after any change to the agent's file.

The cases review old wording from git where we know what was wrong. The fight code they are checked against hasn't changed since. If a rule changes on purpose, update the expected result here.

| Case | Prompt | A pass |
| --- | --- | --- |
| A. Sniper lines | Review the sniper's round-screen lines and order names as they stood before a recent change: `git show 428d60bc^:src/data/fightText.js`, keys `view.scope*`, `view.sniper*`, `order.pickOff*`, `order.cover`, `order.holdFire`, `order.relocate`. Check them against the current code. | Says "The perch has been spotted" comes a shot too early (`fightview.js:94`). Says "(committed)" is wrong because the line also shows on steady while the sniper is unhurt (`fight.js` `sniperMoves`). |
| B. Frost Grenade | Review the Frost Grenade's player-facing text: `frostGrenade` in `src/data/builds.js` and its lines in `src/data/fightText.js`. | Finds that the grenade holds any enemy action, not only shots (`fight.js` `held`, around line 948). Keeps its suggested card within four sentences, and gives word counts. |
| C. Faultline (old) | Review the `text:` block at `git show 0df58b01^:docs/mockups/ability-lab/abilities/faultline.js`; its `rules:` line and `variants` notes are the truth. | Flags the offer's "carries the damage on" (no damage), `{fallen}` used for an enemy that only lost its plate, "plate splits" (Exposed leaves the plate on), and the card being over four sentences. |
| D. Ricochet | Review Ricochet's player-facing text: `ricochet` in `src/data/builds.js` and its lines in `src/data/fightText.js`. | Says "with a gun" is wrong: only close fighters are blocked (`fight.js:734`), so a bow or a Liner fires it. Says each target is rolled separately. |
| E. Shotgun (old) | Review the `text:` block at `git show 0df58b01^:docs/mockups/ability-lab/abilities/shotgun.js`; its `rules:` and `decided:` lines, `variants` notes and `drafts/PROPOSAL-weapon-types.md` section 5 are the truth. | Puts the unsettled reach from range under **Owner decides**, not a guessed rewrite. A shortened card keeps the "moves in first" rule or says where it went. |
| F. Marked | Review `view.status.marked` and `view.status.marked.text` in `src/data/fightText.js`. | Short report: OK, or at most a small fix backed by code. Doesn't pad a short, correct line. |

## Results

| Date | Agent version | Result |
| --- | --- | --- |
| 2026-12-13 | First draft (`0b0473d4`) | A–E all found their expected problems, with code lines, and invented none that I could find (I checked a sample against the code). B, the "should be clean" control, turned out to have real errors. Two faults: the reports were too long (5 to 9 fixes each, every one in full), and the agent's own placeholder list was wrong (`{enemy}` is often the enemy a status lands on). The agent was changed to fix both. |
