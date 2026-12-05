# Proposal: the city pyramid (a league of tongs, standing first)

Written 2026-12-05. The owner's ask: "In Dungeons & Dynasties you can see the rivals and the leagues. That's a shape I think we should build, because then you can look up the leagues and see they have stronger and stronger guys, and also that you have something to aim for. Right now our guys are potentially getting too relatively good (S rank) compared to what the whole city should offer." Then: "write the proposal with standing first."

Status: **direction agreed, details not.** The questions at the end are the owner's to answer before any build. It **supersedes the 2026-11-08 "no league" rule** (`docs/RIVAL-TONGS.md`, "The idea in six lines") once agreed; the tests that enforce "no table, no position" change on purpose, with a decision-log row.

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

- **Four divisions, six tongs each: 24 tongs, ours one of them.** Bottom to top: **the Back Rooms, the Street, the Districts, the Great Houses** (working names, `src/config/names.js`; the owner names them). Today the city has about six rival tongs and forty named runners (`RIVALS`), so this roughly quadruples the cast: about 23 rival tongs and 120 to 150 names. The weekly step is light (it already runs every card each Sunday), and a sim checks the cost.
- **We start at the foot of the Back Rooms**, like a new guild at the foot of the Backwater.
- **The divisions are tiers of strength.** A tong's names are drawn and grown to its division (section 4), so looking up the pyramid shows stronger and stronger people.
- **Folding and forming stay** (`core/rivals.js`): a tong at the foot of the Back Rooms that is broke folds, as now; a new tong forms in the Back Rooms. The pyramid keeps its 24 by forming at the bottom.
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

**The season settles at its end** (`isSeasonEnd`, day 364, the Sunday before a new season): **the top two of each division go up, the bottom two go down;** in the Back Rooms the bottom two are at risk of folding (a rival) or simply stay (us: the player's tong never folds). Ties go to the higher halls, then the better Book grade.

**Season length** (question 4): a season is 52 weeks today. A year is long for one table: the recommendation is to keep it (a climb of three divisions is a three-year story in an endless game), with the table running all season so you always see where you are.

## 4. Strength by division (the fix for "too good, too soon")

- **A tong's names are drawn for its division.** A card's `peak` today is a single spread (about 25 to 75, `core/rivals.js`); it becomes a band per division (say Back Rooms 25-45, Street 35-55, Districts 45-70, Great Houses 60-90). New names, free names and a forming tong all draw from their division.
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

- **City › Tongs becomes the pyramid** (Dungeons & Dynasties' Leagues screen, our look): the four divisions as a stacked pyramid in City's instrument style, ours marked; tap one to open its table. The house cards stay, under the table.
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
- Promotion: careful play goes up from the Back Rooms in **season 1 about half the time**, reaches the Great Houses **in season 3 to 5**, and is not guaranteed to stay there.
- Each division's table: the winner's standing about 1.5 times the median; the drop places usually decided in the last two months.
- Wages and pay: a tong that climbs and plays the same nets about the same per week (more pay, dearer people); the gain is the work and the names it can get.
- The weekly step's cost with 24 tongs (the Sunday's time in the browser).

## 9. Not in this proposal (later)

- **Contested jobs** (the E4 step of `drafts/PROPOSAL-tong-depth.md`, paused): now and then a rival tong goes after the same job, our Trial. It would give the table its drama; it waits until standing is played.
- Cups or Opens; a Chronicle (`drafts/PROPOSAL-chronicle.md`); founding terms like "Crowned".

## 10. Build in slices

1. **Core:** divisions on tongs and the player, 24 tongs, peaks by division, standing (ours and rivals'), the season settle; save bump with a migration that places an old save (its rank and fame decide its division; rivals spread by prestige); the sim. No screens yet beyond a debug read.
2. **Screens:** the pyramid, the tables, a tong's place, the Word lines, the season review. Screenshots and a landscape check.
3. **Stakes:** work, pay, wages, persuasion and poaching by division.
4. Later: contested jobs.

## 11. Questions for the owner

1. **Four divisions of six** (recommended), or three of eight, or five of six (closer to Dungeons & Dynasties' six of twelve, but 30 tongs)?
2. **Their names:** the working names are the Back Rooms, the Street, the Districts, the Great Houses. Keep, rename, or tie them to canon (the Brass Anchor keeps the Book; does it keep the table too)? Any canon goes through `add-lore`.
3. **Halls and divisions:** separate (recommended: halls are what you hold, the division is how you're rated), or does a division need a number of halls?
4. **Season length:** settle once a season, 52 weeks (recommended), or twice a season?
5. **The stakes:** better work, pay and people with costs that rise (recommended), or also real pressure from the drop (losing clients, a name or two)?
6. **Old saves:** placed in the pyramid by rank and fame (recommended), or everyone starts the new pyramid at the bottom?
