# Roster › Crew in Today's look (2026-12-02, mockup, not decided)

Owner: "mockup the roster screen next", after Jobs › Board and the job's two steps were built in the dispatcher look. The real game
on the day-15 save (seed 11, five runners, one hurt), with the Crew list swapped in the page by `capture.mjs` for markup built from
the game's own modules and the Jobs instrument classes (`.jx-*`). Nothing here is in the game. The busy shots add four runners
(cloned with new names: one tired, one away, one with a level-up, one with low morale) and twelve beds.

Both looks share:
- **The head:** the sub-tabs as Today's week row (Crew · Leads with its count · Wall), "Crew 6 of 9 free · 9/12 beds" on the right.
- **The filter** as cells with their counts in the panel's head (All · Level up · Ready · Away or hurt · Renowned), in place of the
  drop menu; on a phone the cells sit on their own line and scroll sideways.
- **Status** as a light and words (teal Free, amber Tired or Hurt, grey "Out · back Wed", red a serious injury); fatigue and morale
  as ten-step gauges (fatigue red from 60, morale red under 45); the three stats as readouts (the main stat in amber, then the two
  highest); fame only once a runner has some; the wage.
- **The side column:** `ROSTER // 9 OF 12 BEDS` (free today, out or hurt, wages a week, a bed gauge), **Needs you** (one row per
  runner: a level-up, out until, low morale), **Leads** (this week's recruits, Open Leads). The Wall is the board's foot link.

| Shot | What |
| --- | --- |
| `A-now.png`, `-busy`, `-phone` | As it is: the old panel, the Show drop menu, three-across rows |
| `B-squad-list.png`, `-busy`, `-phone` | **B, the squad list** (Football Manager style): a row per runner, face (the level-up chevron on it), handle in display caps over name · role · age, status, the two gauges, the stats, the wage; the open row in Today's teal. On a phone: face, name and status, then the stats |
| `C-personnel-cards.png`, `-busy`, `-phone` | **C, personnel cards**, like the Jobs board's: `RUNNER.01 // MUSCLE // OLD TOWN` with the status light, face and name (a LEVEL UP tag), the stats and the status, the gauges and the wage along the foot |

Seen in the captures: B shows nine runners on one screen and compares stats and condition down a column; C matches the Jobs board
but nine runners run off the screen.
Regenerate: `node docs/mockups/2026-12-02-roster/capture.mjs`
