# The sniper's orders, and committed deaths (2026-12-10)

Follow-up to `docs/sims/sniper-2026-12-09.md`; the orders are in `docs/BATTLES.md` "The sniper every round". Script: `node scripts/sim-sniper.mjs 30 [line-ups]` (real code, whole runs, hands-off, every fight job x 30 seeds, a loud approach, the same seeds for each line-up). New since the first run: a standing sniper order set before every round, and deaths per 100 fights as well as per 100 runs.

Line-ups: **none**, **today** (two shots a job) and **every** (Pick off, the default) as before; **cover** (Cover the standing runner with the least HP left); **hold** (Hold fire once the perch would be spotted: two shots a fight, then quiet); **relocate** (Relocate whenever a shot at the perch is shown, as a player would, since the round is drawn before orders). In the table, "sniper moves" counts every move off a threatened perch, the risk level's and the ordered ones; "relocations ordered" counts only moves ordered with no shot at the perch, so it is 0 here. Under Hold fire the perch is still shot at now and then: a shot already aimed when the sniper goes quiet still comes (only Relocate wastes it).

```
| line-up | risk | runs | finished | deaths / 100 runs | injuries / run | heat / run | rifle shots / run with a fight | shots at the perch / 100 | perch hits / 100 | sniper knocked off / 100 | sniper moves / 100 | relocations ordered / 100 | fights / run | deaths / 100 fights |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| none | cautious | 3420 | 22% | 0.0 | 0.36 | 0.45 | 0.00 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.66 | 0.0 |
| today | cautious | 3420 | 23% | 0.0 | 0.34 | 1.05 | 0.89 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.66 | 0.0 |
| every | cautious | 3420 | 23% | 0.0 | 0.30 | 0.93 | 2.07 | 0.0 | 0.0 | 0.0 | 18.5 | 0.0 | 0.67 | 0.0 |
| cover | cautious | 3420 | 23% | 0.0 | 0.29 | 1.03 | 2.65 | 0.0 | 0.0 | 0.0 | 21.7 | 0.0 | 0.68 | 0.0 |
| hold | cautious | 3420 | 23% | 0.0 | 0.32 | 0.93 | 1.44 | 0.0 | 0.0 | 0.0 | 9.4 | 0.0 | 0.66 | 0.0 |
| relocate | cautious | 3420 | 23% | 0.0 | 0.30 | 0.93 | 2.07 | 0.0 | 0.0 | 0.0 | 18.5 | 0.0 | 0.67 | 0.0 |
| none | steady | 3420 | 34% | 0.0 | 0.54 | 0.75 | 0.00 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.95 | 0.0 |
| today | steady | 3420 | 35% | 0.0 | 0.52 | 1.63 | 0.92 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.97 | 0.0 |
| every | steady | 3420 | 35% | 0.0 | 0.51 | 1.58 | 2.25 | 26.7 | 10.6 | 0.0 | 6.4 | 0.0 | 0.99 | 0.0 |
| cover | steady | 3420 | 36% | 0.0 | 0.51 | 1.71 | 2.85 | 29.6 | 11.1 | 0.0 | 7.3 | 0.0 | 1.00 | 0.0 |
| hold | steady | 3420 | 35% | 0.0 | 0.53 | 1.56 | 1.26 | 11.1 | 4.4 | 0.0 | 0.1 | 0.0 | 0.97 | 0.0 |
| relocate | steady | 3420 | 35% | 0.0 | 0.49 | 1.58 | 2.29 | 0.0 | 0.0 | 0.0 | 28.0 | 0.0 | 0.98 | 0.0 |
| none | committed | 3420 | 51% | 9.6 | 1.50 | 1.34 | 0.00 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 1.30 | 7.4 |
| today | committed | 3420 | 52% | 9.6 | 1.49 | 2.55 | 0.99 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 1.33 | 7.2 |
| every | committed | 3420 | 55% | 11.6 | 1.47 | 2.62 | 3.86 | 104.6 | 38.2 | 5.7 | 0.0 | 0.0 | 1.44 | 8.1 |
| cover | committed | 3420 | 55% | 12.5 | 1.45 | 2.79 | 4.51 | 112.1 | 40.5 | 5.7 | 0.0 | 0.0 | 1.45 | 8.6 |
| hold | committed | 3420 | 53% | 9.4 | 1.49 | 2.51 | 1.46 | 22.5 | 9.0 | 0.1 | 0.0 | 0.0 | 1.35 | 7.0 |
| relocate | committed | 3420 | 55% | 11.1 | 1.38 | 2.60 | 4.13 | 0.0 | 0.0 | 0.0 | 79.9 | 0.0 | 1.41 | 7.9 |
```

What it says:
- **No death on cautious or steady** in any line-up (the design rule). The sniper is never killed.
- **Committed deaths: about half more fights, about half deadlier fights.** Per run, deaths go from 9.6 (none, today) to 11.6 (every). Fights per run go from 1.30-1.33 to 1.44 (more runs reach the later fights: 55% finish against 51-52%), and deaths per fight from 7.2-7.4 to 8.1. So the first run's guess (more runs go on) explains about half of it. The rest is not proven: the likeliest cause is that the extra fights come later in a job, against a crew already worn down. The sim does not split deaths by which fight they happen in.
- **The perch is not what kills runners.** With Relocate the perch is never shot at (0 shots, the sniper moves 80 times in 100 committed runs), and deaths barely move (11.1 per run, 7.9 per fight, against 11.6 and 8.1). A guard aiming at the perch is a shot not aimed at a runner.
- **Hold fire brings committed back to today.** Two shots a fight and then quiet: 9.4 deaths per run, 7.0 per fight, 53% finished, 1.46 shots in a run with a fight. That is the old two-shot sniper, and the cost of firing every round is the extra fights it gets a crew into.
- **Cover is the boldest order.** It fires the most (2.7 to 4.5 shots in a run with a fight), draws the most shots at the perch (112 in 100 committed runs) and has the most committed deaths (12.5 per run, 8.6 per fight), with the same share of runs finished. Covering the weakest runner leaves the guard who threatens most standing.
- **Heat:** every order stays within 0.2 a run of today's two shots on each risk level (cover the highest, 2.79 on committed against 2.55).
- **Relocate on cautious changes nothing:** cautious already moves off every threatened perch on its own (18.5 moves in 100 runs, the same rows as Pick off).

Nothing here asks for a change of numbers. Every death is still on committed, the risk the player picked, and the sniper's orders give the player the lever: Hold fire is today's quiet sniper, Pick off the busy one.
