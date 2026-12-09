# Persuasion after the rank became the division (2026-12-09)

`node scripts/sim-persuasion.mjs 8 104`: eight seeds, two years, the test player (`tests/play.js playWeeks`, careful, one job a
day, no hiring, no halls bought, no rooms built) with the city pyramid on. Sampled every 28 days.

## What changed

The old rank part was 7.5 a hall rung (0 with one hall, 7.5 with two, 15 with three, up to 30). It went (owner,
2026-12-09, `drafts/PROPOSAL-rank-from-division.md` 5.3); two parts took its place, each capped at 15
(`data/rivals.js PERSUADE`):

- **Momentum:** our place on our table, 8 first, 5 second (the two places that go up at the settle), 2 third; plus 3 for
  each rising month in the table's last three months of form.
- **What the halls offer:** 2 for each kind of room built in the tong (clinic, bunk room, canteen, den, lookout, stash, cyber
  doc; the work board is for freelancers and does not count), 4 instead when it is in the hall of the name's own district.

The division part (+7.5 a division climbed, -12 for each division their house stands above ours) is unchanged.

## Momentum, measured

| Months | Momentum, mean | Games with some |
| --- | --- | --- |
| 1-2 | 8.0 | 100% |
| 3-6 | 6.6-7.0 | 88% |
| 7-12 | 2.0-4.4 | 25-100% |
| 13-26 | 0.8-4.5 | 25-75% |

All samples: mean 3.7 (208 samples); we sat in the top two 31% of the time. A first try with 10/7/3 for the places gave a
mean of 4.9 and 10 in the first two months; the places were lowered so the opening is not much cheaper than before.

## Against the old rank part

| Point in a game | Old rank part | New: momentum + rooms (typical) |
| --- | --- | --- |
| First months, one hall, one room | 0 | 7-8 + 2-4 |
| A year in, two halls, two or three kinds of room | 7.5 | 2-4 + 4-10 |
| Later, three halls, four or five kinds | 15 | 2-4 + 8-15 |

A point of persuasion is 0.35 of a point of premium (`RIVALS.premiumMax` 0.35 across 100 points), so the first months'
extra ~10 is about 3.5% off a name's wage ask, and later on the two parts land within a few points of the old rank part. A
signing costs about what it did at the same point, a little less at the very start (where offers for our runners now come
too) and a little more for a tong with many halls and nothing built in them. Rooms are read off fixed build-outs: the sim
player builds none.
