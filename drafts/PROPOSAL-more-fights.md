# Proposal: more fights, and fights you actually see (2026-12-14)

Owner, 2026-12-14: "I feel I'm hardly seeing them" (fights). Then: a call-in for (optionally) watching a fight; loud runs with many
more fights; stealth fights only when there's trouble; tech and con fighting more; raids on the halls longer, in rounds, lots of
weaker enemies culminating in a boss.

Scope only. Nothing here is built. Each part below is its own change (its own design-log row, changelog entry, tests), in the
order at the end.

## Where it stands (measured)

`node scripts/sim-fights-per-run.mjs 20 2026-12-14` (`docs/sims/fights-per-run-2026-12-14.md`): every job x approach x 20 seeds,
fresh crew, steady, hands-off.

| approach | fights a run | runs with none | runs with 2+ |
| --- | --- | --- | --- |
| loud | 1.41 | 19% | 44% |
| stealth | 0.41 | 62% | 2% |
| tech | 0.26 | 74% | 0% |
| con | 0.25 | 75% | 0% |

A fight lasts about 4 rounds. A grown crew passes more rolls, so it fights less on the quiet approaches than this.

Why so few are **seen**: a job sent away defaults to "When it's risky", and the call-in rule only covers crises. An away crew
fights on its own unless you've taken command (`core/autorun.js needsPlayer`, the `battle` line). So most fights on jobs sent away
are only met in the report.

## The rules every part keeps

- Cautious and steady crews never lose anyone without a call-in; every death follows push on, a hand-ordered withdrawal or
  committed risk (`tests/` death-rule sims; the full `npm test` for every part).
- Every crisis and fight keeps its way out.
- Shown equals used: a fight the run will have is in the planning read (`battle.js guardPosts`, `core/squad.js`) or the job's text.
- Seeded randomness only (`core/rng.js`).

---

## Part 1: "Call me to watch fights"

**Built 2026-12-14** (owner: "Default on, jobs first ... completely optional"): the call never blocks; unanswered, they fight it on their own the next day. See the design log row and `tests/watchfights.test.js`.

**What.** A yes/no on the plan beside "Call me in": *Call me to watch fights*. When a fight starts on a crew that is out, the crew
calls: **Watch the fight** (the fight screen, your orders, "Auto fight" still there) or **Let them fight it** (as now: their
orders, a report line). The same two choices security posts already offer (`core/contracts.js callIn`: "Watch the fight" /
"Let them fight it"), so the words and the habit are already in the game.

**How.**
- `activeMission.watchFights` (boolean), set from the plan (`ui/plan.js` the `qorders` block, `ui/actions.js` `V.plan`), passed
  through `sendOff`/`startMission` opts.
- `core/autorun.js needsPlayer`: on a `battle` step of an away crew, wait when `watchFights` and this fight hasn't been answered
  (`am.battle.asked`). The answer: Watch sets the fight's command on (as `takeCommand` does for the whole job, but for this fight
  only); Let them sets `asked` and plays on.
- The call shows where crises already call from (Today's dispatcher, the crew's row; `ui/dispatch.js`, `ui/outrows.js`), with the
  fight's size and the enemy kinds (`likelyKinds`).
- Hands-off jobs and the "Never" rule: the call is still offered (a fight isn't a decision; watching changes nothing unless you
  give orders). Owner to confirm.

