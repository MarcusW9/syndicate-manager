# Proposal: rooftops (runners settling it one against one)

Written 2026-12-22. **Agreed in direction** (owner: "go with that"): a fight that starts from a clash between two runners on a job, one against one first, the player decides who goes, and a runner told no is unhappy. **Everything marked "proposed" is Claude's pick, for the owner to change. Not built.**

Builds on the two mockups (`docs/mockups/2026-12-22-rooftop/`, `docs/mockups/2026-12-22-rooftop-3v3/`), the Rival crew twist (`data/twists.js twist_rival_crew`) and the agreed, unbuilt ties (`PROPOSAL-runner-ties.md`).

## The idea in one line

Two runners from different tongs fall out on a job, and later settle it on a roof, where nobody dies.

## Why tongs do this (new canon, needs the `add-lore` skill)

Tongs are registered associations. They don't raid each other, clients won't hire people who brawl on a job, and lawyers cost more than most arguments are worth. So two runners borrow a roof. Both sides load a dose that knocks a person out instead of killing them. Whoever is standing has the last word, and the loser's side buys dinner. The tongs set it up between themselves: no host, no crowd money.

It is personal, between two runners. The rule that rival tongs hold no grudge stands.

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

## The choice

- **Let them go:** they are out that night, with no job that day.
- **Tell them to drop it:** the runner loses a little loyalty (proposed: 4, between a week on the bench at 2 and losing a crewmate at 6). Nothing happens with the other tong. The matter closes.
- **No answer:** lapses after a week and counts as dropping it.
- A runner with a serious wound is never asked. The message waits until they are fit.
- They never go without asking.

## The fight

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

1. **Unfinished business.** The line on both pages, the message, the choice and its cost. "Let them go" is settled by a quick roll and a short report. *Small to medium; save bump. Shows whether the story lands before any fight is built.*
2. **The fight.** A rooftop to stand on, the rival as a single opponent, the knockout rule, the odds, the finish. *Large.*
3. **Rivals use abilities and gear.** Then **three against three**. *Large.*
4. **Prove it** (two runners close together on the Anchor's Book; a win raises fame and form, never the rank itself) and **Practice** (our own runners or a friendly tong; growth only, nothing else at stake). *Small each, on the same fight.*

Contested jobs, once built, become a second source: a named house at the same door more often.

## For the owner to settle

1. **Do all four outcomes leave unfinished business, or only the clashes?** Recommended: all four. Clashes alone come to about one a year.
2. **Slice 1 on its own first?** Recommended: yes.
3. **Now, or after the playtest?** Contested jobs and ties are both waiting for it. Recommended: slice 1 can go now, since it adds little; slice 2 waits for the fight look to finish, because both change the same drawing code.
