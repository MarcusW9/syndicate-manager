# Options: making the crew's strengths and growth felt

Started 2026-12-18. A thinking file, not a decision: options are noted here to compare before any proposal. Nothing is built. When one is chosen it gets its own `PROPOSAL-` file and a design log row.

## The problem (owner, after playing)

"I'm not sure I feel the impact of my guys' strengths or their progression. I can't really feel like they're getting stronger apart from the fact that they are doing well in harder missions."

Why, as far as we can tell:
1. **Difficulty rises with them.** Harder jobs as they improve keep the felt challenge flat (a treadmill). Power is felt against something that stays the same size.
2. **Growth is a small number among many.** One point in one of 18 stats, read as odds in words.
3. **A strength moves odds, it rarely opens anything.** Stealth 14 instead of 12 changes a percentage nobody sees.
4. **The crew rolls as one.** Who you sent seldom decides how a crisis goes (numbers below).

The job report already says who grew, so the report is not the gap.

## What the crises ask for (measured 2026-12-18)

All 114 job files: 693 crises, 1,146 choices that roll (abort, extract and sure choices left out).

| Stat rolled | Choices | Share |
| --- | --- | --- |
| Social | 431 | 38% |
| Tech | 251 | 22% |
| Cool | 213 | 19% |
| Stealth | 93 | 8% |
| Awareness | 37 | 3% |
| Combat | 35 | 3% |
| Piloting | 34 | 3% |
| Medical | 27 | 2% |
| Agility | 19 | 2% |
| Demolitions | 6 | 1% |

341 of 693 crises (49%) have any Stealth, Tech or Combat choice. 15 choices use a stat minimum (`requires: { kind: 'stat' }`), 58 a role. A call already shows who rolls and their odds, in a sentence under the label (`core/mission.js describeCrisis`, `ui/jobscreen.js`).

## Options

### A. Crew-based ways through a crisis

Where the scene allows, a crisis offers a **Stealth**, a **Tech** and a **Force** way beside talking and the abort.
- Each pays off differently: stealth is clean (no heat); tech gives an edge (intel, pay); force starts a real fight and adds heat.
- The label leads with the kind and the person: "STEALTH · Mei slips along the catwalk · good odds".
- A way nobody on the crew can take shows locked, with the gap: "Needs Stealth 12. Mei is 11." The week she reaches 12, the door opens: growth you notice.

Builds on: `requires`, `describeCrisis`, the fights.
Open: locked behind a stat minimum or always open with poor odds (lean: locked); rolled out on a five-job pilot, written with the writer-reviewer agent.
Cost: content, crisis by crisis. Small engine change.

### B. Staged operations (one specialist per stage)

A big job is played in stages, each carried by one or two people while the rest wait.
- Example: Mei goes in alone for a keycard (stealth). She's spotted: a call to send Kit to loop the cameras, the muscle to pull her out, or let her talk her way out. The keycard shows the vault is on its own network, so Kit goes in (tech), helped or hurt by how Mei did. The goods are behind guards, so a raid: the fighter is called up from the safehouse (a day or heat) and it's a real fight.
- Each stage's result carries into the next; stages can be found, not planned.
- Stages one after another, a day apart, first. All at once on one big map (Mei sneaking while Kit hacks) is later, maybe only for a finale: much harder on a 390px screen.

Builds on: `core/prep.js` (prep stops a day at a time), `core/multimap.js` (stops, clues, branches), the squad board's slots, call-ins, `core/heists.js`.

How it fits with the rest of the game:
- It **replaces** heists and long jobs' prep rather than joining them: they are already staged, this is the better form of both.
- The crew is shared: a runner on stage 2 can't run side work or hold a post. That is the tension that stops "send the best sneak" being automatic.
- Force stages are where fights come from; the report names who carried each stage; hands-off still works (Joss picks the stage and the backup, the player takes the bail-out calls).

