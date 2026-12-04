# A Clean Record: fight sims (2026-12-04)

New threat-5 Glass Heights job (Mr. Szeto, pitch I), engine-2 fight `holdHack`, opposition corporate. Recipe: no backup calls
(`maxExtraEnemies: 0`, the 2026-11-20 rule for corp Heights jobs) and one wave, the ward's response: 2 at round 3-5, secforce or
drones (`{ round: [3, 5], count: 2, kind: ['secforce', 'drone'] }`, six line-ups).

`node scripts/sim-gate-teams.mjs 8 100 2026-12-04-a_clean_record[-base|-most] a_clean_record [--waves-at=most]`: 8 seeded
campaigns to the threat-5 gate, 100 fights a roster (800 a row), hands-off on standing orders, job difficulty 19. The baseline ran
with the job registered and no recipe (default backup cap of 2). Bars for the best team: someone left behind in at most 15% of
steady fights; a death in at most 8% of committed fights.

| Setup | Team | Clean win, steady | Left behind, steady (≤15%) | Clean win, committed | A death, committed (≤8%) |
| --- | --- | ---: | ---: | ---: | ---: |
| Baseline (no recipe, cap 2) | best of roster | 1% | 0% | 9% | 3.9% |
| As drawn | best of roster | 0% | 0% | 5% | 5.4% |
| At most (round 3, secforce) | best of roster | 0% | 0% | 1% | 2.6% |
| As drawn | first 4 | 0% | 0% | 0% | 2.1% |
| At most | first 4 | 0% | 0% | 0% | 1.3% |

Inside both bars; no death on steady in any row. A holdHack leaves no one behind. As on Leave One Light (0% steady, 6% committed,
`leave-one-light-2026-12-03.md`), most fights end with the crew pulled back before the hack lands, everyone home, and the job is
settled in its crises: the threat-5 holdHack pattern on hands-off orders. The wave costs the best team a few committed wins; the
backup cap of 0 keeps deaths near the baseline. The hard end's lower death rate is within the run-to-run swing (2-3 points at this
size). Full tables: `gate-teams-2026-12-04-a_clean_record-base.md`, `-a_clean_record.md`, `-a_clean_record-most.md`.
