# Whose Book: the stock-court fight (2026-12-03)

Madam Rao's threat-4 Night Market job (`whose_book`), a `holdYard` with no opposition and two authored waves of hired collectors
(3 on round 3, 2 on round 5; no cap on reactive arrivals, so the default 2). Four seeded campaigns reached the threat-4 gate (60
reputation); each roster fought 100 times per risk level, hands-off on standing orders, no overwatch, wheels or standby. A gate pilot,
not a full campaign sweep.

| Setup | Team | Clean win, steady | Left behind, steady (≤15%) | A death, committed (≤8%) |
| --- | --- | ---: | ---: | ---: |
| Waves (as shipped) | best of roster | 80% | 0% | 2.3% |
| Waves (as shipped) | first 4 | 12% | 0% | 18.8% |
| No waves (control) | best of roster | 96% | 0% | 0.3% |
| No waves (control) | first 4 | 43% | 0% | 7.2% |

- **Inside both bars for the best team.** A holdYard has no extraction, so nobody is left behind; the waves cost the best team a sixth of
  its clean wins (96% to 80% on steady) and lengthen the fight (4.4 to 6.1 rounds), which is the point of them.
- **The first four runners are a poor fit, as on Last Tether:** 12% clean on steady, and on committed a death in 18.8% of fights (7.2%
  without the waves). The bar is declared for the planning read's best team, and committed is a shown risk, so this is within the rules;
  it is the number to watch in the playtest if crews get sent without looking at the coverage read.
- Builds (Ricochet, the Cytotoxic Vector on the best combat runner) lift the best team to 97% clean on steady.

Reproduce: `node scripts/sim-gate-teams.mjs 4 100 2026-12-03-whose-book whose_book`, and the control with `--no-waves` appended
(full tables: `gate-teams-2026-12-03-whose-book.md`, `gate-teams-2026-12-03-whose-book-nowaves.md`).
