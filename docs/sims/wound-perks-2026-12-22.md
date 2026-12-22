# Wound and patch perks (2026-12-22)

`node scripts/sim-wound-perks.mjs 100`: 900 hands-off fights a row, three fight types, threats 3 to 5, everyone in a vest. The same seeds on the code before the change gave the same numbers in every row but the shockpad ones: nothing else in a fight moved.

| crew | risk | perk | won | down | dead | serious (standing) | light |
| --- | --- | --- | --- | --- | --- | --- | --- |
| medic | cautious | none | 82.1% | 5.1% | 0.0% | 2.1% | 2.7% |
| medic | cautious | shockpad | 82.1% | 5.1% | 0.0% | 0.9% | 3.9% |
| medic | cautious | sutures | 82.1% | 5.1% | 0.0% | 2.1% | 2.7% |
| medic | steady | none | 83.9% | 5.4% | 0.0% | 0.1% | 0.8% |
| medic | steady | shockpad | 83.9% | 5.4% | 0.0% | 0.0% | 0.9% |
| medic | steady | sutures | 83.9% | 5.4% | 0.0% | 0.1% | 0.8% |
| medic | committed | none | 93.2% | 9.7% | 0.4% | 0.1% | 0.8% |
| medic | committed | shockpad | 93.2% | 9.7% | 0.4% | 0.0% | 0.9% |
| medic | committed | sutures | 93.2% | 9.7% | 0.4% | 0.1% | 0.8% |
| no medic | cautious | none | 65.3% | 8.7% | 0.0% | 5.5% | 15.2% |
| no medic | cautious | shockpad | 65.3% | 8.7% | 0.0% | 2.5% | 18.2% |
| no medic | cautious | sutures | 65.3% | 8.7% | 0.0% | 5.5% | 15.2% |
| no medic | steady | none | 68.3% | 10.4% | 0.0% | 5.5% | 12.0% |
| no medic | steady | shockpad | 68.3% | 10.4% | 0.0% | 2.7% | 14.7% |
| no medic | steady | sutures | 68.3% | 10.4% | 0.0% | 5.5% | 12.0% |
| no medic | committed | none | 84.4% | 20.9% | 1.6% | 3.9% | 8.1% |
| no medic | committed | shockpad | 84.4% | 20.9% | 1.6% | 2.0% | 10.0% |
| no medic | committed | sutures | 84.4% | 20.9% | 1.6% | 3.9% | 8.1% |

- **Shock padding** about halves serious wounds for a runner still standing (no medic, steady: 5.5% to 2.7%). They become light wounds. Wins, downs and deaths don't move.
- **Suture strip** moves nothing here, because healers seldom patch on the default orders. A separate count of 300 steady fights a type, with a medic: 0 patches in `holdYard` and `holdExtract`, 20 in `holdHack` plus 101 on the way out. With the medic ordered to protect a teammate: 175 to 267 patches a type. The perk pays only with that order, or on a hack's way out.
- **Trauma kit, for someone who is not a medic:** 3 of 424 patches landed in `holdYard`, 1 of 44 in `holdHack` and 2 of 125 in `holdExtract` (their Medical is too low for the roll). The patch on a hack's way out needs no roll and does work (228 of 300 fights). Not changed here.
