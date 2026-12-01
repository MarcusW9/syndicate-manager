# Handoff: the stat line, slice 3 (the Leader slot and the chair)

Written 2026-12-01, after slice 2 shipped (#277, save v95) and the hack-death tune (#278). Read `CLAUDE.md` first. The plan:
`drafts/PROPOSAL-stat-line.md` section 11 (build order, step 3: "The Leader slot and the chair (then the cyberdeck)") and
`drafts/PROPOSAL-stats.md` section 5 (Overwatch and the command chair). Older leadership thinking: `drafts/PROPOSAL-leadership.md`
(written before the stat line: its save numbers and "van gets half" are out of date) and `drafts/RECONCILE-medical-piloting-leadership.md`.

**The owner's calls are in** (2026-12-01): `drafts/PROPOSAL-stats.md` section 12 and the design-log row of that date, summarised below.
**Do first:** take the sims on `main` before building, and mock up the board's Leader slot and any new fight look before writing them.

## What slice 3 is

1. **A Leader slot** on the squad board (`ui/board.js`), beside Overwatch, Wheels and Standby. Optional. It replaces today's
   automatic crew lead (`core/lead.js crewLead`: the best Respected-or-better runner, by fame; `LEAD_CALLS` 1 risky call taken before
   calling you, `core/autorun.js leadTakes`).
2. **Two kinds of leader, neither weaker** (owner, 2026-11-30, `PROPOSAL-stats.md` section 5):

   | | Leading from inside | Leading from the chair |
   | --- | --- | --- |
   | Does | **Steadying:** the crew's Nerve and morale hold, fewer shaken | **Directing:** sees more of the enemy's plans; can re-order a runner mid-fight once or twice |
   | Reads | Leadership + Nerve | Leadership + Awareness + Judgement |
   | Risk | Shot at like anyone inside | Safe, but jammed comms or a hit van cut the directing |
   | Also | Fights | Hacks (cameras, doors, turrets) |

3. **Maybe two leaders** (owner: "we might even just have two leaders"): one inside, one in the chair. Their effects differ, so they
   add without doubling a number. Open: do they need a bond (Teamwork, or having led together) or risk crossed orders?
4. **Then the cyberdeck overwatch:** each overwatch kit rolls its own stat. The rifle already rolls Marksmanship (slice 2) and the drone Piloting;
   the deck (`GEAR.deck`, today a +1 Hacking tool that also lets its carrier jam, `fight.js canJam`) becomes the chair's kit and rolls
   Hacking. Awareness raises the calls of any overwatch.

## What exists to build on

- **The stats are there:** `leadership` (2 + social/4, low), `judgement` (hidden, shown in words, `data/stats.js JUDGEMENT_WORDS`),
  `awareness`, `teamwork`, `cool` (Nerve) on every runner since v94 (`core/statline.js`). Nothing reads leadership, judgement, awareness
  or teamwork yet, and they neither grow nor age (`core/development.js FIGHT_GROWN` has only the four fight stats).
- **Morale exists** (`op.condition.morale`, 0-100: +5 a job, −3 aborted, −20 with a death, −15 to everyone at home on a death;
  `core/mission.js` ~1201, `contracts.js`, `raids.js`, `expeditions.js`) but **no roll reads it**.
- **Runners have no "shaken" state** in a fight; only enemies do (`fight.js` statuses). "Fewer shaken" needs a definition.
- **Nerve's own fight effect is not built:** `PROPOSAL-stats.md` section 3 says Nerve is how well a runner fights when hurt (no penalty at
  low HP, shaken later). Slice 2 only used Nerve in the dodge. If steadying "holds Nerve", that effect comes first, or with it.
- **Call-ins:** engine 2's authored dilemmas (`data/dilemmas.js`, `fight.js dueDilemmas`, answered hands-off by `runfight.js fightAnswer`).
  `drafts/SPEC-battle-orders.md` section 16 has the hooks: the lead settles some dilemmas before calling you (how many: leadership) and,
  when a call-in expires, picks an option instead of "carry on" (which: judgement, choosing the better shown outcome).
- **The steady hand** (owner, 2026-11-07, `PROPOSAL-leadership.md` call 2, way A): once a job (twice at leadership 16+), a crewmate's
  crisis roll that misses by 1-2 holds. It reads the same die, so no roll moves. It is a crisis-roll effect, not a fight one.
- **The telegraph already shows every enemy threat each round** (`fight.js telegraph`), so "sees more of the enemy's plans" has to mean
  something new: next round's draw, earlier, or the arrivals and waves still to come (`b.recipe`, the pressure clock).

