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
