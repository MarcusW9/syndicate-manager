# Trait balance, round 2 (2026-12-24)

`scripts/sim-trait-balance.mjs` (`rolls`, `pay`, `fights`) and `scripts/sim-crew-income.mjs` with `TRAIT=greedy` against `TRAIT=none`.

## Rolls

One founder holds only that trait: 8 games of 10 weeks, up to 3 jobs a week, stealth, loud and con in turn, careful play. "Net" is the trait's roll modifiers added up, per job. The jobs differ from the earlier review's, so compare rows here with each other, not with its numbers.

| trait | jobs | net a job | rolls it touches | days out |
| --- | --- | --- | --- | --- |
| Prima Donna +2 (old) | 180 | 4.90 | 49.9% | 0 |
| Prima Donna +1 (new) | 181 | 2.36 | 48.3% | 0 |
| By the Book | 181 | 2.63 | 53.4% | 0 |
| Superstitious (new) | 190 | 0.38 | 7.5% | 37 |

- Prima Donna at +1 sits just under By the Book instead of at nearly twice it.
- Superstitious was a pure cost. It still keeps them home 37 days in 560; the lucky days now give a little back. The sim never waits for a lucky day, so a player who plans for one gets more.

## Greedy's 5%

- Their own jobs (the same play as above): ¥119 more a week on ¥2,506, 4.7% of the pay (the pay rounds to ¥50).
- A whole tong with one Greedy founder in place of a plain one, `sim-crew-income.mjs 12 3,5,7` (12 games of 26 weeks, the median week's gross):

| crew | weeks | plain | Greedy |
| --- | --- | --- | --- |
| 3 | 1-4 | ¥3,000 | ¥3,100 |
| 3 | 5-12 | ¥3,190 | ¥3,340 |
| 3 | 13-26 | ¥3,310 | ¥3,480 |
| 5 | 1-4 | ¥3,370 | ¥3,470 |
| 5 | 5-12 | ¥3,160 | ¥3,300 |
| 5 | 13-26 | ¥3,410 | ¥3,500 |
| 7 | 1-4 | ¥4,450 | ¥4,520 |
| 7 | 5-12 | ¥5,080 | ¥5,320 |
| 7 | 13-26 | ¥4,600 | ¥4,600 |

Up to ¥240 a week and never more than 5% of the gross; less in a bigger crew, where they are on fewer of the jobs. The bills are the same in both, so the raises a Greedy runner asks for (rival offers matched, becoming Renowned) are not in this.

## Fights

1,350 hands-off fights a row, three runners with that trait and that weapon and a vest, threats 3 to 5, the same seeds in every row. "Plated hits that drop" is the share of hits on a plate that also put the body down; "HP past 0" is how far under 0 those took it (the overkill).

| weapon | trait, all three | risk | won | down | dead | rounds | plated hits that drop | HP past 0 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| sidearm | none | steady | 67.7% | 10.8% | 0.0% | 6.12 | 34.1% | 9.9 |
| sidearm | none | committed | 82.5% | 22.6% | 1.7% | 7.40 | 34.7% | 9.2 |
| sidearm | Finisher (fresh −1, old) | steady | 67.3% | 11.0% | 0.0% | 6.24 | 34.9% | 10.2 |
| sidearm | Finisher (fresh −1, old) | committed | 82.9% | 22.2% | 1.8% | 7.55 | 38.2% | 9.3 |
| sidearm | Finisher (fresh 0, new) | steady | 69.2% | 10.3% | 0.0% | 6.07 | 36.4% | 10.4 |
| sidearm | Finisher (fresh 0, new) | committed | 84.3% | 20.8% | 1.7% | 7.31 | 39.0% | 9.1 |
| sidearm | Plate Reader +3 HP (1, old) | steady | 65.7% | 11.5% | 0.0% | 6.30 | 43.4% | 12.6 |
| sidearm | Plate Reader +3 HP (1, old) | committed | 81.6% | 23.9% | 1.7% | 7.68 | 43.4% | 12.1 |
| sidearm | Plate Reader +9 HP (3) | steady | 67.6% | 10.9% | 0.0% | 6.30 | 76.9% | 10.8 |
| sidearm | Plate Reader +9 HP (3) | committed | 84.5% | 21.0% | 1.7% | 7.48 | 75.6% | 11.1 |
| sidearm | Plate Reader +12 HP (4, new) | steady | 68.8% | 10.4% | 0.0% | 6.33 | 87.4% | 11.8 |
| sidearm | Plate Reader +12 HP (4, new) | committed | 85.2% | 20.1% | 1.6% | 7.42 | 87.3% | 12.1 |
| assault rifle | none | steady | 58.5% | 13.4% | 0.0% | 6.83 | 26.7% | 8.1 |
| assault rifle | none | committed | 72.7% | 30.9% | 2.9% | 8.64 | 27.6% | 8.7 |
| assault rifle | Plate Reader +3 HP (1, old) | steady | 56.7% | 13.9% | 0.0% | 7.04 | 49.0% | 6.4 |
| assault rifle | Plate Reader +3 HP (1, old) | committed | 70.9% | 31.8% | 3.4% | 8.82 | 48.4% | 7.1 |
| assault rifle | Plate Reader +9 HP (3) | steady | 57.8% | 13.7% | 0.0% | 7.07 | 82.4% | 8.3 |
| assault rifle | Plate Reader +9 HP (3) | committed | 73.7% | 29.7% | 3.6% | 8.80 | 83.4% | 8.4 |
| assault rifle | Plate Reader +12 HP (4, new) | steady | 58.0% | 13.6% | 0.0% | 7.06 | 86.4% | 10.8 |
| assault rifle | Plate Reader +12 HP (4, new) | committed | 74.2% | 29.5% | 3.4% | 8.77 | 88.6% | 10.8 |
| shotgun | none | steady | 69.6% | 9.9% | 0.0% | 6.23 | 52.7% | 8.0 |
| shotgun | none | committed | 83.6% | 20.8% | 1.6% | 7.38 | 52.0% | 8.8 |
| shotgun | Plate Reader +3 HP (1, old) | steady | 69.1% | 10.0% | 0.0% | 6.43 | 74.7% | 8.6 |
| shotgun | Plate Reader +3 HP (1, old) | committed | 84.3% | 20.4% | 2.0% | 7.61 | 73.1% | 8.7 |
| shotgun | Plate Reader +9 HP (3) | steady | 69.9% | 9.8% | 0.0% | 6.42 | 89.9% | 13.0 |
| shotgun | Plate Reader +9 HP (3) | committed | 85.6% | 19.1% | 2.0% | 7.53 | 89.6% | 12.8 |
| shotgun | Plate Reader +12 HP (4, new) | steady | 70.0% | 9.7% | 0.0% | 6.44 | 91.3% | 16.2 |
| shotgun | Plate Reader +12 HP (4, new) | committed | 85.8% | 19.1% | 1.9% | 7.54 | 91.4% | 16.0 |
| long rifle | none | steady | 62.8% | 12.0% | 0.0% | 6.88 | 49.3% | 5.8 |
| long rifle | none | committed | 76.6% | 27.0% | 2.7% | 8.36 | 46.1% | 6.8 |
| long rifle | Plate Reader +3 HP (1, old) | steady | 60.8% | 12.5% | 0.0% | 7.05 | 71.5% | 6.7 |
| long rifle | Plate Reader +3 HP (1, old) | committed | 75.5% | 27.5% | 3.2% | 8.55 | 69.0% | 7.1 |
| long rifle | Plate Reader +9 HP (3) | steady | 61.6% | 12.3% | 0.0% | 7.06 | 87.1% | 10.9 |
| long rifle | Plate Reader +9 HP (3) | committed | 77.0% | 26.6% | 2.9% | 8.51 | 87.9% | 10.7 |
| long rifle | Plate Reader +12 HP (4, new) | steady | 61.8% | 12.2% | 0.0% | 7.07 | 88.4% | 13.8 |
| long rifle | Plate Reader +12 HP (4, new) | committed | 77.3% | 26.3% | 2.9% | 8.52 | 89.6% | 13.6 |

- **Finisher:** the old one matched having no trait (67.3% against 67.7% on steady). Without the penalty it wins 1.5 to 1.8 points more than no trait.
- **Plate Reader:** the old one was no help with any weapon (65.7% against 67.7% with a sidearm on steady), as its −1 on bodies with no plate cost more than 3 HP gave. At 4 a sidearm drops 87% of the plated bodies it hits (34% without) and wins 1.1 to 2.7 points more than no trait.
- **3 or 4:** with a sidearm 4 wins 0.7 to 1.2 points more than 3. On the heavier weapons it wastes about 3 HP more a hit and wins 0 to 0.5 points more: some overkill, no harm. With a long rifle or an assault rifle on steady the trait is still about 1 point under no trait at either number: those weapons already hit hard enough.
- Differences under about 1 point are near the noise.
