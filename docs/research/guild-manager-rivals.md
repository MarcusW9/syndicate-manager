# Guild-manager rivals: how they line up against Syndicate Manager

Started 2026-11-28. A deep look at the games closest to ours, put side by side with what we have built, to see what to take, what they confirm, and how they change our thinking. The owner found all of these in one week; the wider survey (KoDP, Majesty, Fallout Shelter, Battle Brothers and others) is in `management-games-comparators.md`, and Guild Management Simulator's patch notes are its section 5.

Nothing here is decided. The proposals in section 6 each need the owner's call and a design-log row before any build.

## 0. Sources and how sure we are

| Game | Maker | Where | How we know it | Confidence |
| --- | --- | --- | --- | --- |
| **Dungeons & Dynasties** (D&D below) | Bretticus82, solo | Steam Early Access (app 5101960); itch.io (HTML5, Windows, Linux; v3.07 beta; rated 4.7) | **Played** 2026-11-28 in the itch.io browser build: founded a guild, read every main screen, ran one delve from party to report. **Played again** 2026-11-29 (section 1.14): a guild under the Fog, a delve pushed into a death, eight years under Simulate Year, the game at phone width. Plus the itch description, ten Steam reviews and an AI-written summary of a YouTube playthrough (both shared by the owner); the developer's devlog (third and fourth passes, sections 1.11, 1.12); 183 Steam reviews and the itch forum (section 1.13) | High for what we played and for what players say; medium for the devlog (the developer's own account); the summary's claims are marked as such |
| **Fantasy Guild Manager (Arcdrake)** | Arcdrake Studios | Free browser game (fantasy-guild-manager.com) | **Played** the first contract; the later systems read from its game code | High for the opening; medium for the rest |
| **Fantasy Guild Manager (Auroso)** | Auroso Games | Steam, out 2027-03-05 (app 5335950) | Store page text and a 7-second clip of the contract screen | Medium: what the developer says it does |
| **Guild Management Simulator** | solo | Steam Early Access (app 5009000) | Patch notes 0.7.4 to 0.8.5 (`management-games-comparators.md` section 5) | Medium |
| Gargadusa's Tower, Guildmaster Simulator | | Steam | Named by reviewers and a Reddit thread; not looked at | Low |

**Not seen yet** (would need another session to check):
- **Dungeons & Dynasties:** a death; the Fog (a founding term, not in Settings; we founded on the usual terms); a war, a cup match and the Crucible; a whole season. **Played in a second pass (2026-11-28):** every screen in the rail (section 1.8) and a league Trial against a rival guild (section 1.9). **Read from the developer's notes (third pass, 2026-11-28):** the Fog, deaths and the lost, stress, bonds, grudges, vows, retirement, the market and oaths, debt, the Chronicle (section 1.11); the remaining devlog posts, 183 Steam reviews and all 90 forum threads (fourth pass, 2026-11-29: sections 1.12, 1.13). **Played in a fifth pass (2026-11-29):** a death from warning to memorial, eight years under Simulate Year, the Fog, oaths, retirement into staff, phone width (section 1.14); still unseen in play, and the full list of what is left, in section 9.
- **Fantasy Guild Manager (Arcdrake):** everything past the first contract (Atlas, City and Chronicle were locked); the systems listed are from its code, not seen working.
- **Fantasy Guild Manager (Auroso):** not out until 2027-03-05; only its store page and one clip.

