# Proposal: playing hurt (2026-12-24)

**Not built.** Agreed so far: the owner said yes to a patched-up runner being able to die on steady, if the player was clearly warned, and (the same day) to pulling out saving them only before they go down. The numbers below come from a prototype (`drafts/playing-hurt-prototype.diff`) and are for the owner to settle.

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
4. **They can't be sent on committed** (proposed after the second round of sims; not agreed). Committed already fights on with people down, and with hurt runners as well the simulated crews lost about 10 people a year.
5. **If they are hurt again without going down, the wound reopens:** back to 28 days.
6. **About half of knockdowns are not serious:** a light wound for 7 days. A patched-up runner's is always serious.
7. **A fresh light wound on a light wound stays light.** Without this, longer wounds sent loud crews into a spiral: 62% of runner days lost and the money gone.
8. **Being badly hurt but still standing is a light wound.** Serious means they went down, or a crisis did it.

## What it does to the death rule

Today: nobody dies on cautious or steady without a push on, and exits always save everyone.

Proposed: **nobody who is fit dies on cautious or steady without a push on.** Sending someone patched up is the risk the player accepts.

Pulling out (agreed by the owner): it saves a patched-up runner only **before** they go down. A steady crew pulls out as soon as someone drops, so if that saved them, the rule would never bite. Leaving through a crisis's own exit still saves everyone.

To keep it fair:

- The warning is on the plan, by their name, before the job can be confirmed. Never only behind a tap.
- Joss never picks a patched-up runner, and no automatic crew or hall defence uses one. Only the player can.
- Side work can't kill them, as today.

Draft wording: *"Mei isn't healed. If she goes down in a fight, she has a 1 in 2 chance of dying."* With a medic going: *"1 in 4 while Doc is standing."*

## Results

One year a campaign, hands-off, the best-paying job every time. "To fill a gap": healthy runners go first, hurt ones only when the crew would be short. Every row: `docs/sims/playing-hurt-2026-12-24.md`.

| Orders | Approach | Rules | Deaths a year | Serious wounds a year | Times sent patched up |
| --- | --- | --- | --- | --- | --- |
| Steady | Stealth | today | 0 | 37 | - |
| Steady | Stealth | new, to fill a gap | 1.0 | 26 | 40 |
| Steady | Loud | today | 0 | 61 | - |
| Steady | Loud | new, to fill a gap | 0 | 23 | 2 |
| Steady | Loud | new, sent every time | 1.0 | 58 | 70 |
| Committed | Stealth | today | 3.4 | 61 | - |
| Committed | Stealth | new, without rule 4 | 10.2 | 51 | 87 |
| Committed | Loud | today | 4.2 | 88 | - |
| Committed | Loud | new, without rule 4 | 10.0 | 64 | 72 |

- **On steady, deaths sit at the design target** of 0 to 1 a season with strong play (design log, 2026-10-23), and are 0 for a player who never takes the risk.
- **A stealth job with someone patched up is a real gamble:** about 1 in 8 come home with the wound reopened, and about 1 in 20 go down.
- **On a loud job it's nearly always a mistake:** most reopen the wound. The plan should say so.
- **A clinic doesn't break it:** people heal twice as fast, are sent hurt half as often, and deaths go to 0.4 a year.

### The loud money, explained

The first round had loud crews ending the year on about 50k instead of 189k. It was the bot, not the rules. It treated a light wound as fit to work. Today two light wounds make a serious one, which forced it to rest people; without that, nearly a third of the runners on its jobs were already hurt, and it dropped 31% of jobs instead of 21%.

| Loud, steady, 8 campaigns, average cash at the year's end | Today | New |
| --- | --- | --- |
| Light wounds ignored | 175k | 48k |
| Healthy first, light wounds only to fill a gap | 197k | 167k |
| Light wounds always rested | 187k | 196k |

So nobody who rests hurt people is poorer. It does mean ignoring light wounds becomes the expensive mistake, and the plan should make a hurt crew easy to see.

## Not settled

1. **Rule 4,** no patched-up runners on committed. The other way is to allow it and accept that it's very deadly.
2. **The bots take the best-paying job, not the one that can't wait.** They show how often it happens, not whether the choice feels good. Few of their sends were on threat 4 or 5.
3. **It needs jobs that won't wait,** or players will always rest people. A runner's Legend job, a job on its last day and a raid already exist. More may be needed.
4. **Lasting marks** (a bad knee, a shaky hand) aren't in the prototype. Better as a later step.

## If it goes ahead

1. The rules, with a save bump (a `patched` mark on a runner's condition), the death-rule tests changed on purpose, and `CLAUDE.md`'s design rule reworded.
2. The screens: the word on the roster, light wounds easy to see on the plan, the warning on the plan, the line in the report. Mockup first.
3. Lasting marks.
