# Leave One Light: fight sims (2026-12-03)

New threat-5 Old Town job (Auntie Fung), engine-2 fight `holdHack`, opposition none. The owner's waves (round 3: 3 hired; round 5:
2 hired) are the hard end of the recipe's ranges: `{ round: [3, 4], count: [2, 3], kind: 'hired' }` and `{ round: [5, 6], count:
[1, 2], kind: 'hired' }`, with `maxExtraEnemies: 0` (the looters are the whole fight, as on the other threat-5 jobs).

`node scripts/sim-gate-teams.mjs 4 100 <date> leave_one_light` (job difficulty 19, 300 fights a row). Left behind on steady / a death
on committed (bars for the best team: 15% / 8%).

| Team | Before (default backup, no waves) | Recipe, as drawn | Recipe, hard end (`--waves-at=most`) |
| --- | --- | --- | --- |
| Best of roster | 0% / 5.0% | 0% / 3.3% | 0% / 3.0% |
| First 4 | 0% / 7.0% | 0% / 5.3% | 0% / 6.0% |

Within the bars. Like the other holdHack jobs, most fights end with the crew pulled back before the hack lands (clean wins 0-6%); the
job is then settled in its crises. Tables: `gate-teams-2026-12-03-{before-leave_one_light,leave_one_light-draw,leave_one_light-most}.md`.
