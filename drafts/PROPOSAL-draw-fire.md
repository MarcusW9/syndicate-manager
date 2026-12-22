# Traits that change who enemies shoot at

**Built 2026-12-22, changed by the owner:** Loudmouth toned down from 25% to 15%, and the stronger effect made an ability you pick (Over Here, 40% while over half HP) that adds to it on one runner, instead of the Wall. Quiet Company as proposed. What the game does now: `docs/BATTLES.md` "Who enemies shoot at". The rest of this file is the proposal as it was shown.

The owner: tough runners at the front is "only how it looks for now; there should be traits which lead to drawing fire etc". So where a runner stands stays picture only, and traits decide who draws fire.

## Today

An enemy picks who to shoot at like this (`core/fight.js pickTarget`, unchanged):

1. On a hack, the technician, three times in four.
2. Otherwise, half the time, whoever has the least HP.
3. Otherwise anyone still standing.

So in a crew of three with no hack, the weakest gets two shots in three and a tough runner one in six. No shipped trait, move or specialisation changes this. The tough runner still ends up facing 44% of the shots, because the crew's own orders have the toughest runner cover the weakest.

The planning screen never says who is likely to be shot at.

## What already exists or was already drafted

| Idea | Already there | So |
| --- | --- | --- |
| Loudmouth | **Bullet Magnet** (`PROPOSAL-traits-and-archetypes.md`: "enemies pick them first", +1 to hit), never built | Build one of them. Loudmouth is the better name; the +1 is not needed. |
| Easy to Miss | **Quiet Company**, in the game: "Easy to overlook, clients included" | Give it to Quiet Company instead of adding a trait. |
| Big Target | **The Wall**, a drafted specialisation (Endurance 10, Strength 10, a vest) | Make it the learned one: a tank you build. |
| Steps In | The Protect order, which the crew's toughest runner already follows by default; the drafted **Bodyguard** | Leave out. It would do again what Protect does. |
| Grudge | Nothing | Leave for later. Nobody can plan around it, and the planning read can't show it. |

## The three proposed

**1. Loudmouth** (new; born, common). When an enemy goes for somebody else, there is a 1 in 4 chance it goes for the Loudmouth instead.

> Can't keep quiet, even in a fight. When an enemy is about to shoot at a crewmate, there is a 1 in 4 chance it shoots at this runner instead.
> *Things to consider:* Good on someone tough with a vest, because it takes shots off the rest of the crew. On someone fragile it is a real weakness.

**2. Quiet Company** (in the game; gains a fight effect). When an enemy goes for them, half the time it goes for somebody else. Not while they are the one doing the hack.

> *Added to the card:* In a fight, enemies shoot at them half as often, unless they are the one working the hack.

**3. The Wall** (new specialisation; learned at a level-up; Endurance 10, Strength 10, three fights wearing a vest). When an enemy goes for somebody else, there is a 2 in 5 chance it goes for the Wall instead, while the Wall is above half HP.

> In a fight, wearing a vest: when an enemy is about to shoot at a crewmate, there is a 2 in 5 chance it shoots at this runner instead. It stops once they are down to half their HP.

### How they mix

- **The technician at a hack.** Loudmouth and the Wall can pull shots off them, which is the best use of either. Quiet Company does nothing for the technician: without that rule it took a hack from 48% won to 58% with a tough technician, and from 18% to 44% with a fragile one (steady).
- **The weakest runner.** Picked as today; the traits act after that pick.
- **Protect orders.** Unchanged. A shot drawn by a Loudmouth can be covered like any other.
- **Two who draw fire.** They share it. The stronger chance counts once, then it is even between them, so two never make the third runner safer than one does.
- **Loudmouth and Quiet Company on one runner** should never be born together (`TRAIT_CLASHES`).
- **Alone in a fight** none of them does anything.

## Results

`node scripts/sim-draw-fire.mjs` (about 45 seconds): 5,400 fights a row, all three fight types, threats 3 to 5, a crew of three on their own orders. The tough carrier has 90 HP and a vest; the fragile one has 40 HP and no vest; the other two have 60 HP and vests. Every row in `docs/sims/draw-fire-2026-12-22.md`. Two runs with no trait on different seeds differ by up to 0.9 points on wins and 0.8 on deaths, so read nothing into differences that small.

"Down" and "dead" are runners per 100 fights, the carrier's first and then the two crewmates' together. Nobody died on cautious or steady in any row.

