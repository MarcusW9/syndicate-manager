# The other tongs (rival tongs): state of play

One page to pick the work up from. Written 2026-11-09, updated for C4 and C5 the same day, from the code, `CHANGELOG.md`, `HANDOFF.md` and the decision log. If this page and the code disagree, the code wins; fix this page.

Spec and history live elsewhere: `drafts/PROPOSAL-phase-3.md` part C (C.0 to C.13) is the original design and part D the loyalty and mobility half. It is long and parts of it are out of date (its slice list and "Later"). The "why" for each step is in the decision log, `docs/design/2026-11.md` (search "other tongs", "C3", "D3"). Lore is in `WORLD.md` "The other tongs".

## The idea in six lines

- There is **no league**. Lantern Bay has about six other tongs, peers not gangs, made fresh for each game.
- They work, recruit, rise, fade, fold and form in the background, and people talk about them.
- The player **never sees a table, position or rating**. You feel where you stand through tier words, the Monday Word, client remarks, and who comes knocking.
- Rivals **never raid** and never touch heat, halls or opening favours. The Red Lanterns and the Silver Fan stay the turf powers (`core/gangs.js`).
- Rivals **hold no grudge**. They have a hidden *regard* for you that moves only on explicit acts (poaching, splitting a job).
- No rival is based in the Silt (owner, 2026-11-08).

## What is built

| Slice | What | Date | Save |
| --- | --- | --- | --- |
| C0 | Canon, naming kit, styles, the Brass Anchor Society (via `add-lore`) | 2026-11-08 | none |
| C1 | `state.rivals` (tongs, ~40 cards, word); weekly step; The Word on Mondays; City › Tongs; Names on the street | 2026-11-08 | v51 (renumbered, see log) |
| C2 | Contact: the "Rival crew" twist names a real tong and one of its runners; clients sometimes say another tong wanted the job. Flavour only | 2026-11-08 | none |
| C3a | Core: dossiers, scouting, persuasion, buyouts, regard, folding and forming, the free name, signing | 2026-11-08 | v53 |
| C3b | Screens: Free names, a name's page, Scout (side task), Sign | 2026-11-08 | none |
| D3 | Rivals approach your runners; Match it or Let them go (they pay you a buyout) | 2026-11-09 | none |
| C5 | The Anchor's Book: once a month the Brass Anchor chalks letter grades S to D for up to 25 runners (rivals, free names and ours), from public fame, form and age plus a lasting bias, never the hidden rating; Ones to watch; moves; Joss writes once. Flavour only | 2026-11-09 | v60 |
| E0 | The screens redrawn (screens only, no save change): seals (`ui/seal.js`), the ladder, Come and gone, house cards with faces and story pips, the house file (Their story, The table), the Anchor's Book as a slate of face tiles with filters. `rivalView` gains `ladder`, `moves`, and per tong `story`, `track`, `table`; `bookView` entries gain `tongId`, `style`. Brief: `drafts/HANDOFF-tongs-screens.md` | 2026-11-14 | none |
| E1 | Houses have habits (grinder, short table, workshop, old house): who a house lets go and who it wants; names move by fit and a released name does not climb inside a season; the trail (`card.path`); the free name has a reason. `core/houses.js`, `scripts/sim-tongs.mjs` | 2026-11-14 | v67 |
| E2 | Overreach: houses pay wages (4 x rating a Sunday, on top of hall upkeep), go shopping when rich, strain, tell a story (stretched, selling, broken, steadied) and, while selling or broken, put their names on sale for the player for three weeks. `core/overreach.js`; `rivals.sales`; the sale shows in Free names and Crew › Leads' Names. Brief: `drafts/HANDOFF-tongs-overreach.md` | 2026-11-14 | v71 |
| E3 | What we know goes stale: a read of a name is dated and loses a level every 12 weeks (and one on a change of band or tong); **Watch this tong** (a three-day side task) shows its table, how it is doing (the state chip, "?" until watched) and, at level 2, who is unsettled (buyout x0.85, 5 points less premium); a quiet-style or short-table tong may keep one rising name off the street; the slate flatters or sells a name short against our own read. `core/reads.js`, `houses.js` | 2026-11-14 | v72 |
| Leads | Joss's slate-day note always names, from Street rank, up to three slated people we could get (free, on sale, unsettled and known, rival ones to watch; never ours, a head or a quiet name), linked to their pages. `slateLeads` in `core/book.js`, `BOOK.leads*`, `BOOK_TEXT.joss`. No roll | 2026-11-21 | none |
| C4 | Rivals feel alive: stories in The Word (decline, founding, rise), names we let go stay alive (`formerOf`, "Gone elsewhere" on Crew › Wall), the Monday cap, a client remark that follows the tong's real state, a stable `runnerId` | 2026-11-09 | v59 |
| I1 | The recruit intake: new names go up monthly, any age from 18, a ceiling drawn for the whole city, a line on where they come from; the houses sign them by their guess at the ceiling (the best houses first, one a season), and from the Districts up a house buys young names from smaller houses; every new name in the city comes off the street (a promoted house's extra name, an upstart's founder); New on the street on City › Tongs and in Crew › Leads (`core/intake.js`, `data/intake.js`, `scripts/sim-intake.mjs`) | 2026-12-06 | v106 |
| E2b | Sales paced for 72 tongs: more than one house may sell at once (one a division, one opening a Sunday, a year's rest after a sale); the sale is one entry a house; we see sales from our division and the ones either side, or a watched house. `REACH.paced`, `salesInView` in `core/overreach.js` | 2026-12-06 | v107 |
| P2 | The city pyramid, live (step 2): City › Tongs as the pyramid and a division's table (`ui/pyramid.js`, the owner's round-11 look), a tong's place on its page, the Word's table lines, the season review, the foot kept full, old saves placed (`joinPyramid`) | 2026-12-05 | v105 |
| P1 | The city pyramid's core, dormant (`PYRAMID.live` false; tests and `scripts/sim-pyramid.mjs` turn it on): six divisions, 72 tongs, peaks by division, standing, the settle twice a season, the Book reads the house | 2026-12-05 | none yet (step 2) |

