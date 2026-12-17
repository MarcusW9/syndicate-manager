# The shotgun's pieces, measured (2026-12-17)

`node scripts/sim-shotgun.mjs 150 "shotgun, move+fire (the game)|+ Slug|+ Knocked Back|+ Both Barrels|+ all three|plated: shotgun|plated: + Slug"`: engine-2 holdYard fights on the Docks warehouse map, a crew of three, the first runner with a shotgun (the game's rule, move and fire), 300 fights a row (loud and stealth), the same seeds for every line-up. The "plated" rows give every enemy that starts the fight a plate, since this map's guards carry none at these threats and Slug fires only at a plated one. The last column counts slugs fired, bodies knocked back and Both Barrels per 100 fights.

What it says:

- **Both Barrels** fires in about three fights in four (the first time there is a group of three) and is the strongest of the three: at threat 5, wins from 65% to 77% on steady and 85% to 89% on committed, runners downed and deaths down (13 to 7 per 100 on committed).
- **Knocked Back**, built first on the aimed body only at the cone's full share, fired 2-10 times in 100 fights: up close the aimed body is mostly dropped (44%) or missed (52%). Now every body in cover that an up-close blast hurts and leaves standing is knocked back (a body already in the open has nothing to lose): 21-67 times in 100 fights on steady and committed from threat 3 (never on cautious: it needs the runner stepped out). Its effect on wins is small.
- **Slug**, built first to fire on the first shot at any plated enemy, fired in round 1 from range and cost the stepped-out blasts (rounds out 37% to 9%) for nothing. Now it fires only from cover: a small help on cautious (threat 4: 82% to 85%), no cost on steady or committed.
- No deaths on cautious or steady in any row.



The shotgun's cone: 300 holdYard fights per row (loud and stealth) on the Docks warehouse map, a crew of three; the first runner carries the line-up's weapon, the others sidearms.

| threat | risk | line-up | won | rounds | HP lost / runner | runners downed | deaths / 100 fights | first runner's damage / fight | bodies a blast | rounds out | slugs / knocks / both barrels per 100 fights |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 2 | cautious | shotgun, move+fire (the game) | 100% | 1.5 | 0.0 | 0% | 0.0 | 15 | 1.0 | 0% | 0 / 0 / 0 |
| 2 | cautious | + Slug | 100% | 1.5 | 0.0 | 0% | 0.0 | 15 | 1.0 | 0% | 0 / 0 / 0 |
| 2 | cautious | + Knocked Back | 100% | 1.5 | 0.0 | 0% | 0.0 | 15 | 1.0 | 0% | 0 / 0 / 0 |
| 2 | cautious | + Both Barrels | 100% | 1.5 | 0.0 | 0% | 0.0 | 15 | 1.0 | 0% | 0 / 0 / 0 |
| 2 | cautious | + all three | 100% | 1.5 | 0.0 | 0% | 0.0 | 15 | 1.0 | 0% | 0 / 0 / 0 |
| 2 | cautious | plated: shotgun | 100% | 1.7 | 0.1 | 0% | 0.0 | 12 | 1.0 | 0% | 0 / 0 / 0 |
| 2 | cautious | plated: + Slug | 100% | 1.5 | 0.0 | 0% | 0.0 | 16 | 1.0 | 0% | 88 / 0 / 0 |
| 2 | steady | shotgun, move+fire (the game) | 100% | 1.5 | 0.0 | 0% | 0.0 | 15 | 1.0 | 0% | 0 / 0 / 0 |
| 2 | steady | + Slug | 100% | 1.5 | 0.0 | 0% | 0.0 | 15 | 1.0 | 0% | 0 / 0 / 0 |
| 2 | steady | + Knocked Back | 100% | 1.5 | 0.0 | 0% | 0.0 | 15 | 1.0 | 0% | 0 / 0 / 0 |
| 2 | steady | + Both Barrels | 100% | 1.5 | 0.0 | 0% | 0.0 | 15 | 1.0 | 0% | 0 / 0 / 0 |
| 2 | steady | + all three | 100% | 1.5 | 0.0 | 0% | 0.0 | 15 | 1.0 | 0% | 0 / 0 / 0 |
| 2 | steady | plated: shotgun | 100% | 1.7 | 0.1 | 0% | 0.0 | 12 | 1.0 | 0% | 0 / 0 / 0 |
| 2 | steady | plated: + Slug | 100% | 1.5 | 0.0 | 0% | 0.0 | 16 | 1.0 | 0% | 88 / 0 / 0 |
| 2 | committed | shotgun, move+fire (the game) | 100% | 1.4 | 0.0 | 0% | 0.0 | 18 | 1.0 | 100% | 0 / 0 / 0 |
| 2 | committed | + Slug | 100% | 1.4 | 0.0 | 0% | 0.0 | 18 | 1.0 | 100% | 0 / 0 / 0 |
| 2 | committed | + Knocked Back | 100% | 1.4 | 0.0 | 0% | 0.0 | 18 | 1.0 | 100% | 0 / 9 / 0 |
| 2 | committed | + Both Barrels | 100% | 1.4 | 0.0 | 0% | 0.0 | 18 | 1.0 | 100% | 0 / 0 / 0 |
| 2 | committed | + all three | 100% | 1.4 | 0.0 | 0% | 0.0 | 18 | 1.0 | 100% | 0 / 9 / 0 |
| 2 | committed | plated: shotgun | 100% | 1.6 | 0.1 | 0% | 0.0 | 14 | 1.0 | 100% | 0 / 0 / 0 |
| 2 | committed | plated: + Slug | 100% | 1.6 | 0.1 | 0% | 0.0 | 14 | 1.0 | 100% | 0 / 0 / 0 |
| 3 | cautious | shotgun, move+fire (the game) | 99% | 2.7 | 1.2 | 0% | 0.0 | 26 | 1.7 | 0% | 0 / 0 / 0 |
| 3 | cautious | + Slug | 99% | 2.7 | 1.2 | 0% | 0.0 | 26 | 1.7 | 0% | 0 / 0 / 0 |
| 3 | cautious | + Knocked Back | 99% | 2.7 | 1.2 | 0% | 0.0 | 26 | 1.7 | 0% | 0 / 0 / 0 |
| 3 | cautious | + Both Barrels | 99% | 2.3 | 0.7 | 0% | 0.0 | 37 | 1.7 | 0% | 0 / 0 / 71 |
| 3 | cautious | + all three | 99% | 2.3 | 0.7 | 0% | 0.0 | 37 | 1.7 | 0% | 0 / 0 / 71 |
| 3 | cautious | plated: shotgun | 95% | 4.7 | 4.4 | 2% | 0.0 | 24 | 1.7 | 0% | 0 / 0 / 0 |
| 3 | cautious | plated: + Slug | 94% | 4.5 | 3.9 | 2% | 0.0 | 25 | 1.4 | 0% | 81 / 0 / 0 |
| 3 | steady | shotgun, move+fire (the game) | 100% | 2.6 | 0.6 | 0% | 0.0 | 33 | 1.9 | 45% | 0 / 0 / 0 |
| 3 | steady | + Slug | 100% | 2.6 | 0.6 | 0% | 0.0 | 33 | 1.9 | 45% | 0 / 0 / 0 |
| 3 | steady | + Knocked Back | 100% | 2.6 | 0.6 | 0% | 0.0 | 33 | 1.9 | 45% | 0 / 21 / 0 |
| 3 | steady | + Both Barrels | 100% | 2.1 | 0.4 | 0% | 0.0 | 43 | 1.9 | 55% | 0 / 0 / 72 |
| 3 | steady | + all three | 100% | 2.0 | 0.4 | 0% | 0.0 | 43 | 1.9 | 55% | 0 / 28 / 72 |
| 3 | steady | plated: shotgun | 97% | 4.3 | 2.3 | 1% | 0.0 | 29 | 1.8 | 38% | 0 / 0 / 0 |
| 3 | steady | plated: + Slug | 97% | 4.3 | 2.2 | 1% | 0.0 | 30 | 1.8 | 42% | 23 / 0 / 0 |
| 3 | committed | shotgun, move+fire (the game) | 100% | 2.5 | 0.5 | 0% | 0.0 | 36 | 1.9 | 97% | 0 / 0 / 0 |
| 3 | committed | + Slug | 100% | 2.5 | 0.5 | 0% | 0.0 | 36 | 1.9 | 97% | 0 / 0 / 0 |
| 3 | committed | + Knocked Back | 100% | 2.5 | 0.5 | 0% | 0.0 | 36 | 1.9 | 97% | 0 / 27 / 0 |
| 3 | committed | + Both Barrels | 100% | 2.1 | 0.3 | 0% | 0.0 | 46 | 1.9 | 98% | 0 / 0 / 72 |
| 3 | committed | + all three | 100% | 2.1 | 0.3 | 0% | 0.0 | 46 | 1.9 | 98% | 0 / 31 / 72 |
| 3 | committed | plated: shotgun | 100% | 4.3 | 1.9 | 1% | 1.0 | 33 | 1.8 | 97% | 0 / 0 / 0 |
| 3 | committed | plated: + Slug | 100% | 4.3 | 1.9 | 1% | 1.0 | 33 | 1.8 | 97% | 0 / 0 / 0 |
| 4 | cautious | shotgun, move+fire (the game) | 91% | 4.9 | 5.8 | 2% | 0.0 | 32 | 1.7 | 0% | 0 / 0 / 0 |
| 4 | cautious | + Slug | 91% | 4.9 | 5.8 | 2% | 0.0 | 32 | 1.7 | 0% | 0 / 0 / 0 |
| 4 | cautious | + Knocked Back | 91% | 4.9 | 5.8 | 2% | 0.0 | 32 | 1.7 | 0% | 0 / 0 / 0 |
| 4 | cautious | + Both Barrels | 95% | 4.0 | 3.1 | 1% | 0.0 | 44 | 1.7 | 0% | 0 / 0 / 73 |
| 4 | cautious | + all three | 95% | 4.0 | 3.1 | 1% | 0.0 | 44 | 1.7 | 0% | 0 / 0 / 73 |
| 4 | cautious | plated: shotgun | 82% | 5.8 | 8.1 | 5% | 0.0 | 26 | 1.7 | 0% | 0 / 0 / 0 |
| 4 | cautious | plated: + Slug | 85% | 5.9 | 8.8 | 4% | 0.0 | 25 | 1.5 | 0% | 78 / 0 / 0 |
| 4 | steady | shotgun, move+fire (the game) | 96% | 4.6 | 3.6 | 1% | 0.0 | 37 | 1.7 | 34% | 0 / 0 / 0 |
| 4 | steady | + Slug | 96% | 4.6 | 3.6 | 1% | 0.0 | 37 | 1.7 | 34% | 0 / 0 / 0 |
| 4 | steady | + Knocked Back | 96% | 4.6 | 3.5 | 1% | 0.0 | 37 | 1.7 | 34% | 0 / 36 / 0 |
| 4 | steady | + Both Barrels | 98% | 3.6 | 2.0 | 1% | 0.0 | 49 | 1.8 | 36% | 0 / 0 / 75 |
| 4 | steady | + all three | 99% | 3.5 | 1.9 | 0% | 0.0 | 49 | 1.8 | 37% | 0 / 48 / 75 |
| 4 | steady | plated: shotgun | 90% | 5.8 | 6.1 | 3% | 0.0 | 32 | 1.8 | 37% | 0 / 0 / 0 |
| 4 | steady | plated: + Slug | 89% | 5.8 | 6.1 | 3% | 0.0 | 33 | 1.8 | 41% | 22 / 0 / 0 |
| 4 | committed | shotgun, move+fire (the game) | 100% | 4.4 | 3.0 | 1% | 0.0 | 40 | 1.8 | 96% | 0 / 0 / 0 |
| 4 | committed | + Slug | 100% | 4.4 | 3.0 | 1% | 0.0 | 40 | 1.8 | 96% | 0 / 0 / 0 |
| 4 | committed | + Knocked Back | 100% | 4.3 | 2.9 | 1% | 0.0 | 40 | 1.8 | 97% | 0 / 42 / 0 |
| 4 | committed | + Both Barrels | 100% | 3.4 | 1.6 | 1% | 0.0 | 52 | 1.8 | 96% | 0 / 0 / 75 |
| 4 | committed | + all three | 100% | 3.3 | 1.5 | 1% | 0.0 | 52 | 1.8 | 96% | 0 / 55 / 75 |
| 4 | committed | plated: shotgun | 98% | 6.2 | 6.1 | 5% | 4.7 | 38 | 1.8 | 97% | 0 / 0 / 0 |
| 4 | committed | plated: + Slug | 98% | 6.2 | 6.1 | 5% | 4.7 | 38 | 1.8 | 97% | 0 / 0 / 0 |
| 5 | cautious | shotgun, move+fire (the game) | 54% | 5.7 | 20.2 | 12% | 0.0 | 23 | 2.2 | 0% | 0 / 0 / 0 |
| 5 | cautious | + Slug | 54% | 5.7 | 20.2 | 12% | 0.0 | 23 | 2.2 | 0% | 0 / 0 / 0 |
| 5 | cautious | + Knocked Back | 54% | 5.7 | 20.2 | 12% | 0.0 | 23 | 2.2 | 0% | 0 / 0 / 0 |
| 5 | cautious | + Both Barrels | 68% | 5.2 | 14.1 | 9% | 0.0 | 37 | 2.2 | 0% | 0 / 0 / 70 |
| 5 | cautious | + all three | 68% | 5.2 | 14.1 | 9% | 0.0 | 37 | 2.2 | 0% | 0 / 0 / 70 |
| 5 | cautious | plated: shotgun | 30% | 5.3 | 27.2 | 21% | 0.0 | 10 | 2.5 | 0% | 0 / 0 / 0 |
| 5 | cautious | plated: + Slug | 30% | 5.2 | 25.7 | 21% | 0.0 | 11 | 1.8 | 0% | 69 / 0 / 0 |
| 5 | steady | shotgun, move+fire (the game) | 65% | 5.3 | 13.5 | 12% | 0.0 | 33 | 2.1 | 44% | 0 / 0 / 0 |
| 5 | steady | + Slug | 65% | 5.3 | 13.5 | 12% | 0.0 | 33 | 2.1 | 44% | 0 / 0 / 0 |
| 5 | steady | + Knocked Back | 65% | 5.3 | 13.4 | 12% | 0.0 | 32 | 2.1 | 44% | 0 / 36 / 0 |
| 5 | steady | + Both Barrels | 77% | 4.9 | 9.2 | 8% | 0.0 | 47 | 2.0 | 39% | 0 / 0 / 73 |
| 5 | steady | + all three | 77% | 4.8 | 9.1 | 7% | 0.0 | 47 | 2.0 | 39% | 0 / 55 / 73 |
| 5 | steady | plated: shotgun | 40% | 5.2 | 21.8 | 20% | 0.0 | 17 | 2.5 | 67% | 0 / 0 / 0 |
| 5 | steady | plated: + Slug | 40% | 5.2 | 21.7 | 20% | 0.0 | 17 | 2.5 | 68% | 5 / 0 / 0 |
| 5 | committed | shotgun, move+fire (the game) | 85% | 6.8 | 18.7 | 22% | 13.0 | 38 | 2.0 | 98% | 0 / 0 / 0 |
| 5 | committed | + Slug | 85% | 6.8 | 18.7 | 22% | 13.0 | 38 | 2.0 | 98% | 0 / 0 / 0 |
| 5 | committed | + Knocked Back | 85% | 6.8 | 18.7 | 22% | 13.0 | 38 | 2.0 | 98% | 0 / 46 / 0 |
| 5 | committed | + Both Barrels | 89% | 5.6 | 13.1 | 16% | 7.0 | 50 | 2.0 | 97% | 0 / 0 / 74 |
| 5 | committed | + all three | 89% | 5.6 | 12.9 | 16% | 7.0 | 50 | 2.0 | 97% | 0 / 67 / 74 |
| 5 | committed | plated: shotgun | 62% | 7.9 | 35.3 | 48% | 23.3 | 20 | 2.4 | 95% | 0 / 0 / 0 |
| 5 | committed | plated: + Slug | 63% | 7.9 | 35.2 | 48% | 23.3 | 20 | 2.4 | 96% | 1 / 0 / 0 |
