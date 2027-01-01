# The people aboard the Lucky Tide, 2026-12-31

Whole journeys with the real code, a brand new crew of three at tong level 1, cash goal, unless a row says otherwise. Nobody died in any run. With 150 journeys a row moves by about 4 points on luck alone, with 60 by about 6.

**What the player says** (`node scripts/sim-lucky-tide.mjs 150 0 cash`, with `SAY`, `TIDE` and `TURN`):

| Journey | Goal met | Badly hurt runners | Spent |
| --- | --- | --- | --- |
| The Nines, left to the crew | 74% | 0.39 | ¥0 |
| The Nines, the toll paid | 78% | 0.33 | ¥386 |
| Aboard, left to the crew | 50% | 0.67 | ¥0 |
| Aboard, the wreckers paid | 53% | 0.67 | ¥400 |
| Aboard, high water | 51% | 0.66 | ¥0 |
| Aboard, high water, never helping | 47% | 0.68 | ¥17 |
| Aboard, low water, in the holds all the way | 46% | 0.70 | ¥0 |
| The same, doors blown open | 45% | 0.74 | ¥11 |

With +4 on every stat all of these are 97% or 98%, and the Nines 99%.

**Other goals, left to the crew and with the toll paid** (60 journeys):

| Goal | Aboard before all this | Aboard now | Aboard, wreckers paid | The Nines |
| --- | --- | --- | --- | --- |
| Weapon | 42% | 42% | 55% | 68% |
| Recruit | 38% | 42% | 40% | 73% |

**What a day of wading should cost** (`node scripts/sim-tide-wading.mjs`; 40 cash journeys with a door in the holds). Every runner also sheds 8 fatigue a day, away or not, and over 60 has -2 to everything:

| Fatigue a day: held back, as it is, gained | Forced: at the big fight | Forced: goal met | Blown open: at the big fight | Blown open: goal met |
| --- | --- | --- | --- | --- |
| **0, 5, 10 (chosen)** | 58 | 43% | 38 | 38% |
| 0, 8, 16 | 85 | 25% | 53 | 38% |
| 0, 10, 20 | 100 | 25% | 63 | 38% |
