# Raids in waves: the sim (2026-12-15)

`node scripts/sim-raid-waves.mjs 20 20`: a big raid (threat 3) by each force, at each division level (1-5), against two, three and four
people at home, played hands-off on steady. Each row plays the same raid twice: the old way (everyone through the door at once, three
rounds) and in waves (data/raids.js `RAID_WAVES`). Defenders' combat and cool rise by 1 a level; nobody carries gear or has a turret.

**Declared before the run:** about 8-12 rounds once the last wave is in; nobody dead; the hall kept within 15 points of the old raid at
levels 1-3. **Revised after the runs, and said so:** the hall target now counts three or more at home, and two at home have floors of their
own (the owner: "two at home struggle but should be able to do it right, especially at easier levels"): 85% at levels 1-2, 65% at 3, 40% at 4-5.

**What changed on the way here.** The first values lost the hall far too often (0-73% kept at levels 1-3), because a steady crew pulls
back as soon as someone goes down. So a raider now hits for at most 5 (`hit`), waves come three rounds apart (`every: 3`), level 3 has three waves
with no plates, a collector spends one turn in three on the phone (deck `aim, flank, alarm`), and the White
Paper Fan's rally adds 3 to a collector's shot, not 5. Once the boss is down every raider who is a person runs (a Red Lantern
enforcer has no nerve to lose on their own, so before this the enforcers fought on); a drone fights on.

**Two at home.** The first tuning held two at home 2-14% of the time at levels 4-5. Now every big raid is three waves, level 3 draws
3-4 raiders a wave, and levels 4-5 have 20 HP raiders (a plate only at level 5): two at home hold 86-100% at levels 1-2, 76-95% at
level 3 and 48-92% at levels 4-5. Nobody dies, and a real crew carries gear the sim crew lacks.

Columns: raiders (in all, boss included); rounds; hall kept (won or held to the end); boss reached (the last wave came in) / boss downed;
someone down at the end; dead.

