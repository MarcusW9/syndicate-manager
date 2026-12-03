# Wave ranges: the first two jobs (2026-12-03)

Each offer now draws its own waves from the recipe's ranges (`core/fight.js resolveWaves`). Gate pilot as before: four seeded
campaigns, the roster at each job's gate, 100 fights a team and risk level, hands-off on standing orders. "As drawn": every fight
draws its own waves, as offers do. "Hard end": `--waves-at=most`, every range at its most enemies and earliest round.

| Job | Waves | Setup | Clean win, steady | Left behind, steady (≤15%) | A death, committed (≤8%) |
| --- | --- | --- | ---: | ---: | ---: |
| Whose Book | fixed (3 hired r3, 2 hired r5) | before | 80% | 0% | 2.3% |
| Whose Book | 2-3 hired r3-4, 2-3 hired r5-6 | as drawn | 86% | 0% | 1.0% |
| Whose Book | same | hard end (3 r3, 3 r5) | 75% | 0% | 3.8% |
| Last Tether | fixed (2 drones r3, 2 corp r5) | before (`last-tether-2026-12-02.md`) | 95% | 3% | 1.3% |
| Last Tether | 2 drones r2-3, 1-2 corp r5-6 | as drawn | 99% | 1% | 0.0% |
| Last Tether | same | hard end (2 drones r2, 2 corp r5) | 99% | 1% | 0.0% |

All figures are the best team of the roster. Both jobs hold both bars at both ends. Whose Book's hard end is a fight a sixth harder
than before, its easy end a little easier; on average it moved slightly easier (86% clean, from 80%). Last Tether came out a little easier
than its 2026-12-02 tuning (a guard shift of one now and then); still within its bars, and its first-four team still does badly on
committed (15% a death at the hard end), as before.

Reproduce: `node scripts/sim-gate-teams.mjs 4 100 2026-12-03-ranges-<job>-draw <job>` and the same with `--waves-at=most`
(full tables: `gate-teams-2026-12-03-ranges-*.md`).

## The other four recipes (same day)

Converted: Still Connected (security, rounds 3-4, 2-3 of them), Still Clocked In (2 on round 3-4, security or drones), The Last
Collection (2-3 hired, round 4-5), The Wrong Fare (2 on round 2-3, security or drones). The Current Copy, Exit Interview and
Penthouse have no waves (a cap on extra enemies only), so there is nothing to range.

Best team of a 16-runner roster, 400 fights each. Left behind on steady / a death on committed (bars: 15% / 8%).

| Job | Fixed waves (before) | Ranges, as drawn | Ranges, hard end |
| --- | --- | --- | --- |
| Still Connected | 0% / 6.5% | 0% / 6.3% | 0% / 7.8% |
| Still Clocked In | 0% / 3.8% | 0% / 6.0% | 0% / 7.8% |
| The Last Collection | 2% / 1.5% | 1% / 0.8% | 4% / 1.0% |
| The Wrong Fare | 0% / 4.5% | 0% / 7.8% | 0% / 7.8% |

All within the bars. The Wrong Fare and the hard ends of the two security jobs sit near the committed bar (7.8%): a drone line-up
on round 2 is the sharpest draw. Watch it in playtests; narrow The Wrong Fare to round 3 only if committed deaths read as unfair.
Steady stays clean everywhere (cautious and steady never lose anyone without a call-in, as ever).

Reproduce as above (tables: `gate-teams-2026-12-03-before-<job>.md` and `gate-teams-2026-12-03-ranges-<job>-{draw,most}.md`).
