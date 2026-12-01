# Deaths on committed hacks (2026-12-01)

The owner asked to tune the committed death rates on the hack jobs. The gate-teams run after the stat line's slice 2
(`docs/sims/gate-teams-2026-12-01-after.md`) had seven hacks over the declared bar of 8% (the owner's aim is about 1 in 25):
still_connected 16.9%, one_more_song 12.5%, data_pull 11.7%, the_wrong_fare 11.3%, still_clocked_in 9.6%, quiet_hours 9.0%,
wrong_horse 8.6%.

**How:** the gate-teams code itself (the same 12 campaigns' rosters at each job's gate, the planning read's best team on steady, 60
committed fights a team on the same seeds, hands-off), replayed for the hack jobs only with the rosters cached, so each variant took
four minutes instead of an hour. The baseline reproduces the gate run's numbers exactly.

**Why they die:** a hack fight can only kill by bleeding out (no van, so nobody is left behind). In the hack itself (stage 0) the
fight ends the moment the tech goes down, so few bleed long. The way out (stage 1) has no deadline, and committed fights on with
people down, so a downed runner rolled the 10% bleed every round until the rout. Nearly every committed death on a hack came on
the way out (still_connected: 135 of the deaths in 720 fights), usually after the medic had gone down too.

## Results

Each cell: a death in the fight · the job done (the gate run's "Job done"), 720 committed fights a job (12 teams × 60).

| Job (committed, best team) | Before (2, 10%) | 2 rounds, 4% | 3 rounds, 4% | **3 rounds, 5% (shipped)** | Way-out clock, 3 rounds (not taken) |
| --- | --- | --- | --- | --- | --- |
| data_pull | 11.7% · 26% | 5.1% · 26% | 2.6% · 26% | 2.9% · 26% | 3.9% · 66% |
| data_scrub | 2.9% · 73% | 1% · 73% | 0.7% · 73% | 0.8% · 73% | 1% · 90% |
| quiet_hours | 9% · 60% | 4.7% · 59% | 3.1% · 60% | 3.3% · 60% | 2.4% · 84% |
| still_connected | 16.9% · 21% | 6.7% · 21% | 4% · 21% | 4.9% · 21% | 4.7% · 73% |
| one_more_song | 12.5% · 26% | 5.4% · 26% | 2.8% · 26% | 3.2% · 26% | 3.8% · 66% |
| still_clocked_in | 9.6% · 2% | 3.5% · 2% | 1.7% · 2% | 1.9% · 2% | 5.1% · 39% |
| the_wrong_fare | 11.3% · 12% | 4.7% · 12% | 2.5% · 13% | 3.2% · 13% | 3.2% · 70% |
| wrong_horse | 8.6% · 61% | 4% · 61% | 3.2% · 61% | 3.5% · 61% | 2.4% · 84% |
| count_against_paper | 3.6% · 94% | 1.9% · 94% | 1.7% · 94% | 1.7% · 94% | 2.1% · 97% |
| chrome | 1% · 98% | 0.6% · 98% | 0.7% · 98% | 0.7% · 98% | 0.6% · 99% |
| casino | 0.4% · 100% | 0.3% · 100% | 0.3% · 100% | 0.3% · 100% | 0.4% · 100% |
| **Mean / worst** | 8.0% / 16.9% | 3.4% / 6.7% | 2.1% / 4% | 2.4% / 4.9% | 2.7% / 5.1% |

- **Shipped:** on a hack's way out the downed bleed from the third round after going down, at 5% a round (`FIGHT.wayOutBleed`;
  everywhere else 2 rounds and 10%, as before). The hardest hacks come to about 1 in 25, every hack is well under 8%, and job-done
  rates move by a point at most (the bleed decides who dies among the downed, not how the fight goes).
- **2 rounds, 4%** left still_connected at 6.7%; **3 rounds, 4%** is a little lower again, below the owner's aim on most jobs.
- **The way-out clock** (after 3 rounds of the way out the crew gets out with the job done, which the rules already count as a win;
  an estimate in the harness, not built) also cuts deaths, but lifts committed hacks' done rate a great deal (data_pull 26% → 66%,
  still_connected 21% → 73%): a change to what committed pays, not to deaths, so it is the owner's to decide.
- Untouched: steady and cautious (they never bleed), the other fight types (holdYard, holdExtract, raids), and the hack's own stage.
