# Keeping order in the Nines, 2026-12-28

**What one or two runners bring in a week:** `node scripts/sim-nines-watch.mjs 30`, eight weeks from the second Monday, nobody swapped.

| Crew | Runners | Good day | Pay | Gear found (sold) | Their wages | Days hurt (light) | Stat points, together |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Fresh | 1 | 53% | ¥170 | 0.11 (¥78) | ¥252 | 0.7 | 0.22 |
| Fresh | 2 | 67% | ¥441 | 0.16 (¥101) | ¥507 | 0.8 | 0.42 |
| Seasoned (+4 every stat) | 1 | 73% | ¥238 | 0.16 (¥107) | ¥252 | 0.7 | 0.03 |
| Seasoned (+4 every stat) | 2 | 86% | ¥577 | 0.22 (¥140) | ¥507 | 0.8 | 0.09 |

- **Two of them about pay their own wages.** Fresh runners at work on jobs grow about 0.39 points a week each (16 weeks, 14 games, 3.2 jobs a week for five); in the Nines about 0.20, half that. Runners past their ceilings learn almost nothing, there as anywhere.

**What it does to the tong's money:** `node scripts/sim-crew-income.mjs 16 5,8,12 '' <posts|nines|posts,nines>`, average net a week, weeks 13 to 26. The spread between games is wide.

| Crew | Neither | Posts | The Nines | Both |
| --- | --- | --- | --- | --- |
| 5 | ¥1,442 | ¥2,089 | ¥218 | ¥470 |
| 8 | ¥3,189 | ¥4,158 | ¥3,777 | ¥3,717 |
| 12 | ¥4,464 | ¥6,306 | ¥5,797 | ¥4,911 |

- **It earns less than security posts, and both together earn less than posts alone,** because the two who stay are missing from jobs.
- **A crew of five that leaves two there for good loses money.** It is for spare runners.
