# The Frost Grenade, a measure (2026-12-11)

The cryo family's first move, the **Frost Grenade** (`MOVES.frostGrenade` in `data/builds.js`; the rule in `docs/BATTLES.md` "The Frost Grenade"). Once a fight, in place of a shot, the carrier throws it at the chosen target's group (two or more of it to chill, `CRYO.grenadeMin`): no roll, no damage, every enemy of the group up and not already chilled or frozen is chilled, so its shot this round comes next round. With Ice Rounds the next hit on any of them freezes it. Script: `GRENADE=1 node scripts/sim-cryo.mjs 300`, the same fights as `docs/sims/cryo-2026-12-11.md` (holdYard at the docks, a crew of three with Standard assault rifles, threat 2 to 5, loud and stealth, each risk level, the same seeds). The move goes on the first runner whose opening order is to attack; "x3": all three carry the payload, the first the grenade too. A second run, `TOUGH=2`, doubles every enemy's HP. Ricochet with Ice Rounds was added the same day (the owner asked whether the Ricochet row was standalone: it was), so the grenade with Ice Rounds is set against the same payload.

Declared before the run: the grenade is fair if, alone, it sits with Ricochet (the move it competes with for the slot) and, with Ice Rounds, it brings freezes into ordinary fights without making them free.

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
```

Per row, the grenade with Ice Rounds (chills a fight count the grenade's and the rounds'):

```
| threat | risk | line-up | won | rounds | HP lost / runner | runners downed | deaths / 100 fights | chills / fight | freezes | shatters | shots held | never fired |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 2 | cautious | grenade + ice rounds | 100% | 1.4 | 0.0 | 0% | 0.0 | 0.07 | 0.00 | 0.00 | 0.05 | 0.03 |
| 2 | steady | grenade + ice rounds | 100% | 1.4 | 0.0 | 0% | 0.0 | 0.07 | 0.00 | 0.00 | 0.05 | 0.03 |
| 2 | committed | grenade + ice rounds | 100% | 1.4 | 0.0 | 0% | 0.0 | 0.07 | 0.00 | 0.00 | 0.05 | 0.03 |
| 3 | cautious | grenade + ice rounds | 100% | 3.3 | 0.5 | 0% | 0.0 | 2.71 | 0.18 | 0.14 | 2.27 | 1.06 |
| 3 | steady | grenade + ice rounds | 99% | 3.2 | 0.4 | 0% | 0.0 | 2.71 | 0.18 | 0.14 | 2.27 | 1.05 |
| 3 | committed | grenade + ice rounds | 100% | 3.2 | 0.4 | 0% | 0.2 | 2.71 | 0.18 | 0.14 | 2.27 | 1.05 |
| 4 | cautious | grenade + ice rounds | 98% | 4.1 | 1.2 | 1% | 0.0 | 2.96 | 0.20 | 0.14 | 2.58 | 0.98 |
| 4 | steady | grenade + ice rounds | 99% | 4.1 | 1.0 | 1% | 0.0 | 2.96 | 0.20 | 0.14 | 2.59 | 0.98 |
| 4 | committed | grenade + ice rounds | 100% | 4.2 | 1.0 | 1% | 0.5 | 2.96 | 0.20 | 0.14 | 2.58 | 0.98 |
| 5 | cautious | grenade + ice rounds | 77% | 6.0 | 11.2 | 6% | 0.0 | 4.17 | 0.20 | 0.08 | 3.84 | 0.87 |
| 5 | steady | grenade + ice rounds | 83% | 5.9 | 8.0 | 5% | 0.0 | 4.20 | 0.20 | 0.08 | 3.85 | 0.88 |
| 5 | committed | grenade + ice rounds | 97% | 6.7 | 10.0 | 9% | 4.8 | 4.27 | 0.20 | 0.08 | 3.90 | 0.90 |
| grenade + ice rounds | 96% | 2.8 | 2% | 0.5 | 3.7 |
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

