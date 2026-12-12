# Proposal: the first passives (2026-12-12)

**Measured (same day, `docs/sims/passives-2026-12-12.md`): Shoulder In and Deep Pockets are viable as drafted; Dug In, Field Medic, Slow Burn and Patient Shot do too little. Reworks to re-test are at the end of the sim note.**

A draft for the owner to pick from. Nothing here is built. It follows the five shared slots (DESIGN.md 2026-12-12; save v123), whose `passives` list is still empty.

## What a passive is

The third kind of ability, next to moves and payloads, and it competes for the same five slots.

- **Always on.** It never needs a turn, never fires "once a fight" by choice, and never takes the runner's action. That is why it is worth a slot in a 3 to 5 round fight, where a fifth move would rarely get to fire.
- **One rule, one sentence**, shown in full on the Skills list. Nothing hidden and nothing on hover (iOS rule).
- **Learned, not lucky.** Each has a stat gate like a move, and it comes at a level-up. That keeps it apart from born traits (Grenadier, Lone Wolf: luck) and earned traits (Short Fuse, Corner Fighter: a story). No passive copies a trait's effect.
- **Small numbers, and no stacking.** A runner holds each passive once. Two runners holding the same one each get their own.
- **Never a new way to die.** A passive can only make a runner harder to drop or a crew better at something. The death rules are untouched.
- **Seen on the stage, lightly.** A short float word the moment it matters (for example DUG IN), not a new animation each. Any look goes through the Ability Lab first, as every fight visual does.

## The six drafts

Names and wording are Claude's placeholders, the owner's to write.

| # | Passive | The rule | Gate | Who it's for | Engine hook (exists today) |
| --- | --- | --- | --- | --- | --- |
| 1 | **Dug In** | Starts every fight in full cover, not half. | Endurance 10 | Anyone who gets shot at first; the protector | `FIGHT.startCover` per runner (`runnerOf`) |
| 2 | **Shoulder In** | Shielding a crewmate, they take 10 less from the shot they step in front of. | Cool 10 | The protector: makes the shield order a build | the `shield` action, where the shot's HP lands |
| 3 | **Field Medic** | Their patches heal 10 more, and a crewmate they stabilise gets up with 10 HP, not at death's door. | Medical 10 | The medic, a second medic | `patch` and `stabilise` in `playRound` |
| 4 | **Deep Pockets** | Their first-learned move can be used twice a fight. | Tech 10 | The Grenadier path (two Frags, two Frost Grenades), a Ricochet shooter | a move's `uses` (`spent`, `r.used`: built for this on 2026-12-12) |
| 5 | **Slow Burn** | A status their payload puts on lasts one round longer (Contagion, Incendiary). | Tech 8, Medical 8 | Payload builds: makes the payload slot worth more | the payload's `dot.rounds` when it lands (`STATUS`) |
| 6 | **Patient Shot** | Each miss lines up their next shot twice as much (+6 a miss, not +3; the same cap). | Marksmanship 10 | The unlucky shooter; low-Combat runners | the miss softener (`FIGHT.missBonus`, `r.misses`) |

### Notes on each

1. **Dug In.** The simplest one: every enemy shot at them in round 1 reads full cover (+2 harder to hit than half). It stays until they move or are knocked out of cover, as cover does now. It is mild by design, and the easy first pick for a runner with nothing better to learn.
2. **Shoulder In.** Today a shield just moves a shot from one runner to another. This makes a dedicated protector a real build: high Cool, Shoulder In, Dug In. The shot still needs to hit, and the 10 comes off what would land after their soak, never below 0.
3. **Field Medic.** Stacks with the medic's aura (which heals the most hurt runner +10 a round). The second half matters most: a stabilised runner today stays down for the fight. With Field Medic they get up and fight on with 10 HP. That is close to a slower, rolled Jump Start, so it should be measured before we pick both.
4. **Deep Pockets.** The most build-defining of the six. It doubles the move in the runner's first slot, so the order they learned things in matters again. With Grenadier it means two grenades, each going off twice. It could be too strong; the sim decides. If it is, the fallback is "their first move recharges after 3 rounds".
5. **Slow Burn.** Only touches statuses that run out (Contagion 2 rounds, Incendiary 2). Cytotoxic already lasts until the target falls, so Slow Burn does nothing for it, and the Skills list should say so. Ice Rounds' chill is one round by its own rules; leave it out rather than make a runner who can freeze everything.
6. **Patient Shot.** Doubles the bad-luck softener that is already in the engine. It never helps the first shot, only after a miss, so it evens out a cold streak and never makes a hot one hotter.

## Why these six

- Every one uses a rule the engine already has. Each is a number change in one place, not a new system.
- Together they cover the four kinds of runner we have: shooter (6), protector (1, 2), medic (3) and builder (4, 5). Each class gets something that is not a move.
- None needs a big new look. A float word is enough, so the Ability Lab work is small.

## What I'd build first

**Dug In, Shoulder In, Field Medic and Deep Pockets.** That gives a protector path (Dug In with Shoulder In), a medic path and a build-maker (Deep Pockets). Slow Burn and Patient Shot are fine but quieter, so they come second.

Before building any of them, a sim like `docs/sims/slots-2026-12-12.md` (the same fights, a runner with and without each passive). It should show no deaths on cautious or steady, and no passive worth more than a move. Deep Pockets with Grenadier and Field Medic beside Jump Start are the two to watch.

## Rejected for now

- **"+2 to every roll."** That is a trait's job (Lone Wolf, Short Fuse), and a flat bonus on everything is dull to pick.
- **Passives that act** ("once a fight, they…"). That is a move. A passive never fires by choice.
- **Crew-wide auras** ("+1 Nerve for everyone"). Veteran already does that as a born trait, and a learned one would sit on every runner.
- **A passive that blocks death.** Death already follows only accepted risk. A passive that blocks it would hide that risk from the player.