Overload: the game already runs jobs sent away, expeditions, posts, side work and scouting, heists, and raids on the halls, for a crew of about eight. Rules to keep it in hand:
1. One operation in the foreground at a time (Football Manager's one match); everything else settles itself in the background.
2. Background work calls only when it must; fights stay an optional watch; an unanswered call is settled on standing orders at the day's end.
3. One call at a time on Today, most urgent first.
4. Stages a day apart.
5. A target measured by sim before shipping, e.g. at most two or three decisions an in-game day for a crew of eight.

Cost: the largest. Shared stage building blocks (a guard post, a server room, a raid) dressed per job, as prep stops are now.

### C. A rating for every runner on every job (Football Manager's match ratings)

After each job, each runner gets a rating (6.0 to 10) and one line on what they did: "Mei 8.4: got the keycard unseen." A best-of-job pick; form over the last five jobs on their page; Joss notices streaks.
- Felt growth: ratings climb as they grow, against jobs of a similar size.
- Cheap: the run already knows who rolled what and how it went.
- Alone it shows growth more clearly but doesn't make strengths matter more; pairs well with A.

### D. Yardsticks: things that stay the same size

Fixed points to measure the crew against, so the treadmill shows.
- Repeat work that doesn't scale: the job that nearly killed them in week 3 comes back at the same threat, and they walk it. Joss: "A month ago this was a coin flip."
- A named rival crew or enforcer met again and again, who grows more slowly than you.
- Routine work you now outclass settles itself in a line.

Cheap to try (data and a few lines); answers point 1 of the problem directly.

### E. Strength opens work on the board

Who you have, not only your reputation, decides what is offered. A hacker at Tech 15 brings corporate jobs; a sniper with a good rifle brings overwatch contracts; a great face brings talk-only jobs from new clients. "Kit's name is getting around: Veridian-Apex work is open to you."
- Growth becomes new content, not bigger numbers.
- Builds on the board and clients as data; cost is gating rules plus some job tags.

### F. A personal job when someone comes of age (Wildermyth, Darkest Dungeon)

At a milestone (pro, veteran, a trait earned) a runner brings their own job: a debt, a sister, an old crew. They are the centre of it, and it plays to their strength.
- The strongest feeling of "this is their story"; growth unlocks a scene.
- Writing cost per job; could start with one per specialisation and grow.

## How they combine

- A and B are the same idea at two scales: A decides how a moment goes, B decides who carries a whole stage.
- C and D are about seeing growth; A, B, E and F are about growth mattering. One from each pair answers the whole problem.
- Cheapest pair to test in a playtest: A (on five jobs) with D or C.

## Loop-level options (2026-12-18, later the same day)

A to F are fixes inside the loop. These are about the loop itself.

### The loop now, at each time scale

| Time scale | What happens | Working? |
| --- | --- | --- |
| Moment (a fight, a crisis) | Orders, rolls, a fight to watch | Getting good: the fights satisfy |
| Job | Pick, accept or adjust Joss's plan, send or watch, read the report | Works; the main decision is often "is Joss's plan fine?" |
| Week | Wages and rent on Sunday, posts pay, new offers | Tense early, flat late (the late-game cash pile, decision log) |
| Long term | Tong ranks, rivals, halls | A direction, but far off |

The weak link: a job's payoff goes into numbers (cash, reputation, a stat point that happens on its own), not into something the player chooses to invest in their people. Growth is noticed, never chosen.

### Loop models from other games

1. **Blades in the Dark: job, fallout, downtime.** After each job, fallout (heat, injuries, a grudge), then each crew member gets an action or two: train, heal, lie low, a side hustle, a personal project. Growth is chosen. Fits well: training focus, healing and side tasks exist but are passive and spread out.
2. **Football Manager's season.** A season with a goal set by the elders and a review at its end (each runner's season, who's leaving, who wants a raise). The yardstick and the ceremony. Fits: the runner page already shows this season's changes.
3. **XCOM and Battle Brothers: the city pushes back.** A clock always running (a rival spreading, a crackdown building); each job is a move in a bigger fight. Fits the long term; adds pressure, so watch overload.
4. **Darkest Dungeon: success costs something.** Wear and recovery force a wider roster. Partly fits (injuries and rest exist).
5. **Fallout Shelter: send, wait, collect.** Calm and shallow; real-time timers already rejected. Background work only.

First recommendation: job, fallout, downtime inside a season (1 with 2).

### G. Start day: the day as a match, played on a hub

Owner: "you click start day (like start match)", "it takes you to a hub and then you see all the missions playing out for the day, or whatever stages they're at, then call-ins coming, and decisions you make. Also sometimes your guys are pinned down or in trouble and you gotta move people over. The raid is also starting, let's see that."

Continue ("Advance to Tuesday") already moves the day, but the day passes at once and results come as messages. Start day makes the day something you watch, as Football Manager does with a match.

1. **Morning: plan.** Every runner gets something for the day: a job or a stage of one, training, rest, a post, a contact. Downtime folded into the morning; Joss fills in defaults.
2. **Start day: the hub.** A clock runs from morning to night over the city map. Every job, stage, post and trip plays out on it at once, with times: "14:20, Mei's past the guard post." **Calls stop the clock** (real time with pause, so the player always has time to think).
3. **Moving people.** A crew pinned down calls for help; the player sends someone over from another job, a post or the safehouse. They take time to cross the city (district to district), and taking them off their own work costs that work. This is where the crew being shared becomes the decision.
4. **Raids live on the same map.** A raid on a hall starts at its hour; the player can pull people home from jobs in time, or let whoever's home hold. (Sending for help in a big raid is already built: `docs/BATTLES.md`, 2026-12-15.)
5. **Night: the review.** Who did what, a rating per runner, who grew, cash in and out. Sunday is the bigger review; a season the biggest.

What it pulls together: A (options inside a call), B (stages as parts of the day), C (ratings at night), downtime (the morning), urgency (calls while the day is live), overload (one clock, calls one at a time).

Comparable games: **Dispatch** (2025; already in `management-games-comparators.md` as closest in tone: assign people to incidents across a city, they call back, you reassign), **This Is the Police** (a day of incidents on a city map, officers sent and called back, backup sent, a review at the day's end). Researched 2026-12-19: `docs/research/dispatch-games.md` (players love the dispatching itself; every one is called repetitive; failure you can't plan around and days with more calls than people are the other complaints; nine lessons, section 4). Mocked up 2026-12-19: `docs/mockups/2026-12-19-day-hub/` (morning, the hub map first and timeline first, a call, the raid live, night, landscape).

What exists: Today is already a dispatcher (`ui/dispatch.js`, crews out as rows over a map); away jobs already step to their beat for the day and wait on a call (`core/away.js`); calls already pause a job; help can already be sent in a big raid.

What's new and hard:
- **A clock inside the day.** Core now resolves a day in one tick. Events need hours, runners need a place on the map and travel time, and a reinforcement has to join a job or a fight already running. A core change, not only presentation.
- **Not every day is a match day.** In FM most days are training. Quiet days should play in a second or two and go to the review; only days with work out run the full clock.
- **Skippable.** Tap to jump to the next call or to night.
- **Phone width.** Several crews moving, a timeline and a call on 390px (and 844x390 landscape) needs a mockup first.
- **Overload is now the feature, so it needs a ceiling.** Crew size limits how much runs at once; the pause means nothing is ever lost to reaction speed; measure calls per day by sim (target: two or three for a crew of eight).
- **The death rule.** Moving someone away from a crew must never put the crew left behind at a risk they weren't shown: the call says what leaving costs.

#### G1. A call in a fight: back them up or not (2026-12-19, later)

**First slice built 2026-12-22** on the way-out call: `drafts/PLAN-backup-call.md` (what was agreed, Claude's defaults, what's next).

The owner: "our runner (or team) is caught in a fight and this function is to see if we want to back them up… you might also decide that you don't need to send anyone in. I think that's the main choice." Mocked up in `docs/mockups/2026-12-19-day-hub/` (24–36; that folder's README has each round).

- **Sending help starts a real fight, not a roll.** "Send help" in a call starts an engine-2 fight at once. The runner in trouble fights alone until help comes in, and travel counts in rounds. This is the big raid's Send for help (`docs/BATTLES.md`, 2026-12-15) used inside a job. Tried in the real engine: a Glass Heights job, Velvet alone, Wheels sent for, the door beat, the two fighting together (frames 26–30).
- **The sheet asks "can they handle it?" first.** The runner's own card leads: their fight stat and their **risk alone**. The first option, picked by default, is **they handle it**: nobody leaves their own job. Below it, every runner in the tong who could come, sorted by arrival. Each row shows the **risk with that runner** (not that runner's own risk), the round they arrive, and what leaving costs (the post or raid they leave short), shown only where there is a cost. The button follows the pick ("Let her handle it" / "Send Wheels"). A strong runner reads "Risk alone: Low" and gets left to it, which is the growth the problem asks to feel.
- **Who can come.** Runners on the job (now, but their own task drops), runners free today (no other cost), and runners on other work (it runs short). The same three pools as the raid's help, plus distance.
- **Afterwards.** Under the raid rule, a helper joins the job, so their wounds and growth count, and is out for the rest of the day.

New and needed:
- **A risk with each helper.** Run the fight ahead with that runner arriving in their round (the help sim, `scripts/sim-raid-waves.mjs`, already measures fights with help sent).
- **Finer distances.** `contracts.js helpArrival` gives 2 rounds within a district, 3 across town and 4 to or from Glass Heights, so a hideout runner and a pier runner would arrive together there.
- **Fights inside buildings.** The fight map is the site's ground plan. "A fight on floor 31" has no interior to play on.
- **Copy that fits the site.** Glass Heights fields security drones, so a call there should say drones, not guards.

#### G2. Runners nobody sent for (2026-12-19, later)

**First slice built 2026-12-25** (`docs/BATTLES.md` "A runner nobody sent for"): one runner, main jobs. Changed from the text below: a light wound is the worst they take. Not built: pairs and whole crews, the tong's standing, the hint on the hub's map, "Put word out".

The owner: "a degree of luck… a Shadow of Mordor moment where one of your guys might randomly show up… or a squad even", even when nobody was sent, or on top of who was. "More for the feeling of having an awesome squad", and no waiting time after.

- **Luck only adds.** The risk shown never counts on it: a runner left at "Risk alone: High" faced High. That keeps the death rule whole and stops players gambling on it.
- **Who can turn up.** A runner from the tong who is free and near the job (idle in that district, back from a side task, on their way home), or a whole crew whose job just ended and whose way home passes by. Only runners near the job, never one across town. Later, perhaps, an allied tong or a contact who owes a favour.
- **How often.** Rare, well under one fight in five. More likely with more runners free in that district, with bonds between runners, and with the tong's standing there, so a growing tong sees it more often.
- **When.** Never in round 1, so the call the player made plays out first. Unannounced; the hint is a free runner standing nearby on the hub's map.
- **The beat.** Its own entrance, apart from called help's door: a gold banner ("A runner from your tong was close by" / "Two runners from your tong were passing") with their faces and a line, and the feed says why they were there ("Stitch was two streets over and heard the noise."). The job report keeps that line. Mocked up over real fight frames (35, 36). Today the engine brings them in through `b.reinforce` with only "<name> gets there and joins the fight."
- **Afterwards.** Not out for the rest of the day, but their wounds and growth count, because they fought.
- **A called version, maybe.** "Put word out" as a cheap row on the backup sheet: it commits nobody and raises the chance a little, for a small cost (Heat +1, say).