| threat | risk | line-up | won | rounds | HP lost / runner | runners downed | deaths / 100 fights | chills / fight | freezes | shatters | shots held | never fired |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 2 | cautious | grenade + ice rounds | 100% | 1.6 | 0.0 | 0% | 0.0 | 0.34 | 0.00 | 0.00 | 0.22 | 0.17 |
| 2 | steady | grenade + ice rounds | 100% | 1.6 | 0.0 | 0% | 0.0 | 0.34 | 0.00 | 0.00 | 0.22 | 0.17 |
| 2 | committed | grenade + ice rounds | 100% | 1.6 | 0.0 | 0% | 0.0 | 0.34 | 0.00 | 0.00 | 0.22 | 0.17 |
| 3 | cautious | grenade + ice rounds | 98% | 5.3 | 2.4 | 0% | 0.0 | 3.54 | 0.40 | 0.32 | 3.18 | 0.77 |
| 3 | steady | grenade + ice rounds | 98% | 5.2 | 1.6 | 1% | 0.0 | 3.53 | 0.40 | 0.32 | 3.18 | 0.76 |
| 3 | committed | grenade + ice rounds | 100% | 5.2 | 1.4 | 1% | 0.7 | 3.54 | 0.41 | 0.33 | 3.19 | 0.77 |
| 4 | cautious | grenade + ice rounds | 91% | 6.5 | 5.8 | 2% | 0.0 | 3.95 | 0.45 | 0.36 | 3.63 | 0.66 |
| 4 | steady | grenade + ice rounds | 92% | 6.4 | 4.3 | 3% | 0.0 | 3.92 | 0.45 | 0.36 | 3.62 | 0.65 |
| 4 | committed | grenade + ice rounds | 98% | 6.8 | 4.8 | 4% | 2.8 | 3.98 | 0.46 | 0.37 | 3.65 | 0.66 |
| 5 | cautious | grenade + ice rounds | 38% | 6.6 | 25.7 | 19% | 0.0 | 5.15 | 0.41 | 0.23 | 4.78 | 0.44 |
| 5 | steady | grenade + ice rounds | 42% | 6.6 | 21.7 | 19% | 0.0 | 5.18 | 0.41 | 0.25 | 4.81 | 0.44 |
| 5 | committed | grenade + ice rounds | 66% | 9.1 | 32.7 | 44% | 20.0 | 5.66 | 0.47 | 0.30 | 5.21 | 0.55 |
| grenade + ice rounds | 85% | 8.4 | 8% | 2.0 | 5.2 |
```

## What it says

- **Alone, a little under Ricochet.** Today 3.2 HP lost per runner against Ricochet's 2.7 and 4.5 with no move; tough 10.5 against 9.8 and 12.0. It buys a round for a whole group rather than damage, so it is better the bigger the group (threat 2's groups are often too small to throw at all).
- **With Ice Rounds, well under Ricochet with Ice Rounds.** 2.8 HP lost today against 1.9, and 8.4 tough against 6.8. A Ricochet burst damages up to three bodies and each hit chills (Ice Rounds' onHit); the grenade chills a group but does no damage and costs the shot. What the grenade has that Ricochet does not: it cannot miss, and it brings the freeze (about 0.2 a fight at threat 3 to 5 today, 0.4 tough; Ricochet with Ice Rounds froze nothing, its bursts kill what they chill). The first write-up compared it with Ricochet alone and called it level; that was not like for like.
- **With Incendiary** it is a little weaker than with Ice Rounds (3.0, 9.4): the held round helps any payload, the freeze only Ice Rounds.
- **The whole crew on Ice Rounds plus the grenade** is the strongest stack measured (2.0 today, 6.2 tough), as Ice Rounds x3 was before; one move and three payload slots, each offered at a level-up.
- **No death without a call-in.** Deaths on cautious and steady were 0.0 in every row of both runs.

Shipped as built; the gap to Ricochet with Ice Rounds is the owner's call (design log, 2026-12-11).