## The owner's calls (2026-12-01; the full wording is in `PROPOSAL-stats.md` section 12)

1. **Inside leader:** the steady hand; +1 crew Nerve in fights while they stand (+2 at Leadership 16+); morale loss halved and faster
   recovery for crew who worked under them; settles call-ins.
2. **Chair leader:** sees arrivals and waves before they come (and, with high Awareness, next round's first enemy move a round early);
   re-orders one runner to cover an unanswered shot once a fight (twice at 16+), a free extra order change in a watched fight; hacks with the
   deck. Not the chair answering fight call-ins.
3. **Calls taken by Leadership:** 1 at 10, 2 at 14, 3 at 18; the fame rule (`core/lead.js LEAD_FAME`) retires.
4. **Two leaders allowed, no bond.**
5. **The chair's risk:** an enemy radio call that gets through unjammed cuts its link for that round.
6. **The deck kit:** jam and blind (cancel a radio call, or loop cameras so one enemy's shot is at a penalty), and **autonomous enemies
   (turrets, robots, drones) can be disabled or taken over.** Only drones exist as enemies today (`data/fights.js ENEMIES`; the hall's
   turret is ours), so taking over starts with drones.
7. **Growth from the record** (jobs led, crewmates brought home, clean jobs led; hard calls that held), about +1 a season leading weekly,
   a quarter of the usual decline with age.
8. **Wages unchanged; Teamwork waits** for slice 4.

**To confirm while building** (Claude's reading): calls are taken by the inside leader only, so a chair-only crew takes none; how long a
taken-over drone fights for the crew; the deck's uses and neural load (mockup and sim); the numbers behind "half the morale loss" and
"recover faster".

## Where it lives (suggested)

- `core/lead.js`: the Leader slot's lead (replacing `crewLead`'s fame pick), calls taken; `core/autorun.js leadTakes` reads it.
- A new `core/leadership.js` (or inside `lead.js`): the steady hand, steadying, directing, growth.
- `core/fight.js`: anything a leader does in a fight must be inside the engine, so the planning odds (`fightOdds`, which replay the
  fight) show it. Shown risk equals used risk.
- `core/squad.js coverage`/`jossPicks`: the read names the leader's effect; Joss fills the slot when it lowers the risk.
- `core/mission.js startMission` / `am.leader` (and `am.chair`?): the slot on the run. **A new save version** with a migration (runs
  already out keep today's fame lead).
- `ui/board.js`: the slot; the squad picker shows each candidate's leadership and what they add. Mock it first (`docs/UI-SKIN.md`,
  phone width and 844x390), and any new fight look through `/mockup-ability`.
- `core/record.js`: `led`, `ledClean`, `ledHome` counters.

## Measure (before and after, into `docs/sims/`)

- `scripts/sim-stats.mjs 20 52 careful,loud,mixed,tong,wheels --no-boost`, `scripts/sim-early-game.mjs 60`, `scripts/sim-battles.mjs 200`.
- The fame sim's week-52 cash must stay within 10% (`tests/fame-sim.test.js`, baseline 95,940); `PROPOSAL-leadership.md` asks that
  leadership move median week-52 cash by no more than about 5%.
- Gate teams (`scripts/sim-gate-teams.mjs 12 60`) takes about an hour. Slice 2's hack tune replayed it from cached rosters in four minutes
  (the method is in `docs/sims/hack-deaths-2026-12-01.md`); worth adding a roster cache and a `--jobs` filter to the script itself.
- The design rules: no death on cautious or steady without push on; `npm test` before every push.

## Loose ends from slice 2 (not slice 3, for the owner)

- Draft wording to replace: `drafts/writing-tasks.md` B6 (the Counter, the close-combat lines, the map's COUNTER and the tags, the Cloud
  Stair backstories). "Cantonese check pending" on 雲梯寺 (Wan Tai Tsz), `WORLD.md`.
- A clock on a hack's way out: cuts deaths and lifts committed hacks' done rate a lot; left for the owner (`docs/sims/hack-deaths-2026-12-01.md`).
- `scripts/sim-stats.mjs` cannot count engine-2 fight rolls (`scripts/lib/stat-usage.mjs` reads crisis and engine-1 lines only), so the new
  stats' use in fights is unmeasured until it does.
- Explosives (Demolitions) wait for their own slice; planned costs: +1 on the alarm clock a throw, +1 heat for a job that used them, no
  friendly fire at first.
