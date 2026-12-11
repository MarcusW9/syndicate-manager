# Proposal: traits and archetypes, the long list

Written 2026-12-10 (owner: "come up with some interesting traits and archetypes like the lone wolf one I made earlier", then "build an exhaustive list"). **The first batch (section 5) is built** (owner: "build the first batch", 2026-12-10), **and a second batch** (section 5, 2026-12-11); everything else is still a menu to pick from. Names and numbers are first drafts for the owner to change.

Lone Wolf (`data/traits.js`, 2026-12-09) is the model: a **born** trait that only works in **a situation the player sets up**, so it changes who gets sent and with whom. It gives a small, readable bonus (+2), works both on rolls and in fights, and its downside is the situation itself.

---

## 0. Before the list

### Rules every entry follows

- **Shown, never hidden.** Every effect appears in the roll breakdown as a note ("Lone Wolf, alone +2"), and on the plan when it changes the read.
- **No trait takes a choice away** (the earned-traits rule, `drafts/earned-traits-backlog.md`). A downside is a penalty plus a warning from Joss, never a refusal.
- **The death rule holds** (CLAUDE.md design rules). No trait adds a death the player wasn't shown. Anything that touches extracting, withdrawing or the last runner standing is marked **death-rule check** and needs the risk read and the long sims (`npm test`) before it ships.
- **Morale isn't read by anything** (`docs/ARCHITECTURE.md` section 3: the owner agreed to cut it). Ideas that would naturally use morale use Nerve instead.
- **Seeded** (`core/rng.js`). Everyone is 18+. New names in the lore (people, places) go through `add-lore`.

### How ready each one is

- **Now**: reads state the game already has (`CREW_RULES` in `core/crew.js`, crisis situations, alert, heat, fight statuses, `foeTags`, `record`).
- **Small**: needs one new counter, flag or field (maybe a save bump).
- **Waits**: needs a system that isn't built (runner ties, bonds and rifts, contested jobs, a time of day, clinic costs).

### Clashes with existing names (found while writing)

