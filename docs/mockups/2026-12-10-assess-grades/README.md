# Assess grades for scouting (2026-12-10)

Owner: "mock up the assess grades for scouting", after the Eslabong research (`docs/research/eslabong.md` 4b): before buying, Eslabong's market lets you assess a fighter, which grades each stat against the class average and gives a growth-potential letter.

Not in the game. Pictures only; nothing in `src/`.

The screen is a name's page in Crew › Leads (`ui/tongs.js renderLeadName`) after one good scouting trip (level 1: full stats, the potential read with the usual error). The name, stats and role averages are made up. Each stat is set against **the average runner of the same role in our division** (here, infiltrators on The Street), so a grade means "for what we could sign at our level", and it moves when we go up a division. The grades: S at 5 or more above the average, A at 2 to 4 above, B within 1, C 2 to 3 below, D 4 or more below.

Three ways:
- **A, a letter per stat, words for growth** (`phone-A.png`): each stat tile gets a letter and a tick on its bar where the average sits. One letter at the top for how they fit the role (the role's main stats, weighted), with a line in words. Development stays in the scout's words, so the 2026-10-23 rule (potential never a number or a star rating) holds.
- **B, letters and a ceiling range** (`phone-B.png`): the same tiles, and development as a D-to-S ladder with the letters the scout's read allows lit: two after a first look, one after a second, sure after a third. This would supersede the 2026-10-23 rule; the error stays (a range is the error shown).
- **C, the spread, no letters** (`phone-C.png`): a row per stat with the role's lowest-to-highest band in our division, its average, the name's number on it, and a word (Far above to Far below). The scout says one line. Development in words.

Open questions:
- The letters S to D are the Anchor's Book's (the street's grades of names). On a name's page the two could be read as the same thing.
- Eslabong's assess is instant and paid (250 gold). Ours is a two-day trip. A paid quick look (no traits, wider error) could sit beside the trip.
- Which average: our division, the whole city, or our own crew's runners in that role.

Run: `node docs/mockups/2026-12-10-assess-grades/build.mjs` (writes `index.html`, `phone-A/B/C.png` at 390 wide and `desktop.png` at 1280).
