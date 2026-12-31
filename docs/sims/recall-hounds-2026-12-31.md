# Recall Notice: the Hounds on round 2 (2026-12-31)

`node scripts/sim-drones.mjs 30 40` (30 crews, 40 offers each), before and after the change to `FIGHT_RECIPES.recall_notice`: one or two Hounds on round 2 or 3, then one to three on round 2. The job draws only the drone force, so only those rows are kept. Nobody dies on cautious or steady.

## Before

| job | force | build | risk | enemy HP at start | win | someone down | someone dead | rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| recall_notice | drones | none | cautious | 95 | 77% | 12% | 0% | 5.2 |
| recall_notice | drones | none | steady | 95 | 96% | 12% | 0% | 5.3 |
| recall_notice | drones | none | committed | 95 | 96% | 13% | 1% | 5.2 |
| recall_notice | drones | Ricochet + Cytotoxic | cautious | 95 | 80% | 6% | 0% | 5.0 |
| recall_notice | drones | Ricochet + Cytotoxic | steady | 95 | 97% | 5% | 0% | 5.1 |
| recall_notice | drones | Ricochet + Cytotoxic | committed | 95 | 99% | 6% | 0% | 5.1 |
| recall_notice | drones | Ricochet + Surge Rounds | cautious | 95 | 89% | 2% | 0% | 5.0 |
| recall_notice | drones | Ricochet + Surge Rounds | steady | 95 | 99% | 2% | 0% | 5.0 |
| recall_notice | drones | Ricochet + Surge Rounds | committed | 95 | 100% | 2% | 0% | 5.0 |

## After

| job | force | build | risk | enemy HP at start | win | someone down | someone dead | rounds |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| recall_notice | drones | none | cautious | 95 | 73% | 19% | 0% | 5.4 |
| recall_notice | drones | none | steady | 95 | 93% | 20% | 0% | 5.4 |
| recall_notice | drones | none | committed | 95 | 92% | 20% | 1% | 5.4 |
| recall_notice | drones | Ricochet + Cytotoxic | cautious | 95 | 79% | 12% | 0% | 5.2 |
| recall_notice | drones | Ricochet + Cytotoxic | steady | 95 | 95% | 12% | 0% | 5.3 |
| recall_notice | drones | Ricochet + Cytotoxic | committed | 95 | 95% | 12% | 1% | 5.2 |
| recall_notice | drones | Ricochet + Surge Rounds | cautious | 95 | 89% | 4% | 0% | 5.0 |
| recall_notice | drones | Ricochet + Surge Rounds | steady | 95 | 99% | 4% | 0% | 5.1 |
| recall_notice | drones | Ricochet + Surge Rounds | committed | 95 | 99% | 4% | 0% | 5.1 |