**Save.** `SAVE_VERSION` 128 -> 129: `watchFights` (default **on** for new plans; `false` on jobs already out, so a migrated save
doesn't start calling mid-job). A migration block in `save/save.js`.

**Tests.** A fight on an away crew with `watchFights` waits; "Let them" plays it exactly as before (same seed, same result); no
death on cautious or steady either way; a save from v128 loads.

**Open.** Default on or off? Does it apply to side work and expeditions' fights too (contracts already call), or jobs only first?

---

## Part 2: more fights on loud runs

**Built 2026-12-15** (lever A only: the loud way in is always a guard; the target wave is left for later with the raid waves). Measured in the design log row.

**What.** Loud is the fighting approach: target about 3 fights a run (now 1.41), and no loud run without one.

**How (two levers, measured before picking).**
- **A. Every incident short of the target is a guard on a loud run.** `battle.js loudIncident` already does this once a run has
  gone loud (`am.wentLoud`); extend it to `am.approach === 'loud'` from the start. The loud pools' lock becomes a guard. Because
  `guardPosts` reads `loudIncident`, the plan shows these guards with no extra work (shown equals used).
- **B. The target fight takes a wave.** "Holding the room" gets reinforcements on a loud run (the waves already used by
  `FIGHT_RECIPES`, `fight.js resolveWaves`): a longer last fight rather than more fights.

A alone likely gives about 4-5 fights on a long job: maybe too many. Measure A, B and A+B with the sim (an env switch, as
`sim-misses.mjs` does), with fresh and grown crews, and pick against the target.

**Knock-on.** More injuries, so fewer runs a week; more heat; cash in `tests/fame-sim.test.js` will move (its baseline was reset
twice for the alert rule, 2026-12-11), an owner call when it does. Committed rookie deaths will rise; steady must stay at 0.

**Save.** None (rules only).

**Tests.** `tests/battle.test.js` "a fight starts when ..." changes on purpose (a design-log row). The death-rule sims, full suite.

---

## Part 3: tech and con fight on trouble; stealth stays as is

**Built 2026-12-15**: the two incidents can come up on the way in or inside (inside only left them well under stealth), and the response team is dodged on Stealth or Cool rather than hacked (on Tech a seasoned tech crew never failed it). Measured in the design log row.

**Stealth: no change.** It already only fights on trouble: a failed Patrol roll, a failed roll on the off-approach guard, alert 2.
A clean stealth run has no fight.

**Tech and con.** Their pools have no danger incident (`data/incidents.js ZONE_POOLS`); their only fights are the 25% off-approach
guard and alert 2. Add one danger incident each, a fight only if the roll fails (trouble, like stealth's Patrol):
- **Con: "Cover blown"** (`social`, in `inside`): the mark's muscle is already in the room; 1-2 close-quarters enemies (hired,
  enforcer).
- **Tech: "Response team"** (`tech`, in `inside`, after a firewall or sweep): security or drones answer the trip; 1-2 enemies, drone
  kinds where the site has them, so tech fights look different.

Target: about stealth's rate (0.4 a run). The planning read counts them (danger incidents in the queue already show).

This replaces "danger incidents in the tech and con pools (option 2, not chosen)" from the 2026-12-10 row: a new row, not an edit.

**Copy.** The two incidents' lines through the `writer-reviewer` agent.

**Save.** None (an incident in a queue already saved keeps its old id).

---

## Part 4: raids in waves, ending in a boss

**Now.** A raid (`core/raids.js startRaidFight`, fight type `holdHall`) comes in all at once, takes no reinforcements, and the
door holds at round 3 (`data/battle.js BATTLE.rounds`). Who comes: `data/raids.js RAID_FORCE` (police: officers, a riot officer
leading the hotter ones, spotters; security: secforce; gangs).

**What.**
- **Waves.** 3-4 waves of weaker raiders (less HP, no plate or one), a wave every 2 rounds or when the last is down. About 8-12
  rounds a raid, scaled by the raid's threat.
- **A boss with the last wave.** One tough enemy per raider force: the gang's lieutenant, the police's commander, corporate
  security's team lead. More HP and plates, a deck of its own (it calls the others in, it flanks). Chills, never freezes
  (`CRYO.noFreeze` already reserves the `boss` tag). Down the boss and the rest break and run.
- **Between waves** a beat: the hall's turret and built defences matter more over a long fight (`defenceCut`, `hallTurret`).
- **Ways out** stay: walk out at any wave (an exit saves everyone); losing the hall is the cost, not a death.

**How.**
- `data/fights.js`: weaker raider kinds (or a `weak` variant of the existing ones), the boss kinds in `ENEMIES` with
  `foeTags: ['boss']`, `ENEMY_HIT` for each.
- `data/raids.js`: a raid's wave recipe per force and threat (`RAID_FORCE` grows `waves` and `boss`).
- `core/fight.js`: `holdHall` takes enemy reinforcements from the recipe (`enemyReinforce`), the round cap becomes "the last wave
  and the boss down", rout on the boss.
- `ui/fightstage.js`, `ui/machineart.js` / portraits: the boss's look. Mock it up first (`/mockup-ability`, the Ability Lab).
- Names and lines through `writer-reviewer`; a boss who is a named person in the world goes through `add-lore`.

**Save.** `SAVE_VERSION` bump if a raid fight in progress gains wave state (`b.waves`, `b.boss`); a raid fight saved before
finishes the old way.

**Tests and sims.** A raid sim (`scripts/sim-raids.mjs` already exists: extend it): rounds a raid, how often the hall holds, injuries
by hall level and defences. Deaths: raids are fought on steady; the rule holds (no death without a call-in).

**Open.** Should a raid ever be the old short one (a small police knock) and only the bigger raids come in waves? Is losing a
long raid worse than losing a short one (more taken)?

---

## Order

1. **Part 1, watch call-in.** Smallest; it is the "I'm hardly seeing them" fix on its own.
2. **Parts 2 and 3 together**, measured with `sim-fights-per-run.mjs` (one variant switch per lever), then one change.
3. **Part 4, raids.** Largest: new enemies, art, balance. Its own branch.

Each part: design-log row, changelog entry, `npm run test:fast` then the full `npm test`, screenshots where the look changes
(parts 1 and 4).

## Decisions for the owner

1. Part 1: watch-fights default on or off; jobs only, or side work and expeditions too.
2. Part 2: how many fights a loud run should have (proposed about 3).
3. Part 3: tech and con at about stealth's rate (proposed), or more.
4. Part 4: every raid in waves, or only the bigger ones; who each force's boss is.
