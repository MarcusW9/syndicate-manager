# Handoff: the stat line, slice 4 (job beats, and Teamwork)

Written 2026-12-01, after slice 3 shipped (#281, save v96: leaders inside and in the chair, the cyberdeck on overwatch). Read
`CLAUDE.md` first. The plan: `drafts/PROPOSAL-stat-line.md` section 11, step 4 ("Job beats: Agility incidents, Demolitions breaches,
Awareness twists, Judgement calls"), and `drafts/PROPOSAL-stats.md` section 3 (what each stat does). Teamwork was held for this slice
(owner, 2026-12-01, `PROPOSAL-stats.md` section 12, call 8). The stat-usage verdicts come **after this step** (section 11: "verdicts
after step 4"), and section 10 rule 2 says a stat that still fails is merged, not cut (Agility into Speed, Teamwork into Leadership).

**Do first:** take the sims on `main` before building (below), and **ask the owner the open calls** (below) before writing rules.
Mock up anything new on screen before building it (`docs/UI-SKIN.md`, phone width and 844x390).

## What slice 4 is

The fights read the new stats since slices 2-3; **the jobs do not**. Every crisis, incident and twist still rolls one of the seven old
keys (job files' `stat:` across `src/data/missions/`, `twists.js`, `incidents.js`, `situations.js`, `rookieCrises.js`,
`districtCrises.js`: cool 905, social 343, tech 209, stealth 84, combat 31, piloting 24, medical 19). Slice 4 gives the job side its
reads of the new stats:

1. **Agility incidents:** climbing, entry routes, tight spaces (`PROPOSAL-stats.md` section 3).
2. **Demolitions breaches:** explosives, held back from slice 2. Planned costs (slice 2 handoff, not yet the owner's): +1 on the alarm
   clock a throw, +1 heat for a job that used them, no friendly fire at first. In a fight too, or job beats only?
3. **Awareness twists:** spotting a job's twist before it hits; spotting ambushes. (`autorun.js wouldCall`: a twist is always the
   player's call, owner 2026-11-21. Awareness could warn a beat early, or soften it.)
4. **Judgement calls:** "a failed roll costs one step less; answering a call-in nobody picked up; following the fallback order well"
   (section 3; `drafts/PROPOSAL-leadership.md`). Today Judgement only grows (slice 3: from hard calls that held) and nothing reads it.
5. **Teamwork:** "shielding or covering one teammate, lending a hand (+ to their roll), carrying the wounded; crew bonds; the one
   person beside you" (section 3). In a fight it overlaps `fight.js` shield/protect duties and Strength's carrying; on a job it could be
   the second runner's help on a roll.

## What exists to build on

- **Rolls:** `core/mission.js chooseOption` rolls `choice.stat` through `core/crew.js crewRoll`/`effectiveStat` (any stat key on a
  runner works: the new ten are plain numbers since v94). The planner's reads: `core/risk.js` (`assessJob`, `rollTarget`),
  `core/squad.js` (coverage, `jossPicks` by role), so a new rolled stat must show in the read the same way (shown risk = used risk).
- **Content rules:** `core/validate.js` and `core/jobcheck.js` (`ROLL_STATS` from `core/development.js`: the seven old keys). A job
  that rolls a new stat fails the checker until the list grows. `node scripts/check-job.mjs <file>`; `/add-job`.
- **Growth:** crisis rolls grow the rolled stat (`grow(state, am, op, stat, XP.roll)`); `development.js STATS` (eight) is what recruit
  rolls, the training focus and wages read; `FIGHT_GROWN` and `LEADER_GROWN` are kept apart so those don't move. New job stats need the
  same care.
- **Leaders (slice 3):** `am.leaders`, `am.lead.calls` (crisis calls taken hands-off, `autorun.js leadTakes`), the steady hand
  (`mission.js chooseOption`, from Leadership 10). Numbers in `data/leadership.js LEAD`.
- **Fight dilemmas:** `data/dilemmas.js`, `fight.js dueDilemmas`, answered hands-off by `runfight.js fightAnswer`.

## Loose ends from slice 3 (worth folding in here)

- **The leader settling fight call-ins** (owner's call 1, "settles call-ins") is built for **crisis** calls only (`leadTakes`). Engine-2
  dilemmas in a watched fight still always go to the player. `drafts/SPEC-battle-orders.md` section 16 has the hook: the lead settles
  some dilemmas before calling you (how many: Leadership) and, when a call-in expires, picks an option instead of "carry on" (which:
  Judgement). That is a Judgement call: it belongs with item 4.
- **Judgement does not choose:** a hard call the leader takes is answered by the run's orders (`autorun.js decide`), not their
  Judgement.
- **Robots and turrets** the deck can take over don't exist as enemies yet (only drones, `data/fights.js ENEMIES`).
- **Wording:** slice 3's placeholders are B7 in `drafts/writing-tasks.md` (and slice 2's are B6).
- **Money:** with Joss's leaders, sim-stats' always-Wheels strategy is −5.2% week-52 cash, a touch past the 5% aim
  (`docs/sims/leaders-2026-12-01.md`).
- `scripts/sim-stats.mjs` cannot count engine-2 fight rolls (`scripts/lib/stat-usage.mjs` reads crisis and engine-1 lines only), so
  the new stats' use in fights is unmeasured. The verdicts after this step need it: **build that counter first.**

## Open calls to put to the owner (at the start)

1. **Which content carries the new stats:** new beats written into existing jobs (which ones, how many), new incident pools, or swapping
   the `stat` of some existing choices (Agility for some stealth/cool entries, Awareness for some cool spot-checks)? Swapping moves
   balance a lot; new beats add length.
2. **Demolitions:** job beats only, or a fight action too; the costs (alarm, heat, friendly fire); does it need a kit (charges as gear)?
3. **Awareness and twists:** warn a beat early (the twist shown, still the player's call), or soften it (a step cheaper)?
4. **Judgement:** which of "a failed roll costs one step less", "answers an expired call-in", "the leader's calls follow Judgement, not
   the orders", "the leader settles fight call-ins"?
5. **Teamwork:** a second runner's help on a job roll (how much), a fight effect beside shield/protect, crew bonds, or merge it into
   Leadership now (the plan's fallback)?
6. **Growth and ageing** for the job-read stats: from the rolls, like the old seven? (Ageing by group lands with slice 5.)

## Measure (before and after, into `docs/sims/`)

- `scripts/sim-stats.mjs 20 52 careful,loud,mixed,tong,wheels --no-boost` (Joss's picks name leaders since slice 3), the stat-usage
  verdicts (the plan's cut rules), `scripts/sim-early-game.mjs 60` (and `--lead`), `scripts/sim-battles.mjs 200`.
- The fame sim (`tests/fame-sim.test.js`, baseline 95,940; `SIM_LEAD=1` names leaders): week-52 cash within 10%.
- Gate teams for committed deaths if anything touches fights: the cached replay of `docs/sims/hack-deaths-2026-12-01.md` (four
  minutes) or `scripts/sim-gate-teams.mjs 12 60` (an hour).
- The design rules: no death on cautious or steady without push on; every crisis keeps an abort or extract; `npm test` before every push.
- A save change (new fields on a run or a runner) bumps `SAVE_VERSION` (now 96) with a migration in `src/save/save.js`.
