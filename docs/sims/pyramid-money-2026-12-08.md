# The city pyramid: money and pace with a crew that hires · 2026-12-08

`scripts/sim-pyramid-money.mjs` (new): careful play on **every** job the free crew can staff each day, the best lead hired while cash after the fee covers eight weeks of the wage bill, up to `CAP` runners, the inbox answered as a player who keeps people (renewals accepted, a poach matched when cash allows, a retirement kept a season). Nine seeds, 260 weeks (five seasons). Read by our division: net a week, the wage bill, gross and the margin (net over gross). Raw output in the session; the numbers below are the summaries.

It answers what `scripts/sim-pyramid.mjs` couldn't (`docs/sims/pyramid-stakes-2026-12-07.md`): that sim's crew is the five founders on one job a day, who never hire and never answer a renewal.

## 1. Pace: the climb depends on the crew

Rivals' weekly standing as retuned on 2026-12-07, `[1.75, 2.3, 3.3, 4.4, 5.0, 7.2]`, unless named.

| Player | Reaches the Great Houses | Then |
| --- | --- | --- |
| Five founders, one job a day (`sim-pyramid.mjs`) | 6 of 9, halves 8-10 | most drop at the next settle |
| Crew of 5, every job a day (`CAP=5`) | about 4 of 9, halves 9-10 | most drop at the next settle |
| Crew of 8, every job a day (`CAP=8`, the beds a game starts with) | 9 of 9, halves 5-6, winning nearly every division at the first try | first in nearly every half after |
| Crew of 12 (`CAP=12`, beds the game does not give without new halls) | 9 of 9, halves 5-6 | first in every half after |
| Crew of 8, the old rates `[1.75, 2.5, 3.6, 5.2, 7.5, 10.5]` | 8 of 9, halves 6-7 | drops now and then, comes back |

The retune meets the proposal's targets for a small or quiet crew and is far too easy for a busy crew of eight. The old rates suit that crew better at the top.

## 2. Money: the stakes make the top pay more, not the same

Crew of 8, the retuned rates, the money stakes on (`STAKES.pay` 8%, `STAKES.wage` 6%) and off (`NOSTAKES=1`, both 0; the board and clients as built):

| Division | Net a week, on | off | Wages a week, on | off | Margin, on | off |
| --- | --- | --- | --- | --- | --- | --- |
| Back Rooms | 1,441 | 1,441 | 2,691 | 2,691 | 25% | 25% |
| Stairwells | 5,239 | 4,621 | 5,064 | 4,816 | 44% | 42% |
| Street | 7,159 | 5,608 | 6,142 | 5,624 | 48% | 44% |
| Districts | 11,808 | 8,621 | 7,410 | 6,566 | 57% | 52% |
| Harbour Houses | 16,482 | 11,125 | 8,592 | 7,491 | 62% | 55% |
| Great Houses | 19,946 | 12,106 | 12,538 | 10,628 | 59% | 50% |

- The stakes add about 40% to gross at the top and about 18% to wages: wages are a smaller sum than pay, and a renewal comes only when a runner's pay falls well under the new ask. Net at the top is about 65% higher with them.
- To cancel out, asks would need about +20% a division (pay's 8% times gross over wages, about 2.7), or pay about +3%.
- Without the stakes the margin still climbs from 25% to 50-55%: harder work pays more and a grown crew does it. The late game gets rich, the complaint Dungeons & Dynasties' players made (`docs/research/guild-manager-rivals.md` 1.13).
