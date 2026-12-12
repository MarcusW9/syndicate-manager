# How satisfying our fights are next to Eslabong's, and how close we can get

2026-12-11. Owner: "Do an analysis of the satisfaction of our battle system vs Eslabong's live battle system and how close can we get." Builds on `eslabong.md` (what was read about Eslabong, and the players' own words) and measures our side on the real code. Nobody here has played Eslabong (the demo is Windows only), so its side comes from its screenshots, patch notes and 407 reviews; the scores in section 3 are judgement, the numbers in section 2 are measured.

## 1. The short answer

- **Eslabong's pull is lean-back watching.** 75 of its 373 positive reviews are about watching the AI fight; "this game has been running for 8 hours straight in my 2nd monitor." The core feeling is "I built this fighter and now I watch it demolish people." It is also its weakest point for agency: players can't tell whether their tactics did anything.
- **Ours is a better decision and a weaker show.** We already beat Eslabong on stakes (people can die, after a risk the player took) and on reading a fight before it plays (every threat shown before it rolls). We lose clearly on how much happens on screen, on how long a fight lasts, on sound, and on how often the player can see *their* build doing its own thing.
- **Most of the gap is in the playback, not the rules.** Eslabong feels "live" because many things happen at once and keep happening. Our rules can stay in rounds, with "what was shown is what is rolled" intact, and the round can still be played on the stage as overlapping, continuous action. The things we must not copy (piloting a fighter, live hotkeys, 800 abilities) are not where its satisfaction comes from.
- **How close:** on the scale in section 3 we stand at about **three quarters** of Eslabong's watched-fight satisfaction today (23.5 to 30.5 of 40). With the steps in section 5, none of which breaks a design rule, we reach about **34**: past it overall, because stakes and "here is what your orders did" are things it doesn't have, while still behind it on raw spectacle and on breadth of builds.

## 2. Our fights, measured (`node scripts/sim-fight-feel.mjs 8 [kit]`)

Every fight job (116), 8 seeds, a loud approach, steady, hands-off, the real engine and the real stage script (`ui/fightstage.js stageScript`). "New crew" is what a new game fights with (nobody carries a weapon yet, so everyone uses the sidearm or fists); "kitted" gives the crew a bow, an assault rifle, nunchaku, a liner, a pistol and a rifle in turn.

| | New crew | Kitted |
| --- | --- | --- |
| Rounds a fight (median / mean / 90th percentile) | 3 / 3.7 / 8 | 3 / 4.0 / 8 |
| Bodies up a round (ours vs theirs) | 2.6 vs 1.7 | 2.6 vs 1.7 |
| Crew actions a round (hit rate) | 1.7 (62%) | 1.6 (53%) |
| Enemy shots a round (hit rate) | 1.0 (45%) | 1.0 (47%) |
| Seconds on screen at Watch, a fight (median / mean / 90th) | 12.9 / 16.9 / 40.5 | 15.2 / 19.0 / 43.7 |
| Seconds a round (median) | 4.1 | 4.1 |
| Actions a second on screen | 0.66 | 0.62 |
| Kills a fight | 1.6 | 1.8 |
| Different things that happen a fight (distinct line keys) | 6.5 | 7.5 |

What this says:
- **A typical fight is a 13 to 15 second skirmish of about three on two.** Half of all fights are over in three rounds. That is too short and too small to have a shape (a bad start, a turn, a finish), which is what makes a watched fight a story.
- **One thing happens at a time.** The stage plays a round as a queue (`stageScript` advances its clock after every shot), so about 0.6 actions a second. Eslabong shows five fighters a side, all acting at once, all the time.
- **Even kitted, most of what the crew does looks like a plain shot.** 1.30 of 1.62 crew actions a round are an ordinary attack. The bow, the liner and the nunchaku have their own pictures; the pistol, the assault rifle and the inside rifle share one. A new crew owns no weapons, so the player's first fights are all the same picture.
- **The player is asked to decide every four seconds** at Watch (the fight waits for orders each round, `needsPlayer`). Fast plays on, but the default rhythm is stop, four seconds of action, stop.

What's already good on the stage (and Eslabong has much of it too): damage numbers, critical hits in amber, the camera pushing in on a spotlight, a death in slow motion with the bars in, the clutch kill slowed, statuses with their own looks, the sniper's scope and headshot, the bow's draw and pin, the liner's bank shot.

What's missing entirely: **any sound**, any haptics, a kill feed or multi-kill callout, a fight's MVP or Impact score, a replay of the last fight.

## 3. What makes a watched fight satisfying, scored

Eight parts, drawn from what Eslabong's players praise and complain about (`eslabong.md` section 7) and from the owner's direction (2026-12-09: "see their guys fighting with their attacks and abilities"). 1 to 5 each. Eslabong's scores are read from the outside; ours are from section 2 and the code.

| Part | Eslabong | Us now | Us reachable | Why |
| --- | --- | --- | --- | --- |
| **Spectacle**: how much happens on screen, how continuously | 5 | 2 | 4 | 5v5 in real time vs 2.6 on 1.7, one action at a time. Overlapping playback and paper swarms close most of it; a phone screen and text-first caps it below theirs. |
| **My build, visible**: can I tell my fighter apart by how they fight | 5 | 3 | 4.5 | 60+ classes, ~800 abilities, pixel sprites. Ours: four kits with their own look, guns that all look alike, a new crew with none. The weapon-types plan (`drafts/PROPOSAL-weapon-types.md`) is exactly this. |
| **Agency before**: my choices shape the fight | 4 | 4 | 4 | Theirs: personality, a 12-option panel, per-skill timing. Ours: approach, line-up, orders, risk level, the sniper's orders, Suppress, call-ins. Ours are fewer but each is shown with its odds. |
| **Attribution after**: I can see what my choices did | 2 | 2 | 4.5 | Their most common complaint ("you can't be sure they are working"). Ours: the round preview names each order before it rolls (better than theirs), but the report says nothing about orders afterwards, and in the 2026-11-15 gate an unchanged default plan was as good as adapting in 83% of cells (`docs/sims/orders-2026-11-15-after-newjobs.md`; the sniper's orders and Suppress have come since). |
| **Stakes**: does a hit make me flinch | 2.5 | 5 | 5 | Nobody dies there; Form and injuries. Ours: death after a risk the player took, serious wounds, heat, pay. Every hit means more, which buys forgiveness for a smaller show. |
| **Arc**: a fight with a turn in it | 4 | 2 | 4 | Rounds, tactics between rounds, rivals that adapt. Ours: median three rounds, often decided by the first exchange. Waves and a mid-fight turn (a leader, a second wave, the alarm) give it a middle. |
| **Juice**: sound, impact, the kill | 4 | 2.5 | 4 | Theirs: a musician on sound, blood, a kill feed, "DOUBLE KILL", a death spin. Ours: good pictures for the big moments, no sound, no haptics, no multi-kill. |
| **Aftermath**: the record a fight leaves | 4 | 3 | 4 | Theirs: Death Summary, Impact per fighter, MVP, replays, Last Matches. Ours: the report's people page, the standout, badges, the Career tab; no per-fight impact score, no replay. |
| **Total (of 40)** | **30.5** | **23.5** | **34** | |

The weights are equal on purpose; a reader who thinks spectacle matters twice as much will put us further behind today and still roughly level after section 5.

## 4. Where we can't, and shouldn't, follow

- **Piloting a fighter and live hotkeys.** It breaks "what was shown is what is rolled", it doesn't suit a phone, and only 21 of 373 positive reviews are about it next to 75 about watching.
- **Real-time movement, dodges and skillshots.** The satisfaction they give comes through as motion on screen, which playback can give without a physics sim.
- **Hundreds of abilities.** Their sharpest negative reviews are "wide as an ocean, deep as a puddle". A handful of weapon types that each look and play unmistakably differently is worth more to us than breadth (owner, 2026-12-09).
- **A death-free world.** Our stakes are the part we already win.

## 5. How to get there, in order of satisfaction per unit of work

Each is its own change. None touches the rules of a round unless said; the ones that do get sims before and after (`scripts/sim-*`, and this file's script for the feel).

1. **Sound, then haptics (UI only).** The cheapest large gain: there is no sound at all. A small set (each weapon's shot, a hit, a crit, a body falling, a pin, the beam, the alarm, the win sting), with a mute in Settings and nothing that plays when the phone is silenced; haptics on a crit, a kill and a runner going down when the iOS wrap comes. Eslabong has a musician friend on sound; it's a large share of why its fights feel physical.
2. **Play a round as overlapping action (UI only).** In `stageScript`, start the crew's shots 120 to 200 ms apart instead of one after the other, and let the enemies' return fire overlap the end of the volley; spotlights, deaths and the clutch kill still play alone, so the big moments keep their beat. Same rolls, same final positions, same commentary. This roughly doubles actions a second and is what makes a round look live rather than turn-based.
3. **Play on until something changes (UI, settings).** Today Watch stops every round. Make the default "watch until there's a call to make": a runner low, a new wave, a dilemma, the perch spotted, a special move that waits for the player's call, or a tap on the stage. Orders stay editable at any stop. This is Eslabong's autobattle feel (a run of action, then tactics), and it keeps every promise because the round's preview is still there when it stops.
4. **Bigger, softer crowds: paper swarms and the shotgun** (planned, `drafts/PROPOSAL-weapon-types.md` steps 3 and 5). From 2.6 on 1.7 to roughly 3 on 6 to 10 bodies, with multi-target weapons so numbers don't break fights (the 2026-11-15 sim). This is where weapon types stop looking alike, where a fight gets longer by having more happen rather than tougher enemies, and where a **multi-kill callout** ("the shotgun drops three") earns its place.
5. **Every runner looks like what they carry.** Give the pistol, the assault rifle and the inside rifle their own pictures (muzzle flash, tracer colour, burst count, the rake) so no kit shares the plain shot; and give a new crew a weapon or two in its first week, so the player's first fights aren't all the same picture.
6. **Say what the orders did** (the 2026-12-09 mockup, `docs/mockups/2026-12-09-report-orders/`), plus a per-fight **impact** line for each runner (damage, shots taken for someone, heals, kills) and a **what hurt us** line for anyone downed. This is where we beat Eslabong outright: their players' top complaint is our cheapest win, because our rounds already record which order each action came from.
7. **Give a fight a middle.** Aim for a median of four to five rounds on fights meant to be watched, by waves and a turning point (a leader arriving, the alarm, a second group), not by tougher enemies (rejected 2026-12-09: "more rounds of the same picture"). Measure with this file's script.
8. **Replay the last fight from the report.** The stage is already seeded to look the same on every replay and each round's stage is stored with its event, so this is mostly a button and a player.

Steps 1 to 3 together move Spectacle, Juice and the rhythm without touching a rule; on their own they are worth about three to four of the seven points between us. Steps 4 and 5 are the owner's weapon-types direction. Step 6 is the one Eslabong can't easily follow.

## 6. How to tell it worked

Re-run `node scripts/sim-fight-feel.mjs 8 kit` after each step. Targets for a watched fight (kitted crew): actions a second on screen from 0.6 to 1.2 or more; bodies up a round from about 4 to 8 or more on swarm jobs; median rounds from 3 to 4 or 5; plain shots under half of crew actions. And the soft test from Eslabong's reviews: would someone leave a hands-off run playing just to watch it?
