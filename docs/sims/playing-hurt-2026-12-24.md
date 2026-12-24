# Playing hurt: prototype sims (2026-12-24)

For `drafts/PROPOSAL-playing-hurt.md`. Prototype: `drafts/playing-hurt-prototype.diff` (nothing shipped). One campaign is 364 days from a picked founding crew: hands-off crews to the best-paying jobs every day but Sunday, hiring when cash allows, no halls expanded and no clinic. Averages a year; cash is the median. The bots don't weigh the risk of sending someone hurt.

## Today's rules

| Orders | Approach | Campaigns | Jobs | Deaths | Of runners with 30+ jobs | Serious wounds | Cash |
| --- | --- | --- | --- | --- | --- | --- | --- |
| steady | stealth | 12 | 223 | 0.0 | 0.0 | 37 | 420k |
| steady | loud | 12 | 250 | 0.0 | 0.0 | 61 | 189k |
| committed | stealth | 12 | 173 | 3.4 | 1.5 | 61 | 379k |
| committed | loud | 12 | 210 | 4.2 | 1.3 | 88 | 189k |

## Playing hurt (steady)

| Approach | Hurt runners sent | Campaigns | Jobs | Deaths | 30+ jobs | Serious wounds | Sent hurt | Went down hurt | Sent hurt, threat 4+ | Went down, threat 4+ | Runner days out | Cash |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | 
| stealth | never | 4 | 244 | 0.0 | 0.0 | 20 | 0 | 0.0 | 0.0 | 0.0 | 12% | 347k |
| stealth | need | 12 | 243 | 0.7 | 0.5 | 25 | 39 | 1.2 | 3.6 | 0.2 | 15% | 455k |
| stealth | always | 12 | 244 | 0.8 | 0.6 | 25 | 52 | 2.5 | 5.4 | 0.8 | 15% | 482k |
| loud | never | 4 | 224 | 0.0 | 0.0 | 19 | 0 | 0.0 | 0.0 | 0.0 | 14% | 56k |
| loud | need | 12 | 214 | 0.1 | 0.0 | 29 | 16 | 0.2 | 0.0 | 0.0 | 20% | 50k |
| loud | always | 12 | 163 | 1.0 | 0.1 | 58 | 70 | 1.9 | 0.0 | 0.0 | 45% | -34k |

"need": healthy runners first, hurt ones only to fill a crew. Runner days out on today's rules: 26% stealth (6 campaigns), 38% loud (3).

**First version, dropped:** 28-day wounds with a light wound on a light one still turning serious. Loud crews lost 62% of runner days and ended at -80k (3 campaigns).

Deaths are rare, so read them as "about none", "about one", not to the decimal.

## Why loud crews were poorer (loud, steady, 8 campaigns a row, averages)

Nobody patched up is sent. The first six rows ignore light wounds, as the runs above do.

| Rules | Jobs | Dropped | Paid a job | Runners already lightly hurt at the job's end | Serious wounds | Cash |
| --- | --- | --- | --- | --- | --- | --- |
| today's rules | 248 | 21% | 1699 | 7% | 62 | 175k |
| only: light on light stays light | 241 | 25% | 1417 | 19% | 38 | 118k |
| only: badly hurt but standing is light | 244 | 21% | 1701 | 9% | 56 | 181k |
| only: half of knockdowns mild | 248 | 22% | 1660 | 10% | 57 | 172k |
| only: 28 days, last 10 patched up | 216 | 21% | 1737 | 9% | 52 | 130k |
| all the new rules | 238 | 31% | 1147 | 29% | 17 | 48k |
| new rules, healthy first | 260 | 21% | 1551 | 15% | 20 | 167k |
| new rules, wounds ignored, mild knockdowns 3 days not 7 | 236 | 30% | 1225 | 27% | 19 | 63k |
| new rules, light wounds rested | 258 | 20% | 1731 | 13% | 18 | 196k |
| today's rules, healthy first | 248 | 20% | 1774 | 5% | 55 | 197k |
| today's rules, light wounds rested | 250 | 20% | 1768 | 5% | 61 | 187k |

## The sensible crew: healthy first, light wounds and patched up only to fill a gap (new rules, 8 campaigns a row, averages)

| Run | Jobs | Deaths | Of the patched-up rule | Sent patched up | Went down patched up | Serious wounds | Cash |
| --- | --- | --- | --- | --- | --- | --- | --- |
| steady stealth, clinic from day 1 | 251 | 0.4 | 0.4 | 21 | 1.1 | 24 | 521k |
| committed loud | 196 | 10.0 | 5.8 | 72 | 11.5 | 64 | 112k |
| committed stealth | 204 | 10.2 | 7.1 | 87 | 16.1 | 51 | 410k |
| steady loud | 260 | 0.0 | 0.0 | 2 | 0.0 | 23 | 184k |
| steady stealth | 237 | 1.0 | 1.0 | 40 | 2.1 | 26 | 478k |