| Who has it | Risk | Trait | Shots aimed at them | Won | Down: them / crewmates | Dead: them / crewmates |
| --- | --- | --- | --- | --- | --- | --- |
| tough | cautious | none | 14% | 75.5% | 0.6 / 19.1 | 0.0 / 0.0 |
| tough | cautious | Loudmouth | 31% | 77.2% | 1.1 / 16.6 | 0.0 / 0.0 |
| tough | cautious | The Wall | 38% | 78.2% | 0.6 / 16.1 | 0.0 / 0.0 |
| tough | cautious | Quiet Company | 10% | 74.9% | 0.5 / 19.8 | 0.0 / 0.0 |
| tough | steady | none | 15% | 79.4% | 1.4 / 19.6 | 0.0 / 0.0 |
| tough | steady | Loudmouth | 35% | 82.9% | 3.9 / 13.6 | 0.0 / 0.0 |
| tough | steady | The Wall | 42% | 84.2% | 2.2 / 13.9 | 0.0 / 0.0 |
| tough | steady | Quiet Company | 9% | 78.9% | 0.7 / 20.2 | 0.0 / 0.0 |
| tough | committed | none | 20% | 88.8% | 13.0 / 32.0 | 0.3 / 2.1 |
| tough | committed | Loudmouth | 36% | 90.4% | 14.2 / 23.7 | 1.0 / 1.0 |
| tough | committed | The Wall | 42% | 91.1% | 12.7 / 23.5 | 0.9 / 1.1 |
| tough | committed | Quiet Company | 15% | 88.5% | 12.2 / 34.1 | 0.1 / 2.9 |
| fragile | cautious | none | 32% | 60.4% | 11.8 / 21.8 | 0.0 / 0.0 |
| fragile | cautious | Loudmouth | 41% | 59.9% | 18.8 / 16.1 | 0.0 / 0.0 |
| fragile | cautious | Quiet Company | 16% | 64.4% | 6.3 / 22.3 | 0.0 / 0.0 |
| fragile | steady | none | 30% | 64.1% | 9.9 / 26.2 | 0.0 / 0.0 |
| fragile | steady | Loudmouth | 41% | 63.7% | 17.4 / 20.0 | 0.0 / 0.0 |
| fragile | steady | Quiet Company | 15% | 68.6% | 5.0 / 26.3 | 0.0 / 0.0 |
| fragile | committed | none | 29% | 78.1% | 30.5 / 50.9 | 5.3 / 2.3 |
| fragile | committed | Loudmouth | 36% | 78.4% | 34.8 / 48.3 | 7.6 / 2.4 |
| fragile | committed | Quiet Company | 15% | 80.7% | 23.3 / 47.3 | 3.2 / 1.8 |

What it shows:

- **On a tough runner, drawing fire works.** The crew wins more, fewer crewmates go down, and deaths on committed stay about level while moving from the crewmates to the carrier.
- **On a fragile runner Loudmouth is a real flaw.** They go down far more often on steady (9.9 to 17.4 in 100) and die more on committed (5.3 to 7.6). Wins hardly move.
- **Quiet Company helps a fragile runner and does nothing much for a tough one.**
- **One runner taking everything:** at 1 in 4, a tough Loudmouth takes four shots in five in 2% of fights, and a Wall at 2 in 5 in 6%. At 3 in 5 it is 18 to 24%, so 2 in 5 should be the ceiling.
- **Stopping at half HP matters for the Wall.** On steady it cuts how often they go down from 5.9 to 2.2 in 100 and costs almost no wins.
- **Extra armour is too much.** With 5 more HP soaked off each hit, the Wall loses less HP than a tough runner with no trait, so drawing fire costs nothing.
- **Hacks move most.** A tough Loudmouth who isn't the technician takes a steady hack from 41% won to 52%, and a Wall to 55% (`--hack`). This is the number to watch when it is built.
- With stronger crews (`--grown`) the pattern is the same and smaller.

Not measured: crews of two or four, real jobs end to end, and a player giving orders by hand.

## The planning read

The chance of losing someone, on the plan, comes from playing the fight itself, so it already counts these traits (tested). What is missing is *who*. I suggest one line in "The fight" on every job, trait or not:

> Enemies will mostly shoot at Vee, who has the least HP. Mako draws some of it.

`core/fight.js targetShares` gives each runner's exact share from the same rule the fight rolls, and `tests/drawfire.test.js` holds the two together. The shares are for the start of a fight; they move as people get hurt.

## If the owner says yes

Data and cards, `runnerOf`, the planning line, the trait art, a clash pair, `SAVE_VERSION` and a migration (a fight saved halfway has runners without the field, and reads that as no trait), the copy reviewed by `writer-reviewer`, then the design log and changelog. The new born trait changes which traits recruits roll, so the full tests need a careful look.
