# Four threat-4 jobs: their fights (2026-12-04)

The Copilot drafts of PR #303, wired with `/add-job`: Off the Pace, Before the Fault, Impounded and Below the Waterline. Collateral
stays a draft (Madam Rao already has two top-tier jobs, HANDOFF.md 2e). Each job ran through `sim-gate-teams` three times: the
**baseline** (the job registered with its fight type and opposition but no recipe, so the default reactive cap of 2), **as drawn**
(the recipe, each fight drawing its own waves from the ranges) and **at most** (`--waves-at=most`: the most enemies at the earliest
round). 4 seeded campaigns to the threat-4 gate (reputation 60, a 14-runner roster), 100 fights a roster, hands-off on standing orders,
at the job's difficulty 16. Bars for the best team: someone left behind in at most 15% of steady fights; a death in at most 8% of
committed fights. No death on steady in any row.

Reproduce: `node scripts/sim-gate-teams.mjs 4 100 2026-12-04-<job>[-base|-most] <job> [--waves-at=most]` (the baseline was run
before the recipe went into `FIGHT_RECIPES`). Full tables: `gate-teams-2026-12-04-<job>-base.md`, `-<job>.md`, `-<job>-most.md` (Below the Waterline also `-wide.md` and `-wide-most.md`, 8 campaigns).

## Off the Pace (walk-in, Yip Ka-chun, the Basin)

`holdYard`, opposition none; one wave of 2-3 hired on round 3-4 (Silver Fan runners up from the Undercroft). Default reactive cap.

| Setup | Team | Clean win, steady | Left behind, steady (≤15%) | A death, committed (≤8%) |
| --- | --- | ---: | ---: | ---: |
| Baseline (no recipe) | best of roster | 97% | 0% | 0.0% |
| As drawn | best of roster | 89% | 0% | 0.5% |
| At most | best of roster | 84% | 0% | 1.3% |
| As drawn | first 4 | 23% | 0% | 12.8% |
| At most | first 4 | 16% | 0% | 14.5% |

Inside both bars. A holdYard has no extraction, so no one is left behind; the wave costs the best team a few clean wins (the rest
pull back on steady).

## Before the Fault (Auntie Fung, Old Town)

`holdExtract` (the van), opposition none; one wave of 2-3 hired on round 3-4 (hired hands up the lower stair when the pickup pulls
in). Default reactive cap.

| Setup | Team | Clean win, steady | Left behind, steady (≤15%) | A death, committed (≤8%) |
| --- | --- | ---: | ---: | ---: |
| Baseline (no recipe) | best of roster | 93% | 2% | 0.3% |
| As drawn | best of roster | 90% | 7% | 2.5% |
| At most | best of roster | **85%** | **12%** | 3.8% |
| As drawn | first 4 | 24% | 44% | 19.3% |
| At most | first 4 | 19% | 53% | 22.5% |

Inside both bars, **closest of the four to the left-behind bar: 12% at the hard end**. Left as written; if the playtest finds it
harsh, the first fix is `maxExtraEnemies: 1` (the 2026-11-20 fix), not a smaller wave.

## Impounded (the Ferryman, the Docks)

`holdExtract`, `pickup: 'launch'`, opposition police; one wave of 2-3 police on round 3-4 (the patrol launch's boarding pair, three
on a full watch); reactive cap 1, as the draft asked.

| Setup | Team | Clean win, steady | Left behind, steady (≤15%) | A death, committed (≤8%) |
| --- | --- | ---: | ---: | ---: |
| Baseline (no recipe, cap 2) | best of roster | 98% | 1% | 0.3% |
| As drawn | best of roster | 95% | 5% | 0.8% |
| At most | best of roster | 93% | 7% | 2.3% |
| As drawn | first 4 | 33% | 44% | 14.5% |
| At most | first 4 | 28% | 53% | 18.5% |

Inside both bars.

## Below the Waterline (Forewoman Tse, Glass Heights)

`holdHack`, opposition corporate; one wave of 2 corp on round 3-5 (Veridian-Apex's safety team down the open hatch); no reactive
arrivals (`maxExtraEnemies: 0`), as the draft asked. The draft said round 3-4; it went in at 3-5 because `tests/waveranges.test.js`
asks every recipe for at least three line-ups and a fixed count of 2 over two rounds gives only two. The hard end (round 3) is
unchanged, so "at most" is the same fight.

| Setup | Campaigns | Team | Clean win, steady | Left behind, steady (≤15%) | A death, committed (≤8%) |
| --- | ---: | --- | ---: | ---: | ---: |
| Baseline (no recipe, cap 2) | 4 | best of roster | 30% | 0% | 7.5% |
| As drawn, round 3-4 (the draft) | 4 | best of roster | 16% | 0% | 5.8% |
| As drawn, round 3-5 | 4 | best of roster | 20% | 0% | **8.0%** |
| **As drawn, round 3-5 (as shipped)** | 8 | best of roster | 11% | 0% | 4.8% |
| At most (round 3) | 4 | best of roster | 16-17% | 0% | 5.0-6.8% (two runs) |
| **At most (round 3)** | 8 | best of roster | 14% | 0% | 5.9% |
| As drawn, round 3-5 | 4 | first 4 | 0% | 0% | 5.5% |

Inside both bars. The 4-campaign runs swing by 2-3 points on committed deaths (one landed on the bar, 8.0%), so the 8-campaign runs
(`-wide`) are the numbers that count: **4.8% as drawn and 5.9% at the hard end.** A holdHack leaves no one behind, and the cap of 0
keeps committed deaths under the baseline's 7.5%. **The clean win on steady is low, 11-20%** (the rest pull back with the job undone,
everyone home). That is the holdHack pattern at this tier on hands-off orders (The Wrong Fare 15%, Still Clocked In 2%, Leave One
Light 0%), not a gate miss; it is the number to watch in the playtest. On committed the best team finishes 31-47%.

## The first-four teams

As on Whose Book and the threat-5 extracts, a team of the first four runners does badly at this gate (committed deaths 13-23%, left
behind 44-53% on steady in the two extracts). The bars are declared for the planning read's best team, and committed is a shown
risk; these are not first-season jobs.
