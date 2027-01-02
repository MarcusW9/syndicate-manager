# What levels give: the numbers behind the proposal (2027-01-02)

For step 4 of `drafts/PROPOSAL-ranks-levels-power.md`. **Proposed, not agreed and not built.** Pictures: `docs/mockups/2027-01-02-level-upgrades/`.
Everything here is real game code; only the upgrades are made up (`level-gives-2027-01-02/upgrades.mjs`), and nothing in `src/` reads them.

## Abilities aren't paced today

`year.mjs`, a tong of 12 for a year, careful play, 4 seeds, favourites first and shared evenly; every Ready skill learned at once, as the game allows since 2026-12-12.
96 runners who stayed at least half a year:

| | Abilities ready the day they join (of 5 slots) |
| --- | --- |
| Rookie | 3.5 |
| Pro | 4.9 |
| Veteran | 5 |

So abilities at levels 2 to 6 would not keep "the pace runners learn them now": it would hold back skills that are free on day one, and bring back the wait the
owner removed ("learn it any time its ready"). By role, held at the end of the year: fighters and infiltrators nearly 5, drivers 4, techs and medics 3, faces 3.

## Picks

| Schedule | Picks a week, whole tong | A save after a year opens owing |
| --- | --- | --- |
| Levels 8 to 26, every 2nd, two an ability (the proposal) | 0.6 to 0.9 | 36 to 56 |
| Levels 3 to 30, every 3rd, two an ability | 0.7 to 0.9 | 42 to 56 |
| Levels 3 to 15, every 3rd, one an ability | 0.4 to 0.7 | 29 to 47 |

Under one a week. The busiest week of the proposal's schedule had five. Someone who holds three abilities runs out of things to upgrade, so their picks wait.

## Veteran at level 10

Of 76 runners who reached level 10, **30 were still rookies**, with a main stat of 11 to 14 (a rookie turns pro at 15). Today's rule (main stat 16 and 50 jobs) made 30 veterans,
favourites around week 33 and others around week 40; they passed level 10 around weeks 13 and 33. Every one of them was past level 10 already, and a signed veteran starts at 12,
so nobody would lose the title.

## Do upgrades make fights easier?

`fights.mjs`, a journey's last fight, four runners with good guns and armour, steady, 300 fights a row. Threat 5:

| The crew's abilities | Won | Someone down |
| --- | --- | --- |
| None | 81% | 17% |
| One each | 97% | 3% |
| All (five for a fighter, three for a tech or medic), no upgrades | 100% | 0% |
| The same, one or two upgrades on each | 100% | 0% |

**They can't make these fights easier: abilities already win them all.** With starting guns and no armour it shows: 68% with no upgrades, 97% with one each, 99% with two.
Nobody died on cautious or steady in any row.

Real jobs agree (`realfights.mjs`, 2 played years a row, everyone with an assault rifle and a vest): with today's abilities 512 of 512 fights won; with one or two upgrades on everything,
from day one, 1,046 of 1,051. With no abilities, 432 of 438. Few were at threat 3 or more (38 of the 512), so this says little about the top.

What enemies would need, threat 5, steady:

| Enemy health and damage | No upgrades | One each | Two each |
| --- | --- | --- | --- |
| 1.45 and 1.35 (the proposal's most) | 98% | 100% | 99% |
| 1.6 | 90% | 98% | 100% |
| 1.8 | 70% | 93% | 98% |
| 2 | 32% | 66% | 90% |

**So step 5's numbers are too low.** They were measured on runners with no abilities at all. For a top fight to be won about nine times in ten, enemies need about 1.6 times
today's health and damage before any upgrade, about 1.8 after one each and about 2 after two. A crew without abilities would lose those, so the job screen must say so.

## The draft upgrades, reviewed

The skill design reviewer checked all 56 against the fight code:

- **Some do nothing:** Frost Grenade's first, Pinning Shot's first, Contagion's second, Both Barrels' first. Real weapons hit too hard for "when the shot only cracks the armour".
- **Extra uses rarely come up:** a third Counter, a fourth Spike, a second Chain Reaction or Jump Start in 0 to 5% of ordinary fights.
- **Bigger numbers barely show:** most enemies have 10 to 20 HP and fall before a stronger poison or fire matters.
- **Adrenaline Rush gets worse** when a move gains uses, since it only refunds a move that is used up.
- **Rooftop duels ignore them:** each ability there is used once, whatever its upgrades.
- **None is broken.** Ice Rounds with Ricochet is the strongest and wants watching.

So most upgrades should change what an ability does, which means fight code for perhaps half of them, and they need fights that last longer than today's.

## Limits of this

One kind of fight, one mix of abilities, and upgrades made up for the purpose; eight of the 56 need new fight code and did nothing here, and the review found more that do nothing, so finished upgrades could be stronger than these. At 300 fights a row, a share can be off by about 5 points.
