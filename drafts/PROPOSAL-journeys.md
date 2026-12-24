# Proposal: journeys (expeditions you follow from fight to fight)

Written 2026-12-24. Nothing here is decided or built. Owner: send runners on more and longer expeditions, with more fighting, because the fights are the visual part we like; today they take days, mostly hacking, "and we don't really see what's going on"; like Fallout, "it says that they're doing things but then also that they're doing fighting each time and that kind of journey".

## The idea

**Rebuild expeditions as journeys: a route of stops with a fight at most of them, and a log that carries the story between.** The runners, their wounds and what they've picked up travel from one fight to the next, and you choose how far to push.

This replaces today's expeditions. It is not one more mode beside them.

## Why we don't see fights today

Measured in `docs/sims/journey-fights-2026-12-24.md` (200 trips a row) and `docs/sims/fights-per-run-2026-12-15-seasoned.md`.

| What you send | How often there is a fight |
| --- | --- |
| Expedition, new crew | 7% (cash) to 25% (weapon) of trips |
| Expedition, seasoned crew | 1% (cash) to 11% (weapon) of trips |
| Job done by stealth, tech or con | 0.2 to 0.3 fights a run |
| Job done loud | 3.4 fights a run |

1. **A fight is the penalty for failing.** An expedition can only fight on its last day, only if it is going badly, and then half the time (`core/expeditions.js turn`).
2. **So the better your runners get, the less you see them fight.** That also feeds the older complaint that growth isn't felt (`drafts/OPTIONS-core-loop.md`).
3. **The days between are only text.**

## The main change: good rolls make fights better, not rarer

The fights are on the route from the start. What the runners do on the days between sets the terms of the next one:

| Between fights | If it goes well | If it goes badly |
| --- | --- | --- |
| Stealth: scout ahead | Your runners shoot first | They were seen: the enemy shoots first |
| Tech: get into the cameras or a turret | The turret is off | It is on |
| Social: ask around, pay someone | One enemy fewer | One more turns up |
| Medical: a night's rest | Light wounds close | They fight hurt |

A hacker still matters, but you see the result in the fight.

## How a journey plays

An example: after a rifle, 8 days, Docks to Old Town to Glass Heights. (Lines are placeholders.)

| Day | What happens |
| --- | --- |
| 1 | They set out. The log names the seller. |
| 2 | **Fight:** toll collectors among the containers. |
| 3 | Mei scouts ahead. Next fight: your runners shoot first. |
| 4 | **Fight:** the seller's buyers, on an Old Town roof. They pick up ¥600 and a vest. |
| 5 | **Your call:** press on, rest a day, or come home with what they have. |
| 6 | Kit gets the turret off. |
| 7 | **Last fight:** corporate security and a boss, inside a tower. The rifle is behind them. |
| 8 | Home. The report lists each fight, who stood out and who grew. |

- **Watching stays optional.** Each fight calls: watch it, or let them fight it. If you don't answer, they fight it on their own next day, the rule jobs already follow (2026-12-14). Today's expedition call stops the clock; that goes.
- **Press on, rest or come home** is the real decision. It shows each runner's condition, what they're carrying, and what is known of the next stop.
- **What's at stake is the haul.** Come home by choice and they keep all of it. Get beaten and they drop half. Nobody dies on cautious or steady without a call to you, as now.
- **Going further:** after the prize, a journey can offer one more stop with a harder fight and better loot.

## What you see between fights

A journey gets its own screen: the runners walking through the district they're in, small, as they look in the fights; the log writing itself underneath; the route along the top with fights marked. When a fight starts, the same place becomes the fight map. This is the Fallout part. It needs a mockup first, at phone width and landscape.

## Can the runners take it?

Yes. I ran 1,600 journeys on today's fight engine, wounds carried over, nobody healing. No deaths.

| Crew | Fights, by threat | Trips that won them all | Seriously hurt, of 3 |
| --- | --- | --- | --- |
| New | 2, 2, 2, 2, 2 | 97% | 0.1 |
| New | 1, 2, 3 | 58% | 1.1 |
| New | 3, 3, 3 | 13% | 2.1 |
| Seasoned | 3, 3, 3, 3, 3 | 100% | 0 |
| Seasoned | 5, 5, 5 | 99% | 0 |

- **1, 2, 3 is about right for a new crew:** two wins, then a last fight that is a real question.
- **Seasoned runners walk through even threat 5.** Their journeys need more enemies and a boss. The big raids already do this by division (waves of weaker enemies, then a boss); reuse that.
- **Threat 1 and 2 send one enemy,** which is not much to watch. Use the raids' weaker enemies, three or four at a time.

These use the three starting runners in the Docks, and "seasoned" is those three with +4 to every stat, a pistol and a vest. The numbers need a sim of their own once enemies change.

## What exists and what is new

| Piece | State |
| --- | --- |
| Days away, the log, prizes, pulling out | Built (`core/expeditions.js`, `core/advlog.js`) |
| A fight during an expedition | Built, once, on the last day |
| Fight maps: streets, containers, roofs, tower floors | Built |
| Enemy waves and bosses | Built, for raids |
| Optional call to watch | Built, for jobs |
| Several fights in one trip, carrying on after each | New: today a fight ends the trip |
| Rolls that set the next fight's terms | New |
| The journey screen | New |

## Build order

1. **Fights on the way.** The weapon expedition only: three set fights, wounds carried over, the optional call. No new screen. Enough to play and judge. Save version goes up.
2. **Terms and the choice.** Rolls set the next fight; press on, rest or come home; the haul.
3. **The journey screen,** after a mockup.
4. **Longer and more.** 8 to 10 days across districts, bosses, the extra stop, the cash and recruit goals, more ways a fight can go (hold a spot, run for the van).

## Risks

- **Money.** Two expeditions out is the limit today because uncapped cash trips pushed a seven-runner crew's margin from about 30% to 80%. Keep two until `scripts/sim-crew-income.mjs` has run with the new loot. "More expeditions" would come first from longer trips with more in them.
- **Too many calls.** Two journeys and a job could all call on one day. Stagger the fights so journeys call on different days.
- **Sameness.** No journey should use the same map or enemy group twice.
- **Runners away for 8 days** leave the halls thin for raids. That is a good tension if the send screen says so.

## Questions for the owner

1. **Should journeys replace today's expeditions?** Recommended: yes. Two kinds of trip would be hard to tell apart.
2. **How many fights?** Recommended: three in a 6-day trip, four or five in a 10-day one.
3. **Should a beaten crew lose half of what they're carrying?** Recommended: yes. Without it, pressing on is always right.
