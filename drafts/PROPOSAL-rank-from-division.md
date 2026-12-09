# Proposal: a tong's standing is its division (the rank retires)

Written 2026-12-09 (owner: "The Tong's ranks maybe should be redundant and inherit from the division now"). **Nothing here is decided;** questions at the end.

## 1. Why

A tong has two names for where it stands, and they disagree:

- **Rank** (`data/tong.js TONG_RANKS`, 2026-11-04): Back Room, Street, District, City, Harbour. It is **only a hall count** (`core/tong.js rankForHalls`: one hall is Back Room, two Street, up to five Harbour). Shown as "Street tong" on the Tong screen, in "Another hall would make us a District tong", on a rival's page ("Tong // Street"), and in the rivals' tier groups and the Word.
- **Division** (the city pyramid, 2026-12-05): the Back Rooms, the Stairwells, the Street, the Districts, the Harbour Houses, the Great Houses. Earned by standing, settled twice a season. Every game has it now (`joinPyramid` placed old saves).

The names are nearly the same and mean different things: a two-hall tong in the Districts reads "Street tong" beside "the Districts". The division is the one that says where a tong stands, and it is the one the player works for.

The owner's answer of 2026-12-05 ("halls and divisions kept separate") still holds: **halls stay halls** (beds, building, a point each on the Book). Only the rank as a name and a gate goes.

## 2. What changes

| Today (rank, from halls) | Proposed |
| --- | --- |
| Tong screen badge "Street tong"; "Another hall would make us a District tong" | The division: "Stairwells tong, 4th of 16" (taps to the table); the halls line says halls and beds only |
| A rival's page "Tong // Street"; City › Tongs groups by tier | Its division (the page already shows its place, `tongPlace`) |
| The Word: "your_tier" (our rank went up) | Already said by the season review and the Word's table lines; `your_tier` retires |
| **Poach offers for our runners start at Street rank** (`MOBILITY.minRank`, two halls) | From a division (question 2) |
| **Joss's slate-day leads start at Street rank** (`BOOK.leadsMinRank`) | The same division as poach offers |
| **Persuasion:** our tier (0-4) is part of the score | Already counts the division (+7.5 a division, step 3); the tier part goes, retuned so a game's numbers stay where they are (question 3) |
| **Rival names don't climb past their old house's rung in a season** (`houses.js tierIndexOf`, `topTierFor`, by the house's halls) | By the house's **division** (the pyramid already draws names by division) |
| **An old save's first division** came from its rank (`pyramid.js startDivisionFor`) | Unchanged in effect: a save that already has its division keeps it; only a save still without the pyramid uses its halls (kept as a hall count) |

`state.rank` goes from the save (a bump and a migration that drops it; the hall count already holds the same fact). Rival tongs keep their `halls`.

## 3. Canon and words

`WORLD.md` names the five ranks ("how far a tong's name carries"). Retiring them is a canon change: it goes through the `add-lore` skill, which keeps every copy in step. The explainer Joss gives on tapping the badge (`TONG_EXPLAINER`) is rewritten for the division (Claude's draft, for the owner to mark).

## 4. Slices

One slice: the gates moved and measured (the money sim and the rivals sims: poach offers and leads arrive about when they did), the screens, the save bump, `add-lore`, screenshots and a landscape check of the Tong screen and a rival's page.

## 5. Questions for the owner

1. **Retire the rank entirely** (proposed), or keep the five words as flavour for hall count ("a three-hall house") with no gate?
2. **Poach offers and slate-day leads:** from which division? Proposed: whichever the sim shows a busy crew reaches at about the time it has two halls today (likely the Stairwells or the Street).
3. **Persuasion:** drop the tier part and let the division's +7.5 carry it (proposed, retuned so a signing costs what it does now at the same point in a game), or keep a part for halls (more room to put people)?
4. **The top bar** shows neither today. Add the division there (a tap opens the table), or leave it on the Tong screen and City › Tongs?