Related and built: B, the Legend defining job (rivals' fame words feed off the same fame tiers); D1 retirement and the Hall; D2 loyalty (`op.loyalty`); D4 sworn runners (rivals approach a sworn runner a tenth as often). The other tongs' own migrations: v60 (C5), v67 (E1), v71 (E2), v72 (E3); the game's current version is `SAVE_VERSION` in `core/state.js`, and the next tongs change (E4) bumps from whatever it is then.

## How it behaves

**State** (`state.rivals`): `tongs` (id, name, home district, style, hidden prestige, wealth, halls, depth, regard, head, status, formedDay, foldedDay), `cards` (~40 named runners: name, tong or free, role, hidden rating, age, peak, form, fame, since), `word` (talk as a kind plus ids, no text), `offer` (this month's free name), `scouted` (cardId → `{ level 0-3, day, band, tongId }` since E3), `houseRead` (tongId → `{ level 0-2, day }`), plus sequence counters. The Brass Anchor is **not** in state: it is a fixed elder in `data/rivals.js`.

**Weekly step** (`weeklyRivals`, Sundays, called from `settleWeek` in `core/time.js` after `weeklyFame`): work (prestige and wealth drift by style, halls open and close against marks), growth, drift between tongs, ageing and retirement at season end, tier changes, folding and forming, the free name, then The Word is trimmed. A tong's tier is its hidden hall count run through `rankForHalls`, the same rule as the player's rank.

**Free name:** every 3 to 6 weeks (random, a hash) one free card is put forward, a folded tong's best first. Left alone 3 weeks, it goes to a rival.

**Scouting:** a two-day side task using the scout's social stat. Level 1 shows full stats and the potential read (with the usual error), level 2 halves the error and makes the wage exact, level 3 is exact. A failed trip tells you nothing. **The scout's Judgement** (2026-12-02, save v98): a good trip's read stores the scout's Judgement (`reads.js raisedRead`), and `dossier.js scoutErrorAt` takes `JUDGE.scout` steps off the error's size (one from Judgement 12, two from 16; `data/jobStats.js`), so a sharp scout's first read can be right. The trip still rolls Social; watching a tong is unchanged.

**Signing:** never a roll. `persuasion` is a pure score from the player's tier, Legends/Elites and a leader on the crew, a free bed, and cash. It sets a premium over market wage (up to +35%) shown in ¥. A runner in a tong also costs a **buyout**: 6 weeks of market wage, +10% per ¥10,000 of the tong's wealth (cap +50%), +25% if their regard is cold, -10% if warm. Heads of tongs can't be approached. Signing a tong's runner costs 2 regard; splitting a job with them gives +1 (at most monthly); regard eases toward 0 every other Sunday.

**Stories (C4):** `state.rivals.threads` tells a tong's change as up to three beats instead of one-off lines. *Decline*: a hall lost, then taking any work, then folded or recovered (a hall regained, or four calm Sundays out of the fold-risk condition). *Founding*: a new tong, its first room (the Sunday after), its first outside name. *Rise*: a hall gained, then a name really moving to that tong. One open thread per tong per family; a thread closes after `RIVALS.threadTimeout` (4) weeks with no new beat. A beat replaces the plain line it would have been (`slipped`, `stepped_up`, `folded`, `formed`), it never doubles it. No rolls: every beat is read off what the weekly step already changed.

**Names we let go (C4):** a runner who leaves through D3 (Let them go, or an unanswered offer) becomes a card with `formerOf: 'player'` and the same `runnerId`. The Word tells their beats (signed, stepped up a band, a bigger name, released to free) with an "one of yours, once" line. Crew › Wall lists up to 10 under "Gone elsewhere" (name, tong or "between tongs", a fame word). Between two free names of equal rating, one of ours may be put forward first (`RIVALS.formerFreeWeight`, key `'freename-former:' + absWeek`). Re-signing removes the card; the new runner keeps the `runnerId`.

**Monday cap (C4):** at most 3 rival lines: one continued story, one name of ours, then ordinary talk (a story beginning counts as ordinary, so continuing wins over starting). The Book's lead line (C5) will go first.

**Client remark (C4):** clients are not tied to a tong (they hire whoever fits), so there is no affiliation. The existing "another tong wanted this job" remark now reads the tong's real state: stretched if it has an open decline story, busy if a rise or founding story, else the plain lines. A folded tong is never named.

**The Anchor's Book (C5):** on the Sunday before each four-week month (days 28, 56, ... so a Book at weeks 4, 8, ...; a season is 13 months) `publishBook` (called at the end of `weeklyRivals`) grades up to 25 names: S max 3, A 5, B 6, C 6, D 5. The street score (a hidden integer, never shown) is public fame + form + an age trend + a lasting bias per runner (`'book-bias:' + runnerId`; loud tongs and well-known names overrated, quiet tongs underrated) + a small monthly wobble (`'book:' + absMonth + ':' + runnerId`). It never reads the hidden rating (a test changes every rating and checks the scores do not move). Moves against last month: up, down, steady, new, back (a name that was on a slate before); up to three who have gone quiet (by stored name); Ones to watch: up to five names aged 24 or under, not S or A, with the biggest rise (wobble left out). The Monday Word leads with "The Anchor's slate is up" (counts in the three lines); Joss writes once if one of ours moved up, reached S or is down as one to watch; a poach offer for a runner on the slate gets a line of wording ("the slate put a target on them"), nothing else. Nothing in the Book touches fame, rating, standing, rolls, pay, heat, loyalty or poach odds. Tuning is `BOOK` in `data/rivals.js`; audit with `node scripts/sim-book.mjs [seeds]` (set `BOOK='{"biasSpread":5}'` to try numbers). Our own runners' form comes from their clean streak, since no last-four results are kept.

**Habits (E1):** each tong has a hidden `habit` (a hash of its id, weighted, at most two active tongs alike, a new tong unlike the house its founder left; never changes): `grinder` (6-8 names, young and cheap, lets go the stalled), `boutique` / "Short table" (3-4, names near its own level, lets go whoever falls 12 behind its best, buyout x1.3), `workshop` (4-6, wants steady names, its names count +6 toward its own average, +3 on the Book's score, a signed name brings one piece of standard-tier kit, "Leans on the kit"), `oldhouse` (4-6, same district, one signing a season, lets nobody go, names retire 3 years later and ask +10 points of premium, "Has been there a long time"). Public as a label and a line (`HABITS` in `data/rivals.js`); the id is on `rivalView` per tong. A name is **stalled** at 24 or older with no rise of 2 in 26 weeks (`card.best`, `card.bestDay`; a new house starts the clock again). Each Sunday a house may release one name by its habit (never a head, never twice in four weeks, never below the table it is known for, `releaseFor`), talk kind `let_go`; a free name nobody signs for six weeks, or a put-forward name left alone, goes to the highest tier that wants it and fits within 8 of its average (`placeFor`), else it stays free; a name a house let go cannot land above the rung it left from for a season (`card.fromTier`). A grinder with room takes the season's new faces. Each card keeps `path` (its last three houses and the day it left each); a landing says where they came from (`landed`). `scripts/sim-tongs.mjs` audits it.

**Overreach (E2):** every Sunday a house pays `RIVALS.wage.per` (4) x each name's rating plus hall upkeep (`wageBill`, `noteBooks`: `tong.bills` and `tong.income` keep four Sundays); each style's `wealth` per prestige point rose by 22 (the proposal's 18 and 4 more), and a bigger house pays more: wages +6% for each hall beyond the first, and each hall beyond the third costs 500 more a week (`upkeepOf`), so a big house can be squeezed while income still rises with prestige. A Sunday is *strained* when four weeks of bills exceed four weeks of income and wealth is under eight weeks of bills (`strained`); `tong.strain` goes up one a strained Sunday and down one a calm one; a house under 12 weeks old cannot strain. The `overreach` thread family, one open per house: **Stretched** (strain 3; talk, and the client's "stretched" remark), **Selling** (strain 16; without the pyramid one house in the city at a time, a second waits at stretched; with it (2026-12-06), one house a Sunday starts, the most strained first, one selling or broken house a division, and a house rests a year after it starts selling (`REACH.paced`); every second week it lists a runner who is not its head (a stalled name first, else its oldest; never below three names) and is paid for them if another tong buys; a buyout from it is x0.75, for us only, `isSelling`), **Broken** (zero wealth on two Sundays while selling; a hall closes, a one-hall house folds by the old rule and may form a new tong, never below four houses; then one name a Sunday, the lowest rated first, down to three), **Steadied** (four calm Sundays). **Refill:** a house under the table it is known for takes the best free name within 8 of its average, whatever its habit's taste, unless its own overreach story is open. **Shopping:** a house with more than 1.5x its next hall's wealth mark (1.2x loud or short table), room, no story open, and eight weeks since its last trip (counted from the day it opened) signs the best free name it wants (never the ordinary free name, never one on sale, never a climb the E1 rule forbids) or buys a name it wants from a house a tier below that keeps more than three names, paid house to house by `buyoutAmount`; it never buys from us (that is D3). **The sale:** a name a selling tong lists (`card.listedDay`) stays on its table and is ours first for three weeks (`REACH.saleWeeks`, buyout x0.75); after that another calm tong that wants them and can pay twice the price buys them and the selling tong keeps the money, else they stay. A broken tong lets names go free (lowest rated, down to three) and those are on sale too, placed by fit after three weeks. `rivals.sales`, one `{ tongId, cardIds, untilDay }` a house (save v107; was the one `rivals.sale`); nobody else signs a name on sale and none is the ordinary free name. `rivalView.sale` lists the ones in view (keys and names): with the pyramid, `salesInView` keeps houses in our division and the ones either side, or a house we watched. The house card's story word reads Stretched, Selling or Broken by beat; there is no state chip (E3). No new roll: every choice is a sort on state; a broken one-hall house's chance of forming a new tong uses `'rivals-e:' + week`. Houses at four halls or more are the ones squeezed hardest by the bigger bills; a Harbour or City house breaks in about 38% of seeds over six seasons.

**Watching and stale reads (E3):** a read of a name is `{ level, day, band, tongId }` (`rivals.scouted`): the level in effect (`levelInEffect`, `core/reads.js`) is the stored level less one every `WATCH.staleWeeks` (12) since the last good trip, less one if their band or tong changed, never under 0; a good trip makes it one above what is *in effect*, dated today. A stale read never shows figures it knows are old (rule 6 holds: a dossier is never saved). The screen gives a read's age as a word, never weeks. **Watch a tong** (`sendWatch`, side task `taskId: 'house'`, three days, the scout's social stat, hash key `'house-trip'`) makes `rivals.houseRead[tongId] = { level 0-2, day }`, one level lost every 8 weeks. At level 0 a tong's page shows its head and names on the slate or at least known, "and others we have not put a name to". Level 1: the whole table, what it is looking for (`lookingFor`), and **the state chip** (`houseShape`: flush, steady, stretched, selling; "?" before; derived from the overreach story, strain and wealth, ahead of the street). Level 2: **unsettled** names (`unsettledOf`: stalled at a grinder, the one 6 or more behind at a short table, the two best at a stretched or selling tong): buyout x0.85 (last, after boutique x1.3 and selling x0.75), 5 points less premium (after the old house's +10 and the cap, floor 0); for us only. **The name they keep quiet** (`quietStep`, before the Book): a quiet-style or short-table tong may keep one name aged 26 or under, above its average of the rest (75%, hash `'quiet:' + card.id`; one a tong; never the head); left out of the Book's candidates and Names on the street until Elite or gone; shown as "one they don't talk about" on the file at level 1. A save from before E3 looks at nobody already seated (`rivals.quietSince`). **The slate against what we know** (`slateMark`): at level 2 or more the profile and the Book's tile add "flatters" / "sells short" when the Anchor's grade and what we have seen differ by `WATCH.markGap` (2) grades; the Book's score never reads the rating. Tuning: `WATCH`, `data/rivals.js`; audit with `node scripts/sim-tongs.mjs`.

**Folding and forming:** a small tong (one hall, prestige under 25, wealth under ¥6,000) for 6 Sundays folds, never below 4 tongs. Its runners go free one by one, lowest rated first. A folded tong's best card (rating 40+) may form a new tong (50%); a season's end can form one if fewer than 6 are active.

**Rivals poaching you (D3):** from Street rank up, on Sundays, one offer a week at most, for a runner who is free and not hurt. Odds: rookie 8%, pro 5%, veteran 2.5% a week, halved for Elites, a tenth for Legends, times `(1 - loyalty)^1.5`. Joss warns a week ahead (message kind `poach`). Match it (about +15% pay, runner stays, +5 loyalty) or Let them go (the rival pays a buyout by the same formula as ours, -2 loyalty to the crew). Unanswered, they go at the end of the week, never mid-job. All numbers are in `data/mobility.js`.

## Rules that must stay true (tests enforce these)

1. **No numbers about rivals on screen** (changed 2026-12-05 for the city pyramid: a tong's standing, place, halls and form are shown on its table and page, read from `core/pyramid.js pyramidView`/`tongPlace`; `rivalView` itself still carries none, and a runner's rating is never shown). The UI reads `rivalView` (and `bookView`) only, which return word keys, letters and proper names. The Book is an owner-approved exception to "no rating on screen": graded letters with error, never numbers. Wording lives in `data/rivals.js`, never in core. The one exception is ¥ the player pays (a price, a buyout).
2. **No order beyond tier, or grade** (changed 2026-12-05: a division's table orders its tongs by standing). Tongs are grouped by tier, sorted by name inside it. The one exception is the Anchor's Book (C5): runners grouped by grade S to D, sorted by name inside a grade.
3. **Isolation.** Everything uses `hashRng`, never `nextRng`, so `state.rngCounter` and every player roll stay where they were. Keys: `'rivals'`, `'rivals:<week>'`, `'rival-twist'`, `'client-rival'`, card ids for dossiers.
4. **Renown and ratings never touch a roll, pay or heat.**
5. **Portable maths (iOS).** 32-bit integer hashing over ASCII keys; hidden values rounded to integers. `tests/golden/rivals-1234.json` is what a native build is checked against.
6. **Dossiers are never saved.** `dossierOf` rebuilds a card's runner from a hash; `cardToOperative` and `operativeToCard` match within ±2 rating.

## Where things live

| File | Job |
| --- | --- |
| `src/core/houses.js` | E1: habit rules (`pickHabit`, `releaseFor`, `wants`, `placeFor`, `stalled`, `topTierFor`, `pushPath`); E2: `isSelling`, `average` |
| `src/core/reads.js` | E3: `readOf`, `levelInEffect`, `ageOf`, `changedSince`, `raisedRead` (a name's dated read), `houseLevel`, `raisedHouseRead` (a tong's), `isUnsettled`, `slateMark`; E3's `isQuiet`, `quietStep`, `houseShape`, `lookingFor`, `unsettledOf` are in `houses.js` |
| `src/core/overreach.js` | E2: `overreachStep` (strain, the story, the sale, shopping), `wageBill`, `noteBooks`, `strained`, `inSale`; the story machinery is handed in from `rivals.js` |
| `src/core/rivals.js` | `seedRivals`, `weeklyRivals`, `rivalView`, `tongsByTier`, `namesOnTheStreet`, `mondayWord`, `rivalForJob` / `clientRival` / `noteRivalEncounter` (C2) |
| `src/core/rating.js` | The hidden rating: `ratingOf`, `cardRating`, and the only place numbers become words |
| `src/core/tong.js` | `rankOf`, `rankForHalls` (one ladder for the player and rivals) |
| `src/core/pyramid.js`, `src/data/pyramid.js` | The city pyramid (live since step 2): divisions, standing, the half-season settle, peaks by division, the month's form, the season review, the view (`drafts/PROPOSAL-city-pyramid.md`) |
| `src/ui/pyramid.js` | City › Tongs' pyramid: the night-sky card, the divisions as lanterns, a division's table |
| `src/core/intake.js`, `src/data/intake.js` | The recruit intake (2026-12-06): `intakeStep` (the monthly names, the houses' signings, `buyProspects`), `houseGuess`, `talkOf`, `isFresh`, `startingOut`, `ageWord`; numbers, origins and wording in `INTAKE`, `ORIGINS`, `INTAKE_TEXT` |
| `src/core/dossier.js` | `dossierOf`, `readFor`, scouting (`sendScout`, `resolveScout`), `persuasion`, `buyoutAmount` / `buyoutFor`, `approachFor`, `signCard`, `cardToOperative`, `operativeToCard` |
| `src/core/book.js` | C5: `publishBook`, `bookView`, `bookGrade`, `assignGrades`, `bookCandidates` / `baseScore` (for audits) |
| `src/core/mobility.js` | D3: rivals approach your runners |
| `src/core/loyalty.js`, `src/core/oath.js` | D2 and D4, which change how often rivals approach |
| `src/data/rivals.js` | Naming kit, text tables, the Brass Anchor, all the `RIVALS` tuning numbers |
| `src/data/mobility.js` | D3 numbers and wording (first pass) |
| `src/data/tong.js` | The rank ladder: Back Room, Street, District, City, Harbour |
| `src/ui/seal.js` | E0: a tong's seal, the mark used wherever a tong is named |
| `src/ui/tongs.js` | City › Tongs (ladder, Come and gone, house cards), a tong's file, a name's read-only profile, Names on the street, The Word |
| `src/ui/crew.js` | Crew › Leads draws scouting, "what it would take" and Sign (`renderLeadName`, `leadNames`) |
| `tests/rivals.test.js`, `rivals-e2.test.js`, `rivals-c3.test.js`, `rivals-c3b.test.js`, `rivals-c4.test.js`, `book.test.js`, `mobility.test.js` | Tests |
| `tests/golden/rivals-1234.json` | Golden snapshot for iOS (C4 adds a `c4` section after a scripted D3 departure; C5 a `c5` section, the week-8 Book) |
| `scripts/sim-names.mjs`, `scripts/sim-phase2.mjs`, `scripts/sim-book.mjs` | Sims that check Names on the street, the week-26 tier spread, and the Book against the truth |

## Open and not built

**Waiting on the owner:**
- Wording in `data/mobility.js` (D3) is a first pass. The Word's lines (`WORD_TEXT`) may need changes after real Mondays.
- Numbers the owner may tune: the three scout levels, the +35% persuasion ceiling, the 6-week buyout multiple, regard's -2 and +1.
- A1 playtest with a stopwatch (pacing) is the next step in `HANDOFF.md`; it will say whether rival talk and poaching feel right.

**Open after C5 (owner's call):**
- The Book's accuracy. With fame, form and age as its only inputs, its three-band agreement with the true ranking is about 46% (top-or-not about 72%, exact grade about 23%); the brief's 65-80% is met only for top-or-not. Raising it means giving the street a finer public signal than fame's four words, or accepting the Book as a loose opinion. Tuning knobs: `BOOK` in `data/rivals.js`.
- Joss's Book message and the poach note are first-pass wording.
- The Book is a card at the top of City › Tongs that opens its page (like a tong's page), not a sub-tab.

**Agreed (owner, 2026-11-13; E0 built 2026-11-14, brief `drafts/HANDOFF-tongs-screens.md`):** `drafts/PROPOSAL-tong-depth.md` (slices E0 to E4; E1, E2 and E3 built, E4 not built: the screens redrawn, habits, overreach, stale reads and watching a house, contested offers and regard with teeth). It would take up `contestOffers` and the hostile-tong idea below.

**Ideas, no rule yet (don't start without asking):**
- `contestOffers`: rivals competing for the board's contracts (once per job id via `hashRng(seed, 'contest:' + job.id)`).
- Heist races against a rival.
- Heads of tongs approachable late-game with a Legend on the crew.
- A tong turning hostile after repeated poaching (the `grudge` idea was replaced by regard; hostility is not built).
- Rivals moving toward the Silt once the development next to it is written.
- Back-room roles (hall hands, medic, leader, scout, haggler, mentor) as a third option beside retirement.

**Known loose ends:** a client's `affiliation` in `data/clients.js` stays unshown on purpose (decided with C4: clients belong to the city, not to a tong). The Brass Anchor is both a Who's who entry and the fixed elder under City › Tongs (kept as two passages, owner's call).

## Working on it: checklist

- Read `CODEMAP.md`, then this page, then the file you are changing.
- Any new rival roll gets its own `hashRng` key and must not move `rngCounter`.
- Any state change: bump `SAVE_VERSION`, add a migration in `save/save.js`, extend the golden file if tongs or cards change.
- New player-facing words go in `data/rivals.js` or `data/mobility.js`, not core. Canon changes go through the `add-lore` skill.
- `npm test`, then add a changelog entry (top of the newest file in `docs/changelog/`) and a decision-log row. Screenshots if the look changes.
