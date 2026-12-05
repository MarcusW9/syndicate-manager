# Proposal: the city pyramid (a league of tongs, standing first)

Written 2026-12-05. The owner's ask: "In Dungeons & Dynasties you can see the rivals and the leagues. That's a shape I think we should build, because then you can look up the leagues and see they have stronger and stronger guys, and also that you have something to aim for. Right now our guys are potentially getting too relatively good (S rank) compared to what the whole city should offer." Then: "write the proposal with standing first."

Status: **agreed 2026-12-05** (the owner's answers are in section 11; the sections below are written to them). Once built it **supersedes the 2026-11-08 "no league" rule** (`docs/RIVAL-TONGS.md`, "The idea in six lines"); the tests that enforce "no table, no position" change on purpose, with a decision-log row.

Background: `docs/research/guild-manager-rivals.md` section 1 (Dungeons & Dynasties, played over five passes), `docs/RIVAL-TONGS.md` (what the other tongs are today).

---

## 1. Why

**Our runners outgrow the city in the first year.** A sim (6 seeds, 78 weeks, `tests/play.js playWeeks` careful play, a crew of five, hires above ¥3,000), reading the Anchor's Book each month (3 S slots, 5 A, for the whole city):

| | What happened |
|---|---|
| Our first S | week 8 on one seed; weeks 16 to 68 on the others |
| Weeks 60 to 76 | our five usually hold **one S and two or three A**: about half the city's top eight, against six rival tongs together |
| One seed, week 72 | all three S slots ours |
| The rivals' top | thin: some months only one or two rivals score high enough for S, and the slots stand empty |

There is nothing stronger to look up to and nothing to aim at once you have it. Dungeons & Dynasties has the same failure in its own words: "too many 90+ rated delvers" (the developer is overhauling ratings), and "too easy" is the forum's repeated complaint ("promoted every year and then won"). In our eight-year run there it was too easy only at the bottom; above that, a guild rose and fell.

**What to take from them** (research section 1, and the owner's read of it): a pyramid you can browse, each division with its table and its best names; rivals that grow as you do and a top that stays ahead; success that costs (wages after promotion, failure below your level hurts more, low work pays less); a season with a shape (promotion, the drop, a year in review). **What to leave:** their match (we have jobs, not fixtures; contested jobs come later, section 9), and an absolute rating that inflates.

## 2. The shape

- **Six divisions, wider at the foot** (owner: four is an inauspicious number; and "lower leagues should have many more, since it's like lots of upstarts trying to become the best"). Bottom to top, working names (kept, owner; `src/config/names.js`): **the Back Rooms (20 tongs), the Stairwells (16), the Street (12), the Districts (10), the Harbour Houses (8), the Great Houses (6): 72 tongs, ours one of them**, like Dungeons & Dynasties' 72 guilds. Today the city has about six rival tongs and forty named runners (`RIVALS`). **The two lowest divisions are upstarts, kept light:** two or three named people each (the founder and a name or two) and the rest of their strength a number, so the cast grows to about 250 named people rather than 400. A sim checks the Sunday's cost; if it is too slow, the foot shrinks first.
- **We start at the foot of the Back Rooms**, like a new guild at the foot of the Backwater.
- **The divisions are tiers of strength.** A tong's names are drawn and grown to its division (section 4), so looking up the pyramid shows stronger and stronger people.
- **Folding and forming stay, mostly at the foot** (`core/rivals.js`): upstarts fold often and new ones form in the Back Rooms all the time, so the bottom churns while the top is old and settled. The pyramid keeps its 72 by forming at the bottom.
- **The player's rank (halls) stays what you hold; the division is where you stand.** Rank (Back Room to Harbour, one rung a hall, `core/tong.js rankForHalls`) is size and turf; the division is reputation this season. Question 3 asks whether a division should need halls.

## 3. Standing: how a place is decided

A tong's **standing** is a season's tally, shown on the table. Ours comes from our own work; nothing new to play.

**Ours** (summed through the season, every source already recorded):
- **Each job done well:** points by its threat (threat 1 = 1 point, then 2, 4, 7, 11; a hard job counts far more than a pile of easy ones). A job done badly gives nothing; a job abandoned costs a point.
- **Expectation** (from Dungeons & Dynasties): a job two threats or more under the division's level counts half. Easy work still pays, as now; it just doesn't climb.
- **Halls held** at each month's end: a point a hall.
- **Fame:** each Book grade of ours at a month's end: S 3, A 2, B 1. The Book stays the street's opinion; it now also feeds the table.
- **No heat penalty** at first. Heat already has its own teeth (raids).

**A rival's** comes from the weekly step it already has: its prestige drift by style, its halls, its names' Book grades, plus a weekly roll for "jobs done" scaled by its names' strength and its division. Its total is tuned by sim so that a division's table spreads like a real one (a clear top, a scramble in the middle, one or two struggling).

**The table settles twice a season** (owner): at its middle (day 182) and its end (`isSeasonEnd`, day 364). Each time, **the top two of each division go up and the bottom two go down;** the Back Rooms' bottom four upstarts are at risk of folding (a rival), and new ones form in their place; the player's tong never folds, it stays. Each half starts the standing at nought. Ties go to the higher halls, then the better Book grade.

**Why twice:** a half-season (26 weeks) keeps the table close enough to matter week to week, and a climb of five divisions is still a story of years.

## 4. Strength by division (the fix for "too good, too soon")

- **A tong's names are drawn for its division.** A card's `peak` today is a single spread (about 25 to 75, `core/rivals.js`); it becomes a band per division (say Back Rooms 20-40, Stairwells 25-45, Street 32-52, Districts 40-62, Harbour Houses 50-75, Great Houses 60-90; set by the sim). New names, free names and a forming tong all draw from their division.
- **The top keeps pace.** Each season the Great Houses' bands move up a step if our best runner is near their top (a soft follow, capped), as Dungeons & Dynasties' rivals "grow as yours do". The bottom never moves: the start stays the start.
- **A promoted tong strengthens; a relegated one sheds.** Up, it signs one stronger name over the next months (its wealth allowing); down, its best is poached or leaves. Names move with their houses, which the Word already tells.
- **The Book is graded against the whole pyramid.** S stays three names in the city; with stronger Great Houses, an S of ours becomes a late-game boast. Targets by sim (section 8).
- **Poaching follows the pyramid:** approaches for our runners come mostly from the division above (they can pay more), which makes promotion the answer to losing people.

## 5. What a division changes (the stakes)

Recommended (question 5): better work and better people as you climb, with costs that climb too.

- **Work:** the board's threat mix and the clients who call follow the division (a Great House sees threat 4 and 5 jobs routinely, a Back Room tong rarely). Today it follows rank and fame; the division joins them.
- **Pay:** a job's pay up a step per division above the Back Rooms (about 8%).
- **Wages:** a runner's ask up per division (about 6%), shown when it changes, as Dungeons & Dynasties shows what promotion will do to wages.
- **People:** persuasion gains a step per division (signing a Great House name needs you to be close to them); the free names and the sale come from your division and the one above.
- **The drop:** going down costs some clients' trust and some wages come down; nothing else. No runner is lost to relegation by rule.

## 6. The screens

- **City › Tongs becomes the pyramid** (Dungeons & Dynasties' Leagues screen, our look): the six divisions as a stacked pyramid in City's instrument style, wider at the foot, ours marked; tap one to open its table. The house cards stay, under the table.
- **A division's table:** place, seal and name, standing, the season's form as the last five months (up, steady, down), its best name with their Book grade, and a mark for the promotion and drop places. On a phone, rows with the standing on the right; wide, a full table.
- **A tong's page** gains its place and its season so far.
- **Today and the Word:** a line when the table moves around you ("The Lantern Hands passed us this month"); at season's end, a **season review** (promotion or the drop, the table, our best names, who grew).
- **The Book** stays as it is, with each name's division beside their tong.

## 7. Rules that change (on purpose)

- `docs/RIVAL-TONGS.md` rule 1 ("No numbers about rivals on screen") and rule 2 ("No order beyond tier, or grade"): **a tong's standing and place are shown.** A runner's hidden rating is still never shown; names stay graded by the Book.
- The tests that check rule 1 and rule 2 change to the new rule, with the decision-log row; nothing else is loosened.
- No death rule moves. Standing is counted from what jobs already do.

## 8. Numbers to set by sim, not guesses

A new `scripts/sim-pyramid.mjs` (careful play, 3 seasons, 20 seeds):
- Our first S on the Book: **not before the second season** in careful play; at most **one of the city's top eight** in season 1.
- Promotion: careful play goes up out of the Back Rooms **within its first two halves about half the time**, reaches the Great Houses **in season 3 to 5**, and is not guaranteed to stay there.
- Each division's table: the winner's standing about 1.5 times the median; the drop places usually decided in the last two months.
- Wages and pay: a tong that climbs and plays the same nets about the same per week (more pay, dearer people); the gain is the work and the names it can get.
- The weekly step's cost with 72 tongs and about 250 named people (the Sunday's time in the browser, on a phone too).

## 9. Not in this proposal (later)

- **Contested jobs** (the E4 step of `drafts/PROPOSAL-tong-depth.md`, paused): now and then a rival tong goes after the same job, our Trial. It would give the table its drama; it waits until standing is played.
- Cups or Opens; a Chronicle (`drafts/PROPOSAL-chronicle.md`); founding terms like "Crowned".

## 10. Build in slices

1. **Core:** divisions on tongs and the player, 72 tongs (the foot light), peaks by division, standing (ours and rivals'), the half-season settle; save bump with a migration that places an old save by its rank and fame (owner) and spreads the rivals by prestige; the sim. No screens yet beyond a debug read.
2. **Screens:** the pyramid, the tables, a tong's place, the Word lines, the season review. Screenshots and a landscape check.
3. **Stakes:** work, pay, wages, persuasion and poaching by division.
4. Later: contested jobs.

## 11. The owner's answers (2026-12-05)

1. **Divisions:** six, not four ("4 is quite an inauspicious number"), with many more tongs at the foot ("lots of upstarts trying to become the best"). Written as 20, 16, 12, 10, 8, 6 (section 2); the exact counts are set by the sim's cost.
2. **Names:** the working names are fine. With six divisions they are the Back Rooms, the Stairwells, the Street, the Districts, the Harbour Houses, the Great Houses (the two added names are Claude's, for the owner to keep or change).
3. **Halls and divisions:** kept separate.
4. **When it settles:** twice a season.
5. **The stakes:** as written (section 5).
6. **Old saves:** placed in the pyramid by rank and fame.
