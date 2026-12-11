# The Frag Grenade, a measure (2026-12-11)

The basic grenade (`MOVES.fragGrenade`, `docs/BATTLES.md` "The Frag Grenade"): once a fight, in place of a shot, 8 HP on each of a group of two or more, no roll, a plate taking its share as from a shot. A Grenadier's blasts twice. Run: `GRENADE=1 node scripts/sim-cryo.mjs 300` and with `TOUGH=2` (600 holdYard fights per row, a crew of three with Standard assault rifles; the grenade on the first runner whose opening order is attack; "frag, grenadier" makes that runner a Grenadier).

Declared before the run: the plain Frag, a combat-5 move, should be a small but real gain over no move (less than Ricochet); a Grenadier's should be a clear step up, in reach of the Frost Grenadier.

## Today's fights

```
| line-up | won | HP lost / runner | runners downed | deaths / 100 fights | rounds |
| --- | --- | --- | --- | --- | --- |
| none | 93% | 4.5 | 3% | 1.0 | 3.4 |
| ricochet | 96% | 2.7 | 2% | 0.7 | 2.8 |
| ricochet + ice rounds | 97% | 1.9 | 1% | 0.2 | 2.9 |
| ice rounds | 94% | 4.1 | 3% | 0.7 | 3.5 |
| frost grenade | 95% | 3.2 | 2% | 0.7 | 3.8 |
| grenade + ice rounds | 96% | 2.8 | 2% | 0.5 | 3.7 |
| grenade + incendiary | 96% | 3.0 | 2% | 0.6 | 3.7 |
| grenade + ice rounds x3 | 97% | 2.0 | 1% | 0.3 | 3.7 |
| grenadier | 98% | 1.3 | 1% | 0.2 | 2.9 |
| grenadier + ice rounds | 99% | 1.2 | 1% | 0.1 | 2.9 |
| grenadier + incendiary | 99% | 1.3 | 1% | 0.1 | 2.8 |
| frag grenade | 95% | 4.3 | 3% | 0.9 | 3.5 |
| frag + ice rounds | 95% | 3.9 | 2% | 0.8 | 3.5 |
| frag, grenadier | 99% | 1.0 | 0% | 0.0 | 2.1 |
```

```
| threat | risk | line-up | won | rounds | HP lost / runner | runners downed | deaths / 100 fights | chills / fight | freezes | shatters | shots held | never fired |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 2 | cautious | frag grenade | 100% | 1.4 | 0.0 | 0% | 0.0 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 |
| 2 | cautious | frag, grenadier | 100% | 1.4 | 0.0 | 0% | 0.0 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 |
| 2 | steady | frag grenade | 100% | 1.4 | 0.0 | 0% | 0.0 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 |
| 2 | steady | frag, grenadier | 100% | 1.4 | 0.0 | 0% | 0.0 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 |
| 2 | committed | frag grenade | 100% | 1.4 | 0.0 | 0% | 0.0 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 |
| 2 | committed | frag, grenadier | 100% | 1.4 | 0.0 | 0% | 0.0 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 |
| 3 | cautious | frag grenade | 100% | 2.9 | 0.7 | 0% | 0.0 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 |
| 3 | cautious | frag, grenadier | 99% | 1.9 | 0.4 | 0% | 0.0 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 |
| 3 | steady | frag grenade | 100% | 2.9 | 0.7 | 0% | 0.0 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 |
| 3 | steady | frag, grenadier | 99% | 1.9 | 0.4 | 0% | 0.0 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 |
| 3 | committed | frag grenade | 100% | 2.9 | 0.7 | 0% | 0.0 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 |
| 3 | committed | frag, grenadier | 100% | 1.9 | 0.4 | 0% | 0.0 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 |
| 4 | cautious | frag grenade | 98% | 4.0 | 3.0 | 1% | 0.0 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 |
| 4 | cautious | frag, grenadier | 99% | 2.2 | 0.7 | 0% | 0.0 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 |
| 4 | steady | frag grenade | 98% | 3.9 | 2.1 | 1% | 0.0 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 |
| 4 | steady | frag, grenadier | 99% | 2.2 | 0.5 | 0% | 0.0 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 |
| 4 | committed | frag grenade | 100% | 4.0 | 1.9 | 1% | 0.8 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 |
| 4 | committed | frag, grenadier | 100% | 2.2 | 0.6 | 0% | 0.0 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 |
| 5 | cautious | frag grenade | 70% | 5.3 | 15.5 | 8% | 0.0 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 |
| 5 | cautious | frag, grenadier | 97% | 3.0 | 3.5 | 1% | 0.0 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 |
| 5 | steady | frag grenade | 76% | 5.1 | 11.9 | 8% | 0.0 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 |
| 5 | steady | frag, grenadier | 97% | 2.9 | 2.5 | 1% | 0.0 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 |
| 5 | committed | frag grenade | 94% | 6.3 | 15.2 | 15% | 9.7 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 |
| 5 | committed | frag, grenadier | 100% | 3.1 | 2.7 | 2% | 0.5 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 |
```

## Enemies at twice their HP (`TOUGH=2`)

```
| line-up | won | HP lost / runner | runners downed | deaths / 100 fights | rounds |
| --- | --- | --- | --- | --- | --- |
| none | 78% | 12.0 | 12% | 3.1 | 4.8 |
| ricochet | 82% | 9.8 | 9% | 2.5 | 4.3 |
| ricochet + ice rounds | 88% | 6.8 | 6% | 1.8 | 4.4 |
| ice rounds | 81% | 10.2 | 10% | 2.3 | 4.9 |
| frost grenade | 81% | 10.5 | 10% | 2.4 | 5.2 |
| grenade + ice rounds | 85% | 8.4 | 8% | 2.0 | 5.2 |
| grenade + incendiary | 84% | 9.4 | 9% | 2.1 | 5.0 |
| grenade + ice rounds x3 | 90% | 6.2 | 5% | 1.3 | 5.3 |
| grenadier | 88% | 6.9 | 6% | 1.9 | 4.3 |
| grenadier + ice rounds | 90% | 5.9 | 5% | 1.5 | 4.4 |
| grenadier + incendiary | 89% | 6.4 | 6% | 1.5 | 4.2 |
| frag grenade | 78% | 11.8 | 12% | 2.8 | 4.4 |
| frag + ice rounds | 80% | 11.0 | 11% | 2.8 | 4.5 |
| frag, grenadier | 88% | 7.1 | 6% | 1.6 | 4.0 |
```

## Read

- **The plain Frag is barely worth a move**: 4.3 HP lost per runner against 4.5 with no move (11.8 against 12.0 at double HP), far under Ricochet (2.7). 8 HP on each of a group rarely drops a 20 HP guard, a plated guard takes nothing but the crack, and the throw costs the runner's shot that round, which would have done 10 and could crit. It misses the declared bar.
- **A Grenadier's Frag is the strongest line-up measured today**: 1.0 HP lost per runner, fights over in 2.1 rounds, against the Frost Grenadier's 1.3. Two blasts of 8 drop a 20 HP guard that has taken anything else. Where bodies last it falls back to 7.1, level with the Frost Grenadier (6.9).
- No deaths on cautious or steady in any Frag row.
- So the gap between plain and Grenadier is too wide. Left for the owner: a bigger blast (10 to 12) would make the plain Frag worth taking, and a Grenadier's second blast at half would keep theirs from wiping groups.