- **Spotter** and **Breacher** are already payloads (`data/builds.js`: Spotter's Eye, Breacher). The archetypes I suggested earlier under those names are renamed **Lookout** and **Sapper** below.
- **Vendetta** (from my earlier list) overlaps the agreed **grudge tie** (`drafts/PROPOSAL-runner-ties.md`). It is kept below as a born trait about a *tong*, not a person, so the two don't overlap.
- **Home Turf** is close to **District Rhythm** (earned, temporary). The born one lasts and is stronger at home. Keep both, or drop one.
- **Typhoon Legs** (backlog, "waits for weather penalties") can be built now: crises already carry a `weather` situation (`data/situations.js`).

---

## 1. Born traits

Tier is the rarity a recruit rolls it at (`TIER_ODDS`: common 60%, uncommon 28%, rare 10%, exotic 2%). Leanings are the tags that steer recruit generation (`data/tags.js TRAIT_TAGS`).

### 1a. Company: who they're with (Lone Wolf's family)

| Trait | Tier | Leanings | What it does | The catch | Ready |
|---|---|---|---|---|---|
| **Pack Animal** | uncommon | warm | +1 on a roll for each able crewmate after the first (at most +2). In a fight, +1 Nerve while two or more crewmates are standing. | −2 when alone, so they're poor on solo side work. Lone Wolf's opposite. | Now (`able`) |
| **Crowd Shy** | common | wary | +1 on a crew of two or fewer. | −1 on a crew of four or more. A softer Lone Wolf. | Now |
| **Wingman** | uncommon | warm, calm | When they back someone up or lend Teamwork, the roller gets 1 more. | −1 when they make the roll themselves. | Now (`backup`, `helper`) |
| **Prima Donna** | common | hot, charming | +2 when they're the best on the crew at the stat being rolled. | Never lends Teamwork and never backs anyone up. | Now |
| **Quiet Company** | uncommon | calm, wary | Doesn't count as an extra body for the stealth penalty for too many people inside. | −1 Social. People forget they were there, clients included. | Now (`spotted` rule) |
| **Talks Too Much** | common | charming | +1 Social. | On a stealth job, the crew's first Stealth roll is −1. | Now |
| **Understudy** | uncommon | curious | When the runner a roll needed is down or missing, they take the roll at +2 and the short-handed penalty doesn't apply. | −1 on rolls while nobody is missing. They hang back. | Now (`missing`) |
| **Big Sibling** | uncommon | warm | Rookies on the job with them get +1 Nerve and grow 25% faster from that job. | If a rookie is hurt on their job, they take −1 Nerve on the next one. | Small (`development.js`) |
| **Trust Issues** | common | wary, cold | +2 Awareness against ambushes, flanks and twists. | Teamwork only pairs them with runners they've done 3 or more jobs with. | Now (`record.with`) |
| **Instigator** | common | hot | Everyone on the crew gets +1 to hit in a fight's first round. | On a con job, the crew's Social rolls are −1. | Now |
| **Peacemaker** | uncommon | calm, warm | A Hothead on the same crew acts without orders half as often. A grudge pair on the crew loses its −1. | −1 in a fight's first round, because they try talking first. | Now (Hothead), Waits (grudge ties) |

### 1b. Pressure: when it goes wrong

| Trait | Tier | Leanings | What it does | The catch | Ready |
|---|---|---|---|---|---|
| **Redliner** | uncommon | hot | +1 on every roll for each alert step the job has reached. | −1 while the alert is still at 0. Quiet bores them. | Now (`alert`) |
| **Perfectionist** | uncommon | calm | +1 on every roll while the alert is at 0. | −2 once it has risen. Redliner's opposite. | Now |
| **Cornered** | rare | cold, haunted | +2 on rolls once anyone on the job is hurt. In a fight, +3 to hit if they're the last runner standing. | Does nothing until things go wrong. Overlaps Corner Fighter and Steady Under Fire (earned +1s): stack or not? | Now; **death-rule check** |
| **Ice Water** | rare | calm | Ignores the penalty for being watched when heat is left to ride, and the first injury penalty of a job. | −1 Social. Hard to warm to. | Now |
| **Clutch** | uncommon | calm | +2 on stabilising a critical crewmate and on every roll in an escape crisis. | −1 on the job's first roll. | Now |
| **Choker** | common | wary | +1 on easy rolls (difficulty 5 or less). | −2 on hard rolls (6 or more). Overconfident (earned) in reverse. | Now |
| **Slow Starter** | common | calm | +1 on every roll after their second. | −1 on their first roll of a job. | Now |
| **First Through the Door** | common | hot | +2 on their first roll of a job. | −1 from their fourth roll on. A born, lasting cousin of Riding High. | Now |
| **Pain-Fed** | uncommon | hot | A light injury on the job gives +1 Shooting and +1 Close combat for the rest of the job, instead of its penalty. | Their injuries take a day longer to heal. | Now |
| **Freezes** | common | wary | +1 Awareness. They see it coming. | −2 on their next roll after a crewmate goes critical. Joss warns about it on the plan. | Now |

### 1c. Getting out

| Trait | Tier | Leanings | What it does | The catch | Ready |
|---|---|---|---|---|---|
| **Slippery** | common | wary | +3 to dodge in fights. A job that ends in an abort or an extract costs 1 less heat. | −2 to hit. | Now |
| **Rear Guard** | uncommon | calm | On an extract or a withdrawal, everyone else gets +2 on the way out. | They're the last out, and the exit's risk read says so. | Now; **death-rule check** |
| **Never Leaves Anyone** | uncommon | warm | When the crew extracts a critical runner, that serious injury heals in 14 days instead of 21. | −1 Nerve on a job where the crew pushes on with someone critical. | Now |
| **Knows Every Back Door** | uncommon | curious | +2 in escape crises on foot (not at the wheel). | −1 on entry. They're always looking for the way out. | Now (situations) |

### 1d. Heat and the law

| Trait | Tier | Leanings | What it does | The catch | Ready |
|---|---|---|---|---|---|
| **Showboat** | common | hot, charming | +2 on loud jobs. Their standing grows faster after a clean job. | +1 heat on every job they're on. | Now |
| **Ghost** | rare | cold, wary | Never appears on a rival tong's scouting slate, so no rival makes an offer for them. Their first failed Stealth roll of a job doesn't raise the alert. | −2 Social. Nobody remembers their face. | Now |
| **Has a Sheet** | common | hot | +1 Social with street people. A record is a kind of credibility. | +1 heat on any job with a police crisis. | Now (`police` situation) |
| **Clean Record** | uncommon | calm | +1 in police and law crises, and a police crisis they're in costs 1 less heat. | −1 on loud jobs. They're careful never to get a record. | Now |
| **Face in the Crowd** | common | calm | Never picks up Known Face. +1 Stealth in crowd crises. | −1 Social in crowd crises. Nobody listens to them either. | Now |
| **Ex-Precinct** | rare | cold | +2 in police crises. They know the procedure from the other side. | −1 Social with street people. Some doors stay shut. | Now; lore check (`add-lore`) |

### 1e. Where they're from

**Home Turf ({district})** (common): +2 on rolls in their home district, and jobs there cost 1 less heat. The catch is −1 Social everywhere else. Small: the district comes from their backstory when it names one (`data/recruitPools.js ORIGINS` uses `{district}`).

District flavours, if the owner prefers one trait per place over one trait with a blank:

| Trait | District | What it does | The catch | Ready |
|---|---|---|---|---|
| **Tenement-Born** | Old Town | +1 on entry and escape crises in Old Town. Stairwells, rooftops and fire escapes. | −1 on corp-tech crises. | Now |
| **Dock Rat** | the Docks | +1 Strength in fights at the Docks, and +1 Piloting on the water. | −1 Social in Glass Heights. | Now |
| **Market Child** | Night Market | +1 Social in crowd crises, and +1 on street-tech crises. They can spot a fake implant. | −1 Stealth in quiet places. Silence makes them twitchy. | Now |
| **Hill Commuter** | Glass Heights | +1 on corp-tech crises, and +1 on entry in Glass Heights. They know which doors take a borrowed pass. | −1 Social with street people. | Now |
| **Course Regular** | the Basin | +1 Social on Racing Association clients' jobs. | −1 on Basin jobs on race nights, if race nights become a system. | Now; Waits for the race-night part |
| **Tide-Reader** | the Silt | +2 in weather crises, and Silt jobs take a day less. They know the tide clock. | Rare before the Silt opens (District rank). | Small |
| **Storm-Steady** | anywhere | +2 in weather crises (typhoon signals and gales). This is the backlog's Typhoon Legs, as a born trait. | None. It's narrow already. | Now (`weather` situation) |

### 1f. Money and loyalty

| Trait | Tier | Leanings | What it does | The catch | Ready |
|---|---|---|---|---|---|
| **Thrifty** | common | money | Asks for 15% less wage, and less at renewal. | Rival offers tempt them more, as with Greedy. | Now |
| **Mercenary** | common | cold, money | +1 on every roll on a job with a bonus or a big score at stake. | Rival offers tempt them twice as much. Never rolled with Loyal. | Now |
| **Old Guard** | rare | warm | Ignores buyout offers while any founder is still in the tong. +1 Nerve on a job with a founder. | −1 Nerve for a season after a founder leaves or dies. | Now |
| **Hall-Proud** | uncommon | warm | +2 in fights defending their own hall. | −1 Nerve on expeditions away from it. | Now (`hall`, raids, expeditions) |
| **Sworn Before** | uncommon | wary | Arrives having left another tong. Our reads on that tong start one level higher, and +1 against its runners on a contested job. | That tong's offers for them are likelier. | Small; Waits (contested jobs) |
| **Owes a Lender** | common | money | +1 on that lender's jobs (Madam Rao, by default). | Part of their wage goes to the lender, and they take −1 Nerve until a job for the lender clears the debt. | Small; lore check |

### 1g. Body and chrome

| Trait | Tier | Leanings | What it does | The catch | Ready |
|---|---|---|---|---|---|
| **Chrome-Tolerant** | uncommon | chrome | Neural load builds at half the rate. | Their implants' bonuses are 1 smaller. The body damps them. | Now |
| **Quick Healer** | rare | — | Injuries heal 30% faster. | None (a rare trait can be a clean upside, as Veteran is). | Now |
| **Old Injury** | common | haunted | +1 Judgement. They've learned the hard way. | −1 Speed and −1 Agility, and injuries take a day longer to heal. | Now |
| **Big Frame** | common | — | +1 Strength and +1 Endurance. | −1 Stealth and −1 Agility. | Now |
| **Small and Quick** | common | — | +1 Agility and +1 Speed. | −1 Strength. | Now |
| **Workhorse** | common | calm | Fatigue builds half as fast. | A rest day restores less. | Now |
| **Light Sleeper** | uncommon | wary | +2 Awareness when their hall is raided: nobody gets the jump on them. | Fatigue recovers 25% slower. | Now |
| **Night Owl** | common | — | +1 on night jobs. | −1 on day jobs. | Waits (no time of day yet) |

### 1h. Mind and manner

| Trait | Tier | Leanings | What it does | The catch | Ready |
|---|---|---|---|---|---|
| **Gambler** | uncommon | money, superstitious | Once a job, rerolls a failed roll. | If the reroll fails too, it adds 1 heat. Never an injury. | Now |
| **Improviser** | uncommon | curious | +2 on the first roll after a twist. | −1 on a stealth approach. They hate waiting. | Now |
| **By the Book** | common | calm | +1 when the crew is the job's recommended size. | −1 when it isn't. | Now (`recommended`) |
| **Cold Reader** | rare | cold, charming | +2 Social in threat crises. They see the bluff. | −1 Teamwork. They read their crewmates too. | Now |
| **Bad Liar** | common | warm | Clients they work for give +1 trust. People believe them. | −2 Social on a con approach. | Now |
| **Quick Study** | uncommon | curious | Grows 25% faster. | Their ceiling (potential) is 1 lower. | Now |
| **Late Bloomer** | uncommon | calm | Grows slowly for their first 25 jobs, then 50% faster. | A slow first season. | Small |
| **Stubborn** | common | cold | Stats fade with age half as often. | Grows 15% slower, and a training focus moves less. | Now |
| **Lucky Charm** | common | superstitious | Once a job, a roll failed by 1 passes. | If they're injured the charm is lost, and they take −1 Nerve until their next job. | Now |
| **Joker** | common | warm | After a crewmate fails a roll, the next roll by anyone on the crew gets +1. They break the tension. | −1 Social in Glass Heights. | Now |
| **Hoarder** | common | money | Once a job, a used consumable (a medkit charge, a breaching charge) comes back. | The carry grid is one cell smaller. | Now (`gear.bag`) |
| **Tinkerer** | uncommon | curious, chrome | Their gear works better: kit perks are 1 stronger, and a Liner can Overcharge without venting afterwards. | −1 Social. They'd rather talk to machines. | Small |

### 1i. Fight-only

| Trait | Tier | Leanings | What it does | The catch | Ready |
|---|---|---|---|---|---|
| **Opener** | common | hot | +2 to hit in round 1. | −1 to hit from round 3. | Now |
| **Finisher** | uncommon | cold | +2 to hit an enemy that's already hurt or has a cracked plate. | −1 against a fresh target. | Now |
| **Crowd Fighter** | uncommon | hot | +1 to hit for each enemy up beyond three. | −1 against a lone enemy. | Now (`enemiesUp`) |
| **Machine Hater** | common | hot | +2 to hit synthetic enemies (drones). | −1 Hacking. They'd rather break it. | Now (`foeTags`) |
| **Plate Reader** | uncommon | curious | +1 damage against armoured enemies. | −1 to hit against unarmoured ones. | Now (`foeTags`) |
| **Counterpuncher** | uncommon | — | When an enemy shot at them misses, +2 on their next attack. | −1 Nerve after they're hit. Overlaps the Counter move: make it a lighter, born version. | Now (`onMissed`) |
| **Soft Hands** | rare | warm | Their hit leaves an enemy that would break shaken instead of down, and a fight where they downed nobody costs 1 less heat. | −2 damage. | Now (`shaken`) |
| **Covering Fire** | uncommon | calm | Once a fight, the crewmate most likely to be shot this round gets +2 Nerve against it. | They give up their own attack that round. | Small |
| **Bullet Magnet** | common | hot | +1 to hit. They're always out in front. | Enemies pick them first. | Small (targeting) |

### 1j. Rare and exotic

| Trait | Tier | Leanings | What it does | The catch | Ready |
|---|---|---|---|---|---|
| **Born Lucky** | exotic | superstitious | Once a job, a roll failed by 1 or 2 passes. | None. | Now |
| **Prodigy** | exotic | curious | Potential 3 above their tier, and one stat grows twice as fast. | Asks for much more at every renewal. | Now |
| **Famous Name** | rare | charming | Arrives already Known. | Rival offers for them come twice as often. Never rolled with Ghost. | Now |
| **Natural Leader** | rare | calm, charming | Leadership grows twice as fast. | Wants the lead: −1 Nerve on a job where someone else is in the Leader seat. | Now |
| **Ghost Circuit Friend** | rare | chrome, curious | +1 Hacking on street-tech. Once a season, a free intel side task. | Hoi-Sing jobs: −1 Nerve, because the grid company knows the name. | Small; lore check |
| **Bad Penny** | exotic | haunted | Once a career, a runner who would die is carried out critical instead. | None, but it softens the death rule. **Owner's call.** | Now; **death-rule check** |

### 1k. Pairs that should never roll together

Add these to `data/tags.js` (a trait-level clash list, beside the tag `CLASHES`):

- Lone Wolf and Pack Animal. Perfectionist and Redliner. Slow Starter and First Through the Door.
- Ghost with Showboat or Famous Name. Loyal with Mercenary or Thrifty.
- Big Frame and Small and Quick. Has a Sheet and Clean Record.

---

## 2. Earned traits (story arrivals, hidden progress)

These follow the `core/earned.js` rules: hidden counters, a note from Joss when one arrives, at most two temporary traits at once.

| Trait | Kind | What earns it | What it does | Ready |
|---|---|---|---|---|
| **Hall Guard** | lasting | Held their hall in two raids | +1 Nerve and +1 to hit defending a hall. | Now |
| **Ambush-Wise** | lasting | Flanked or ambushed three times | The first flank against them in a fight gets no bonus. | Now |
| **Last Out** | lasting | The last one out on three extracts | +1 in escape crises. | Now |
| **Carried Home** | lasting | Carried out critical twice | +1 Nerve when someone else is hurt, −1 Speed. | Now |
| **Typhoon Legs** | lasting | Two weather crises (backlog) | Ignores the first weather penalty on a job. | Now (`weather`) |
| **Tide-Wise** | lasting | Five jobs in the Silt | +1 in Silt weather and escape crises. | Now |
| **Drone-Wary** | lasting | Five fights with drones | +1 to hit synthetic enemies. | Now |
| **Neighbourhood Hero** | lasting | Three jobs for small clients in one district (Mrs. Ip, Forewoman Tse) | +1 Social in that district. Crowd crises there lean their way. | Now |
| **Quiet Hands** | lasting | Five fights without firing a gun (blades, fists, bows) | A quiet fight costs 1 less heat. A light version of the Stringer's Ghost kills. | Now |
| **Road-Hardened** | lasting | Three expeditions | Fatigue builds slower away from home. | Now |
| **Knows the Desk Sergeant** | lasting | Four police crises | A police crisis costs 1 less heat. | Now |
| **Hard Exit** | lasting | The backlog's rethink: three extracts | +1 on the stabilise roll in a critical. | Now |
| **Survivor's Guilt** | temporary, setback | A crewmate died on a job they were on | −1 Nerve. Fades after five jobs, longer if they had a bond. | Now; pairs with ties' grief |
| **Lucky Escape** | temporary | Survived pushing on at death's door | +1 Nerve, −1 Judgement. They think they can't be touched. Fades after three jobs. | Now |
| **Big Score Fever** | temporary | Was on a big score | +1 on jobs with a bonus at stake, −1 on ordinary ones. Fades after two ordinary jobs. | Now |
| **Homesick** | temporary, setback | A long expedition | −1 Nerve. Fades after a week at their hall. | Now |
| **Chrome Shy** | temporary, setback | Hit neural burnout | −1 in neural crises until three days of rest. Partner to Burned Out. | Now |
| **Rival's Mark** | temporary | Dropped a rival tong's runner on a contested job | That tong's runners pick them first, and they take −1 Nerve against them. Fades after a season. | Waits (contested jobs) |
| **Teacher's Pet** | lasting | A season under the Elders' Table Trainer | Grows 10% faster for good. | Small |
| **Back-Street Medic** | lasting | Backlog | Treats light injuries at the hall for free. | Waits (clinic costs) |
| **Owes a Favour** | lasting | Backlog: a client rescued the crew | +1 trust with that client. | Waits (rescues) |

---

## 3. Archetypes (specialisations)

The existing format (`data/specialisations.js`): stats needed, a number of qualifying jobs, then the effect. One per runner, learned at a level-up. **Existing:** Marksman, Stringer, Drone Jockey. **Already planned:** the Brawler and the shotgun (design log 2026-12-09), which go through `/add-weapon`.

### 3a. In the fight

| Archetype | Kit or seat | Needs | Qualifying jobs | Effect | Ready |
|---|---|---|---|---|---|
| **Brawler** | fists or gauntlets, inside | Close combat 10, Strength 10 | 3 fights at close range | Once a fight, a charge through a group knocks bodies back and leaves them shaken. *Planned.* | `/add-weapon` stage 4 |
| **Sweeper** | shotgun, inside | Shooting 10, Strength 8 | 3 jobs carrying it | A blast hits two bodies in a group at close range, +1 against swarms. *Planned.* | `/add-weapon` |
| **Linesman** | Liner, inside | Marksmanship 10, Judgement 8 | 3 jobs carrying it | Overcharge needs no vent round afterwards, and the beam banks once more. | Small |
| **Duelist** | blade or fists | Close combat 10, Agility 10 | 3 fights | +2 to hit when only one enemy is up. Once a fight, a parry turns a hit into a miss. Lone Wolf for fights. | Now |
| **Bodyguard** | any, inside | Endurance 10, Teamwork 8 | 3 jobs where the crewmate beside them came home unhurt | Once a fight, takes the shot aimed at a crewmate, with +1 armour soak. | Small (`onAllyTargeted`); **death-rule check** |
| **Wall** | vest, inside | Endurance 10, Strength 10 | 3 fights | Enemies aim at them first in round 1, and their armour soaks 1 more. The tank. | Small (targeting) |
| **Lookout** | outside seat | Awareness 10 | 3 jobs outside | From outside, the enemy most likely to land its shot starts the fight marked. Flanks get no bonus. (Renamed from Spotter.) | Now (`marked`) |
| **Sapper** | breaching charges | Demolitions 10 | 3 loud jobs with charges | In round 1, a charge cracks plates and leaves one group shaken. +1 heat a fight. (Renamed from Breacher.) | Now |
| **Field Medic** | medkit | Medical 10, Nerve 8 | Stabilised someone 3 times | Once a fight, gets a downed runner up at low health instead of attacking. +1 on stabilising. Overlaps the combat medic in `PROPOSAL-medical.md`. | Small; **death-rule check** |
| **Firestarter** | Incendiary payload | Demolitions 8, Shooting 10 | 3 fights with Incendiary | Burning lasts a round longer. A burning enemy that breaks shakes its group. | Now (`burning`, `shaken`) |
| **Vector** | Cytotoxic payload | Medical 10 | 3 fights with Cytotoxic | Infected spreads one more time. | Now (`infected`) |
| **Gridjacker** | deck | Hacking 12 | 3 jobs on the wire | Once a fight, turns a drone to fight for the crew for a round. The techromancer from `PROPOSAL-combat-builds.md`. That proposal's psion is left out: the world has no magic. | Small (`jamTakesOut`) |
| **Swarm Keeper** | drone | Piloting 10, Hacking 8 | 3 jobs flying | Flies a small swarm of drones instead of one. | Waits (drone swarms) |

### 3b. On the job (not the fight)

| Archetype | Kit or seat | Needs | Qualifying jobs | Effect | Ready |
|---|---|---|---|---|---|
| **Wheelman** | Wheels | Piloting 10, Nerve 8 | 3 jobs at the wheel | +2 on the getaway, and the van arrives a round early on a loud job. Stacks with Ghost Driver (earned). | Now |
| **Cat** | inside, stealth | Stealth 10, Agility 10 | 3 stealth jobs where they raised no alert | A stealth job takes no extra day. Their first failed entry roll is retried. | Now |
| **Grifter** | con approach | Social 10, Judgement 8 | 3 con jobs | Once a con job, a failed Social roll doesn't raise the alert. | Now |
| **Wire Rider** | deck, on the wire | Hacking 10 | 3 jobs on the wire | One more action on the wire, and neural load is 25% lower. | Now |
| **Cleaner** | any | Stealth 10, Judgement 8 | 3 jobs with nobody hurt and no alert | −1 heat after any job where nobody was hurt. Known Face never sticks to the crew. | Now |
| **Shot-Caller** | Leader seat | Leadership 10 | 3 jobs as leader | Once a job, a crewmate rerolls a failed roll. Check against `PROPOSAL-leadership.md`. | Now |
| **Solo Hand** | side work alone | any main stat 12 | 3 solo side tasks | Solo side work takes a day less and pays 10% more. The Lone Wolf's archetype. | Now |

### 3c. Back office and side work

| Archetype | Kit or seat | Needs | Qualifying jobs | Effect | Ready |
|---|---|---|---|---|---|
| **Fence** | side work | Social 8, Judgement 10 | 3 selling side tasks | Taken gear sells for 20% more. | Now |
| **Scout** | intel side work | Awareness 10 | 3 intel side tasks | Intel lasts a week longer and gives 1 more. Rival reads go stale slower. | Now |
| **Courier** | side work | Speed 10, Piloting 8 | 3 delivery side tasks | Side tasks take a day less. | Now |
| **Negotiator** | any | Social 10, Judgement 10 | 3 jobs where a talk option was taken | Clients' pay offers are 10% higher, and raid settlements are cheaper. Overlaps the Broker seat at the Elders' Table. | Small |
| **Mentor** | any | Teamwork 10, Leadership 8 | 3 jobs with a rookie | Rookies on their jobs grow 25% faster. Overlaps Big Sibling: pick one. | Small |

---

## 4. Builds that fall out of these

Combinations that make a crew feel like a plan (and their counters):

- **The solo burglar:** Lone Wolf, Ghost and Cat. *Counter:* fights with a crowd, where nobody covers them.
- **The family:** Pack Animal, Big Sibling, Wingman and a Shot-Caller. *Counter:* stealth jobs that punish extra bodies, unless one of them has Quiet Company.
- **The loud crew:** Redliner, Showboat, Instigator and a Sapper. *Counter:* heat. Every job costs more.
- **The silent crew:** Perfectionist, Quiet Company, a Stringer and a Cleaner. *Counter:* the first raised alert, which costs the Perfectionist 2.
- **The last stand:** Cornered, a Bodyguard and Clutch. *Counter:* it only works when things are already going wrong.
- **Machines:** Machine Hater against a Gridjacker. One wants to break the drone and the other wants to borrow it.

---

## 5. If the owner wants a first batch

**Built 2026-12-10** (save v121; the design log row of that day has the numbers; `tests/bornbatch.test.js`). What changed from the entries above while building:

- **Perfectionist** is −1 a step of alert, not −2 (−6 at full alert was harsher than any other trait).
- **Redliner** and **Perfectionist** count on main jobs only: side work has no alert.
- **Storm-Steady** was picked over Typhoon Legs.
- **Ghost**'s alert save is the first failed Stealth roll on a job that would raise the alert; the plan's risk read leaves it out, so it errs on the cautious side.
- Lone Wolf and Pack Animal, and Redliner and Perfectionist, never roll on the same recruit (`data/tags.js TRAIT_CLASHES`).

**Second batch built 2026-12-11** (save v122; the design log row of that day has the numbers; `tests/bornbatch2.test.js`): First Through the Door, Slow Starter, Prima Donna, By the Book, Has a Sheet, Clean Record, Opener, Crowd Fighter, Plate Reader, the Sapper and the Firestarter. What changed from the entries above while building:

- **First Through the Door** and **Slow Starter** count the runner's own crisis and incident rolls on a main job; the plan's read shows each runner's first roll (the roll the first incident makes).
- **Prima Donna** needs someone else on the job to outshine (not alone) and a tie is not the best; the roll's notes name them when they would have backed up or helped.
- **By the Book** counts the bodies still able, as the short-handed rule does, and never at the wheel.
- **Has a Sheet**'s "street people" are a client loyal to small crews (`prefers: 'street'`; the client's page says so); its heat comes once a job, at the first crisis with the police in it, whatever the choice.
- **Clean Record** reads `police` as well as `law` (five police crises have no `law` tag); the heat saved is 1 a police crisis that cost any; a loud job is a loud approach or one gone loud.
- **Crowd Fighter** is capped at +2.
- **Plate Reader**'s +1 damage is a weapon damage point (3 HP on a plain hit, enough to get through a plate; doubled on a strong one); "armoured" is a body that came in behind a plate.
- **Sapper**: the charge goes in by itself at the start of round 1, into the group with the most bodies up; it also ends a quiet fight.
- **Firestarter**: "a burning enemy that breaks" is read as one that drops (bodies run as a group); the gate counts jobs fought with Incendiary, once a job, not fights (a loud job can hold three).
- First Through the Door and Slow Starter, Prima Donna and Wingman, Has a Sheet and Clean Record never roll on the same recruit.

