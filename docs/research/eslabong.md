# Eslabong: arena fights and a mercenary club

Started 2026-12-09; the in-depth pass the same day. The owner: "our combat system vision and the whole idea of the game was like Eslabong." This file is everything that could be read about it from here, and how it lines up with ours.

**What was read (2026-12-09):** the developer's press page (eslabong.com: overview, features, fact sheet, the eleven 1920×1080 screenshots), the Steam store page and its Early Access FAQ, **every Steam news post** (146, from Devblog #1 on 2026-04-25 to patch 0.95.3 on 2026-12-08, read through Steam's events feed), and **407 English Steam reviews** (Steam's "most helpful" order, 373 positive and 34 negative, median 35 hours played, up to 1,297). **Not read:** the Discord, the game's own Codex, gamereed.com (an aggregator), reviews in other languages. **Added 2026-12-10:** transcripts of two YouTube videos the owner pasted, a beginner guide to stats and economy (section 4a) and a playthrough of a whole first season (section 4b). Nothing here comes from playing it: the demo is Windows only.

Quotes are short and marked; the rest is paraphrased. Numbers are as the patch notes gave them on the date given; Eslabong patches several times a week, so any number may have moved since.

## 1. The game in one page

- **Who:** Franz (shirowita), a solo developer in Argentina, with a 2D artist and a musician friend on sound; Tripwire Presents publishes on Steam (the press page still says self-published). Built in Godot. "Thanks to your support, we've been able to grow the team" (2026-11-08).
- **When:** devblogs from April 2026, a playtest in May, a demo for Steam Next Fest in June, **Early Access on 2026-08-24** at $14.99, 1.0 planned for **2027-02-01**. Steam Deck compatible, full controller support, 11 languages.
- **What:** "Arena combat meets mercenary club management." A medieval fantasy world of mercenary clubs (orcs, goblins, minotaurs, mages, a luchador) playing seasons of leagues and cups. Pixel-art fighters in a top-down arena; the management screens are dark panels with gold trim, tabbed Overview · Matches · Roster · Club · Market · Intel.
- **How much:** 60+ classes, 100+ named champions, about 800 abilities (720 in the Codex on 2026-10-19), 150+ relics, six divisions plus an Elite league, a dozen cup and event formats, asynchronous PvP, late-game PvE.
- **How it's received:** Very Positive, 94% of 1,977 reviews (92% of the last 30 days' 260). Reviewers call it "FM flavored Gladiator Management", "a bizarre combination of football manager, idle champions and auto chess", "WoW arena, Gladiator guild manager, and some of the better auto battlers".

The developer's own pitch (Devblog #1): three things he loves, "direct action gameplay, long-term management progression, sports style tournaments."

## 2. A fight