| force | level | home | raiders | rounds (old → waves) | hall kept | boss reached / downed | someone down | dead |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| police | 1 | 2 | 11.5 | 3.0 → 8.8 | 100% → 94% | 100% / 10% | 0% → 16% | 0 |
| police | 1 | 3 | 11.5 | 3.0 → 7.6 | 100% → 100% | 100% / 77% | 0% → 1% | 0 |
| police | 1 | 4 | 11.5 | 2.9 → 6.1 | 100% → 100% | 100% / 98% | 0% → 0% | 0 |
| police | 2 | 2 | 11.5 | 3.0 → 8.8 | 100% → 86% | 100% / 5% | 0% → 28% | 0 |
| police | 2 | 3 | 11.5 | 2.9 → 8.2 | 100% → 98% | 100% / 60% | 0% → 3% | 0 |
| police | 2 | 4 | 11.5 | 2.8 → 6.9 | 100% → 100% | 100% / 95% | 0% → 0% | 0 |
| police | 3 | 2 | 11.5 | 3.0 → 8.8 | 100% → 76% | 100% / 1% | 0% → 41% | 0 |
| police | 3 | 3 | 11.5 | 2.9 → 8.8 | 100% → 99% | 100% / 24% | 0% → 5% | 0 |
| police | 3 | 4 | 11.5 | 2.7 → 8.0 | 100% → 100% | 100% / 76% | 0% → 0% | 0 |
| police | 4 | 2 | 13.0 | 3.0 → 8.6 | 100% → 55% | 100% / 0% | 0% → 62% | 0 |
| police | 4 | 3 | 13.0 | 2.9 → 9.0 | 100% → 97% | 100% / 4% | 0% → 9% | 0 |
| police | 4 | 4 | 13.0 | 2.6 → 8.7 | 100% → 100% | 100% / 51% | 0% → 0% | 0 |
| police | 5 | 2 | 13.0 | 3.0 → 8.5 | 100% → 48% | 99% / 0% | 0% → 69% | 0 |
| police | 5 | 3 | 13.0 | 2.8 → 8.9 | 100% → 93% | 100% / 0% | 0% → 16% | 0 |
| police | 5 | 4 | 13.0 | 2.5 → 9.0 | 100% → 100% | 100% / 18% | 0% → 2% | 0 |
| security | 1 | 2 | 11.5 | 3.0 → 8.7 | 100% → 94% | 100% / 4% | 0% → 12% | 0 |
| security | 1 | 3 | 11.5 | 2.9 → 7.6 | 100% → 100% | 100% / 59% | 0% → 1% | 0 |
| security | 1 | 4 | 11.5 | 2.6 → 6.3 | 100% → 100% | 100% / 91% | 0% → 0% | 0 |
| security | 2 | 2 | 11.5 | 3.0 → 8.8 | 100% → 86% | 100% / 3% | 0% → 24% | 0 |
| security | 2 | 3 | 11.5 | 2.8 → 8.1 | 100% → 99% | 100% / 44% | 0% → 3% | 0 |
| security | 2 | 4 | 11.5 | 2.5 → 6.9 | 100% → 100% | 100% / 89% | 0% → 0% | 0 |
| security | 3 | 2 | 11.5 | 3.0 → 8.8 | 100% → 79% | 100% / 0% | 0% → 38% | 0 |
| security | 3 | 3 | 11.5 | 2.7 → 8.7 | 100% → 99% | 100% / 13% | 0% → 3% | 0 |
| security | 3 | 4 | 11.5 | 2.3 → 7.9 | 100% → 100% | 100% / 64% | 0% → 0% | 0 |
| security | 4 | 2 | 13.0 | 2.9 → 8.7 | 100% → 59% | 100% / 0% | 0% → 63% | 0 |
| security | 4 | 3 | 13.0 | 2.6 → 9.0 | 100% → 98% | 100% / 2% | 0% → 10% | 0 |
| security | 4 | 4 | 13.0 | 2.2 → 8.7 | 100% → 100% | 100% / 33% | 0% → 0% | 0 |
| security | 5 | 2 | 13.0 | 2.9 → 8.5 | 100% → 48% | 100% / 0% | 0% → 70% | 0 |
| security | 5 | 3 | 13.0 | 2.5 → 8.9 | 100% → 95% | 100% / 0% | 0% → 19% | 0 |
| security | 5 | 4 | 13.0 | 2.0 → 9.0 | 100% → 100% | 100% / 10% | 0% → 2% | 0 |
| Red Lanterns | 1 | 2 | 11.5 | 2.8 → 8.8 | 69% → 94% | 100% / 7% | 58% → 10% | 0 |
| Red Lanterns | 1 | 3 | 11.5 | 2.8 → 7.7 | 88% → 100% | 100% / 71% | 28% → 0% | 0 |
| Red Lanterns | 1 | 4 | 11.5 | 2.9 → 6.4 | 94% → 100% | 100% / 96% | 9% → 0% | 0 |
| Red Lanterns | 2 | 2 | 11.5 | 2.8 → 8.8 | 76% → 87% | 100% / 3% | 48% → 18% | 0 |
| Red Lanterns | 2 | 3 | 11.5 | 2.8 → 8.4 | 90% → 100% | 100% / 49% | 24% → 0% | 0 |
| Red Lanterns | 2 | 4 | 11.5 | 2.8 → 7.1 | 96% → 100% | 100% / 93% | 7% → 0% | 0 |
| Red Lanterns | 3 | 2 | 11.5 | 2.9 → 8.8 | 81% → 78% | 100% / 0% | 39% → 30% | 0 |
| Red Lanterns | 3 | 3 | 11.5 | 2.9 → 8.9 | 94% → 99% | 100% / 11% | 15% → 2% | 0 |
| Red Lanterns | 3 | 4 | 11.5 | 2.8 → 8.1 | 97% → 100% | 100% / 67% | 4% → 0% | 0 |
| Red Lanterns | 4 | 2 | 13.0 | 2.9 → 8.5 | 86% → 53% | 99% / 0% | 32% → 60% | 0 |
| Red Lanterns | 4 | 3 | 13.0 | 2.9 → 9.0 | 97% → 97% | 100% / 1% | 8% → 5% | 0 |
| Red Lanterns | 4 | 4 | 13.0 | 2.7 → 8.8 | 98% → 100% | 100% / 33% | 2% → 0% | 0 |
| Red Lanterns | 5 | 2 | 13.0 | 2.9 → 8.4 | 89% → 48% | 100% / 0% | 27% → 69% | 0 |
| Red Lanterns | 5 | 3 | 13.0 | 2.9 → 8.9 | 98% → 93% | 100% / 0% | 5% → 14% | 0 |
| Red Lanterns | 5 | 4 | 13.0 | 2.6 → 9.0 | 99% → 100% | 100% / 1% | 1% → 1% | 0 |
| Silver Fan | 1 | 2 | 11.6 | 3.0 → 8.5 | 100% → 99% | 100% / 17% | 0% → 2% | 0 |
| Silver Fan | 1 | 3 | 11.6 | 2.8 → 7.2 | 100% → 100% | 100% / 64% | 0% → 0% | 0 |
| Silver Fan | 1 | 4 | 11.6 | 2.5 → 5.8 | 100% → 100% | 100% / 89% | 0% → 0% | 0 |
| Silver Fan | 2 | 2 | 11.6 | 2.9 → 8.7 | 100% → 97% | 100% / 5% | 0% → 4% | 0 |
| Silver Fan | 2 | 3 | 11.6 | 2.6 → 7.8 | 100% → 100% | 100% / 47% | 0% → 0% | 0 |
| Silver Fan | 2 | 4 | 11.6 | 2.3 → 6.8 | 100% → 100% | 100% / 83% | 0% → 0% | 0 |
| Silver Fan | 3 | 2 | 11.6 | 2.9 → 8.9 | 100% → 95% | 100% / 2% | 0% → 8% | 0 |
| Silver Fan | 3 | 3 | 11.6 | 2.5 → 8.6 | 100% → 100% | 100% / 11% | 0% → 1% | 0 |
| Silver Fan | 3 | 4 | 11.6 | 2.1 → 7.8 | 100% → 100% | 100% / 54% | 0% → 0% | 0 |
| Silver Fan | 4 | 2 | 13.0 | 2.9 → 8.9 | 100% → 92% | 100% / 0% | 0% → 19% | 0 |
| Silver Fan | 4 | 3 | 13.0 | 2.4 → 8.9 | 100% → 99% | 100% / 3% | 0% → 2% | 0 |
| Silver Fan | 4 | 4 | 13.0 | 1.9 → 8.5 | 100% → 100% | 100% / 35% | 0% → 0% | 0 |
| Silver Fan | 5 | 2 | 13.0 | 2.8 → 8.9 | 100% → 88% | 100% / 0% | 0% → 27% | 0 |
| Silver Fan | 5 | 3 | 13.0 | 2.3 → 9.0 | 100% → 99% | 100% / 0% | 0% → 3% | 0 |
| Silver Fan | 5 | 4 | 13.0 | 1.8 → 9.0 | 100% → 100% | 100% / 5% | 0% → 1% | 0 |

Targets met: nobody dead, the hall kept within 15 points at levels 1-3 with three or more home; two home kept 85% at levels 1-2, 65% at 3, 40% at 4-5.