Picked because they make Lone Wolf a real choice, read state that already exists, and don't touch the death rule:

1. **Pack Animal**: Lone Wolf's opposite.
2. **Redliner** and **Perfectionist**: a pair that changes how you feel about the alert.
3. **Quiet Company**: one line in the `spotted` rule.
4. **Wingman**: makes who-stands-beside-whom matter on the board.
5. **Ghost**: the rival-offer half is the interesting part.
6. **Machine Hater** and **Finisher**: fight traits that use `foeTags` and cracked plates.
7. **Storm-Steady** or **Typhoon Legs**: the `weather` situation is waiting for someone to read it.
8. Archetypes: **Duelist** and **Lookout** (both Now), then the Brawler when its turn comes.

Each one, as with Lone Wolf, needs: the trait data and tags, the rule, an icon and a trait picture (`ui/traitart.js`), tests, a save bump if a fight runner gains a field, and rows in the design log, changelog and screenshot log.

## 6. Questions only the owner can answer

1. **Born downsides:** some of these are setbacks you're born with (Choker, Freezes, Has a Sheet). Today only Superstitious and Greedy lean that way. More of them, or keep born traits mostly upside?
2. **One trait with a blank, or one per place:** Home Turf ({district}), or the six district flavours?
3. **Stacking:** do born and earned versions of the same idea stack (Cornered with Corner Fighter, First Through the Door with Riding High)?
4. **Bad Penny:** a once-a-career escape from death softens the death rule. In or out?
5. **How many born traits** should a recruit carry once the list is four times longer? It's about two today.