- **Real time, top-down, 1v1 up to 8v8.** League matches are 5v5; an 8v8 Secondary League; cups of 2v2, 3v3 and 4v4; a free-for-all of four teams of three (Chaos Thunder); a 1v1 sudden death after 60 seconds. Fighters move, dash, aim skillshots, block, dodge; the screenshots show spell effects, blood, a kill feed in the corner and "DOUBLE KILL".
- **Rounds.** A match is played in rounds; between rounds both sides can change tactics, and the AI "adapts between rounds". Rival clubs "scout your previous lineup and adapt their tactics" (0.80.1).
- **Two ways to play it.** **Control**: you pilot one fighter, the captain, with abilities on keys, and can switch who you pilot. **Autobattle**: you watch, and the captain gets an AI boost instead ("Autobattle Captain bonuses now scale from 40% on Relaxed to 5% on Infernus and never affect PvP", 0.36.1). The rest of the team always follows its tactics. In battle you can open a **tactical pause**, swap among four saved tactic sets on F1–F4, and show each ally's current order under their health bar.
- **After a fight.** A **Death Summary** ("exactly what damaged and killed you"), an **Impact** score per fighter (damage, healing, shields, kills against the battle's average, a penalty for friendly fire), MVPs, Player of the Week in the news, instant replays and a Matches tab of replays (0.95.1).
- **Nobody dies.** Losing costs points, gold and renown; the cost to people is Form and injuries (section 5). Resurrection skills exist, with diminishing returns within a fight. Death is a sprite animation, with "a rare death spin" on overkill.

## 3. Tactics: what the player actually sets

This is the system players praise most and the one most like what the owner wants, so in detail.

**Layer 1, personality.** Every fighter is born with one of 11 personalities, an "AI profile": Berserkers "aggressively dive into the fray and rarely disengage", Tacticians "wait for the right moment", Cautious fighters "prioritize survival and distance"; also Reckless, Duelist, Nervous and others. Each sets default tactics (Reckless defaults friendly fire to "They'll dodge", Cautious to "Avoid"), carries a **base mistake chance** (shown on tap since 2026-09-21) and, since September, a small combat passive. A personality can be changed with Development Tomes. Tendencies are shown on the market card ("Composed · Map-aware · High Threat").

**Layer 2, the tactics panel ("directives").** Per fighter, and "specific tactic setting always will have priority over personality." Twelve options, all visible (2026-09-21), gathered from the patch notes:
- **Position** in a formation (rear, middle, front; a 3×3 grid on the roster screen), saved formations (up to 10), formation tightness, and **Follow / Behind** a named ally.
- **Preferred range** for ranged fighters.
- **Target priority** (weakest, healers, backline, melee DPS and so on), and since 2026-11-28 **focus one named enemy** from round 2.
- **Aggression and commitment** (how readily they disengage).
- **Opening move** and its duration (1–5 s) for the start of a round.
- **AoE efficiency** (fire area spells naturally, or only into 2 or 3+ enemies) and **minimum allies** for area support.
- **Friendly fire**: Natural, Avoid, Calculated, "They'll dodge" ("the fan-favorite").
- **Healing**: heal below a threshold, a specific teammate first.

**Layer 3, advanced tactics per skill** (from 2026-10): each equipped ability has a **priority** (Low / Normal / High), a **timing** ("Open with it", "Save it", "Emergency only"), a **role** (combo starter or finisher only), its own AoE and friendly-fire setting, and for chargeable skills a charge time. Relic-granted skills appear there too.

**How it grew.** Tactics were in from the start (Devblog #3); "change tactics mid fight" was the most requested feature of the playtest (May); a new panel in July; most of the per-skill options came between August and December, most of them asked for by players. A "legacy" simple panel is kept as an option. Three patches in a row (0.95.1) were spent on "AI is now better and respecting their tactics and specifically the Target Priority" and "tweaks to ability and order scores to make Tactics feel more rewarding."

**What players say about it.** The praise is that the outcome depends on what you set: "You can change the entire match with a tweak of your teams AI"; "your frontline can immediately rush over to intercept an opponent who is after your healer, your mage can save up their damage nukes for the moment another teammate stuns an opponent." The complaints are that you can't tell whether it worked: "you can't be sure they are working or not as the combat is fast and chaotic ... So you change them and done"; "regardless of how you set them up your party will not focus target"; "a single tank will draw all of their attention while my team gets nuked." One reviewer felt the live F1–F4 swaps "undermine the pre-match tactics, which themselves override mercs' personalities."

## 4. A fighter

- **Four stats:** HP, attack (Power), defence, speed. Partly random at each level; **every 3 levels the player picks one stat to raise** from four offered rolls (the screenshot shows Vitality +22, Might +15, Endurance +11, Agility +5), rerollable for gold.
- **Abilities:** each class has a pool of about 9–15 skills (common, rare, legendary). **Every 4 levels the player picks one of 2–3** offered ("Choose a skill": Whirlwind, a T1 common, or Bloodrage, a T3 rare; Later or Reroll). From level 20, **ability evolutions** ("Choose your upgrade": Fulminating Strike II→III, cooldown 7.4 s→6.7 s, damage 27→29). Respec costs gold.
- **Growth style:** balanced, good or excellent growth on one stat (rarely two or three), hidden until scouted. "Shiny" variants (about 5 in 5,000) have better growth and an aura.
- **Champions:** 100+ named fighters with fixed cross-class kits (Lady Osurac, ice and shaman; Chuki the King, a goblin whose dance taunts everyone nearby); bought at auction or they approach you. Since 0.82.1 any fighter can **Ascend to Champion** and learn other classes' skills; since 0.90.1 you can **create your own champion** and share it on the Steam Workshop. **Rebirth** resets a fighter for better growth.
- **Their record:** lifetime combat (battles, kills, deaths, K/D, damage, healing, MVPs), season stats, Impact, **Last Matches** on the market card (0.95.1), a market value and a **Performance score**. Fighters who reach **Division Star** or **Superstar** get a sponsor, and since 0.94.3 the player picks the deal: gold weekly, renown, or training (+4%/+7% HP, Power and Defence).
- **Wear and tear:** **Form** (stamina across matches; lost each match, restored with rest, the Medical Bay or gold; full between seasons), **injuries** with a per-fighter injury chance, and a "Prone" tag. **Retirement** is optional (off by default): veterans announce their final season and their record stays.
- **Equipment:** two relic slots; common, rare and legendary relics with rolled values; one copy of each rare or better per fighter.

### 4a. Stats, growth and money in detail (a player's beginner guide)

Added 2026-12-10 from the transcript of a YouTube beginner's guide (stats and economy) the owner pasted; undated, recorded around the end of the creator's first season, so early Early Access. The creator warns that the numbers change often. Where it disagrees with the section above, it is one player's reading of the screens, not the patch notes.

- **Rolled base stats.** Each class shows a min–max range per stat; a new fighter rolls inside it. The average of the two ends is the fighter's base stat, and **every level from 1 to 20 adds a random percentage of that base stat**. A good roll compounds through level 20.
- **HP** is the only linear stat; power, defence and speed all have diminishing returns.
- **Defence** cuts damage taken, cuts crowd control (stun and knockdown, treated alike; not fear), and raises the shields a fighter *makes* (not those received): a matriarch near 300 defence makes over twice her normal shield.
- **Power** multiplies all damage and healing: 200 power is ×2, 300 about ×2.68; a soft cap at 600, past which scaling is only 40% effective (added the day of the video).
- **Speed** gives movement and cooldown reduction, measured against the class's own base speed: linear to 150% of base for movement, then 30% effective, so fast classes stay faster on the same number. Cooldown reduction from speed caps at 35% (about 20× base speed, in practice out of reach); 1.5× base gives about 17.5%. Relics and masteries give cooldown reduction in their own buckets with their own limits, so a spread beats stacking speed.
- **Growth style** is a plain multiplier on stat growth: excellent ×1.6, good ×1.3, **balanced ×1.0** (the creator: a bad roll, "anyone that you buy with this is going to eventually get sold").
- **Stamina is fixed for life** (rolled at creation, never grows; max MP does grow). It decides how long a melee fighter can chain fast auto-attacks after their cooldowns, so a high base stamina is one of the first things to look for.
- **Flat attribute bonuses** at set levels (the "pick one stat of four" in section 4): each shows an average and the actual roll, with a wide spread and a small chance of a **legendary** roll at about double. Rerolling costs 1,500 gold and can roll lower; a late-game luxury.
- **Skills:** specialisations at **levels 20 and 50**, so only two of four skills get one (an altered version of the skill); skill level-ups besides, with all but one skill maxed by level 100, so early picks should help now.
- **After level 20** each level adds about 0.375% of the level-20 value to HP, power and defence, and very little speed, so speed taken early is worth more in the long run.
- **Money from growth:** buy low-level fighters and raise them to level 10 (they then have all their skills, the biggest jump in value), then list them on the market just over their value; they sell within the week. Quick sale to the Union is for when cash or a roster slot is needed now. A **P** on a price means overpriced, an **F** about fair; listings show interest and who is selling (the Union or a named rival).
- **Where XP comes from:** the **Time Chamber** adds 5% to match XP per level. The **Barracks** training slot gives a fighter the squad's average match XP each week, even weeks without a match. The **Academy** holds three fighters who get more than the bench. The **bench** (anyone unassigned) gets up to 40% of the average match XP with a full Barracks, so a full roster slowly gains value; keep a slot or two free for a good fighter on the market before a rival takes them.
- **Trading with rivals:** search every rival roster by name, offer gold or a swap (offer what they need: a team short of a healer takes a healer), see the acceptance odds, and expect a counter-offer that shows what they'd take. Low odds sometimes still get accepted.
- **Injury chance** (low, medium, high) and Form loss can be switched off (injuries always on in Infernus); both change a fighter's market value.

### 4b. A first season, as one player ran it

Added 2026-12-10 from the transcript of a YouTube playthrough of a whole first season (about an hour), which the owner pasted. It is undated, recorded within days of the luchador class arriving. The creator watched every fight on autobattle and used one fighter per class. Read it as one run, not as the rules.

- **The start:** pick three starting fighters by rerolling classes, then name the club and roll a crest. A preseason exhibition shows what the three can do and gives nothing. An opening chest gives gold, renown and a Union recruit. The Codex lists every skill each class can roll.
- **Buying:** sort the market by power (the creator: "one of the most important stats"). Before buying, **assess** a fighter for 250 gold: each stat is graded against the class average (power 204 against an average of 167), and there is a **growth potential** letter (S to D). A good stat with a D in potential is a trap.
- **Training:** the bench always gets some XP, but focused training develops fighters faster. In this video the Barracks gives training and the Time Chamber gives Academy slots (the guide in 4a gives the Time Chamber +5% match XP per level instead; the game changes often). An Academy match is a friendly for the second team.
- **A league fixture:** two rounds against each team. Winning both gives 2 points, one each is a draw for 1, losing both gives 0. **Between rounds the AI adapts** ("if they notice that you have a carry ... they're going to make sure that they dive him"), and the player can change tactics too. F1 to F4 give live orders during a fight (hold, attack, stay back). In the cup, "stay back for the opener, then attack" won a final the creator expected to lose.
- **After a fight:** an Impact score names the MVP, and a damage breakdown shows which ability did the most.
- **Levelling:** every level-up rolls stats (8 to 25 a stat in this run; a maximum roll is a moment). Skill levels offer a pick of skills, some of them rare or legendary ("two legendary rolls back to back. Insane"). A fighter has two basic class skills, a class mechanic (the luchador's crowd meter fills toward Showtime) and **four rolled skills**. Once all four are unlocked, set levels upgrade them, and at **level 20 each skill specialises one of two ways**. Champions mix skills from several classes.
- **Wear:** "having them go into too many fights decreases their form", so the creator kept a team A and a team B and rested players before the 8v8 matches and cups. A rival's champion was seen at zero form, "they've been putting that guy through every fight". Injuries take fighters out of finals, and a cleric's resurrection or revive changed fights.
- **Captain** gives a stat boost to whoever wears it.
- **Relics** are mostly trade-offs (+22% max HP but −17% speed and power; +17% power but 18% more damage taken). Their main use was money: the creator sold most of them, and a legendary was worth 45,000 to 56,000 gold.
- **A calendar of side events across the season:** 4v4 special events (free entries come up); the **Draft Cup** (pay to enter, draft in turns from a shared pool while rivals take the best, and winning lets you keep one drafted fighter or take a chest; the creator won and kept a railcaster who became a starter); Tournament Centres from week 8 (XP only, the creator said); the 8v8 league from about week 4 (good income); **champion auctions** (week 17 in this run; no rival bid, so the creator bought two champions for about 16,800 each) and a champion's **private approach** (11,000 to join); the **Iron Gate**, a five-wave dungeon with bosses on waves 3 and 5 and a relic for getting far.
- **The living market:** rivals make (lowball) offers for your fighters each week. A fighter you sold turns up on a rival team, and one rival had bought your old relic and put it on a champion ("you sell a player and you face him at some point").
- **The season's end:** the Champions Cup brings in teams from other divisions with a higher average level. Then comes an **All-Star match** of the season's best from every club (you may control one nominee), awards (MVP, best damage, top fragger, best support, "best punching bag"), a **roster review**, and a season summary of objectives met, competitions won and promotion. Promotion to Division III came with "recommended level 28". From season 2 there are **season modifiers** (control lasts 30% longer; blood magic) and a new champion auction.
- **What carried the run:** a few strong rolls (two legendary skills early; a halberdier bought cheap who became the MVP), three champions bought with saved and sold gold, and reading the opponent before each round. The 15–1–0 league record was set before the champions arrived.

## 5. The club

- **The season:** 30 weeks. A league all season; a randomised Mid-Season Cup (later replaced by the 8v8 league); the Chaos Thunder Cup; an All-Star match of the ten best; the **Champions Cup** for the top eight. Plus a Tournament Center (class 1v1s, a newbie 3v3, Champion-only 1v1s), the **Draft Cup** (draft from a shared pool in turn, play an eight-team bracket, keep one drafted fighter if you win), **Blind Squads** (three squads, best of three, hidden lineups).
- **The pyramid:** you start in Division IV; **six divisions** of about 20 clubs each (Devblog #4: "20 teams competing"), top four go up; above Division I the **Elite League** (0.94.2): 12 clubs (10 permanent dynasties, 2 guests), the crest gets a silver star while you're there and a gold star forever once you win it. Handcrafted named clubs with leaders and backstories (the Binary Orcs under Ug Shatup; the Order of Innervision) are spread by strength; the bottom clubs **disband** at season's end, their fighters go to the market and new clubs appear. **Dynasties are capped at 1.10× your club's power** "so the Elite stays hard without becoming a wall" and scale down if you're weaker.
- **A living league (0.95.1):** "Until now, the matches you didn't play were basically decided on paper ... Now every match in your league is actually fought in the background, with real fighters and real abilities. So when a rival climbs the table or a fighter racks up kills ... it really happened." Any of them can be watched; rivals' highlights are clips.
- **The market:** recruits from the Mercenary Union (level 1–2), veterans listed by rival clubs, offers for any fighter (gold, swap or both; you can search every division's rosters), auctions for champions, **loans** in and out, rivals' interest and what classes they're looking for. A **Scouting Office** (four upgrades, 2,000–35,000 gold) reveals hidden growth and potential and gives a market value; a weekly scout of one class. High-level signings cost renown.
- **Facilities and staff:** Training Hall (passive XP; a service that adds one ability), Medical Bay (less Form loss, cheaper healing), Club House (up to five staff slots), a Treasure Vault, the **Time Chamber** (pay gold to train a low-level fighter up, respec, change personality). **Staff** (0.60.1): Medic, Scout, Trainer, Captain Teacher, Treasure Hunter, Legendary Expert, Shiny Catcher, each with a quality roll and specialisations. "Many players ignored staff because the bonuses were small and invisible. Staff now gives more, and shows you exactly what it did" (0.94.3): a This Season panel, an end-of-season staff report, news items crediting the staff member, and a **bad-luck guarantee** counter ("Base odds are unchanged; this only cuts off the worst streaks").
- **The Academy:** a youth team of up to five low-level fighters (later a 3v3 league) in a simulated league of academies, 75% XP, any fighter movable to the first team at any time; it earns **Development Tomes** to lift a low-level fighter toward the squad's average.
- **Money:** **gold** (match income, chests, sales, sponsors) and **renown** (permanent class unlocks, rerolls, high-level signings, events). Several patches raised gold income after players found the early game starved.
- **Seasons that differ:** **Season Modifiers** (0.61.1): each season rolls 2 (Relaxed, Normal) to 4 (Infernus) rules from a pool of 40 that change combat, XP, gold, the market, loans, Form or which classes can be used; never in PvP or the Hall of Legends; can be switched off.
- **Difficulty:** Relaxed, Normal, Hard, Infernus. **Infernus Threat** grows with the seasons (at 50%: rivals +10% HP, +20% damage, +10% defence and speed, better aim and coordination; the cap later raised to 150%); the developer is moving from stat bonuses to smarter AI ("we're starting to reduce the bonus stats rival teams receive"). Difficulty can be changed mid-campaign; Form can be switched off on any difficulty.
- **Pacing:** since 0.94.2, club features unlock over the first weeks and seasons, each shown locked with the week it opens. Since 0.94.4, **Ironman** (one save slot, no reloads, quitting mid-battle counts).

## 6. The other modes

- **Challenge Tower** (asynchronous PvP): submit your roster; other players' AI teams attack it and you attack theirs; Ranked (Elo, seasons with resets) and Unranked; stats normalised (no Shiny bonuses, one Champion). Exhibition matches give no campaign progress.
- **Hall of Legends:** handcrafted late-game PvE challenges for teams of eight, ranked on global leaderboards by speed and casualties; Tier II against level-100 rivals.
- **Defend the Iron Gate:** a co-op wave-defence dungeon with bosses. **Titan Hunt:** five random bosses with random modifiers, one try each. **Champion Hunt.**
- **Co-op:** a second to fourth player pilots another fighter on the same team (local or Remote Play Together); there is no league of several human clubs.

## 7. How players received it

Themes counted across the 407 reviews (a review can count in several):

| Theme | Positive (373) | Negative (34) |
| --- | --- | --- |
| Autobattle, watching the AI fight | 75 | 4 |
| Addictive, lost hours | 50 | 1 |
| The developer's pace and replies | 42 | 3 |
| Gladiator management | 33 | 1 |
| Tactics | 31 | 7 |
| Football Manager, FIFA | 21 | 1 |
| Piloting one fighter | 21 | 3 |
| Too hard, outlevelled | 16 | 7 |
| UI and menus | 15 | 10 |
| Made with AI ("vibe coded", "Claude", "slop") | 2 | 9 |

**What keeps people:**
- **Watching their build work.** "Spending the time to build and carefully respec a fighter only to see it demolish in the arena is a very very rare and gratuitous feeling." "This game has been running for 8 hours straight in my 2nd monitor."
- **Fighters gathering a history.** "You start out mostly looking at classes and stats, but eventually everyone starts having a bit of a history. I've had fighters I was ready to sell turn things around after tweaking their tactics, prospects I've slowly built up until they were ready for the main team, and a Orc Warrior I got from a Draft Cup win who ended up becoming one of my best." Combinations become a team identity: "before long your team has its own way of fighting."
- **The market as a dilemma.** "You get offered 3x the value, but then you lose a goated unit and you might never get one like it again."
- **Playing by the same rules.** "It feels you're playing by the same rules as everyone else (even if you probably aren't)."
- **Starting from nothing.** "You start off broke with weak fighters and bad infrastructure. Overtime everything slowly gets better."

**What loses them:**
- **Too much, too thin.** The sharpest negatives: "wide as an ocean, deep as a puddle"; "mechanics that are weirdly indepth/developed for how much impact they have ... I find myself picking through mountains of content to see what actually matters"; "there are about 20 game modes ... all of them minus the main one feels like the dev one shot them"; "it suffers from trying to be too many things ... not having a focussed vision." A long positive review answers: "READ ... you can't just jump in, *click click click* mindlessly."
- **Made with AI, and it shows.** 9 of the 34 negatives say the game is AI-built ("vibe coded"; ability text in "claudespeak"; humour like "dad jokes even more tame and sanitized"); some of them say the core loop is good despite it. What they point at is unedited text, cluttered and inconsistent UI and too many half-finished modes, not the code.
- **The UI.** "A billion different buttons on screen"; menus that are "80% of the gameplay" but hard to learn; and a 389-hour player turned negative when a reorganisation moved the formation button: "you are ruining people's habit."
- **Patches that change a run under you.** Several patches a day with no beta branch: "I feel like I'm playing a different game every four days"; a strategy built on Friday "simply aren't viable anymore" the next Friday.
- **Difficulty that feels rigged.** Early: rivals five levels up ("loss simulator"). Mid: "while my best fighters are constantly battered, exhausted, or recovering from injuries ... rival AI clubs somehow always have their star lineups fully rested" (the developer later found and fixed a bug making rivals less likely to be injured). Late, the opposite: undefeated seasons, unlimited money after two or three seasons, "once you hit division 1 there's pretty much nothing else to do."
- **Management that's only buttons.** "There is not much to manage in a management game ... Training is just passive experience"; "At this point, I don't have anything but press 'next match' and see the rewards."
- **No end.** A long Korean review asks for a 10–15 season campaign ending in a PvP team made of the five you raised; others ask for leaderboards of fewest seasons to win Division I.
- **Personalities that are just bad.** "Everybody discarding anyone's that has cautious or nervous trait" (asks for risk and reward instead).

**Form, a split.** The Form and stamina system arrived two days after launch and "opinions have been quite divided"; the developer liked it ("encourages squad rotation") but made it optional the next day.

**The developer.** Praised everywhere for speed and listening ("dev immediately answer your questions"); one review turned negative over a sharp reply to critics.

## 8. Where Syndicate Manager stands

| | Eslabong | Syndicate Manager |
| --- | --- | --- |
| The fight | Real time, rounds, 1v1 to 8v8; pilot one or autobattle | Rounds with every threat shown before it rolls ("what was shown is what is rolled", `core/fight.js previewRound`); watch live or hands-off |
| The player's lever | Personality as default, a 12-option tactics panel, per-skill priority and timing, live F1–F4 swaps | Duties and orders (attack, protect, support, hold, push, withdraw; `drafts/SPEC-battle-orders.md` section 12) with crew-made defaults, the Orders fold on the plan, `editOrder` between rounds on the round screen (`ui/fightscreen.js`), the risk level, the approach, call-ins and dilemmas |
| Seeing why | Orders under health bars, Death Summary, Impact, replays | Each action names its order in the preview; the report's people page and tally (`core/report.js`); the feed |
| Death | None; Form and injuries | Possible, only after a risk the player took and was shown |
| Growth | Pick 1 of 4 stat rolls every 3 levels; 1 of 2–3 skills every 4; evolutions at 20 | Stats grow from what a runner does (`development.js`), skills at a level-up, earned traits, specialisations gated on jobs done (the Stringer) |
| Personality | 11 AI profiles that steer the fight, with a mistake chance | Traits (born and earned), mostly outside the fight |
| A fighter's record | Lifetime stats, Last Matches on the market card, Impact, Division Star | The Career tab, the report's badges and standout, the Book's grades |
| The world | Six divisions plus Elite, disbanding clubs, a league fought in the background | The other tongs with their own seasons (`docs/RIVAL-TONGS.md`), the city pyramid proposal (`drafts/PROPOSAL-city-pyramid.md`) |
| Format variety | Cups, Draft, Blind Squads, bosses, season modifiers | 77 jobs over several fight types (hack, extract, yard, raid, post), wave recipes, side tasks, expeditions, posts |
| Platform | Windows, mouse and keys, controller | Phone first, text first, touch only |

## 9. What to take, ranked

**Owner, 2026-12-09, after reading this:** Eslabong's fights are "summed fights in the arena where they can see their guys fighting with their attacks abilities"; our answer is weapon and ability variation on the stage (the bow, the rifle and the sniper, a shotgun, a close-combat monk style), with swarms of paper enemies as where the differences show. That is the lead lesson, ahead of point 1 below: what holds Eslabong's players is watching their own build fight its own way ("Spending the time to build and carefully respec a fighter only to see it demolish in the arena"), and the tactics panel is only one way to get there. The plan: `drafts/PROPOSAL-weapon-types.md`.


1. **Show the player what their orders did.** Eslabong's most praised system is also the one players most often can't read: real time hides whether a tactic was followed. Our rounds already name each action's order before it rolls, which is the thing their players keep asking for. The gap to close is afterwards: a line in the report or at the round's end saying when an order changed the result (the runner on protect took the shot meant for the technician; the hold kept the door), and the planning read saying what a changed order does to the odds. That is our answer to "fully programmable" without twelve options on a phone.
2. **Personality as the default order, with the player's override on top.** Their layering (a fighter's nature sets how they fight; the player's directive wins) is cheap to read and gives fighters character in a fight. Our traits could set a runner's default leaning in a fight (a hothead closes in, a careful one holds cover), with the order on the board always winning. Their warning: a trait that is simply worse gets everyone discarded; make each one a trade.
3. **Width is the risk, not depth.** The negative reviews describe what a fast, AI-assisted project with many systems looks like from outside: a thin mode for every idea, unedited text, buttons everywhere. Syndicate Manager has the same shape (77 jobs, expeditions, posts, side tasks, rivals, a league to come). What their critics ask for is fewer things finished, text that sounds written, and screens that stay where they were. `WRITING_GUIDE.md` and the owner's wording rules are already our guard on text; the same test ("does this change a decision the player makes?") is worth asking of each new mode before it's built.
4. **Make supporting systems say what they did.** Staff were ignored until they reported their effect; the fix was a season panel, credited news items and a guaranteed counter against bad streaks. Our trips and posts saying who grew (2026-12-04) is the same move; Joss, training focus, posts and gear could each say what they did in the week's summary.
5. **Opponents must visibly play by the same rules.** The worst-received thing in their reviews is rivals who seem rested, healthy and outlevelling while the player's fighters are worn down. Their fix was a league fought in the background with real fights, watchable. For us: the rival tongs' wins and losses should come from the same jobs and odds ours do, and the player should be able to see one (a rival's job told as a short report).
6. **A ceiling that keeps pace, and somewhere to aim.** Elite dynasties capped at 1.1× the player's power; a crest star while there and a gold one forever after the title; difficulty bonuses moving from stats to smarter opponents. With Dungeons & Dynasties and our own pyramid sim, this is the third source for "something above to aim at, scaled to you" (`drafts/PROPOSAL-city-pyramid.md`).
7. **Choices at growth moments.** Picking one of two or three skills, or one of four rolled stat raises, is a small decision the player looks forward to. We have skills to learn at a level-up; a stat pick or a choice between two earned traits at milestones would be the same pleasure.
8. **Short-format variety inside an endless loop.** Their most loved event is the Draft Cup (a fresh pool, a short bracket, keep one fighter if you win); season modifiers make a season different. For us, a week's special job with a constraint (three runners only, no guns, borrowed people) or a city-wide rule for a month would do the same.
9. **Keep a run stable.** Many players' trust broke when patches changed their run mid-season. For us that means migrations that keep a save's meaning, and balance changes that land at a week or season boundary rather than mid-job.

Not to take: piloting one fighter in real time (it breaks "what was shown is what is rolled" and doesn't suit a phone); live tactic hotkeys; asynchronous PvP (needs a server); a death-free world (our stakes are the point).

## 10. Open checks

- Play the demo on a Windows machine: the tactics panel's layout and wording, how a first season feels, how much the screens explain.
- The Discord and the in-game Codex for the full personality and tactic lists (gathered here from patch notes, so some may be missing or renamed).
- Reviews in other languages (Korean and Chinese players are active in PvP).
- Whether the "living league" change answered the "rigged rivals" complaint (reviews after 2026-12-07).

## Sources

- [eslabong.com](https://eslabong.com/) (press page: overview, features, fact sheet, screenshots)
- [Eslabong on Steam](https://store.steampowered.com/app/4560660/Eslabong/) (store page, Early Access FAQ; read through Steam's app details)
- [Steam news](https://store.steampowered.com/news/app/4560660) (146 posts, 2026-04-25 to 12-08, through Steam's events feed), most used: Devblog #2 (how it works), Devblog #3 (the mercenaries), Devblog #4 (teams and leaders), 0.82.1 (Ascend, advanced tactics), 0.94.2–0.94.4 (Elite League, staff, Ironman), 0.95.1 (replays, the living league)
- [Steam reviews](https://steamcommunity.com/app/4560660/reviews/?browsefilter=toprated&filterLanguage=english) (407 English reviews, most helpful first)
- A YouTube beginner's guide to stats and economy (transcript pasted by the owner, 2026-12-10; section 4a)
- A YouTube playthrough of a first season (transcript pasted by the owner, 2026-12-10; section 4b)
