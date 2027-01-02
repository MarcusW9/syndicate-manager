# Proposal: rooftops (runners settling it one against one)

Written 2026-12-22. **Agreed in direction** (owner: "go with that"): a fight that starts from a clash between two runners on a job, one against one first, the player decides who goes, and a runner told no is unhappy. **Everything marked "proposed" is Claude's pick, for the owner to change.** **Slice 1 is built** (2026-12-22, save v143, `core/feuds.js`; owner: "Go for it"). Slices 2 to 4 are not. What came out differently is under "Built in slice 1".

Builds on the two mockups (`docs/mockups/2026-12-22-rooftop/`, `docs/mockups/2026-12-22-rooftop-3v3/`), the Rival crew twist (`data/twists.js twist_rival_crew`) and the agreed, unbuilt ties (`PROPOSAL-runner-ties.md`).

## The idea in one line

Two runners from different tongs fall out on a job, and later settle it on a roof, where nobody dies.

## Why tongs do this (canon since 2026-12-23, `WORLD.md` "The other tongs")

Tongs work for different clients, and those clients can want opposite things. So crews meet on a job, and sometimes it ends in a brawl (owner, 2026-12-23: "they can brawl and that can lead to discontent or rivalries etc after all they are serving clients who might have competing asks"). Bad feeling stays behind, and now and then a rivalry. When two runners want it finished, they borrow a roof. Both sides load a dose that knocks a person out instead of killing them. Whoever is standing has the last word, and the loser's side buys dinner. The tongs set it up between themselves: no host, no crowd money.

As built it is personal, between two runners: in the game's rules a tong's own regard for us still doesn't move because of it.

## How it plays

1. **The job.** Our crew meets another tong's, as today. The game already picks the tong and names one of its runners.
2. **Unfinished business.** Depending on how it went (below), our runner and theirs each get a line on their page: "Unfinished business with {name}, {tong}."
3. **The message**, 7 to 14 days later (proposed). Draft: "{rival} says the door was his. {runner} says it wasn't. He's found a roof."
4. **The player picks:** let them go, or tell them to drop it. The odds are shown first, worked out by playing the fight ahead, as job fights do.
5. **The fight.** Watched, about four rounds.
6. **After.** It ends in respect or a rivalry.

## What leaves unfinished business

| On the job | Today | Proposed |
| --- | --- | --- |
| We split it and it works | a nod | No fight. A little respect |
| We offer to split it and it fails | a shove, someone hurt | Ours wants it settled |
| We race them and lose | a brawl, someone badly hurt | Ours wants it settled |
| We race them and win | they back off | Theirs wants it settled |
| We walk away | they get the job | Theirs talks about it, and ours hears |

**Why not only the clashes: they are too rare.** An automatic careful player, 16 games of 52 weeks:

| | A year |
| --- | --- |
| Meets a rival crew | 6.9 (from 2 to 13) |
| Meeting goes bad (split refused, or race lost) | **1.3** |
| Every meeting except a good split | **4.9** |

So clashes alone would give about one rooftop a year. The table above gives up to five, about one every ten weeks. It will be a bit fewer in play, since a runner can leave or be hurt before the day. The careful player walks away from nearly half the meetings; a bolder one would clash more.

## Off screen: talk between runners

Owner, 2026-12-22: "encounters off screen like they chatting rubbish about each other or even respect each other and challenge to a fight". The rest of this section is proposed, and its numbers are guesses to be set by a sim.

Runners live in the same city, so they run into each other when nobody is working. Now and then one of ours and one of another tong's have a moment, told in a line or two.

**What sets one off** (always something the player can look back and see):
- they met on a job, or have unfinished business
- the Anchor's Book put them close together, or one passed the other
- one of them used to be in the other's tong
- one of them just did something the street noticed
- they live in the same district (the weakest reason, for small talk only)

**What happens.** Each moment moves the pair one step, warmer or colder:

| Pair | Reached by | What it can lead to |
| --- | --- | --- |
| Strangers | | a first moment, either way |
| **Needle** | trash talk, a boast, a joke at their expense | more needle, or it cools off by itself |
| **Unfinished business** | needle that kept going, or a bad meeting on a job | a challenge, from either side |
| **Respect** | a kind word, help given, a good split, a close fight | a friendly challenge, easier signing |

**Draft lines** (for the owner to rewrite):
- Needle: "{rival} has been telling the noodle bar that {runner} only opens doors somebody else unlocked."
- Ours starts it: "{runner} did an impression of {rival} at the night stalls. It was a good one. {rival} was two tables away."
- Respect: "{rival} asked how {runner}'s arm was healing. Nobody had told {rival} about the arm."
- Challenge from needle: "{rival} says to say it on a roof."
- Challenge from respect: "{rival} wants to know which of them is better. No bad blood. Loser buys dinner."

**Who does it.** Traits lean it: a Hothead needles and rises to it, a calm runner lets it go. Our own runner can be the one who starts it.

**Where it shows.** Small moments go in Monday's Word and on both runners' pages, and never stop the game. Only a challenge is a message with a choice. While there is needle, the player can have a word with their runner to end it (a small loyalty cost, as with "drop it"), or leave it alone.

**Limits:**
- About one moment a fortnight across the whole crew, and one challenge a month at most, job clashes included.
- Two or three live pairs at a time, so the same names come back and the player learns them.
- Talk alone changes no roll, pay, heat or place on the table.
- It stays about work and pride: never family, looks, where someone is from or a dead crewmate.

