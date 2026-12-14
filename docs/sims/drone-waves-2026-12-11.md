# Drone waves where the story has them, 2026-12-11

Run as `docs/sims/police-waves-2026-12-11.md` (the same bars). Data Scrub's "as drawn" and "hard end" include the new Glass Heights mix (`docs/sims/heights-mix-2026-12-11.md`), since its corporate force draws its leader from it; its "before" is the old mix with no wave.

| Job | Wave | Risk | Before: clean win / job done / left behind / a death | As drawn | Hard end |
| --- | --- | --- | --- | --- | --- |
| data_scrub | 2-3 scout drones, round 3-5, in place of the alarm's reinforcements | steady | 54% / 54% / 0% / 0.0% | 61% / 61% / 0% / 0.0% | 48% / 48% / 0% / 0.0% |
| data_scrub | 2-3 scout drones, round 3-5, in place of the alarm's reinforcements | committed | 66% / 66% / 0% / 1.5% | 78% / 78% / 0% / 3.8% | 69% / 69% / 0% / 5.0% |
| quiet_hours | 2 scout drones, round 3-5, in place of the alarm's reinforcements | steady | 26% / 26% / 0% / 0.0% | 24% / 24% / 0% / 0.0% | 17% / 17% / 0% / 0.0% |
| quiet_hours | 2 scout drones, round 3-5, in place of the alarm's reinforcements | committed | 50% / 50% / 0% / 4.5% | 46% / 46% / 0% / 4.5% | 43% / 43% / 0% / 3.8% |

## What the first drafts found

- **Adding drones on top made both hold-the-hack jobs fall apart.** Data Scrub opens with one guard (threat 2), so two drones on top tripled the fight: the job got done in 10% of steady fights (54% before). Quiet Hours with a pair of scouts or hounds: 2% (26% before; a hound is 30 HP behind a plate). So the drones come **in place of** the alarm clock's reinforcements (`maxExtraEnemies: 0`), the drones the alarm would have called. For Data Scrub that alone came out 14 points easier (68%, partly the new Heights mix giving its leader more scouts); one backup left in came out 10 points harder (44%, 34% at the hard end); two or three drones with no backup is 61% as drawn, 48% at the hard end. Quiet Hours with scouts only, no backup: 24% as drawn, 17% at the hard end.
- **Penthouse gets no wave.** Before any change it is already over the death bar on committed (11.0%, the bar is 8%; someone left behind 11% on steady). A pair of scouts or gun platforms at round 4-5 put someone left behind in 20% of steady fights. Its drones come from the Glass Heights mix instead (`gate-teams-2026-12-11-penthouse-mix.md`: left behind 12%, a death 8.5% on committed, so a shade better than before on deaths and still just over the bar, a pre-existing problem for the owner).
