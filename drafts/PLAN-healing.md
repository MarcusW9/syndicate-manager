# Plan: healing that pays

Status: planned 2026-12-22, nothing built. The owner has not picked the numbers yet (see "To decide"). The next session's prompt is `drafts/HANDOFF-healing.md`.

## What is wrong

Measured with `node scripts/sim-healing.mjs` and switches in a throwaway copy of `core/fight.js`: 900 hands-off fights a row (yard, hack, extraction; threats 3 to 5), new runners, a sidearm and a vest each. A win rate is good to about 1.3 points either way.

1. **A trauma kit on a non-medic makes a committed crew worse.** Wins 84.4% to 76.2%, deaths 1.6% to 2.6%. Its carrier drops everything to stabilise a downed teammate, every round, on a roll they can't make: 0 of 1,133 landed. Taking that away brings wins back to 83.9%, so that is the cause. On steady the kit does nothing either way.
2. **The kit's patches fail too:** 6 of 593 on steady. A non-medic has 4 to 6 Medical; the roll is made for a medic's 15.
3. **The medic's aura heals past full HP.** It adds 10 without a cap (`hurt.hp += FIGHT.medicAura.heal`), and HP now moves in fives, so a runner on 35 of 40 goes to 45. Medic crews on steady end with 101% of their HP.
4. **Suture strip and Generator Coat almost never matter.** They add to a patch, but a medic crew is healed by the aura, and the medic attacks on the default orders.

## The plan

### Slice 1: the aura stops at full HP (a bug)

`Math.min(hurt.max, ...)` in `playRound`, and the line's `heal` says what was really given. Measured: medic crews win 83.1% instead of 83.9% on steady and 93.0% instead of 93.2% on committed, which is inside the noise.

### Slice 2: a trauma kit works in anyone's hands

- Whoever carries a kit patches and stabilises **without a roll**, in a round. (On a hack's way out the patch already needs no roll; the stabilise there should match.) A medic without a kit rolls as today.
- On the crew's own orders, a healer on Protect patches only a teammate **below half HP**, so a turn isn't spent on a scratch. A patch ordered by hand is always allowed.

| Crew | Risk | Won | Down | Dead |
| --- | --- | --- | --- | --- |
| No healer | steady | 68.3% | 10.4% | 0.0% |
| Kit, today | steady | 67.1% | 10.8% | 0.0% |
| **Kit, slice 2** | steady | 68.1% | 10.4% | 0.0% |
| No healer | committed | 84.4% | 20.9% | 1.6% |
| Kit, today | committed | 76.2% | 25.3% | 2.6% |
| **Kit, slice 2** | committed | 82.6% | 22.9% | 0.4% |

The slice 2 rows were measured with the in-round rolls gone, but not the way out's stabilise, which should make a hack a little kinder still. (The sim's "stabilised" column counts the way out too, so it shows 1,170 tries, not 1,133.)

So a kit becomes the thing that keeps a committed crew alive, at the price of the turns it takes. It is not a second medic.

Tried and weaker: an easier roll. Patches 10 points easier land 43% of the time and still leave wins at 76.3% on committed, because the stabilise is what costs.

### Slice 3: sutures count on every heal from a healer

The aura gives a runner with a suture perk 5 HP more too (`healOf`), never past full. Measured with a medic, aura capped: wins 83.1% to 86.7% on steady, 93.0% to 94.9% on committed, with every runner wearing one (the most it can do). Card: "+5 HP each time a healer or a medic's aura heals this runner in a fight." (to be checked by the writer and the copy judge; the aura has to be a word players see).

## To decide (owner)

1. **Kit: no roll** (recommended), or an easier roll? No roll is one rule to explain, and an easier roll barely helps.
2. **Sutures on the aura** (recommended), or leave them for patches only? Left alone, the perk stays close to worthless.
3. **The kit's price** is ¥800 and it is sold from the start. Keep it (recommended) and look again after the playtest?

Slice 1 is a bug fix and needs no decision.

## Rules and risks

- The death rule holds: nothing here adds a way to die. Run the full `npm test`; the deathrule and runfight sims are the ones to watch.
- No new save shape is needed if a runner's `kit` flag is read with a default. A fight saved before it has none, and should play as before: test that.
- The orders screen shows a chance for patch and stabilise, and the planning read plays fights ahead (`core/risk.js`, the cache key in `fight.js` near line 2567 lists `r.healer`: add the kit flag, or two different crews share one read).
- Raids and other old fights use `core/battle.js`. Out of scope; say so in the changelog.
- The numbers above are for new runners. Measure again with a grown crew before shipping.
- Then: `docs/BATTLES.md`, a decision log row, the changelog, and the kit, suture and coat cards.

Also open, not part of this: the shotgun's card is still in the old card style.
