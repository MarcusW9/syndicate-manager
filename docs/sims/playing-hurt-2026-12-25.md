# Playing hurt, as built (2026-12-25)

A steady crew's year (364 days), hands off, on the built rules. `node scripts/sim-playing-hurt.mjs <never|need|always> <approach> <from> <to>`. A medic goes whenever one is free. The prototype's numbers: `playing-hurt-2026-12-24.md`.

| Approach | Patched-up runners | Years | Sent patched up, a year | Deaths a year | Cash at the end |
| --- | --- | --- | --- | --- | --- |
| Stealth | rest until healed | 6 | 0 | 0 | ¥453k |
| Stealth | go when too few fit runners are free | 19 | 39 | 0.42 (8 in 19 years) | ¥434k |
| Stealth | go like anyone | 7 | 51 | 0.43 (3 in 7 years) | ¥438k |
| Loud | go when too few fit runners are free | 6 | 3 | 0 | ¥94k |

- Inside the target of 0 to 1 deaths a year on steady. The prototype said about 1.0 on stealth and 0.4 with a clinic; these crews usually have their medic along (1 in 4, not 1 in 2).
- A patched-up runner seldom goes down (about 1 to 2 times a year here), so most of the cost is the wound opening again.
- Hurt again in one job (60 runs each, steady, a starting crew): loud 55%, 58% and 83% (Courier, Data Pull, Warehouse Lift), stealth 5%, 35% and 72%. The question's line about loud jobs rests on this.
- Few years, so read the deaths as "under one a year", not to the decimal.
