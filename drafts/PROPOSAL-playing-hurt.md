# Proposal: playing hurt (2026-12-24)

**Not built.** Agreed so far: the owner said yes to a patched-up runner being able to die on steady, if the player was clearly warned. The numbers below come from a prototype (`drafts/playing-hurt-prototype.diff`) and are for the owner to settle.

The owner: "maybe we should have more severe injuries, and then sending them out with injuries increases the risk of death, a bit like FM sending not fully healed".

## Why

An experienced crew on steady can't lose anyone, and committed doesn't pay enough to tempt it. In a year of simulated play, committed cost 3 to 4 lives and earned the same as steady or less. So nothing puts a runner you care about at risk.

Playing hurt does it with a person, not a setting: she isn't healed, the job won't wait, and nobody else can do it.

## Today

- A light wound lasts 3 days. The runner can work, at -2 on rolls and 20 HP down in a fight.
- A serious wound lasts 14 days, or 21 after going down. The runner can't be sent at all.
- A light wound on top of a light wound makes a serious one.

## The rules proposed

1. **A serious wound lasts 28 days.** For the first 18 they are out. For the last 10 they are **patched up**.
2. **A patched-up runner can be sent.** They have the light wound's penalties: -2 on rolls, 20 HP down.
3. **If they go down in a fight, they may die, on any orders.** 1 in 2, or 1 in 4 if a medic on the job is still standing.
4. **If they are hurt again without going down, the wound reopens:** back to 28 days.
5. **About half of knockdowns are not serious:** a light wound for 7 days. A patched-up runner's is always serious.
6. **A fresh light wound on a light wound stays light.** Without this, longer wounds sent loud crews into a spiral: 62% of runner days lost and the money gone.
7. **Being badly hurt but still standing is a light wound.** Serious means they went down, or a crisis did it.

## What it does to the death rule

Today: nobody dies on cautious or steady without a push on, and exits always save everyone.

Proposed: **nobody who is fit dies on cautious or steady without a push on.** Sending someone patched up is the risk the player accepts.

One consequence to know about: pulling out saves a patched-up runner only **before** they go down. A steady crew pulls out as soon as someone drops, so if that saved them, the rule would never bite. Leaving through a crisis's own exit still saves everyone.

To keep it fair:

- The warning is on the plan, by their name, before the job can be confirmed. Never only behind a tap.
- Joss never picks a patched-up runner, and no automatic crew or hall defence uses one. Only the player can.
- Side work can't kill them, as today.

Draft wording: *"Mei isn't healed. If she goes down in a fight, she has a 1 in 2 chance of dying."* With a medic going: *"1 in 4 while Doc is standing."*

## Results

One year a campaign, 12 campaigns a row (4 for "never"), steady, hands-off, the best-paying job every time. Full table: `docs/sims/playing-hurt-2026-12-24.md`.

| Approach | Hurt runners are sent | Deaths a year | Serious wounds a year | Times sent hurt |
| --- | --- | --- | --- | --- |
| Stealth | today's rules | 0 | 37 | - |
| Stealth | never | 0 | 20 | 0 |
| Stealth | only to fill a gap | 0.7 | 25 | 39 |
| Stealth | always | 0.8 | 25 | 52 |
| Loud | today's rules | 0 | 61 | - |
| Loud | never | 0 | 19 | 0 |
| Loud | only to fill a gap | 0.1 | 29 | 16 |
| Loud | always | 1.0 | 58 | 71 |

- **Deaths fit the design target** of 0 to 1 a season with strong play (design log, 2026-10-23), and are 0 for a player who never takes the risk.
- **Sending someone hurt on a stealth job is a real gamble:** about 1 in 8 come home with the wound reopened, and 1 in 20 to 30 go down.
- **On a loud job it's nearly always a mistake:** most reopen the wound. The plan should say so.

## Not settled

1. **Loud crews earn less.** Median cash at the year's end fell from about 189k to about 50k, even for crews that sent nobody hurt (56k, only 4 campaigns). The cause isn't known. This has to be understood before building.
2. **The bots take the best-paying job, not the one that can't wait.** They show how often it happens, not whether the choice feels good. Few of their sends were on threat 4 or 5, where someone patched up went down more often.
3. **It needs jobs that won't wait,** or players will always rest people. A runner's Legend job, a job on its last day and a raid already exist. More may be needed.
4. **Lasting marks** (a bad knee, a shaky hand) aren't in the prototype. Better as a later step.

## If it goes ahead

1. Find the loud money problem and re-run the sims, with committed and the clinic included.
2. The rules, with a save bump (a `patched` mark on a runner's condition), the death-rule tests changed on purpose, and `CLAUDE.md`'s design rule reworded.
3. The screens: the word on the roster, the warning on the plan, the line in the report. Mockup first.
4. Lasting marks.
