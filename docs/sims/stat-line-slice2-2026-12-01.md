# The stat line, slice 2: fights read the new stats (2026-12-01)

Before: `main` at 78306de. After: this change (bare hands only when Close combat beats Shooting; the owner's pick after the first
build, below). Owner's calls: `drafts/PROPOSAL-stats.md` section 11. Rules: `docs/BATTLES.md` "Close combat and the physical stats".

## Early game (`node scripts/sim-early-game.mjs 60`, careful play, median cash)

| Start | Week | Before | As first built (bare hands for all) | Bare hands only, no dodge change | Fists when better (shipped) |
| --- | --- | --- | --- | --- | --- |
| Five founders | 4 | 10,750 | 10,760 | 10,620 | 10,710 |
| Five founders | 13 | 12,030 | 11,770 | 11,870 | 11,510 |
| Five founders | 26 | **28,510** | **17,460** | 17,290 | **30,250** |
| Three, no hiring | 26 | 36,780 | 34,850 | - | 40,990 |
| Three, hires up to five | 26 | 41,710 | 35,310 | - | 41,720 |
| Three, hires with ¥10,000 spare | 26 | 36,150 | 31,090 | - | 35,380 |

Deaths 0 in every row. The fourth column is the shipped engine with every runner who has no gun shooting (29,540 at week 26), the
fifth the dodge change undone (17,290): the whole drop was bare hands, the dodge cost nothing measurable. Most rookies' Close combat is a
point under their Shooting (`core/statline.js`: combat − 1, +1 for muscle), and the round spent closing in hands the enemy a free round.
Closing in once a fight instead of once per enemy group shortened fights (Container 409 rookies: 3.7 rounds against 4.7) but barely
moved wins, so it was not the cause.

The fame sim (`tests/fame-sim.test.js`, 60 careful runs of 78 weeks), median cash at week 52: 95,940 before (its baseline), 77,530 as
first built (−19%, failing its 10% band), 94,350 shipped. The save-size year (`tests/inbox.test.js`) failed its 290k average as first
built (294k, one more report kept at year's end) and passes shipped.

## Battles (`node scripts/sim-battles.mjs 200`)

| Job · crew · orders | Before won | Before rounds | As first built won | rounds | Shipped won | rounds |
| --- | --- | --- | --- | --- | --- | --- |
| Container 409 · rookies · cautious | 100% | 2.3 | 97% | 4.6 | 100% | 2.4 |
| Container 409 · rookies · steady | 99% | 2.3 | 99% | 4.8 | 99% | 2.5 |
| Container 409 · pros · steady | 100% | 1.4 | 100% | 2.0 | 100% | 1.4 |
| Warehouse · rookies · cautious | 31% | 5.7 | 24% | 6.2 | 30% | 6.0 |
| Warehouse · rookies · steady | 33% | 5.2 | 26% | 5.7 | 30% | 5.1 |
| Warehouse · rookies · committed | 42% | 8.8 | 36% | 9.7 | 43% | 8.7 |
| Warehouse · pros · cautious | 67% | 6.9 | 66% | 7.7 | 64% | 6.9 |
| Warehouse · pros · steady | 79% | 6.8 | 68% | 8.2 | 81% | 7.3 |
| Warehouse · pros · committed | 98% | 7.8 | 93% | 9.8 | 96% | 7.8 |
| Warehouse · rookies, loud, no gear | 41% | 5.6 | - | - | 37% | 5.4 |
| Warehouse · pros, loud, no gear | 81% | 6.5 | - | - | 83% | 6.8 |

Gear rows (sidearm and vest up to Premium) are within a point or two everywhere. The command fights (engine 1) are unchanged.

## Stat usage (`node scripts/sim-stats.mjs 20 52 careful,loud,mixed,tong,wheels --no-boost`)

`docs/sims/stat-usage-2026-12-01-before.csv`, `-after.csv`. Median cash at week 52 (20 seasons each, deaths 0 in all):

| Policy | Before | After |
| --- | --- | --- |
| Careful stealth | 137,190 | 139,830 |
| Loud | 62,560 | 53,580 |
| Mixed | 113,370 | 138,670 |
| Tong (every crew out) | 391,000 | 394,090 |
| Careful, always a Wheels | 132,650 | 126,420 |

Twenty seasons swing a lot (mixed +22%, loud −14%); the 60-run fame sim above is the steadier cash read. The verdicts are unchanged:
every old stat healthy but Medical (rarely rolled, as before). **This counter cannot see the new stats yet:** it reads crisis rolls and
engine-1 fight lines (`scripts/lib/stat-usage.mjs`), and engine-2 lines carry no die, so Close combat, Strength, Agility and Speed in
fights go uncounted. Teaching it engine 2 belongs with the plan's step-4 verdicts (`drafts/PROPOSAL-stat-line.md` section 10).

## Gate teams (`node scripts/sim-gate-teams.mjs 12 60`, best team of the roster at each job's gate)

Full tables: `docs/sims/gate-teams-2026-12-01-before.md`, `-after.md` (174 rows each). Steady: no death in any job, before or after;
someone left behind as before or less (low_water 8% → 3%, kidnap 5% → 4%). The hack jobs get done a little more often (data_scrub
59% → 66%, quiet_hours 27% → 33%, wrong_horse 27% → 35%, data_pull 6% → 9% on steady); the yard and the extractions are within a
point or two. Committed (deaths follow a risk the player accepted and was shown):

| Job, committed | Death before | Death after |
| --- | --- | --- |
| still_connected | 12.2% | 16.9% |
| one_more_song | 9.6% | 12.5% |
| data_pull | 9.9% | 11.7% |
| still_clocked_in | 8.5% | 9.6% |
| quiet_hours | 9.6% | 9.0% |
| low_water | 2.6% | 0.7% |

These hacks were already past the declared committed bar (8%) on main; three move further past it. Worth a look with the next tuning
pass (the owner's aim is about 1 in 25).

## The design rules

No death on cautious or steady without a call-in: deaths 0 in every sim above; `tests/rules.test.js`, `tests/statuses.test.js` (the
death rule with every payload and random orders) and the rest of `npm test` pass.
