# Proposal: gear effects that never happen

Status: waiting for the owner (2026-12-22). Found while checking the gear cards against the code. Nothing here is built.

## What is broken

Two gear effects are only read in the old injury block of `src/core/mission.js` (`seriousGuard`, `patchBonus` against `PATCH_MIN_MEDICAL`):

- **A serious wound is less likely:** Armoured vest, Shock padding, Last Word.
- **Helps patch a serious wound:** Trauma kit, Suture strip, Generator Coat.

The three incidents that can injure (`guard`, `backup`, `hold`) all start a fight first and return before that block. Fights work wounds out from the HP a runner has left, and read neither effect. Shock padding and Suture strip therefore do nothing at all. Found by reading the code; no simulation was run.

## Recommended fix

| Item | Today | Proposed | Card text |
| --- | --- | --- | --- |
| Shock padding, Last Word | Nothing from this effect | A runner still standing after a fight has a serious wound below **15%** HP, not 25% | Finishing a fight on 15% HP or more is never a serious wound (usually 25%). |
| Suture strip, Generator Coat | Nothing from this effect | A healer's patch gives the wearer **5 HP more** (15, not 10) | +5 HP each time a healer patches this runner in a fight. |
| Armoured vest | Takes 5 HP off every hit | No change: the soak already took over this job. Drop the claim, in the card and in the shop's effect line ("Fewer serious wounds") | Plates under a work jacket. |
| Trauma kit | +1 Medical, treats teammates in a fight | No change. Drop the claim | Clotting foam, staples and a stim. Lets the runner treat hurt teammates in a fight. |

Why these:

- They keep what each perk was about, and use rules a fight already has.
- The perks land on a runner who is hurt but standing. Someone who goes down is treated as today, so nothing changes about who can die.
- The vest and kit are bought by nearly every crew and already do something. Making them stronger would shift every fight.

How big: a runner with 10 Endurance has 50 HP. Serious starts below 12.5 HP today and would start below 7.5 with the padding. That is a small perk, in line with a +1 to a stat. Two pieces of padding don't add up.

## Alternatives

- **Delete the two perks.** Simplest, but found gear that carries them needs a replacement, which means a save change.
- **Put the old serious-wound roll back.** Adds a second injury system beside HP.

## Building it

1. `core/fight.js`: `runnerOf` carries both values; `injuryFromHp` and the two heals (`patch`, `treatWayOut`) read them. A fight saved before the change has neither value and plays as today, so no save migration.
2. Remove the unreachable block and its helpers. Old fights (`core/battle.js`) still read `patchBonus`, so that function stays.
3. Update the six cards and the shop's vest line. Tests: each effect in a fight, two paddings not adding up, a downed runner unchanged.
4. Full `npm test`, a before and after fight sim, then the decision log, `docs/BATTLES.md` and the changelog.

## To decide

1. The two effects above, or delete the perks?
2. Drop the claim from the vest and the trauma kit?
