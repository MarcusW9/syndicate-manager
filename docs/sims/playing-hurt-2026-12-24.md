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
