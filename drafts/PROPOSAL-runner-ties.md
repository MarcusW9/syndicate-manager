# Proposal: ties between people (family, friends, grudges)

Written 2026-12-09 (owner: "some runners can have relationships with each other like in RimWorld, randomly generated: X is Y's best friend, cousin, brother"). **Agreed 2026-12-09** (section 7, decision log). **Not built: after the playtest.**

It builds on the agreed, unbuilt **crew relationships** row of 2026-10-26 (`docs/design/2026-10-26-to-27.md`): bonds and rifts that *grow* between our runners in play ("Owes {partner} one", "Old hands", "Rubs {partner} the wrong way", grief by personality, at most two relationships a person). This adds the other half: **ties people arrive with**, drawn when they are made, across the whole city (our runners, recruits, the other tongs' names, the intake's newcomers).

## 1. Why

- **The city's people become a web.** 72 houses and some 400 names are strangers to each other today. A cousin in the Late Rain Society, a best friend who signed for the Harbour Houses, an old crewmate who holds a grudge: each is a story the player didn't have to be told.
- **It gives signings, offers and meetings a reason.** "Her brother is with us" is why a name would come to a smaller house; "his best friend just left for Grey Hour" is why an offer lands; their crew at the same door (contested jobs, step 4b) is worse when your runner's cousin is in it.
- **It is what RimWorld and Football Manager do with people**: relationships drawn at birth that the game then reads (RimWorld's family trees; FM's "favoured personnel" and players who follow a manager).

## 2. The ties

Drawn once, when a person is made (`recruits.js generateRecruit`, `rivals.js makeCard`, the intake), from the people already in the city. Kept on the person (`ties: [{ id, kind }]`, both sides), never more than two a person (as the 2026-10-26 row), everyone 18+.

| Kind | Shown as | How drawn |
| --- | --- | --- |
| **Family** | sister / brother / cousin | the same home district and culture; siblings share a surname and sit within about 12 years of age |
| **Friends** | best friend; old crewmates | the same home district or origin (the intake's `ORIGINS`), close in age |
| **A grudge** | "has history with {name}" | any two; rarer |

Proposed: about one person in five arrives with a tie. Ties do not change on their own; the 2026-10-26 bonds and rifts are the ones that grow and mend in play.

## 3. What a tie does (shown, never hidden)

Every effect is said in words where it applies, like the traits' lines in the roll breakdown.

- **Signing:** persuasion +15 for a family tie or best friend on our crew ("Her brother is with us"), −15 for a grudge ("He won't share a hall with Mok"). The signing screen says so.
- **Offers for our runners:** a house that holds one of our runner's ties is the likelier buyer, and the runner is likelier to say yes ("His cousin is at the Lodge").
- **Leaving:** when one of a tied pair leaves or dies, the other asks for more at the next renewal (the 2026-10-26 rule), and a death reads as grief by personality (the same row).
- **On a job:** a tied pair on the same crew backs each other (+1 on a roll that helps the other, as a bond does); a grudge pair on one crew is a −1 together, shown on the plan so the player can split them.
- **Across the city:** the Word tells when a tie moves ("Mok's cousin signed for Grey Hour"); a rival's page lists the ties we know of. With contested jobs (4b), a crew that meets a tie on the other side gets a line, and the split is easier.

**Never:** a tie stops nobody from being signed, sent or sold; no refusal (as traits and bonds); no death or injury from a tie.

## 4. What we know

Our own runners' ties are known from the start. A rival name's ties are learned the way the rest of a name is: watching or scouting (E3's reads; a level-1 read names family, level 2 friends and grudges). A tie between a rival and one of ours is always known (our runner tells us).

## 5. Rules check

- **18+:** everyone; siblings and cousins are adults, and no tie is drawn between a parent and child (ages make it awkward to draw, and it adds nothing here).
- **Seeded:** every draw is a hash of the seed and the person (`hashRng`), so no other roll moves.
- **Lore:** families across rival houses fit `WORLD.md` (tongs are associations, not bloodlines); if the owner wants a rule about kin in rival houses (a custom, a taboo), that is a canon change through the `add-lore` skill.
- **Save:** a bump; old saves draw ties for the people they have, once, on load.

## 6. Slices

1. **Ties drawn and shown:** the kinds, the runner's page and a rival's page, the Word's lines, the signing line (persuasion's ±15). Screenshots and a landscape check.
2. **Ties that act:** offers and leaving, the job's ±1, grief. Together with (or after) the 2026-10-26 bonds and rifts, so the career page shows both.

## 7. The owner's answers (2026-12-09: "do one person in 5, go with the other suggestions")

1. **The kinds:** family, friends and grudges. No couples for now (breakups, jealousy and pairs who refuse to split need their own writing); later if the three land.
2. **How common:** one person in five arrives with a tie.
3. **What we know:** a rival name's ties are hidden until scouted (section 4); a tie to one of ours is always known.
4. **The first slice:** ties drawn and shown, the signing line (persuasion ±15), the Word's lines, and the plan's warning for a grudge pair on one crew. Offers following ties, the job's ±1 and grief come with the 2026-10-26 bonds and rifts (slice 2), on the same career page.
5. **When:** after the playtest, which says whether the rival names feel like people yet; if they feel flat, ties move to the front.
