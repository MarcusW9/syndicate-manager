# Two threat-5 fight jobs: A Clean Record and Last Manifest (2026-12-10)

Pitches I and J of `drafts/HANDOFF-top-tier-jobs-2026-12-03.md`, written by Claude from the pitches and wired with `/add-job`.
Each job ran through `sim-gate-teams`: 4 seeded campaigns to the threat-5 gate, 100 fights a roster, hands-off on standing orders,
at the job's difficulty (19). Bars for the best team: someone left behind in at most 15% of steady fights; a death in at most 8% of
committed fights. No death on steady in any row.

Reproduce: `node scripts/sim-gate-teams.mjs 4 100 2026-12-10-<job>[-<variant>] <job> [--waves-at=most]`. Full tables:
`gate-teams-2026-12-10-<job>*.md`. Left behind on steady / a death on committed.

## A Clean Record (Mr. Szeto, Glass Heights)

`holdHack`, opposition `['corporate', 'drones']` (each offer meets the ward's guards or its drone force, like Below the Waterline);
one wave of 2-3 security drones or a swarm on round 3-4 (the open archive launches them); no backup calls (`maxExtraEnemies: 0`).

| Setup | Best team: clean win (steady) | Best team: left / death | First 4: left / death |
| --- | ---: | --- | --- |
| Baseline (no recipe, backup cap 2) | 2% | 0% / **8.5%** | 0% / 3.3% |
| **As drawn** | 0% | 0% / 6.3% | 0% / 5.3% |
| **At most** (3 drones on round 3) | 0% | 0% / 3.8% | 0% / 2.5% |

Inside both bars; the cap of 0 brings committed deaths back under the baseline. A holdHack leaves no one behind. Clean wins on steady
are near 0%: the threat-5 holdHack pattern on hands-off orders (Leave One Light 0-6%, Below the Waterline 11-20%). Most fights end with
the crew pulled back and everyone home, and the job is then settled in its crises. A player giving orders or bringing overwatch does
better than this.

## Last Manifest (Ruth Okonkwo, the Docks)

`holdExtract`, `pickup: 'launch'`, no backup calls. The pitch asked for a corporate force and AHL's scuttling crew as one wave; that
went far past the bars, so the job fights the Docks' own mix (as the other threat-5 Docks extracts do) and the wave shrank to one
straggler.

| Setup | Best team: clean win (steady) | Best team: left / death | First 4: left / death |
| --- | ---: | --- | --- |
| Corporate, no recipe (backup cap 2) | 41% | **47% / 19.0%** | 66% / 31.0% |
| Corporate, 2-3 secforce or hired on round 3-4, cap 0 (table overwritten by the shipped run) | 33% | **44% / 15.5%** | 38% / 35.8% |
| Docks mix, 2-3 hired on round 3-4, cap 0 (`-hired`) | 58% | **18% / 11.8%** | 34% / 25.3% |
| Docks mix, 2 hired on round 2-3 (`-early`) | 63% | **17% / 10.0%** | 36% / 29.3% |
| Docks mix, 1-2 hired on round 3-4 (`-small`) | 62% | 14% / 8.0% (on both bars) | 28% / 23.3% |
| **As shipped: 1 hired on round 2-4, as drawn** | 66% | 9% / 4.5% | 29% / 23.0% |
| **As shipped, at most** (round 2) | 66% | 12% / 5.8% | 30% / 24.5% |

For comparison, Paid at the Gate (the same district and tier, no wave, cap 0): 8% / 6.7% (`threat5-extracts-2026-12-04.md`).

Inside both bars, with the hard end 3 points under the left-behind bar. Plated corporate grunts cost the most: an extract has to board under fire, and secforce's plates keep them shooting. Any two-body wave
on top of the Docks mix put the hard end past 15% left behind, which is why the scuttling crew is one late hand. A first-four team does
badly on committed, like every top-tier job: this is not first-season work.

**If the owner wants the corporate fight back:** it needs something the recipes can't do today, such as a smaller opening force
when a wave is coming, or a later launch. Not built.
