# Jump Start, a measure (2026-12-12)

The first move that protects the crew (`MOVES.jumpStart`, `docs/BATTLES.md` "Jump Start"): once a fight, the moment a crewmate goes down, the carrier jolts them back up with 10 HP; no roll, not their action. Run: `JUMP=1 node scripts/sim-cryo.mjs 400` and with `TOUGH=2` (800 holdYard fights per row, loud and stealth, a crew of three with Standard assault rifles; the move on the first runner whose opening order is attack). "Runners downed" counts those still down at the end, so a runner jolted back up is not counted.

Declared before the run: Jump Start should cut deaths on committed by a clear share, without changing who wins much, and never add a death on cautious or steady.

## Today's fights

```
| line-up | won | HP lost / runner | runners downed | deaths / 100 fights | rounds |
| --- | --- | --- | --- | --- | --- |
| none | 93% | 4.6 | 3% | 0.9 | 3.5 |
| ricochet | 96% | 2.6 | 2% | 0.6 | 2.8 |
| jump start | 95% | 4.6 | 2% | 0.6 | 3.6 |
```

On committed, per threat:

```
| threat | risk | line-up | won | rounds | HP lost / runner | runners downed | deaths / 100 fights | chills / fight | freezes | shatters | shots held | never fired |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 2 | committed | none | 100% | 1.4 | 0.0 | 0% | 0.0 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 |
| 2 | committed | ricochet | 100% | 1.4 | 0.0 | 0% | 0.0 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 |
| 2 | committed | jump start | 100% | 1.4 | 0.0 | 0% | 0.0 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 |
| 3 | committed | none | 100% | 3.0 | 0.9 | 0% | 0.0 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 |
| 3 | committed | ricochet | 100% | 2.3 | 0.7 | 0% | 0.0 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 |
| 3 | committed | jump start | 100% | 3.0 | 0.7 | 0% | 0.0 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 |
| 4 | committed | none | 100% | 4.0 | 1.5 | 1% | 0.3 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 |
| 4 | committed | ricochet | 100% | 3.0 | 0.9 | 0% | 0.1 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 |
| 4 | committed | jump start | 100% | 4.0 | 1.2 | 0% | 0.0 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 |
| 5 | committed | none | 90% | 6.2 | 16.6 | 18% | 10.9 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 |
| 5 | committed | ricochet | 97% | 5.2 | 9.0 | 9% | 7.0 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 |
| 5 | committed | jump start | 95% | 6.3 | 13.0 | 11% | 7.4 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 |
```

## Enemies at twice their HP (`TOUGH=2`)

```
| line-up | won | HP lost / runner | runners downed | deaths / 100 fights | rounds |
| --- | --- | --- | --- | --- | --- |
| none | 78% | 12.2 | 12% | 3.2 | 4.8 |
| ricochet | 82% | 9.9 | 10% | 2.7 | 4.3 |
| jump start | 80% | 12.9 | 10% | 2.5 | 5.1 |
```

## Read

- **Deaths down by about a third**: 0.6 per 100 fights against 0.9 with no move (2.5 against 3.2 at double HP); on committed at threat 5, 7.4 against 10.9. About as much as Ricochet saves by ending fights sooner (0.6, 7.0), but by a different road: Ricochet kills faster, Jump Start undoes the worst moment.
- **No help with HP**: HP lost per runner is the same or a little higher (4.6; 12.9 against 12.2 at double HP), since a runner back on their feet with 10 HP is shot at again. Wins a little up (95% against 93%).
- **No deaths on cautious or steady** in any row, as before.
- Kept as built: a life-saver, not a damage move, and the numbers say it does that job.
