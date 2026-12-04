# The threat-5 Basin and Docks extracts (2026-12-04)

First Across the Line, Double Entry and Paid at the Gate (#299) went in as `holdExtract` with the default corp backup and no sims.
Measured the next day: the same problem the Heights extracts had (2026-11-20), so the same fix as penthouse, `maxExtraEnemies: 0`.

`node scripts/sim-gate-teams.mjs 4 100 <date> <job>` (job difficulty 19, 300 fights a row). Left behind on steady / a death on
committed (bars for the best team: 15% / 8%).

| Job | Best team, default backup | Best team, no backup | First 4, no backup |
| --- | --- | --- | --- |
| First Across the Line | 30% / 10.3% | 8% / 2.3% | 14% / 18.0% |
| Double Entry | 27% / 11.7% | 14% / 3.0% | 17% / 17.0% |
| Paid at the Gate | 24% / 9.7% | 8% / 6.7% | 16% / 17.7% |

Within the bars with the cap. A first-four team still does badly on committed (about 17-18% a death), like the other top-tier jobs:
these are not first-season work. Tables: `gate-teams-2026-12-04-<job>.md` and `gate-teams-2026-12-04-<job>-capped.md`.
