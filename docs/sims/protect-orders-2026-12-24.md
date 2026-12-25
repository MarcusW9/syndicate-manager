# Who may protect while holding an attack move (2026-12-24)

A move that works on every hit or kill (Pinning Shot, Stare Down) is never used up, so `core/fight.js hasMove` kept its carrier off the crew's default Protect order for the whole fight. The proposal said to stop that for everyone. Measured first, that was the wrong rule: it helps a medic and hurts a fighter.

Clean wins in points over the same crew with no ability, steady and committed, 60 fights a cell, paired seeds. `ORDERS=1 node scripts/sim-moves.mjs 60 x` (`WEAPON=none` for the starting sidearm) plays the rule in the game. "Never kept off" and "always kept off" were the same script on a copy of the game with the one line changed. Two figures for one fighter: the best, and the next best (highest gain first).

| Weapon | Move | On | Always kept off Protect (before) | Never kept off (proposed) | **Kept off unless a medic or hacker (built)** |
| --- | --- | --- | --- | --- | --- |
| Assault rifle | Pinning Shot | one fighter | +7.1 ± 1.0, +6.1 ± 1.1 | +5.1 ± 0.9, +3.1 ± 0.7 | +7.1 ± 1.0, +6.1 ± 1.1 |
| Assault rifle | Pinning Shot | both fighters | +9.6 ± 1.2 | +6.8 ± 1.0 | +9.6 ± 1.2 |
| Assault rifle | Pinning Shot | medic | −6.4 ± 1.1 | +1.9 ± 0.6 | +1.9 ± 0.6 |
| Assault rifle | Stare Down | one fighter | +10.8 ± 1.1, +9.6 ± 1.1 | +6.7 ± 0.8, +4.9 ± 0.8 | +10.8 ± 1.1, +9.6 ± 1.1 |
| Assault rifle | Stare Down | both fighters | +14.0 ± 1.2 | +10.7 ± 1.1 | +14.0 ± 1.2 |
| Assault rifle | Stare Down | medic | −6.9 ± 1.1 | +1.3 ± 0.5 | +1.3 ± 0.5 |
| Starting sidearm | Pinning Shot | one fighter | +4.5 ± 1.1, +4.2 ± 1.0 | +3.9 ± 0.9, +2.1 ± 0.8 | +4.5 ± 1.1, +4.2 ± 1.0 |
| Starting sidearm | Pinning Shot | both fighters | +7.7 ± 1.1 | +6.0 ± 1.1 | +7.7 ± 1.1 |
| Starting sidearm | Pinning Shot | medic | −7.2 ± 1.0 | +1.1 ± 0.6 | +1.1 ± 0.6 |
| Starting sidearm | Stare Down | one fighter | +5.4 ± 1.0, +5.0 ± 1.0 | +2.9 ± 0.6, +2.1 ± 0.9 | +5.4 ± 1.0, +5.0 ± 1.0 |
| Starting sidearm | Stare Down | both fighters | +7.8 ± 1.2 | +5.2 ± 1.1 | +7.8 ± 1.2 |
| Starting sidearm | Stare Down | medic | −7.7 ± 1.0 | +1.1 ± 0.5 | +1.1 ± 0.5 |

No deaths on cautious or steady in any row.
