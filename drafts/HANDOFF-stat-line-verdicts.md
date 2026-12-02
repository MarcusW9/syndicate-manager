# Handoff: the stat line's verdicts (after slice 4)

Written 2026-12-02, after slice 4 merged (#285, save v97). Read `CLAUDE.md` first, then `docs/sims/job-stats-2026-12-01.md` (its last
section: why the first verdicts could not be called) and `drafts/PROPOSAL-stat-line.md` sections 10-11 (the rules: judge after step 4;
a stat that fails is **merged, not cut**: Agility into Speed, Teamwork into Leadership).

## What this session built (branch `claude/stoic-gates-gaf21w`, not yet a PR)

The counter can now see Teamwork and Judgement, which act on other rolls and left no roll of their own:

- **The run writes them down** (no roll moves; the counter test still checks a run is the same with and without it):
  - `hand: { id, handle, lend }` on a crisis, incident, twist-spot or stabilise event when a hand was lent (`core/mission.js handOf`, from
    `crewRoll`'s new `lend`);
  - `judgement: { die, value, need, success }` on every Judgement attempt to soften a failed roll (`event.judged` still marks a softening);
  - `lead: { id, judgement, misread }` on a crisis event the inside leader decided (`core/autorun.js leadDecide`; `misread`: their Judgement
    picked something other than what the true odds would have).
- **The counter reads them** (`scripts/lib/stat-usage.mjs rollsOf`): a hand is a Teamwork "roll" with the chance of the roll it rode on
  *without* the hand, `swung` when the roll passed only because of it; a Judgement attempt is a Judgement roll, `swung` when it held. Leader's
  calls are tallied (`run.lead`). Test: `tests/statusage.test.js`.
- **sim-stats reports them** (`scripts/sim-stats.mjs`): the verdict line adds the plan's relative rule (section 10.1: under half the fair
  share of decisive rolls, 1/36, and under 20% of jobs, and +3 under 2% *including its noise band*), and a new section per policy: hands lent
  and swung per week, Judgement rolls and softenings, the leader's calls and how often their Judgement changed the call.

`npm test` passed before the push.

## Do next

1. Run the measurement (about an hour alone on 4 cores; it was stopped here at 20/480 seasons, too slow beside other work):

   ```
   node scripts/sim-stats.mjs 60 52 careful,loud,mixed,tong,wheels --boost=teamwork,judgement,medical --tag=verdicts
   ```

   Medical is in as a yardstick (an old stat that is rarely rolled). 60 seasons, because 20-season medians swing ±10% (the job-stats report).
2. Write the numbers into `docs/sims/` (a new file, with the CSV it writes) and put the verdicts to the owner. Expect Teamwork to be lent
   rarely early on: it lends from 10 and starting crews sit near 8, so watch the hands per week later in the season, not just the total.
3. Still blind to the counter: **Demolitions** (no sim player buys charges; give the sim players charges, e.g. on the careful policy, to
   measure it), **Agility** in fights (the dodge is not a roll) and on jobs (its choices sit in rarely played jobs), **Close combat** (no close
   weapon exists) and **Marksmanship** (Joss's picks seldom put a rifle on overwatch).
4. Loud's +22% in the job-stats report is 20 seasons only; the 60-season run above re-measures it.
5. Then slice 5 (the back room, ageing by group; `drafts/PROPOSAL-stat-line.md` section 11).

## Done (2026-12-02, branch `claude/gifted-thompson-d6kgjv`)

Steps 1, 2 and 4 ran: `docs/sims/stat-line-verdicts-2026-12-02.md` (with the CSVs `stat-usage-2026-12-02-verdicts.csv` and
`-verdicts-before.csv`), the five questions for the owner at its end. Step 3 is still open, and the leader's calls joined it: no sim player
takes call-ins (`leadTakes` needs `callIn: 'risky'`), so they read 0 by construction.