## The choice

- **Let them go:** they are out that night, with no job that day.
- **Tell them to drop it:** the runner loses a little loyalty (proposed: 4, between a week on the bench at 2 and losing a crewmate at 6). Nothing happens with the other tong. The matter closes.
- **No answer:** lapses after a week and counts as dropping it.
- A runner with a serious wound is never asked. The message waits until they are fit.
- They never go without asking.

## The fight

- **Decided 2026-12-23: the one against one is side on throughout, on the 1v1 mockup's screen** (`docs/mockups/2026-12-22-rooftop/`; owner: "The one on one can be that other screen u had that was cool"). This replaces the next point for that fight.
- **Seen from above, with a side-on finish**, as in the 3v3 mockup. The 1v1 mockup was side on throughout, but the owner's later point holds: two views would mean two pictures for every ability.
- **On today's fight engine.** A test lent it a rival as a single enemy, with the rival's own health and fighting stats: 12,880 fights between random pairs, all finished, 3.7 rounds on average, the longest 16.

| Our runner's rating against theirs | We win |
| --- | --- |
| 20 lower | 40% |
| 10 lower | 38% |
| Even | 50% |
| 10 higher | 58% |
| 20 higher | 68% |
| 30 higher | 77% |

  The better runner usually wins and an upset is always possible. Role matters as well as rating: a medic with a high rating can still lose to a middling fighter. That is why the odds are shown.
- **What the test leaves out:** nobody carried gear, and the rival could only shoot. Rival runners can't use abilities in the real engine. The first version can ship without them; giving them abilities is slice 3.
- **Nobody dies.** At 0 HP a runner is out and the fight ends. No bleeding, no call-in, no death roll. A test must prove it at every risk level.

## What it changes (proposed)

| | Win | Lose |
| --- | --- | --- |
| Street standing | up, as for a job at their level (6) | no change |
| Growth | as for a job fight | the same |
| Body | tired | tired, and a light wound |
| Money | none | dinner, a small fixed sum |

- **Close fight** (the winner ends under half health): **respect**. That runner is easier to sign later (persuasion +15, as a friend tie), and the next split with them is easier.
- **One-sided fight:** **a rivalry**. One rematch, in a later season, then it is over whoever wins.
- The Word mentions that it happened, never who won.
- No heat, no hall, no pay, no place on the table. The Anchor's Book is not touched.

Respect and rivalry are kept in the same shape as the agreed ties (`{ id, kind }`), so ties can use the same field later.

## Slices

1. **Unfinished business and talk.** The off-screen moments, the line on both pages, the message, the choice and its cost. "Let them go" is settled by a quick roll and a short report. *Medium; save bump. Shows whether the story lands before any fight is built.*
2. **The fight.** A rooftop to stand on, the rival as a single opponent, the knockout rule, the odds, the finish. *Large.*
3. **Rivals use abilities and gear.** Then **three against three**. *Large.* **Built 2027-01-02** (side on, all six at once; for now only as a duel set up between two tongs).
4. **Prove it** (two runners close together on the Anchor's Book; a win raises fame and form, never the rank itself) and **Practice** (our own runners or a friendly tong; growth only, nothing else at stake). *Small each, on the same fight.*

Contested jobs, once built, become a second source: a named house at the same door more often.

## Built in slice 2 (2026-12-23, save v146)

The fight, blow by blow (`core/roofduel.js`), watched side on over the page (`ui/roofduel.js`), with three ways to fight it and each one's odds. Rivals fight close or shoot by their better skill and bring a weapon by their rating. Not in it: abilities for either side (slice 3).

## Built in slice 1

As above, with these differences:
- **Measured:** 21 moments and 7 challenges a year for a careful player who always says yes, about a third of the challenges from talk (`node scripts/sim-feuds.mjs`).
- **Neighbours can end up on a roof too,** after three needles instead of two. Kept to small talk only, talk started 1 challenge in 47.
- **The odds** are "about n in 10", from both runners' ratings and fighting stats on the slope the engine test gave. They are not played ahead: there is no fight to play yet.
- **The choice reads "Let them settle it"**, because "Let them go" means leaving us on another tong's offer.
- **A friendly challenge** that isn't close leaves no rivalry.
- **Left out:** "did something the street noticed" as a trigger, and an easier split after respect (the same runner almost never turns up at a second job).
- **Canon:** the custom is in `WORLD.md` since 2026-12-23, in the wording the owner agreed.

## For the owner to settle

1. **Do all four outcomes leave unfinished business, or only the clashes?** Recommended: all four. Clashes alone come to about one a year. Off-screen talk adds more either way.
2. **Slice 1 on its own first?** Recommended: yes.
3. **Now, or after the playtest?** Contested jobs and ties are both waiting for it. Recommended: slice 1 can go now, since it adds little; slice 2 waits for the fight look to finish, because both change the same drawing code.

### Slice 3, abilities for both sides (built 2026-12-31, save v162)

Four abilities work on a roof, each once a fight: Counter, Pinning Shot, Knocked Back (with a shotgun) and Ice Rounds (only the freeze is once). No fire or poison. Rivals have at most one, by their stats, weapon and rating (`rivalAbility`); we know it once they are scouted or have used it on us, the odds count it either way, and they keep it if they sign after using it. An ordinary answer up close is now "Hits back". `scripts/sim-roof-abilities.mjs` says what each is worth: 9 to 18 points of winning chance.
