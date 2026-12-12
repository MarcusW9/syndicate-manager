# Grenadier, a measure (2026-12-11)

**Grenadier** is a born trait (`data/traits.js grenadier`; the rule in `docs/BATTLES.md` "Grenadier"): a runner with it whose Frost Grenade is thrown has it go off twice, and the second burst freezes the group the first chilled. Run: `GRENADE=1 node scripts/sim-cryo.mjs 300` (600 holdYard fights per row, loud and stealth, a crew of three with Standard assault rifles; the grenade on the first runner whose opening order is attack). The Grenadier rows make that runner a Grenadier.

Declared before the run: as the strong version of the grenade (it needs a rare recruit and combat 8, tech 8), it should beat the plain grenade clearly and may beat Ricochet with Ice Rounds, without deaths on cautious or steady.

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
```

Per row, Grenadier alone and with Ice Rounds (freezes and shatters a fight):

```
| threat | risk | line-up | won | rounds | HP lost / runner | runners downed | deaths / 100 fights | chills / fight | freezes | shatters | shots held | never fired |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 2 | cautious | grenadier | 100% | 1.4 | 0.0 | 0% | 0.0 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 |
| 2 | steady | grenadier | 100% | 1.4 | 0.0 | 0% | 0.0 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 |
| 2 | committed | grenadier | 100% | 1.4 | 0.0 | 0% | 0.0 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 |
| 3 | cautious | grenadier | 100% | 2.1 | 0.1 | 0% | 0.0 | 2.64 | 2.64 | 1.41 | 0.00 | 0.00 |
| 3 | steady | grenadier | 100% | 2.1 | 0.1 | 0% | 0.0 | 2.64 | 2.64 | 1.41 | 0.00 | 0.00 |
| 3 | committed | grenadier | 100% | 2.1 | 0.1 | 0% | 0.0 | 2.64 | 2.64 | 1.41 | 0.00 | 0.00 |
| 4 | cautious | grenadier | 100% | 3.1 | 0.3 | 0% | 0.0 | 2.74 | 2.74 | 1.74 | 0.00 | 0.00 |
| 4 | steady | grenadier | 100% | 3.1 | 0.2 | 0% | 0.0 | 2.74 | 2.74 | 1.74 | 0.00 | 0.00 |
| 4 | committed | grenadier | 100% | 3.1 | 0.2 | 0% | 0.0 | 2.74 | 2.74 | 1.74 | 0.00 | 0.00 |
| 5 | cautious | grenadier | 90% | 4.9 | 5.9 | 3% | 0.0 | 3.79 | 3.79 | 1.68 | 0.00 | 0.00 |
| 5 | steady | grenadier | 93% | 4.8 | 4.2 | 2% | 0.0 | 3.79 | 3.79 | 1.68 | 0.00 | 0.00 |
| 5 | committed | grenadier | 99% | 5.1 | 4.8 | 4% | 2.0 | 3.79 | 3.79 | 1.68 | 0.00 | 0.00 |
| 2 | cautious | grenadier + ice rounds | 100% | 1.4 | 0.0 | 0% | 0.0 | 0.07 | 0.00 | 0.00 | 0.05 | 0.03 |
| 2 | steady | grenadier + ice rounds | 100% | 1.4 | 0.0 | 0% | 0.0 | 0.07 | 0.00 | 0.00 | 0.05 | 0.03 |
| 2 | committed | grenadier + ice rounds | 100% | 1.4 | 0.0 | 0% | 0.0 | 0.07 | 0.00 | 0.00 | 0.05 | 0.03 |
| 3 | cautious | grenadier + ice rounds | 100% | 2.2 | 0.1 | 0% | 0.0 | 2.66 | 2.64 | 1.41 | 0.01 | 0.01 |
| 3 | steady | grenadier + ice rounds | 100% | 2.2 | 0.1 | 0% | 0.0 | 2.66 | 2.64 | 1.41 | 0.01 | 0.01 |
| 3 | committed | grenadier + ice rounds | 100% | 2.2 | 0.1 | 0% | 0.0 | 2.66 | 2.64 | 1.41 | 0.01 | 0.01 |
| 4 | cautious | grenadier + ice rounds | 100% | 3.1 | 0.3 | 0% | 0.0 | 2.83 | 2.74 | 1.74 | 0.07 | 0.05 |
| 4 | steady | grenadier + ice rounds | 100% | 3.1 | 0.2 | 0% | 0.0 | 2.83 | 2.74 | 1.74 | 0.08 | 0.05 |
| 4 | committed | grenadier + ice rounds | 100% | 3.1 | 0.2 | 0% | 0.0 | 2.83 | 2.74 | 1.74 | 0.08 | 0.06 |
| 5 | cautious | grenadier + ice rounds | 92% | 5.0 | 5.5 | 2% | 0.0 | 4.10 | 3.79 | 1.68 | 0.23 | 0.08 |
| 5 | steady | grenadier + ice rounds | 95% | 4.9 | 3.8 | 2% | 0.0 | 4.11 | 3.79 | 1.68 | 0.23 | 0.09 |
| 5 | committed | grenadier + ice rounds | 100% | 5.1 | 3.9 | 2% | 1.3 | 4.13 | 3.79 | 1.68 | 0.25 | 0.10 |
```

## Read

- **The strongest single-runner line-up measured**: 1.3 HP lost per runner, against 1.9 for Ricochet with Ice Rounds, 2.8 for the plain grenade with Ice Rounds and 3.2 for the plain grenade. Fights are shorter too (2.9 rounds against 3.7).
- **The payload barely matters** (1.2 to 1.3 whatever it carries): the freeze comes from the grenade itself, and the brittle double hit does the rest. About 2.6 freezes and 1.4 shatters a fight from threat 3 up.
- **No deaths on cautious or steady** in any row; deaths only on committed at threat 5, as for every line-up.
- Kept strong on purpose: the owner wanted something to scout for, and a Grenadier needs both the rare trait and the Frost Grenade.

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
```

Where bodies last, Grenadier sits with Ricochet with Ice Rounds (6.9 against 6.8 HP lost per runner) and with Ice Rounds just ahead (5.9), a little ahead of three Ice Rounds carriers with the plain grenade (6.2). About 3 to 4 freezes and 1.5 to 1.8 shatters a fight from threat 3 up. No deaths on cautious or steady in any Grenadier row.