Screenshots of what we played: `img/2026-11-28-guild-managers/` (D&D `dd-01` to `dd-07`: dashboard, delve and party, a fight, between rooms, a trap roll, the boss, the delve report; `dd-08` to `dd-17`: Staff, a roster card, Training, the Market, the Guild Hall, the Calendar, the league table, a rival guild, the Hometown, the Tavern; `dd-18` to `dd-21`: the Trial's last chance, the rival in the last room, the guild fight, the result; `dd-22`: the owner's capture of a fight in the Steam build (section 1.10); `dd-23` to `dd-31`: the deadly-delve confirm, a trap roll under the Fog, the party wounded between rooms, the death card, the defeat report, the memorial card, Simulate Year's warning, the year in review, the game at 390px (section 1.14); Arcdrake's party screen; Auroso's contract).

## 1. Dungeons & Dynasties, played

"Football Manager, but every match is a dungeon and your players can die in it." It is the closest game to ours: the same loop of choosing people, sending them into a run of rooms, watching fights play out and reading a report, and the same promise that the story comes from the people.

### 1.1 Founding

- **A nine-page charter:** name and a heraldic crest built from parts (shape, field, metal, pattern, charge; titles won in any save unlock more charges), starting division, treasury (a Lean treasury is marked HARD), patron or none, the guildmaster's background (Veteran Delver), the hometown, house rules. "First time? Found with the usual terms" skips to the signing. You press a wax seal to sign.
- **A draft of founders:** nine delvers offered as Tank, DPS and Healer, each with a rating (37 to 65) and stars (★★ to ★★★, half stars shown as ✬). "Each carries a Vow, a Conviction and a Flaw, which won't always agree." The wage bill is shown against the treasury as you pick (157g every 6 days against 300g).
- **A narrated intro** of the realm ("Once, there was a king...") over a map of seven lands.

### 1.2 The hub

- **The top bar:** gold, a second currency, counts (delvers, beds, staff), the day ("Day 1 · Greentide · Year 1") and **Continue**. Continue moves one day; on a Trial day it takes you to the dungeon. Beside it: **Skip to Trial** (jump to the next league match) and **Simulate Year**.
- **The Dashboard:** renown and its word (Unknown), the hall (Backwater Shack, 9/9 beds), Stature, the patron's mood, a first goal ("reach 30 renown"), advisor notes that link to the screen that fixes them ("Treasury running low. At -144g every 6 days you will soon be in debt, and then rivals bid for your delvers and the unhappiest may ask to be put on the Market... Delves ▸"), the next Trial with its opponent, the next Open and the Wars ("Up to 4 can march"), the division table (1/12, "top 3 go up · bottom 3 fold"), **the Day Book** (a feed filtered by Runs, Training, Money, Bonds, Hall, Patron: "Erevan Stillwater loses six days' wages at dice, and laughs it off."), Roster Watch, empty council seats and training benches.
- **Twenty screens in a left rail:** Dashboard, Roster, Training, Armoury, Delves, Guild, Guild Hall, Staff, Finances, Calendar, Tavern, Quest Board, Delver Market, Hometown, Realm, Leagues, Rival Guilds, Legacy, plus How to Play and a Compendium. A 15-step tour on the first day.

### 1.3 Choosing work

- **The Trial card** (league match): the dungeon, the opponent, days until it, rooms, and a scouting read of the rival: **"How they fight: They pace themselves. Their delvers burn slower, so they are still fresh in the last room when everyone else is spent. Beat them early or not at all."** Their side (Tank ×1 · DPS ×1 · Healer ×2) and named delvers. **"What they know: They have scried Norg the Stonefisted, your strongest. If you field Norg, they know their guard and will be ready for it."** "Scry them before you pick your side."
- **Delves between Trials** for coin, grouped by danger (Routine, Modest, Taxing): rooms, reward, days away, the wages paid while they are out, days until it closes. A delve below your standing pays 12% less coin; "experience and loot are never cut".
- **The Scrying Pool** for the chosen delve: the party's HP and DPS ("kit counted"), the scried path as room types (Fight, Loot, Fight, ?, ?), the foes scried, and the read: **"Favourable 82–98% to clear · A death is unlikely · Scrying clarity: fair"**. The range narrows with better scrying.

### 1.4 Forming the party

- **Saved squads:** "Vanguard 4/4", "Second Watch 5/5", each delver tagged with their squad; **Stand-ins: on** (fills a gap from the bench), **Save this party**, **Auto-pick by Strongest**, Clear.
- **Five tabs:** Select, Formation, Gear, Orders, Leader.
  - **A delver card:** role, position (Frontline, Burst, Sustain), rating, squad, class and trait (Guardian · Roadwise), HP, DPS, Ready, and three meters with plain thresholds: **Condition** (wounds and hard delves lower it; unfit below 50), **Stress** (rises each room; at 100 they break; unfit above 72), **Fatigue** (slowest to recover; above 45 they hit and heal less; unfit past 78).
  - **Formation:** fifteen named shapes as front-middle-back counts (Balanced 1-2-1, Shield Wall 2-1-1, Spearhead 1-3-0, Sanctuary 0-0-4, The Wall 4-0-0...), saveable.
  - **Orders:** one per delver, a condition and an action ("Strike into the gap an ally opens", "Use their signature on healers and summoners first, when it is ready"), or "their own orders".
  - **Leader**, and gear.
- **Simulate** and **Simulate to the boss** let you test the party before sending it.
- **A speech before they set out:** "The right speech lifts their damage or their morale; the wrong one costs you." You can skip it ("No speech given").

### 1.5 The delve, room by room

- **Five rooms** (five to eight on others), each with a name and type. The run plays in one sitting when you start it; the delvers are then away for the listed days.
- **Fight rooms:** a parchment map with round tokens (initials), HP bars, a caption for the moment ("Gnoll Witherling fell."), floating move names. Controls: pause, step a round back or forward, speed 0.5× to 4×, "Most hurt first". Under the map, a card per delver: HP, resource, cooldown, **which order fired this round** ("No order fired: their default", "Strike: the moment an ally breaks its guard"), and what they are doing ("Covering Erevan", "Guard open, 2s"). Beside it, **The Account**: a log by round with damage dealt and taken and who fell. "Review the fight" after.
- **Between rooms** (screenshot `dd-04`): **Party Condition** (HP bar, stress, FRESH or WORN per delver), **The Way Ahead** (the next room and its type, "Plunder for the taking", and rooms beyond as "Unknown ground: your scrying network can't see this far"), then **Retreat (bank rewards)**, **Resolve the rest**, **Resolve to the boss**, **Press on**, and **Adjust strategy** ("Change their orders to answer what The Way Ahead shows. Changes apply from the next room.").
- **Forks decided by the crew:** "A fork in the dark. The way splits. The scried path runs on ahead. Off to one side, the glint of coin, and something guarding it. Wynaeth scouts both ways, then takes the coin." The player does not choose; the scout's temperament does.
- **Loot rooms:** a line of story and the gold ("Miners hid their pay here and never came back for it. +47g recovered").
- **Trap rooms** (screenshot `dd-05`): one delver "takes point" on a named stat (Evasion, read as "Shaky"), two others "lend a hand" (+2), "They have seen a room like this before" (+2), **"Reach DC 16: their Evasion (+13) plus a d20 roll of fate."** You click **the bone die** to roll. We rolled a natural 1: "Critical Fumble! It springs at the worst moment, and the party is badly mauled."
- **The boss** (screenshot `dd-06`): a versus card, the boss's type (Brute) and a telegraph in words ("It rears back before it strikes, and the blow lands on everyone in reach."), then **Begin the fight**.

### 1.6 The report

Screenshot `dd-07`. "Dungeon Cleared · 5/5 rooms · 262g · Delve Rating 77 (Commanding)".
- **A headline about a person:** "Wynaeth held the party together down there."
- **A line per delver, judged by their role,** with a grade (STEADY, HEROIC) and one **★ STANDOUT**: "Kept the enemy's attention, soaking 157 damage for the party." "Mended wounds as fast as they opened, 409 health healed." "Judged by each delver's role, and what they are there to do." Then "How their orders played out".
- **The Account:** a table of plain counts "with no grade attached": dealt (and share), targeted, took, healing, wasted, crits, abilities used, kills.
- **Experience and growth:** veterancy +1 each, a line each ("Old hat, this place.", "Veterancy 6, sharper than they set out."), a tag earned (BLOODED).
- **The run log:** each room and fork, CLEARED or FAILED, with the trap's natural 1 written in.

### 1.7 From the itch page, reviews and the video summary (not played)

- **The Fog:** an option where "you never see your delvers' true numbers. Every attribute, rating and star is a range, read for you by your staff. A good Master-at-Arms and Loremaster read closer, and the longer someone serves, the better you know them... a poor reader can be flat wrong."
- **A market:** buying and selling boards, a transfer window, wanderers who weigh rival offers, poaching, protecting your own, loans, a fire sale. **Oaths** for a set number of years; when they run out, people ask for what they are worth now.
- **The league:** 72 guilds in six tiers (Backwater to Mythic Circle), promotion, relegation ("bottom 3 fold"), cups and festivals. **A Trial is a race:** both guilds delve the same dungeon; "if you both reach the last room, you fight there. A win is 3 points. If it looks too hard, you can leave at the boss room and keep a point."
- **People:** a belief, a flaw and a vow each; "the game won't tell you how to help them get there"; 50 traits; scars, virtues, friendships, grudges from what happens; age, retirement, **death in every mode**, a memorial; Ironman; **Cozy Mode** drops the league for commissions.
- **The Chronicle** writes each season; "if it says someone fell in Year 4, they did".
- **Growth** (video summary): training benches (two, more with upgrades) raise current ability; honing for delvers at their ceiling; veterancy unlocks traits ("giant killer", "surefooted"); mentoring.
- **Reviews (ten, nine positive, 4 to 67 hours):** "scratches my spreadsheet management itch", "early Championship Manager", "you can still win without knowing D&D"; one reviewer "has zero interest in doing the actual battles", another wants "more in-depth scouting à la FM"; the one negative (the most voted helpful) calls the interface unintuitive and cluttered, "like every other vibe-coded slop". Solo developer, says they use AI help; "every visual drawn in code".

### 1.8 Every screen in the rail (second pass, 2026-11-28)

Visited on day 3 of a new guild, so lists are short; what each screen holds and the parts that bear on our proposals.

- **Staff (the Guild Council)** (`dd-08`): "4 seats, plus the Envoy's chair (the Archive's clerk sits there until you hire an Envoy). The seats take any mix of Physician, Master-at-Arms, Quartermaster, and Loremaster, and two of the same kind add together. Guild Hall level 1: staff up to Common." Each hire shows a skill (30 to 69), a rarity (Common, Rare), a wage, **what they give in numbers** and which buildings they work, plus a skill-50 unlock, and "would sign to the end of Year 1":
  - Physician: "+15% recovery · −9% death risk"; works the Infirmary and the Stillroom; at 50, Triage Call.
  - Master-at-Arms: "+41% to Train and Hone · +17% growth from delves"; Training Ground, the Academy; Retrain.
  - Quartermaster: "−10.8% upkeep · −12.9% hiring fees"; Armoury, Stillroom, Counting House; Commission.
  - Loremaster: "+34 scrying"; the Stonehouse; at 50, Read the Rival.
  - Envoy: "+7% on what a listed delver fetches"; the Beacon; Open the Books. "The clerk does not haggle over price. An Envoy of your own would."
  - "The Day Book tells you when someone better turns up." No sign here (on day 3) of old delvers becoming staff; **corrected in section 1.11: since Patch 3.03 a retiree can take a Council seat.** The closest is mentoring (Training) and "Speak to them about the road ahead" for Seasoned, Veteran or Twilight delvers (Roster).
- **Roster** (`dd-09`): grouped by squad (Vanguard, Second Watch) with the formation's shape; a table (name, role, form, rating, ability stars). A delver's card: role, life stage (**Prime**, "Still climbing"), race, class, birthplace, ability and potential stars, age, **delving years** ("30 to 80": an elf's working life), veterancy (Roadwise 7), **oath** ("3 more years"), wage. Tabs Fight · Story · Numbers:
  - *Fight:* assigned job and post, "at a glance" ratings, combat figures (health, damage a second, accuracy, evasion), crit/block/reduction "now, attribute limit, kit ceiling", kit, **Right now: morale, condition, stress, fatigue**, loadout, "How they play" (Cool-Headed, Hardy).
  - *Story:* **What the Guild Knows**, hidden attributes in words: Loyalty 8 ("a flight risk, easy to poach"), Consistency 16, Mettle 6 ("fades when it matters most"), Adaptability 13; **Who they are**: Conviction ("Earn the Bread"), Vow ("A Reckoning: a private score to settle with the guild that wronged them"), Flaw ("Never Asks: would rather bleed in silence"); **your own notes**.
  - *Numbers:* about 30 attributes in Combat, Mental, Physical and Role groups, coloured bars.
  - *Career:* "What the guild remembers", **Then and now** (attributes on the day they joined against today).
  - Actions: Talk to them, Reward them, Speak about the road ahead; **Hold them back / Open to offers / To the Market**; "Your plan for them: Develop, Rest, Trade first, Let go"; Release (free), or let go to a rival **only while the coffers are in the red** ("a lifeline for a hard year").
- **Training (the Yard)** (`dd-10`): two benches; per delver **Train** (broad ability toward their stars), **Hone** (their role's attributes; lifts their Job), **Recover**, **Rehearse** (for a cup), **Work in town** (earns about their wage, grows two attributes). Bars for Ability, Job and Veterancy, dark at the ceiling. **Mentors**: a veterancy-5 delver at home teaches others while they train, "builds a bond between them", and can raise a young delver's ceiling. Auto-train for idle delvers.
- **Armoury**: racks, kit, the Forge; a Quartermaster's rack needs a Quartermaster.
- **Guild**: name, home town, stature, place in the pyramid (72nd of 72), a **Ruthless ↔ Honourable** leaning ("your people lean honourable; your deeds have not tipped it yet"), the patron and its confidence and mandate, the guildmaster's background bonus, the money per payday, star delvers, council seats.
- **Guild Hall** (`dd-12`): one project at a time, each with build cost, days and upkeep: Expand the Hall (more beds, rarer staff; needs renown), Infirmary, Training Ground, Tavern Wing, Armoury, **the Stonehouse** ("Each delver of yours who dies leaves a Witness Stone here"; stones improve recruits and the read of delves where people died), the Beacon (wars), the Counting House (a strongbox that pays wages the treasury can't), the Stillroom, the Academy (a yearly intake of young aspirants). An "Overheard" box of lines between delvers; Shared Duty pairs.
- **Finances**: treasury and strongbox, per payday: patron +90g, wages −157g, upkeep −77g, net −144g; a look ahead at what promotion does to wages; "Where the money went", line by line.
- **Calendar** (`dd-13`): 30-day seasons, each day with what it holds: the transfer window ("the Archive's roll sits: a delver can change guilds on this day"), paydays, league rounds every ten days, cup rounds, a card-game festival, a war muster ("glory and graves in equal measure"), a spring tide threatening the town ("word comes 12 days before").
- **Tavern** (`dd-17`): recruits with role, race, class, age, delving years, veterancy, birthplace, a **star range** ("★–★★★★") until scried, "Read their traits (90g)", "leaves in 20d", wage. "Vows and leanings hidden." Also Outings.
- **Quest Board**: side work for delvers not fielded, days away on full wages for about 2 to 2.5 times those wages: Gear Hunt, Sellsword, Bounty ("Two bands took this contract before you... the purse raised each time"), each with risk, how many go, "suits Norg, Ambrose, Erevan".
- **Delver Market** (`dd-11`): Selling (each of ours with worth, "open to offers", "or trade", "keep"), Buying, Wanderers, watched, transfers; "An approach stands for 6 days. A guild that is ignored goes and solves its problem somewhere else." Your strength by role against the league's average.
- **Hometown** (`dd-16`): your town (about 2,100 people) builds its own works and picks one **custom** a year from pairs (Feast Days or Lean Days; Alarm Bell or Quiet Bell); plots, defence against threats like the spring tide; other guilds in the town give toward its wall. Later the steward may offer the guild "a hold of its own".
- **Realm**: the map of seven lands and towns; filters for quests, delves, the Trial, parties away, beasts, war.
- **Leagues** (`dd-14`): six divisions as a pyramid; the table (W-D-L, delve rating, form, top delver, points); "▲ Promotion (top 3) · ▼ Fold (bottom 3): a rival guild that finishes here closes its doors". Fixtures, top delvers, guild stats, realm history.
- **Rival Guilds** (`dd-15`): each guild's master and years, patron, style ("The Old Guard · They hold"), treasury word, **"Against you: Never met"**, friendlies; their roster with public ratings and intel, a scry price and a buyout ("Not for sale"). "Scry a delver to see their temperament before you bid: disloyal delvers come easily, loyal ones turn you down."
- **Legacy**: Honours (league titles, opens, promotions, war honours), **Hall of Legends**, **Chronicle**, Past events. Empty on day 3.
- **How to Play** and **the Compendium** (30 sections from the game's own data, "so it never lies"). The guide's rules of thumb, quoted because they echo ours: "**A few [events] can cost a life, and those always say so on the choice before you pick it. There is always a safer way out**, and it usually costs money." "Withdraw rather than lose a party for three points." "Rotate your delvers, or they start dying."
- **Settings**: difficulty "in the dark" and "of the other guilds", wage and upkeep multipliers (raise only), the Long Year, a battle-board look, **Watch mode** ("A delve moves itself on after the pause you choose, through every step that decides nothing... It always stops for a choice"), screen-reader lines, "Become an Adventurers' Guild" (leave the league). The Fog is not here: it is a founding term.
- **The top bar's Skip to Trial** asks first: "Days pass until your next league Trial, on Day 9. **The skip stops for anything that needs you on the way.**" It stopped on day 7 for the cup draw (a bye: "WE WILL TAKE IT ▸"), then ran on to the Trial.

### 1.9 A league Trial, played (second pass)

- **The card** before the day: opponent, "how they fight" ("They pace themselves... beat them early or not at all"), their side and names, "what they know" (they had scried our best). On the day: "**Trial · Win 3 · Draw 1 · the only delve that moves renown**". Other delves lock until it is played.
- **The run** is a normal delve (party, scrying, rooms, between-rooms screens). Ours: a fight, a passage (a cursed mirror: "Ambrose looks, and does not stop looking. The party prises the gold frame off the wall and drags them away by the collar"), a fight, a flooded passage (a **natural 20** on Bravery against DC 16: "sails through... something glints under the black water", a Kite Shield), then the boss's lair.
- **The last chance** (`dd-18`): before the boss, "Retreat (bank rewards)" becomes "**Turn back for the draw**": "This is your last chance to turn back. Turn back now for a draw and 1 point. Once you go in, there is no turning back."
- **The rival in the last room** (`dd-19`, `dd-20`): "**The Wake of Balvault reached it too, and they are standing in it. Whoever is left takes the room, and the losers carry their people home. Few die here, but a delver who goes down can still be lost.** There is no turning back now." A versus card (our four against their four, named, by class and race), then the fight on the map with both sides' cards: health, resource, which order fired, "taunted by Hoskuld", "guard open".
- **The report** opens "The Wake of Balvault were down there with you, and you took the last room from them." Delve Rating 90 (Flawless); a standout marked **INSPIRED**; spoils to keep or sell on the spot.
- **The result** (`dd-21`): "**The Ground is Cleared.** Your guild cut its way through to the end and took three points." Both guilds' results, the table after round 1, "**Carried the fixture: Norg the Stonefisted, Inspired**", "The Wake of Balvault have now lost 1 of 1 this year. They sit 3 points below you", and a line from another fixture ("Balhold Dominion owe their round to Thaelor Moonbrook, last one standing when the torches guttered").

**What the second pass changes in our reading:**
- The **between-stops pause** and the **"until something happens" skip** both exist in D&D almost exactly as proposed (`drafts/PROPOSAL-stop-pause.md`, `-continue-until.md`): evidence they work, and a model for the wording ("stops for anything that needs you").
- **Rivals who meet you** is D&D's centre: the rival is named before, met in the last room, and named again in the report and the result (`drafts/PROPOSAL-rivals-meet-you.md` step 3). The "turn back for the draw" before the meeting is the exit our rules require.
- **Staff** in D&D are hires with numbers; our proposal's twist (old runners taking the seats, knowing our people) is not in D&D, so it is ours (`drafts/PROPOSAL-staff.md`). **Corrected (section 1.11):** retirees can take Council seats in D&D since Patch 3.03; only the "knowing our people" part may be ours.
- **The chronicle** sits beside Honours and the Hall of Legends under Legacy, as we propose under Crew › Wall (`drafts/PROPOSAL-chronicle.md`). The **Stonehouse** (a stone for each death that makes later reads better) is a strong idea for our Wall.
- **The death rule** is closer to ours than we first wrote (section 5.1, corrected).

### 1.10 Their battles beside ours (owner's question, 2026-11-28)

The owner: "based on the battles in Dungeons & Dynasties we are not far off, but their simulation battles might be something we can learn from." Read from our two played fights (`dd-03`, `dd-20`), the owner's capture of a Steam-build fight (`dd-22`; a frost tomb, "The Rimeclad Tomb · Room 1 of 4"), and our `core/fight.js` header and `docs/BATTLES.md`.

**How theirs works.** Automatic and continuous: each unit has a cooldown in seconds ("4s", "⚡" when ready), counted in rounds for the log. Each delver follows a list of **conditional orders** (a condition and an action: "Strike into the gap an ally opens", "Use their signature on healers and summoners first"), checked top to bottom; the guide warns "an order with no condition fires every time it is reached, so nothing below it is ever read". Roles carry mechanics: the tank's threat and taunts, "Guard open, 2s", "Covering Nibs", cleave ("blow carries through another (1 between them)"), crits, misses ("turned the strike aside"). The place's conditions are rules (flooded ground slows melee, darkness hurts archers, frost on the map). You don't act during a fight; you change orders between rooms.

**How ours works.** Engine 2 (`core/fight.js`): rounds, not seconds; each runner has an order (duty, target, priority, a fallback, orders by stage); **enemies telegraph what they will do this round** (`threats`), and a round can be previewed without dice; cover and stances on the job's own map; statuses (burning, marked, exposed, shaken); a fight can stop for a **dilemma**, and a watched crew is **asked at death's door**; risk levels (cautious, steady, committed) and pull-out thresholds; planning odds replay the real fight (`fightOdds`, `squad.js`).

| | Dungeons & Dynasties | Ours |
| --- | --- | --- |
| Time | Seconds with cooldowns, shown as rounds | Rounds |
| Player during the fight | Watch only; orders changed between rooms | Orders each round when watched; dilemmas; death's-door asks; pull out |
| Orders | A list of conditional rules per delver | One order with a fallback and per-stage orders |
| What the enemy will do | Read from the log after | Telegraphed before the round |
| The place | Conditions as rules (flood, dark, frost) | Cover and stances on the job's map; map variety visual only so far |
| Before the fight | **Simulate** and **Simulate to the boss**: watch a trial run with this party | Odds from replays, as a number |
| During, on screen | Per-delver cards: HP, resource, cooldown, **the order that fired this round**, states ("Guard open", "Covering Nibs", "Taunted by Hoskuld"); speed 0.5× to 4×; **step a round back or forward**; **"Most hurt first"** card order; a caption of the moment on the map | The live battle view on the job's map, HP bars, floating damage, knockouts |
| The log | **The Account**: by round, each round headed with damage dealt, taken and who fell; Read it all, Copy, Save | The feed and the report's full log |
| After | **Review the fight**; "How their orders played out"; counts per delver (dealt and share, **targeted %**, took, healing, **healing wasted**, crits, abilities used, kills) | The report's cause line, turning point, standout, saves |

**What we could learn** (ideas for a proposal; nothing decided):
1. **Show which order fired, on each runner's card, every round** ("Held cover: took the shot meant for Mei"), with their state in words (covering, exposed, reloading). This is the cheapest way to teach how orders work, and our orders already know when their fallback or stage order took over.
2. **A round tally in the log:** each round headed with what we dealt, what we took and who went down. The numbers are already in the round's events.
3. **Replay controls:** step a round back and forward, and "Review the fight" from the report. Our fights are seeded and the stage is already "the same on every replay" (`ui/fightstage.js`), so a replay can be built from the stored fight.
4. **"How their orders played out" after the fight:** per runner, how often each order or fallback fired, and orders that never fired. It tells the player what to change, and it fits the person-first report (`drafts/PROPOSAL-report-people.md`).
5. **Counts that show a role was played:** "targeted 86%" proves the tank held the attention; "healing wasted" shows an over-healer. For us: shots drawn while in cover, hacks finished, people dragged out.
6. **A rehearsal before sending:** D&D's Simulate plays the fight with your party and shows it. Ours already replays the fight for the odds (`fightOdds`); letting the player watch one of those replays (as Joss walking them through it) would show *why* the odds are what they are. It must use the planning copies, never the run's dice.
7. **The place as a rule you can see:** rain, a blackout, a crowd or smoke changing what works (a sniper in rain, stealth in a crowd), shown on the plan. It builds on the map-variety plan (`drafts/PLAN-map-variety.md`, visual only so far). Any such rule must appear in the risk read.
8. **Sort the cards by "most hurt first"** on a phone, where only part of the crew fits.

**Where ours is ahead and should stay so:** the player acts inside the fight (orders each round, dilemmas, death's-door asks, pulling out); enemies telegraph before they act, so a choice is informed; risk levels make death a choice. D&D's fights are watched; ours are played. The lessons above are about **showing** a fight better, not about taking control away.

### 1.11 From the developer's notes (third pass, 2026-11-28; read, not played)

Read from the game's itch.io devlog (63 posts, 1.0 on 2026-06-13 to Patch 3.07 on 2026-11-27): the posts on the Fog (2.09, 2.10), people (1.9.5, 1.9.8, 2.15, 2.17, 2.19, 3.03, 3.06), the market and money (2.05, 2.14, 2.24, 2.26, 3.02), the Chronicle (1.7, 3.02, 3.07), and wars and the Long Year (2.20, 3.05). Plus the itch page, the titles and first lines of 80 of the 90 forum threads, and a web search for the Steam figures. **These are the developer's own words about what the game does, not what we saw**; the game patches every two or three days, so some will have moved. The Steam reviews, the forum threads and the rest of the devlog were read the next day (sections 1.12 and 1.13).

**The market around it.** Steam Early Access since 2026-11-03 (published by Surefire.Games), about a year planned, price to rise at 1.0; around $8.99. Steam: **Very Positive, 86% of 476 reviews** (a search result, not read on Steam; about 390 a few weeks earlier). itch: name your own price, 4.7 from 217 ratings, "about a half-hour" average session. **Patches every two to three days**, each a long themed post. The developer discloses AI help with code and text; four forum threads question it.

**The Fog** (2.09, 2.10). A founding term beside Ironman. Hidden: every attribute, rating, star and training figure, shown as a range; the star-player badge and labels like "Prodigy" go ("what you get instead is somebody's opinion"). **Still exact:** wounds, fatigue, stress, morale, gold, wages, oaths and ages; the simulation is unchanged, only the reading. **Odds before a delve come as words, never percentages**, and a further founding choice silences the Scrying Pool altogether. The Master-at-Arms reads what a delver *is*, the Loremaster what they *could become*; nobody in post means "reading by eye, and nearly blind". The founding draft is fogged too. Better readers and longer service read closer, but "nobody is ever certain". **"Every reading says who gave it"** ("Your own eye" with no one in post). There is **no notice when a reading was wrong**: you find out from what happens. The Fog can be lifted in Settings but never put back (so a recruit can't be read exactly and the lens lowered again). Oath haggling reads Loyalty: each point above 10 is +2% to take the lower purse.

**Death, and the lost** (2.17, 2.19, 3.06, 3.07).
- **Lost is not dead.** A delver lost on a quest or leave is missing, kit and ties kept; each season they may walk home, send word, turn up among the Wanderers or be found. "A death you watched in a delve or a war is still a death."
- **The body:** about one fallen delver in seven can't be carried home; a loyal or dutiful delver, kin or a close friend always carries them. Left behind means no burial and no cairn, and a later delve into that kind of place may find them. Lost kit is listed with its region; a short delve there brings it back.
- **Undying** (a founding term): a blow that would kill one of yours "leaves a grave wound instead, with a long mending ahead". Rivals still lose people. So D&D offers our promise as an opt-in mode; ours is the rule.
- **Remembered:** the Hall of the Fallen (a Legacy tab), a memorial that says what they did last, the Chronicle naming what took them (the war, the Hunt, the road), mugs for the fallen in the Common Room, a Roll of the Realm's Fallen for other guilds' dead, and a count of the buried on the title screen. **A delve that costs two or more lives gives the survivors a shared mark.**
- **The Physician's Triage Call:** twice a realm year you may tell them to let someone go; the third time they do it unasked.
- **What warns before a death:** the notes add nothing to the guide's line (section 1.8). An event card shows each named delver's rating, morale, stress and closest tie before you answer. The forum's loudest complaint about deaths: "every damn trial is a death sentence for my people"; another asks for "more info before important decisions".

**Stress, wear and wounds** (1.9.8, 2.15, 3.03, 3.06). Unfit to field above 72; at 92 a delver is **"Past Bearing"**, where "one of its three paths can genuinely cost you the person" (the three paths aren't described). Each veterancy past the first eases the strain a fight puts on them. Every wound names its cause (the room, the war, the brawl); a serious one can leave an **Old Wound**: a little less defence, steadier nerves. A wounded delver who trains makes half the progress. A camp shows how much stress each lost and what eased it.

**Bonds and grudges** (1.9.8, 2.15). **Bonds decide who steps in front of whom**, more likely the closer the bond, never for a feud; a stand is reported at the end, and a delver who stepped in and didn't come back is how most deaths read. **Grudges:** when kin, a partner or a close friend falls in a Trial against a guild, or a friend is sold to one, a delver may hold it against that guild: it cools bonds, slows teaching, weighs on them before that fixture, and can make them **refuse an order to withdraw**. Delving together and "Have a Word" soften it; the Unforgiving never let go. A delver you put on the Market after they asked to leave carries a grudge against you. The Grudge Ledger remembers halls you keep losing to ("We can't go through this again" on the Trial card). A founding term, Long Memories, triples grudges and makes rival guilds hold them too.

**Vows, convictions and flaws** (1.9.5, 1.9.8, 2.17, 2.20). 54 convictions, 54 flaws, 10 kinds of vow. Vows are kept by deeds: 25 delves, felling a named beast, drawing blows, giving healing, reaching retirement, even dying on the road or "with a blade in hand". **A kept vow pays morale, loyalty, an honour and forges a virtue trait**; a quarry vow drops gear from the beast. A vow ledger shows what the hall has sworn and what would answer it. An idle delver whose vow, flaw or conviction "has somewhere to go" asks for six days' leave and "comes home most often lighter for it, and sometimes not". A broken vow: nothing found. An oath's asks (a purse, a short term, a long one) come from their flaw, vow, conviction and traits.

**Age and retirement** (3.03, 3.06). **Laying Down the Blade:** once a season, free, you can ask a Seasoned, Veteran or Twilight delver about retiring: yes, "not yet: one last great delve", or no (a no costs morale). **The road ahead: a seat on the Council, the Academy (to teach), their own guild, a shop (1,000 to 2,500g), or home.** A farewell card: the weapon racked, hung or handed on; a word to the guild (the one they name may carry on a trait); a quiet send-off or a toast. Every retiree settles in your town. Retirements wait for the Crucible if you are in it.

**The market and oaths** (2.05, 2.14, 2.24, 2.26, 3.02). Three boards: Selling, Buying ("a willing seller's price rather than a poaching one") and Wanderers (free to sign). **A transfer window** for the first eight days of each 30-day season; the Tavern stays open between. Hold a name back: "no fire sale on a bad payday". A collapsing rival opens a fire-sale window; serial poachers pay a "vulture tax". **Loans of people:** borrow a rival's spare delver; they go home stronger and their guild is weaker meanwhile. **Oaths of two, three or four years**, chosen at signing, each with its own wage; an aspirant can't be sold in their oath year; Finances shows how many renew at the next turn of the year and what the sworn will ask after a promotion. A delver who has earned it may swear for good and become **Oathbound** (no rival purse turns them). How renewal is argued: not found.

**Money and debt** (2.26, 3.02, 3.05). A guild in debt is never refused work ("you work to get paid"). A **strongbox** banks what is above one payday's costs and covers wages, severance and upkeep when the treasury can't. **In Debt to the Iron Bank** (a founding term): borrow at the start, repay by payday, or the bank sells your most valuable delver.

**The Chronicle** (1.7, 3.02, 3.07). Each season written as prose "with its result, its casualties, and the drama", the fallen with epitaphs, signed off by the archivist; **"Every sentence comes from events that genuinely happened in your save."** Copy, download as Markdown, or share as a card. A Realm history tab (each hall's titles and records) and a Career panel per delver, a line per year.

**Wars, Gatherings and the year** (2.20, 3.05, 3.07). Wars: the Vanguard is paid a quarter more, the Reserve a quarter less; a lost war costs the patron's faith and makes that region's work riskier for a season; one named hero per war. **Gatherings,** one per calling a year: the Stone Carry for tanks, the Race for damage, Last Lantern (a card game) for healers; a rival who knocks you out earns your hall's heat. The Crucible is the top prize; the Opens now play round by round through the year. **The Long Year** (a founding term): 240 days, a Trial every 16. **Crowned** (a founding term): divisions leave the realm until one guild is left; fail to climb in time and the run ends. **Cozy Mode** drops the table, Trials and Crucible for commissions.

**Newest: the Common Room** (3.07). A tavern tab where delvers spend evenings with retirees, townsfolk and visitors (a bard, a card player, a rival recruiter, a cartographer) who remember how they were treated; rumours reach it a day or two before the Herald; rival guilds make offers for your delvers at the bar; delvers may court townspeople. "A guild that never opens the Common Room loses nothing."

**The first day** (2.19). A guided first day: set a shared duty, pick the pair, read what came of it, then who can go, the days ahead, the coffers and how to move time on; no Skip until the last card on a first game.

**What players say on the forum** (titles and first lines of 80 threads; bodies not read): bugs and stuck states (about 18); requests (about 12, including a compendium and a Spanish translation); confusion and hard-to-read writing (about 8: "reading and re-reading in order to comprehend the game", "descriptions need rework"); **too easy** (about 6: "promoted every [year]", "too easy, some mechanics too opaque"); late game (about 5: one first run "completed after 7 in-game years", one player past season 12 on the hardest setting; no thread about repetition); deaths (3); the look (4, "the weird shadow blob things on the UI"); one Linux performance thread.

**Phones and tablets.** The itch page lists the mouse as the only input. One thread asks for tap-to-show tooltips on touch ("touch on element with tooltip will show tooltip"); an iPad player found "all screens seem to work, but dungeon is not" (a hidden pop-up they couldn't tap), unanswered. **D&D is a desktop game with hover tooltips; phone play is a real gap, and ours is designed for it.**

**What this changes in our reading:**
- **Correction: old delvers do become staff in D&D.** Since Patch 3.03 (2026-11-14) a retiree can take a Council seat or teach at the Academy (section 1.8 was written from a day-3 guild, before any retired). `drafts/PROPOSAL-staff.md` called that part "our own". What may still be ours is that an old runner **reads the people they served with better**; the notes don't say a D&D retiree does.
- **D&D sells our death rule as a mode.** Undying is an opt-in founding term there; ours is the rule. That supports saying it on our first screen (section 8, last question).
- **The Fog confirms our hidden ceiling and adds three things worth having:** a reading names who gave it; odds in words, not numbers; and no notice when a reading was wrong.
- **Bonds that act inside the fight** (who steps in front of whom) and **grudges that can make someone refuse to pull out** are the deepest people mechanics found in any rival. The second would break our death rule if copied straight: a refusal to withdraw must never cost a life the player didn't accept.
- **Too easy, not too hard,** is the common forum complaint, beside "opaque". Depth and many founding terms haven't bought a challenge.
- **Our pace of change is not the comparison.** A patch every two to three days with whole systems in each; matching features is not a race we should run (section 7, point 5).

### 1.12 Fights, rivals and difficulty from the rest of the notes (fourth pass, 2026-11-29; read, not played)

The seven devlog posts left over from section 1.11: 1.9.7.6 Read the Room (2026-08-14), 2.04 Planning and Lines of Battle (09-16), 2.08 Rivals Who Live by Your Rules (09-21), 2.12 battle plans (10-04), 2.16 Formations (10-13), 2.23 the Mentor (10-28), 3.04 conditions that bite (11-17). The developer's account, as before.

- **The risk read in words** (2.04): the casualty line gives "the chance of losing someone" as a band: **under 2% "Casualties unlikely", under 20% "Some risk of losses", under 50% "Expect casualties", above that "Heavy losses likely".** Beast fights show the odds before you choose (2.12). War deaths are given as numbers in the notes (a neglected veteran with no council 44%, kitted and rested with a Physician 17%, the safest war with the best delver still 2.45%) (1.9.7.6).
- **Hidden attributes speak as tells** (1.9.7.6): five hidden attributes "speak when it matters" without a number; whether someone is hard to kill "swings their death chance nearly threefold". The same idea as our bio temperaments.
- **Battle plans over each delver's orders** (2.12): Standard, Blitz, Shieldwall, March, Rearguard ("40 to 60% fewer deaths, for 15% less damage"). Saved orders per class; a formation is a 3×3 grid holding role, square and orders per slot, saved and reused for any fight (2.16). Cover: shots at someone beside tall cover are 25% less effective (2.23).
- **Conditions that bite** (3.04): from Danger 4, a condition's penalty grows, to 2.5 times at Danger 9; a ward cancels it. Line-ups of both sides before rival and boss fights.
- **Rivals read you back** (2.08, 2.12): rival delvers grow as yours do; your last five Trial sides are recorded and some guilds (never the bottom two divisions) set up against your usual side; the Loremaster's Read the Rival shows it before the Trial. Rivals have treasuries in words (Flush, Comfortable, Stretched, In debt), hunt beasts, and bid for your stars (rated 76+). A rival that sacks its master may offer you the chair. Top-division halls earn about twice their wage bill (3.04).
- **Morale can refuse** (2.12): under 25, "a delver may refuse a delve or a quest" (2% per point under the line, never a Trial), shown as a storm mark with the chance and the reasons.
- **Roaming beasts** (2.12): a beast walks a region's roads and can stop a party: fight it (one room, "with the odds shown before you choose") or go round (days lost, 12 stress each). Beasts grow with every escape; at stage IV the realm musters a Hunt; a failed Hunt at stage V razes a town. Can be switched off.
- **Difficulty as separate dials** (2.12, 3.04): "in the dark" (creatures up to +45% health, +12% damage, gold and XP a little up) and "of the other guilds" (rival health in Trials and cups); Ironman can only raise them; the steward suggests a step "after ten clean contracts or a bad ten". **Failure costs renown scaled to expectation** (2.23): a famous guild failing beneath itself pays up to 2.5 times; a young guild reaching above itself a quarter.
- **A quiet first year** (2.23): in the founding year, wars, the Open and Gatherings can be declined free; Trials still happen.
- **The Mentor** (2.23): a staff chair per Academy level; a child of the guild is offered three teachers and takes one of the teacher's good traits at skill 50; mentored lessons up to 20% faster; **retiring delvers can be offered a Mentor's chair**.
- **The Sparring Ring** (3.04): your own delvers in two teams, one to five a side; "nothing that happens in the Sparring Ring carries over". Close to our idea of a rehearsal (section 1.10, point 6).
- **Wing specialisations** (2.16): each building at its top level picks one of two (eighteen in all: the Stables or the Inn, Surgeons' Ward or Long Ward...).
- **Next:** a class and ratings overhaul, because there are "too many 90+ rated delvers" (3.04).

### 1.13 What players say: Steam reviews and the forum, read in full (fourth pass, 2026-11-29)

**Sources.** 183 English Steam reviews from the community review pages (the most helpful and the most recent, all we could page through; the store's own review feed refused this session): **146 up, 37 down (80%)**; median playtime 21 hours, 94 with 20+ hours, 48 with 50+, the longest 492. All 90 itch forum threads, with the developer's replies. The fan wiki (dungeons-dynasties.wiki) was checked and set aside: every page is dated 2026-11-10 and rewords the store page and devlogs ("learn what is confirmed"), so it adds nothing.

**Why people leave it (the 37 down).** Almost all for one reason: **the writing and the interface, put down to AI.** 29 of 37 mention AI; the most-helpful negatives (123, 75, 64, 54 and 49 found them helpful) are about text: "you have to parse the worst AI-gen flavor text you've ever seen and make a guess as to what [...] any of the choices means"; "too many things are obtusely worded and hard to parse [...] too many tooltips are like that too"; "this games needs a fluent copywriter to remove [...] the purple prose in the mechanical descriptions"; "if you already read a lot of claude output at work, then reading the text and UI of this game will feel extremely tiring immediately". Most of these players left within two hours. Others: "it's all just click a button and wait" (the loop of Continue); "more like running a gladiator team rather than running a guild"; "I don't feel connected with any of my guild members"; "I haven't noticed much relationship changes [...] even when a characters saves another's life by dragging their unconscious body from the dungeon"; and from someone with 30 hours, a negative "for not actually reviewing the text".

**Why people stay (the 146 up).** The Football Manager feeling (43 mention it: "that 'one more day' addictive feeling the old FM games had"; "Champion Manager meets RPG. And it works"); depth that rewards the first hour ("the first hour is gonna be mainly spent just learning the UI [...] Afterwards the reward is well worth it"); a solo developer who answers and patches (37); the many founding terms and modes ("vastly different runs"); watching orders play out ("you can watch your strategies unfold, like your ranger kiting an opponent"); and loss that stings like a sports loss: **"Nothing worse than when your prodigy dies, the equivalent of your best prospect signing with another team"** (305 hours). Even positive reviews call the text a wall (43 mention clarity or wording).

**Late game.** No review or thread complains of repetition. The forum's repeated complaint is the opposite of hard: **too easy** (several threads: "both times promoted every year and then won"; "in two or three years my hall is maxed out"; "the potential is directly seen when we recruit someone, so it's easy to priorize"); the developer agreed ("the balance of the climb is too easy, it's been a recurring theme"). A player who finished a six-year Ironman run (12 lost to the dark) loved being able to "simulate anything from a single dungeon run to an entire season", and named the deepest problem: **in football you can picture what a winger is worth; in a made-up sport of fantasy classes, "whenever my party loses [...] I have to find the culprits between blademasters, wizards, and many other classes", so they wanted to see more of the action.** One player past season 12 on the hardest setting: their best healer retired at the start of the top cup, the untrained backup died, "there wasn't any opportunity to prepare for the retirement".

**Deaths.** One new player: "every damn trial is a death sentence for my people [...] always a 5-25% chance"; other players answered that you can withdraw and take the draw or loss ("taking an L is certainly better than losing your star party members"), or that the party was tired or stressed. Another: before an event that can kill ("sending my guys to the grinder"), the screen shows only names and roles, "no stats, no tooltip either", and you can't leave it to check; they asked for the role rating and stress and fatigue on the choice. The developer agreed to add them, and to make party, gear, orders and the send-off one flow.

**Money.** Early on: "there's no way to keep them alive AND delve enough loot to cover their wages"; the developer added wages to the delve screen. Later: "I finish with way too much money".

**Phones and tablets.** The tablet thread (tap to hold a tooltip open, since a long press selects text) got "Let me see what I can do!"; the iPad thread (the dungeon screen won't respond) has no reply.

**What this changes in our reading:**
- **The text is the game, and it is where D&D loses people.** Its harshest reviews are not about systems but about wording that can't be parsed, in a game that discloses AI help, as ours would. Our `WRITING_GUIDE.md` (plain words, one idea a line) and the rule that mechanical text says what it does are our best defence; a plain-reading pass on every tooltip and choice before a public build is worth more than one more system. Reviewers spot the house style of AI writing at once.
- **Show the stakes on the choice itself.** A risky event must show who stands to be lost and how fit they are, on the screen where you choose, without leaving it. Our crisis screens should be checked against this.
- **The casualty bands in words** (2.04) are a close match for how our risk read could phrase a death line; any band must come from the same numbers we use (shown risk equals used risk).
- **"I can't picture what this person does"** is a risk for any made-up job. Ours is a city crew (a driver, a hacker, muscle, a face), which people can picture the way they picture a winger; lean on that in how roles are named and shown.
- **Too easy is the late-game failure, not repetition.** Their climb is solved in two or three years. Our endless game needs pressure that grows (rivals that read us, as D&D added; heat; costs that grow with size).
- **Connection to people doesn't come from systems alone.** D&D has more people mechanics than anyone, and some players still don't feel it ("I haven't noticed much relationship changes"). It has to be said where it happens: in the report and on the person, which is what `drafts/PROPOSAL-report-people.md` is for.

### 1.14 Played: a death, eight years, the Fog, oaths and phone width (fifth pass, 2026-11-29)

Played in the itch browser build (v3.07 beta), driven by a script, one new guild: **founded under the Fog** on a Lean treasury, no patron, the founders left to fate. One delve played room by room into a death on purpose, then **Simulate Year** for eight in-game years, stopping at every screen that asked something. Screenshots `dd-23` to `dd-31`. The game is seeded: playing the same delve twice gave the same result.

**A death, from the warning to the memorial** (`dd-23` to `dd-28`)
- **The read, under the Fog:** my four weakest (ratings read as 25–47 to 37–59) for the hardest delve on the board (Taxing, 7 rooms, flooded). The Scrying Pool: **"Grave peril · Deaths are likely · Scrying clarity: fair"**, words only, no percentage.
- **A confirm before a deadly delve:** **"☠ This delve looks deadly. The scrying reads Grave peril for The Cursed Hall. Deaths are likely." Cancel / Send them in.** The last tip before it: "Deaths are permanent. If a delve goes badly, Retreat between rooms: you keep what you found and everyone walks home." Then the send-off speech (or "Send them without one").
- **Room 1** (a fight, won in about 10 seconds at 4×, the default): before the first blow, "Brughor the Iron-Jawed steps in front of Ghezra Jazrakthar" (a bond acting). **Room 2**, a camp with four choices (Rest well; Tend the wounded; Keep watch; **Talk it through: "Sit two together, and their bond grows"**); above it, a call the crew made without me: "A voice begs from a rusted cage. Azuk keeps the party moving [...] It left the party rattled."
- **Room 3, a trap** (`dd-24`): one delver takes point; two lend a hand (+2); "they have seen a room like this before" (+1); "Reach DC 18: their Positioning (**+8–14**) plus a d20", chance shown as **"Likely"**. A natural 1: all four came out WOUNDED, stress up from about 15 to about 40 each.
- **Between rooms** (`dd-25`): each person's health, stress and FRESH or WOUNDED; the next room's type; **Retreat (bank rewards)**, Resolve the rest, Resolve to the boss, Press on, Adjust strategy. I pressed on twice more.
- **Room 5, the wipe:** all four went down, the log counting it round by round ("Ghezra went down hard", "Elmo was laid low"). Then a full screen, nothing else on it (`dd-26`): **"THE DARK KEPT ONE · Elmo Watercress · Went down fighting in Inner Ward. · Fell in The Cursed Hall, and did not come out of the dark. · Elmo's last act was to pull Ghezra Jazrakthar back from the edge. · Bear them home ▸"**. Three were downed but dragged out; one died.
- **The report** (`dd-27`): "Defeated · 4/7 rooms · Delve Rating 2 (Costly)"; **Aftermath first**: "Fallen: Elmo Watercress, their names join the Hall of the Fallen", then each wound with its days ("broken ribs, sidelined ~26 days"; "sprained wrist, about 7 days [...] They can still be fielded, at the risk of making it worse") and where it happened ("Went down fighting in Inner Ward. That was room 5 of 7. They were carried out, and the wound came with them"). Then the person-first lines, the fallen marked FALLEN ("Lost to the deep, gone before they could turn it"); a survivor's view ("Azuk thinks your battle plan was the wrong one"); "No growth this delve: an uncleared delve teaches little".
- **The days after** (the Day Book): "Brughor, Azuk, and Ghezra carried Elmo Watercress home [...] and the hall buried them in the yard"; "Your people raised a cairn by a road in The Cindermoor"; **"Azuk blames Ghezra for how the delve went. Ghezra blames Azuk. Their bond took a knock."**; "Brughor the Iron-Jawed comes home Superstitious; the dark left its mark"; "went down in the dark and got back up. Whatever they are capable of, it is more than it was this morning"; the dead's gear brought home.
- **Remembered** (`dd-28`): the Hall of the Fallen (class, veterancy, day and place, the last act, an epitaph: "Talked their way into The Cursed Hall. Could not talk their way out."), **"Send word and coin (260g)"** to the family, and a downloadable **memorial card** ("In Memoriam", crest, years and delves served, honours, "Every event came out of the simulation; none of it was scripted").

**Eight years under Simulate Year** (`dd-29`, `dd-30`)
- **It says what it leaves out** (`dd-29`): "Your remaining Trials are settled by a quick, level-based estimate that leaves out attributes, traits, bonds, training and tactics. A season you play out yourself usually finishes higher." It stops for anything that needs a decision: the yearly offer of the Deep, events, the year's turn, oaths, aspirants.
- **The run:** year 1 champions of the bottom division (10–0–1), money from 300g to 5,540g by midwinter; then 5th, champions, relegated (2–0–9), 2nd, relegated (3–0–8), promoted. **Too easy only at the bottom;** above it, a simulated guild rises and falls.
- **20 fallen in eight years, none of them asked about.** Under Simulate Year the deaths come in the year's summary; nothing stops for them. The only confirm I saw before a death was the one before a delve played by hand.
- **Year in review** (`dd-30`): the reckoning against the patron's charge; promotion and what it does to wages; trophies; a hero of the year with a line ("an immovable wall, season long"); the year in numbers; **who grew** (with each one's read); **In Memoriam** with every epitaph; the changing of the guard; the year ahead; and **"Your word on the year"**, a note of your own kept with the record, never in the Chronicle. Then a short "Champions, and promoted! [...] RAISE A GLASS ▸", and **The Stand Down**, a choice for the turn of the year (a feast for 360g; send them home; drill in the yard, free; or keep working).
- **The Chronicle after eight years** is a long, readable history: a summary ("For 8 years [...] rode the pyramid up, and down, and up again. [...] The cost of it stands at 20 fallen"), a greatest hero and darkest day, then each year in a paragraph. It carries the people: **a vow kept** ("Velkhar Fazrulethion keeps a vow. They came to matter to someone, and the old fear faded."); **a retirement that parts friends** ("Myrdin Smeltmaster retires, and Matthew Ashby loses the one who always took the watch beside them. They will write, they say. Some of them do."); **grief** ("The guild grieves: Volen, Tibble & Velkhar mourn Eahlii"); **a grudge** ("Velkhar Fazrulethion will not forgive Rovemoor Pyre for Volen Warbringer"); **a falling-out** ("Suveli moved their bed to the far end of the room, away from Volen"); **age** ("The years have started asking Aethra the Banished for it back"); **kin who come to take up the name** ("Lehavi Stormpeak comes to the gate to take up the name, kin to Eahlii Stormpeak, a legend of this guild"); **a rival that becomes a nemesis** ("Grim Wyrm are becoming a real rival. They keep finishing just ahead of you." → "Grim Wyrm have your measure, and the guild is beginning to resent them for it." → "A nemesis rises [...] Climb above them in the pyramid to settle the score." → "Vengeance: you have risen above Grim Wyrm [...] (+18 renown)"). It says it was "Kept in the Fog: this guild knew its people only as they were read." Copy, download as Markdown, or share as a card.
- **Repetition:** across eight years of Chronicle and Day Book, few lines repeated; the year paragraphs share a frame (result, the fallen and an epitaph, musters, Gatherings, the Opens) and fill it with different people. Only the Opens line is the same every year.

**People over the years, seen**
- **Retirement into staff:** at the year's turn, "Myrdin Smeltmaster Seeks a Council Seat. A veteran retires and offers to serve as Master-at-Arms (Rare, skill 67, 113g/6d): Faster work in the Yard · More growth from every delve. There is a chair free (0/4), and it is theirs if you want them." Let them go / Give them the seat. (Our staff proposal: section 1.11's correction stands.)
- **Events show who is at stake:** each event card has "Where they stand" (rating, potential, morale, stress, closest friend), and a risky choice carries a number even under the Fog ("⚠ 35% risk", "⚠ 40% risk"). "The Hidden Wound": "Neville Carrow has been binding their own ribs in the dark and saying nothing, to keep their place in the side": order them to heal (four days), the Physician and light duties (−250g), or "trust them to know their limit" (40% risk). This is the fix players asked for on the forum.
- **Not seen:** Past Bearing (no one passed stress 92 while I watched), and a delver refusing to withdraw out of a grudge.

**Oaths and the market**
- **Every oath that came due came with a rival's bid,** on a full screen per person: their read, potential, service ("a founding hand"), traits, **the ask** with its share of the wage bill, **"What moved the ask: +54% better than when they swore · +18% your division pays more · +2% your name · +10% unhappy here"**, "The Dundeep Ledger have offered them 47g every 6 days. They know it.", and a friendship it would break ("Velkhar and Matthew are close friends. Letting Velkhar go would part them"). Choices: Match the rival / Meet the ask / Haggle ("A founding hand may take less, or may not. A refusal raises their ask and sours them.") / Let them walk. **Meeting the ask below a rival's bid is refused** ("Velkhar Fazrulethion will not swear on at 41g while The Dundeep Ledger offer 47g. Match it, or let them go."); matching is remembered ("You matched The Dundelve Halo, and they will not forget it.").
- **Aspirants** each year: "2 berths · 4 hopefuls"; they sleep on the hall floor with no wage until sent out once; under the Fog their potential reads "No read".
- **Money:** a Lean start reached 15,575g by year 4; Finances shows the year's ledger ("Delves +6,875g [...] Net this year +5,240g") and what promotion will do to wages as each oath comes up.

**The Fog in play**
- **Founding:** even the draft is ranges ("19–41 READY", "★★–★★★★"). On a delver's card: rating as a 22-point range, stars as a two-star range, every combat figure a range ("178–284 health", "Crit 7%–12%"). **Exact:** condition, stress, fatigue, morale, age, wage, oath, and the four hidden traits under "What the Guild Knows" (Loyalty 18, Consistency 11...).
- **A new signing with no staff:** a 30-point range and **"No read"** for potential.
- **The read narrows with time, and the first one can be wrong:** after a year, 49–71 became 57–69; a new hire read 57–87 became **46–64** (the first read was about ten points high). Hiring a Master-at-Arms did not change any range on the day. After eight years: long servants read to 12 points ("81–93"), recent ones 26 ("71–97"); never exact.
- **Words for odds** before a delve and on traps ("Likely"), but **numbers on event risks**.

**At phone width** (`dd-31`)
- At 390px the left menu shrinks to an icon strip, but the screens are not laid out again: cards are cut at the right edge and **the Continue button is off the screen**. 50 of 67 buttons are under 44px tall. At 844×390 (landscape) everything fits but only the header is in view. The page sets no touch input; tooltips are hover.

**The first day as a teacher**
- A 15-step "walk through your first day", offered once ("Show me around ▸ / I'll find my own way (no tips)"); then each screen has its own short tour (the Delves screen's four steps: what a Trial is, the board, fielding a party, how a delve plays and that **deaths are permanent but retreat always brings everyone home**), with Skip all tips. The Dashboard's advisor notes link to the fix ("Treasury running low [...] Delves ▸"). Clear and short, and still a wall on the first screens.

**Also seen:** founders of **14** (two Half-Orc "Greenhorns", age 14), which our 18+ rule would not allow. The Crucible says "No deaths in the arena". A Deep offered once a year ("The stair opens once a year. Turn it down and it will not open again until next Deepwinter").

**What this changes in our reading:**
- **D&D's death rule, played, is close to ours when you play by hand:** a word read before ("Deaths are likely"), a confirm before a deadly delve, retreat between every room that saves everyone, and a death only after pressing on. **The difference is the hands-off path:** Simulate Year killed 20 without a single prompt. Ours must not: a hands-off run never kills without a call-in, which is our rule already (DESIGN.md, design rules); this is the strongest outside evidence for keeping it.
- **What a death does to the living is the best thing in D&D** and the clearest model for us: the full-screen moment with their last act, the aftermath before the scores, survivors who blame each other, a trait the dark leaves, the burial and the cairn, word and coin to the family, a memorial card, kin who come to take up the name years later. Most of this is text over events the run already has. It belongs in our report-people and chronicle proposals.
- **The Fog works as a reading layer, and its best idea is that the first read is wrong and time corrects it.** Our scout's read is off by up to two; D&D adds that the read narrows with service. Worth a line in `drafts/PROPOSAL-staff.md`.
- **Oath renewal is a whole decision on one screen:** why the ask moved, who else wants them, which friendship it breaks. A model for our open question on renegotiating wages.
- **Phone is a real gap in D&D,** confirmed in play: the main button falls off a 390px screen.
## 2. The other three

### 2.1 Fantasy Guild Manager, Arcdrake Studios (browser game, played 2026-11-28)

A free browser game at fantasy-guild-manager.thehalofreak06.chatgpt.site, moving to fantasy-guild-manager.com; city of Emberwatch. Played through the first contract; the later systems are read from its game code, not played.

**How it plays**
- **Real time, close to an idle game.** One realm day is 10 real minutes (1×, 2×, 4×); a contract takes 20 to 35 seconds; contracts, training duties and expeditions run on parallel timers.
- **Start:** a "Cellar Company" with three adventurers, 180 gold, 5 beds. Renown 70 opens the City Charter and Tier II work. Long goal: the Hall of Legends (18 contracts, Legendary rank, a monument).
- **Adventurers:** four stats (Might, Guile, Arcana, Resolve), Spirit out of 100, a class and one or two traits. Recruits from a tavern open call with a team-fit read and a signing fee. Guild duties (drills, rooftop shadowing, petitions, foraging) give +1 to a stat, XP or faction favour on a timer.
- **The contract card:** tags, patron and faction, a quote, the focus stat, duration, reward, a "starting estimate" (79%), and a sealed dossier you can pay to investigate (a permanent edge whenever that contract comes back).
- **The party screen is the core:** pick 2-4 (or "Muster recommended"), then **one negotiated clause** (Open Handshake; Hazard Bond: −6% success, +25% gold, +4% injury; Patron Provisions; Rushed Seal; Public Ballad; Mercy Writ), each moving the patron's **Leverage** and **Strain** (out of 5); **a field posture** (Shieldwall +8% odds −15% gold; Fortune Favors −10% odds +35% gold +10% injury; and others); **one kit**; then a final estimate (74%) with "Explain this estimate" and "Explain cost & reward".
- **Return:** one panel with gold, renown and patron change and recovery orders. Our 74% party failed; the chronicle then said "Greenroad deteriorates, regional peril 1/5" and **"A Nemesis emerges: Sir Caldris the Last Banner"**, a persistent named foe born from the failure, with its own tactic and trophy when beaten.
- **Further in (from the code):** fellowship bonds up to Trusted Comrades and fellowship oaths; mentorship; class specialisations; injuries that become lasting scars unless treated in the infirmary; retirement into a Hall of Names; rival guilds with a league score, challenges and concessions; eight patron sagas of four chapters; regions with outposts and peril; Grand Expeditions; three-day seasons with modifiers ("Lanternwake: Escort, Road and City work +6%; undead stir"). Nothing found that lets an adventurer die.

**Lesson:** strong small ideas (terms the patron remembers, a nemesis from failure, peril that rises when you fail, an "explain this estimate" button) inside a screen that is all percentage chips. Even the home screen stacks an advisor, an almanac, a desk and a standing panel: the "more menus and numbers" trap (decision log, 2026-11-26). Party screen: `img/2026-11-28-guild-managers/arcdrake-01-party.jpg`.

### 2.2 Fantasy Guild Manager, Auroso Games (Steam store page and a 7-second clip, 2026-11-28)

Steam app 5335950, PC, out 2027-03-05; no reviews yet. Read from its store page and a short clip of the contract screen, both shared by the owner, not from play. Clip frame: `img/2026-11-28-guild-managers/auroso-01-contract.jpg`. Not the same game as 2.1, which has the same name.

**What it is.** A guild in a valley with two lords, an abbey, a merchant house, the Greenwood men (bandits) and rival guilds. Clients bring contracts; **you set the grade and the fee and post the job; adventurers choose which jobs to sign**. "Too cheap and the guild pays for it. Too dear and nobody signs." The report tells you how well you judged.

**What it shows**
- **A book layout.** The left page is an inbox with counted tabs (Waiting on you 38, At the door 12, Board 7); the right page is the valley map with the open contract's road in red and "24 of yours out, at 4 places". Pause and 1× speed on the top bar.
- **A contract page:** client name and portrait, a quote, the fee, "1 day to answer", "2 days away", and before you accept, who wants it done and **who will remember who came**.
- **A read with a range that a scout narrows.** "The client calls it C work... Your people judge it B−, anywhere from C+ to B. A scout would narrow it" (scout 90). Raising the grade from C to B− raised the fee from 1,512 to 2,340. Post, or Turn away.
- **Dispatches:** a feed of the world acting ("Hessa Varrow's guild took contract 3552 while yours sat on the board"; "the abbey raised its toll at the mill; Lord Aske is not pleased").
- **The world answers on the map:** a road is lost, a hamlet burns, a flag moves; two lords go to war and you can pick a side.
- **A page for each lord and rival guild.** For a lord: what he holds and wants, standing orders for his work, the jobs done for and against him. For a rival: its climb year by year beside yours, where the two guilds have met, what it is after.
- **Applicants lie or oversell their rank; your staff judge them.** People come home tired, hurt or not at all, fall out, retire. Rival guilds poach the people you underpay. Six charters from an unlicensed outfit to the Crown's warrant. Standing orders let the staff run the desk and the door.

**Lesson:** the same pitch as ours ("people, not stat sheets", a world that answers), but control is indirect, Majesty-style. Pricing the job is the main decision there; we have nothing like it.

### 2.3 Guild Management Simulator

(patch notes, `management-games-comparators.md` section 5): timed expeditions, MMO roles, careers and a Hall of Records, early payroll protection, auto-repeat that stops and says why, one forecast shared by the card and the party screen, a lot of "explain this number" text, save bugs on crews out.

## 3. Line-up

What each game does, beside what we have built (as of save v92). "—" means not found.

### 3.1 The run

| | Syndicate Manager | Dungeons & Dynasties | FGM Arcdrake | FGM Auroso | GMS |
| --- | --- | --- | --- | --- | --- |
| Who picks the party | You, on the squad board (inside team, Overwatch, Wheels, Standby; Joss's picks) | You; saved squads, stand-ins, auto-pick | You, or "muster recommended" | The adventurers sign up | You |
| Pre-run read | Risk read from the run's own rules; the coverage read; fight odds replay the real fight | Scrying: a % range, "a death is unlikely", clarity; the path's room types | One % estimate, explained on tap | The job's grade as a range a scout narrows | One forecast |
| Shaping the run | Approach, orders chips, risk level (cautious, steady, committed), pull-out thresholds | Formation, per-delver orders, gear, leader, a speech | One clause, one posture, one kit | Grade and fee | Gear |
| The run itself | Crisis beats with choices, fights on the job's map (Engine 2), prep stops one a day, multi-map jobs | Rooms: auto fights, d20 traps you roll, loot, forks the crew decides, a boss | A 30-second timer | Off screen | A timer |
| Player choices during | Every crisis; abort or extract always offered; "Take the call" on crews out | Between rooms only: press on, retreat and bank, resolve the rest, adjust orders | None | None | None |
| Watching | Watch live or send; fights playable step by step | Watch at 0.5× to 4×, step rounds back, "Simulate to the boss" | — | — | — |
| Report | Pay line, growth, rewards you can see, the days out log | Headline, role-judged line per person, standout, counts table, growth, run log | One panel | "How well you judged" | A report |
| Hands-off | Hands-off runs with standing orders; side work, posts, expeditions | Resolve the rest; Simulate Year | Everything | Everything | Auto-repeat |

### 3.2 People

| | Syndicate Manager | Dungeons & Dynasties | FGM Arcdrake | FGM Auroso |
| --- | --- | --- | --- | --- |
| Hidden ability | Hidden ceiling read by a scout, off by up to two | The Fog (optional): ranges read by staff, better with service | — | Applicants lie about their rank |
| Identity | Bio temperaments and habits; earned traits that remember their job; skills; levels (planned) | Belief, flaw, vow; 50 traits; class and race | One or two traits | "People, not stat sheets" |
| Wear | Injuries; days held | Condition, stress, fatigue, with unfit lines shown | Spirit; injuries that scar unless treated | Tired, hurt |
| Bonds | Partners after 12 jobs together (+1 cool) | Friendships decide who steps in front of whom; grudges against guilds; shared duties | Fellowship bonds and oaths | They fall out |
| Growth | Growth from work, training focus, mentoring, levels planned | Training benches, honing, veterancy, mentors | Duties give +1 stat | — |
| Contracts | Wages; rival offers; loyalty; the oath | Oaths for years, renewals at market value, loans, fire sales, transfer window | Signing fee | Rivals poach the underpaid |
| Death | Only after a risk the player accepted and was shown | Permanent, unless the Undying founding term; memorial; lost is not dead | — | "Or not at all" |
| After | Retirement, the Wall, Hall of Legends | Retirement to a Council seat, the Academy, a shop, their own guild or home; memorial, the Chronicle | Hall of Names | Retire |

### 3.3 The world

| | Syndicate Manager | Dungeons & Dynasties | FGM Arcdrake | FGM Auroso |
| --- | --- | --- | --- | --- |
| Rivals | Rival tongs that rise and fold, the Anchor's Book, slate days, poaching and buyouts; contested offers parked (E4) | 72 guilds in a league; Trials are races in the same dungeon; rivals scout you | Rival guilds, league score, challenges | Rival guilds take your contracts; a page each |
| Ladder | Rank in words; the ladder of seals | Six divisions, promotion and relegation | Charters, Tier I to Legendary | Six charters to the Crown's warrant |
| Factions | Clients with trust; districts with heat; police and gang raids | Patrons, wars, the Herald | Patrons with leverage and strain; sagas | Lords, abbey, merchants, bandits; who remembers |
| The map | City map with crews out; districts | Realm map, seven lands | Regions with peril | The valley changes on the map |
| Time | Day tick; Continue one day | Day tick; Continue, Skip to Trial, Simulate Year | Real-time timers | Pause and speed |
| Platform | Phone first, web; iOS later | Desktop (Steam, itch HTML5); mouse only, hover tooltips | Browser | PC |
| Setting | Lantern Bay, 2057, crime | Fantasy | Fantasy, cosy | Fantasy, grim-ish |

### 3.4 Screens: more tabs, not many more features (owner's question, 2026-11-28)

D&D's rail has 18 screens plus How to Play and a Compendium; we have five tabs with 14 sub-tabs, plus pages inside them (a runner, a client, the squad board). Most of theirs map onto ours:

| D&D | Ours |
| --- | --- |
| Dashboard | Today |
| Roster | Crew › Roster |
| Delves, Quest Board | Jobs › Board, Side, Trips, Heists |
| Armoury | Tong › Armoury |
| Guild, Guild Hall, Hometown | Tong › Halls |
| Training | The training focus on a runner's page |
| Tavern, Delver Market (recruiting) | Crew › Leads |
| Realm | City › Map, Districts |
| Rival Guilds, Leagues | City › Tongs, the Anchor's Book |
| Calendar | The week, on Today |
| Legacy | Crew › Wall, a runner's Career tab |
| Finances | Cash today (a tap on the cash figure) |

**Real gaps** (features they have and we don't):
1. **Staff.** A council of hired staff who read your people (the Fog: better readers, closer ranges) and run parts of the guild. We have Joss and a scout's read from the crew. The biggest gap, and the engine of their read-through-people idea.
2. **A two-sided market.** Selling people, loans, a transfer window, contracts that end and are renegotiated. We have signing, buyouts and rival offers, not the selling side.
3. **A chronicle of the whole syndicate.** A season-by-season history of the guild. Ours is per runner (Career) and the Wall.
4. **A finances page.** A ledger over weeks. We show one day's money.
5. **A rules reference** (Compendium, How to Play) in the game.

(A league table is the sixth; not taken, section 6.)

**Where we have more:** calls inside the job, heists, security posts, expeditions, heat and raids, hall compounds, the adventure log.

**The note for us:** count the gaps, not the tabs. A rail of 20 is part of why D&D is called cluttered, and a phone can't hold one; the five-tab grouping was chosen on purpose (`docs/SCREENS.md`). New features go inside an existing tab, as Trips and Clients went under Jobs. Of the five gaps, staff and the syndicate's chronicle fit the "people" feeling best.

## 4. What this confirms about our direction

1. **The shape works and sells.** D&D is the same loop as ours (pick people, send them through a run of encounters and fights, read who did what, watch them grow, lose some) and reviewers put 17 to 67 hours into an Early Access build. "Football Manager with people who can die" is a real audience, and they are patient with text.
2. **Read through people, not numbers.** D&D's best idea, the Fog, is our default (`core/development.js` `potentialRead`, `rollScoutError`; `football-manager-and-battle-brothers.md`). A reviewer asks for more of it. We should keep it on and make it better, not turn it off.
3. **Rooms, traps and fights in one run.** Our prep stops, multi-map jobs and crisis beats ("encounters and then some battle scenes", in the owner's words) are the same structure as a delve. That D&D landed on it independently is a good sign for the 2026-11-24 longer-jobs decision.
4. **A report about people.** D&D's report leads with a person ("Wynaeth held the party together") and gives each one a line in their role. That is exactly the "sent off meaningfully, came back changed" feeling the owner named on 2026-11-26.
5. **Death that is remembered.** Memorials and a Chronicle in D&D; a Hall of Names in Arcdrake. We have the Wall and the Hall of Legends.
6. **Clutter is the common failure.** The one negative D&D review and our look at Arcdrake say the same: too many screens, too many chips. D&D has twenty screens in its rail; we have five tabs with sub-tabs. Our phone-first rule is a strength here, not a limit.
7. **None of them is not fantasy.** Five games and all are guilds of adventurers. A crime syndicate in a near-future Hong Kong-inspired city is a clear space of its own.

## 5. Where it challenges us

1. **D&D is already where we are going, and further on in places.** It has a working league, a transfer market with contracts and loans, formations and orders, staff who read, and a finished report. Our differences have to be sharp, or we read as "D&D in a different coat":
   - **Decisions inside the run.** D&D's only calls between rooms are press on, retreat or adjust orders; forks are decided by the crew; fights are watched. Ours stops for real choices in every crisis, with an exit always offered. This is our clearest edge; it should never become a percentage screen.
   - **Death by consent, narrower than it first looked.** D&D's own guide: "Most events cost gold, morale or a scar. A few can cost a life, and those always say so on the choice before you pick it. There is always a safer way out" (section 1.8): the same promise as ours for events. The difference is in the fights: D&D's delves carry a death risk you read before going ("a death is unlikely") and "you'll lose people" is expected; ours never kill on cautious or steady without a call-in. Still a difference in feel, but smaller than "they kill, we don't".
   - **The setting and the phone.**
2. **Our rivals are weather; theirs are opponents.** D&D's Trial puts a rival's party in the same dungeon, scouts you ("they have scried your strongest"), and settles it in the last room. Auroso's rival takes the contract you sat on. Ours rise and fold in the background (`docs/RIVAL-TONGS.md`), and contested offers (E4) are parked. Section 6 of the comparators already asked whether players feel they change a rival's fortunes; these games say: make the rival meet you.
3. **A ladder you can see.** D&D's six divisions with promotion and relegation, Arcdrake's charters, Auroso's six charters: each gives an endless game a clear next rung. Ours is rank in words and the ladder of seals. Worth checking in the playtest whether "where am I, what's next" is clear.
4. **The days away.** D&D plays a delve at once and then the delvers are away. Ours plays one stop a day. Neither has a "continue until something happens"; D&D has Skip to Trial and Simulate Year. With longer jobs, five taps of Continue with nothing in them is our likely complaint. *(Corrected 2026-12-07: a hands-off job already runs itself, `core/away.js advanceAway`, and stops only when `needsPlayer` says so; what is left is Continue moving one day a tap. Whether that is felt depends on how busy the roster is. A playtest question, not a known complaint.)*
5. **Contracts with an end.** D&D's oaths run out and people ask for their worth. Our open question "wage renegotiation for graduated rookies" (`DESIGN.md` open questions) is the same thing, unbuilt.

## 6. What we might take, ranked

Each item: the idea, where it comes from, how it fits our rules, and a rough size. Ranked by value for the owner's core feeling (people sent off meaningfully, growing) over cost.

1. **A report that leads with people** (D&D 1.6). A headline about one runner, a line each judged by their role ("held the door", "carried Mei out"), one standout, then the plain counts on tap. Fits the 2026-11-26 direction directly; mostly UI over data the run already records. *Small to medium.*
2. **Continue until something happens** (D&D's Skip to Trial; the days-away gap). Hold or long-press Continue to run days until a crew is back, a call comes, a decision waits or the week settles. UI only; core already ticks a day at a time. Needs a stop list that is never surprising. *Small.*
3. **A between-stops read on long jobs** (D&D 1.5, screenshot `dd-04`). After each prep stop: the crew's condition, what the next stop is (as far as our leads can see), and the calls we already allow (pull out, let them run, take command). Our multi-map jobs and prep stops have the steps; this gives them a pause that reads like D&D's. Exits stay as they are. *Medium.*
4. **Rivals who meet you** (D&D Trials, Auroso's dispatches). A rival tong's crew on the same job (contested offers, E4) or after the same target; "they know about Mei" when a rival has scouted you; a news line when a rival takes work you passed on. Fits `docs/RIVAL-TONGS.md` and was already planned; these games say it is the part that makes rivals felt. *Medium to large; needs the owner to unpark E4.*
5. **Saved crews** (D&D's Vanguard and Second Watch, stand-ins). Name a crew; it fills the squad board, and the board still shows the read and lets you change anyone. Speeds up a growing roster; a stand-in rule fills a gap from the bench. *Small to medium; one save field.*
6. **An honest range on the risk read** (D&D's "82-98% to clear · a death is unlikely · clarity: fair"; Auroso's grade range). Only where the range is the real uncertainty (what our leads have not seen), never a separate estimate; "shown risk equals used risk" holds. The death line in words already matches our rule. *Medium; needs care in `core/risk.js`.*
7. **Explain the read on tap** (Arcdrake's "Explain this estimate"; GMS). Our crisis rolls already carry their notes (`crewRoll`); one tap from the plan bar to "what moved this" fits the iOS rule. *Small.*
8. **A failure that makes story** (Arcdrake's nemesis). A botched job can leave a named enemy (the guard who saw a face, the rival runner who got away) who comes back. Fits our tongs and the adventure log. *Medium; needs writing.*
9. **Contracts that end** (D&D's oaths). A runner's terms run out and they ask for what they are worth now; ties into loyalty and rival offers. Answers our own open question. *Medium; a save change.*
10. **Setting the terms of a job** (Arcdrake's clauses, Auroso's grade and fee). One term per job (ask more and take more heat; take less and gain trust) through clients' trust. Two of four rivals are built on it. *Medium; must stay inside the risk read.*
11. **Wear you can read** (D&D's condition, stress, fatigue with "unfit" lines). We have injuries and days held; a single plain "fit / worn / unfit to go" per runner with its reason might do the same with less. *Check first whether it is missing in play.*
12. **The roll you can see** (D&D's bone die: who takes point, who lends a hand, "seen a room like this before", the DC and the d20). Our crisis breakdown has the same parts; showing a die and the margin could make crises more tactile. Pure presentation; keep the roll in core (`core/rng.js`). *Small; a mockup first.*

**Not taking, and why:**
- **Adventurers choosing their own work** (Auroso). Our squad board is the game; this gives it away.
- **Real-time timers** (Arcdrake, GMS). Already rejected (decision log 2026-11-21).
- **A full league table of 72** (D&D). Our tongs are a city's houses, not a sports table; promotion and relegation would make the street a fixture list. A visible ladder (section 5, point 3) is the part worth having.
- **A pre-mission speech** (D&D). A right-or-wrong guess before every job; Joss's voice already carries this. Revisit only as a rare moment (a big job, a funeral).
- **Formations and per-runner orders as menus** (D&D). Our approach, orders chips and the Engine 2 pull-out thresholds cover it with fewer screens.
- **Percentage chips on every choice** (Arcdrake). The clutter critics name.

## 7. How this changes our thinking

1. **Our edge is the call, not the read.** Every rival makes the pre-run read the decision and then watches. Ours is the only one where the player decides inside the job. Protect that above any idea in section 6; where an idea adds a screen before the job, check it doesn't take a call out of it.
2. **The people are the product; the report is where they are seen.** D&D's report shows how much a person-first report does with data the run already has. Item 1 in section 6 is cheap and goes straight at the owner's core feeling.
3. **Rivals need to be met, not read about.** This is the strongest outside signal so far for unparking contested offers (E4), in some form.
4. **Pace between runs may need a fast path; the playtest decides.** ~~With harder jobs now several days long, a "continue until something happens" is close to necessary.~~ Corrected 2026-12-07 (owner): the jobs themselves never need watching (a hands-off crew runs on its own and stops only for a call-in), so the only cost is a tap of Continue per quiet day. With several crews out and offers coming in, most days may have something in them, and Today fills quiet days with lines. Ask in the playtest whether the player taps through empty days; if rarely, drop `drafts/PROPOSAL-continue-until.md`.
5. **Our space is clear, but not empty for long.** Four games of this shape in three months, most by solo developers. A playtest and a public build sooner matter more than one more system.

## 8. Questions for the owner

**Answered 2026-11-28:** proposals written for items 1-5 of section 6 and for staff (with old runners moving into it) and the chronicle: `drafts/PROPOSAL-report-people.md`, `-continue-until.md`, `-stop-pause.md`, `-rivals-meet-you.md`, `-saved-crews.md`, `-staff.md`, `-chronicle.md` (decision log 2026-11-28). The setting is distinction enough (owner). The questions below stay open inside those proposals.


- ~~Which of section 6's items should become proposals?~~ Answered 2026-11-28 (above): items 1-5, plus staff and the chronicle.
- Should rival tongs meet the player directly (a crew on the same job, or a race to the same target), unparking E4?
- Do you want a visible ladder (named tiers you climb) beyond rank in words?
- Is our "death only by consent" rule something to say on the store page and the first screen, as the difference from D&D?

## 9. Still to check

What we still don't know after five passes (three played: sections 1.1-1.10 and 1.14; two read: sections 1.11-1.13). Ranked by how much it bears on our choices. "Play" means a session in the itch browser build; "read" needs the session's network to allow the host named.

**Played (2026-11-29, section 1.14), no longer open:** a death on screen, from the warning to the memorial; the people over eight years (vows kept, retirements, grief, grudges, kin, a nemesis); the Fog in play; oath renewals with rival bids; season ends and the year in review; Simulate Year; D&D at 390px and 844×390; the first-day tours.

**Still open from play:**
1. **Past Bearing** (stress at 92): its three paths and its warning. No one reached it while watched; it needs a guild run hard by hand.
2. **A grudge refusing a withdrawal** in a fight, and whether that can kill.
3. **The market from the other side:** selling a delver, a rival's approach for one of ours mid-season, a loan.
4. **The other hands-off paths:** Resolve the rest, Watch mode, and Quest Board work reporting back.

**Read (2026-11-29), no longer open:** Steam reviews (183, section 1.13; the store's own review feed refused this session, so the 476 total couldn't be read in full), the forum threads and the developer's replies (all 90, section 1.13), the remaining devlog posts (section 1.12). The fan wiki was checked and set aside (generated pages, nothing new).

**Still open from reading:**
5. **The rest of the Steam reviews** (about 290 more, most of them short or non-English), if the store feed ever opens to us. The 183 read already cover the most helpful and the most recent.
