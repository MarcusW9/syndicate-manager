# Proposal: a tong's rank is its division

Written 2026-12-09 (owner: "The Tong's ranks maybe should be redundant and inherit from the division now"). **Partly answered 2026-12-09** (section 5): the rank is the division, counted by standing instead of halls; offers for our runners from the start. **Agreed 2026-12-09** (decision log). **Built 2026-12-09** (save v108; decision log): the owner asked to build it before the playtest.

## 1. Why

A tong has two names for where it stands, and they disagree:

- **Rank** (`data/tong.js TONG_RANKS`, 2026-11-04): Back Room, Street, District, City, Harbour. It is **only a hall count** (`core/tong.js rankForHalls`: one hall is Back Room, two Street, up to five Harbour). Shown as "Street tong" on the Tong screen, in "Another hall would make us a District tong", on a rival's page ("Tong // Street"), and in the rivals' tier groups and the Word.
- **Division** (the city pyramid, 2026-12-05): the Back Rooms, the Stairwells, the Street, the Districts, the Harbour Houses, the Great Houses. Earned by standing, settled twice a season. Every game has it now (`joinPyramid` placed old saves).

The names are nearly the same and mean different things: a two-hall tong in the Districts reads "Street tong" beside "the Districts". The division is the one that says where a tong stands, and it is the one the player works for.

The owner's answer of 2026-12-05 ("halls and divisions kept separate") still holds: **halls stay halls** (beds, building, a point each on the Book). Nothing is retired (owner, 2026-12-09: "the rank names seem to be the same as the division... it's just calculated differently"): **the rank is the division**, counted by standing instead of halls. The ladder becomes the pyramid's six rungs (the Stairwells and the Great Houses join; City goes).

## 2. What changes

| Today (rank, from halls) | Proposed |
| --- | --- |
| Tong screen badge "Street tong"; "Another hall would make us a District tong" | The division: "Stairwells tong, 4th of 16" (taps to the table); the halls line says halls and beds only |
| A rival's page "Tong // Street"; City › Tongs groups by tier | Its division (the page already shows its place, `tongPlace`) |
| The Word: "your_tier" (our rank went up) | Already said by the season review and the Word's table lines; `your_tier` retires |
| **Offers from other houses for our runners start at Street rank** (`MOBILITY.minRank`, two halls; owner 2026-11-09) | **From the start** (owner, 2026-12-09: "turn it on from anytime and after playtest we can tune if needed") |
| **Joss's slate-day leads start at Street rank** (`BOOK.leadsMinRank`) | From the start too (the same gate; tuned after the playtest) |
| **Persuasion:** our tier (0-4) is part of the score | Already counts the division (+7.5 a division, step 3); the tier part goes, retuned so a game's numbers stay where they are (question 3) |
| **Rival names don't climb past their old house's rung in a season** (`houses.js tierIndexOf`, `topTierFor`, by the house's halls) | By the house's **division** (the pyramid already draws names by division) |
| **An old save's first division** came from its rank (`pyramid.js startDivisionFor`) | Unchanged in effect: a save that already has its division keeps it; only a save still without the pyramid uses its halls (kept as a hall count) |

`state.rank` goes from the save (a bump and a migration that drops it; the hall count already holds the same fact). Rival tongs keep their `halls`.

## 3. Canon and words

`WORLD.md` names the five ranks ("how far a tong's name carries"). Making them the six divisions is a canon change: it goes through the `add-lore` skill, which keeps every copy in step. The explainer Joss gives on tapping the badge (`TONG_EXPLAINER`) is rewritten for the division (Claude's draft, for the owner to mark).

## 4. Slices

One slice: the gates opened (offers and leads from the start; the playtest tunes them), the screens, the save bump, `add-lore`, screenshots and a landscape check of the Tong screen and a rival's page.

## 5. The owner's answers and open questions

1. **The rank names:** answered 2026-12-09: the rank is the division, counted by standing; nothing is retired.
2. **Offers for our runners and slate-day leads:** answered 2026-12-09: from the start; tune after the playtest if needed.
3. **Persuasion:** answered 2026-12-09 (owner: "maybe 2 and 4"). The rank's part (7.5 a rung, from halls) goes; the division keeps its +7.5 a division climbed (and -12 a division their house stands above ours), and two new parts take the rank's place, each up to 15 (numbers to set by sim so a signing costs about what it does now at the same point in a game):
   - **Momentum:** where we sit on our table and our form (`pyramid.js ourPlace`, `formOf`): a top-two place or a run of rising months reads as a tong going up. A name wants to join a winner.
   - **What the halls offer:** the rooms built in them (`data/hallBuild.js`: clinic, canteen, bunk room, den, lookout, stash, cyber doc), a few points a kind of room, the room in their home district's hall counting most. Halls count for what is in them, not how many.
   The free bed stays as it is. The signing screen's read says which parts helped, in words.
4. **The top bar:** answered 2026-12-09: left as it is (day, cash, bills); the division is a tap away on City › Tongs and the Tong screen. Mockups if the playtest shows the race gets lost.
