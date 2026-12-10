# Proposal: weapons as combat types, the sniper in every round, and paper swarms

Status: **proposed, not decided (2026-12-09).** The direction in section 1 is the owner's; everything after it is Claude's proposal with the owner's calls open in section 7. Nothing here is built. Design rows: `docs/design/2026-11.md`, 2026-12-09.

Read first: `CLAUDE.md`, `docs/BATTLES.md` (the folding bow, rifles inside, drone variety), `drafts/PROPOSAL-swarm-and-special-moves.md` (the swarm feel, 2026-11-15; the sim that found numbers break fights), `docs/research/eslabong.md`, `.claude/skills/add-weapon/SKILL.md` (how a new weapon goes in).

## 1. The direction (owner, 2026-12-09)

> "Eslabong fights are basically just summed fights in the arena where they can see their guys fighting with their attacks abilities. I feel like we have that through weapon variation and ability trait variation; this was what I was trying to set up with the showcase moments. Having noticeably different attacks and animations is what sets our guys apart: a bow and arrow guy firing bows and arrows doing different things on screen to the run and gun shotgun or the rifle and the sniper or the close combat monk style. That's why I thought swarms might lead to longer fights with more paper enemies which get knocked down quicker."

> "Think about having rifles and snipers as an actual combat type affecting things: the overwatch sniper should basically be fighting and attacking every round."

What sets a runner apart in a fight is **what they carry and how it looks on the stage**: a weapon is a combat type with its own way of hitting, its own pieces and its own picture, and the player recognises their people by it. **Swarms of paper enemies** are where those types show: against one tough guard every weapon looks alike; against a crowd, a shotgun, an arrow through two, a ricochet and a flurry each leave their own pattern.

## 2. Today (checked against the code, 2026-12-09)

| Weapon | Where | How it fights | Its look |
| --- | --- | --- | --- |
| Rifle, from overwatch | The perch | **2 shots for the whole job** (`GEAR.rifle.overwatch.uses`, carried on `am.overwatch.left` across every crisis and fight); each shot heat +1; open ground only (`indoors: false`, `battle.js overwatchOf`); Marksmanship; fires before the crew at whoever threatens a runner in the open worst (`fight.js overwatchTarget`) | A shot from the perch |
| Rifle, carried inside | In the fight | Damage 5 on Marksmanship, −2 at close range (`atClose`) | A plain shot |
| Sidearm | In the fight | Damage 3 | A plain shot |
| Folding bow | In the fight | Damage 4, quiet; Through and Through, Pinning Shot, Surge Arrow; the Stringer's First arrow and Ghost kills | Draw, loose, lint; the pin's tether |
| Nunchaku, bare hands | In among a group | Close combat, Strength, the Counter | The flurry, the sidestep |
| Drone, from overwatch | The perch | 3 uses, Piloting, neural +10 a use, sees indoors | A small shot |
| Cyberdeck, from the chair | The wire | 3 uses: disable or take a drone, jam a call, blind a shot | The jam's signal |

No shotgun; no sniper rifle as its own thing; the Ricochet move belongs to "a sniper or rifle" in the proposal of 2026-11-15 but is a move any gun carrier can hold. The built swarm drone (`swarmDrone`) is **one** 30 HP enemy drawn as a knot of small drones, not many bodies.

## 3. The sniper: in the fight every round

The sniper is a member of the crew who happens to be far away. Every round they have a shot, they take it.

- **Every round, no uses.** From the first round a target is in their sightline, the sniper fires once a round, before the crew (as overwatch does now). `uses` goes for the rifle (the drone and the deck keep theirs; question 3).
- **What they can see.** Open ground only, as now: in a closed zone (the target room) the sniper has no shot and their order is to **cover the way out**: the first enemy to step into the open each round is theirs. The stage's perch and the map's spots already know what is open (`core/fightmap.js stageSpots`).
- **What it costs instead of uses** (question 2):
  - **Heat once, not per shot.** The first shot makes the fight loud (heat +1, `b.quiet = false`); the rest add nothing. Per shot at six shots a fight would be +6 a job.
  - **The perch can be found.** After the sniper's second shot in a fight, an enemy with a gun may spend its threat on the perch instead of a runner (the glint): the sniper is shot at, in cover, like anyone. This is what makes them part of the fight and not a free turret. It also draws fire off the inside team, which is a reason to put a tough runner up there.
  - **Relocate.** An order for the sniper: skip this round's shot, move, and any threat on the perch is wasted. On cautious and steady the sniper relocates by themselves when the perch is threatened and they are hurt, so no one is lost up there without a call the player made (the design rule).
- **The sniper's orders** (the orders system, `drafts/SPEC-battle-orders.md` section 12): **Pick off** (default: the worst threat to someone in the open), **Cover** a runner (shoot whoever threatens them), **Hold fire** (stay unseen; the perch can't be found while holding; for stealth), **Relocate**. Shown on the round screen before it plays, as every order is.
- **How it hits.** Heavier than the inside rifle: a big single hit that takes a plate and goes through (`pierce`), on Marksmanship, with the overwatch's own step. Strong hits are the headshot.
- **Its look.** A glint on the perch the round before, a long tracer across the whole map, a beat between the crack and the fall, HEADSHOT on a strong hit. The sniper's portrait sits at the edge of the stage with their HP, so they read as in the fight.
- **Sniper pieces**, gated on jobs on the perch (like the bow's): Ricochet moves here as the sniper's move; **Spotter's mark** (a hit marks the target `exposed` for the crew's next hit); **Overpenetration** (a killing shot carries into the body behind, as Through and Through); **Patient shot** (Hold fire for a round, the next shot is strong on a lower margin).

Risk: this makes the perch much stronger. Every number needs a sim (`scripts/sim-*`): win rates by threat and risk, deaths (no death on cautious or steady without a call; the sniper newly can be hurt), heat per job, and whether a crew with a sniper outclasses one without.

## 4. The rifle inside: steady fire, and suppression

- Keep the heavy aimed shot and the close-range penalty. Give it what a rifle does that a sidearm doesn't: **Suppress**, an order instead of shooting to kill: one group in the open loses its aim this round (`shaken`, or a step off every shot it takes). It protects the team and fits the orders system.
- Its look: short bursts of tracer, the muzzle's flash, a suppressed group ducking.
- Question 1: is the sniper's rifle the same item as this one (a rifle is a sniper on the perch and a rifle inside), or two items (a long rifle for the perch, an assault rifle inside)?

## 5. The other types, for the swarm

| Type | How it hits | Good against | Poor against | Its look |
| --- | --- | --- | --- | --- |
| **Sniper** (perch) | One heavy piercing hit a round | Brutes, gun platforms, leaders | Swarms, closed rooms | Glint, long tracer, headshot |
| **Rifle** (inside) | Heavy aimed shot, or suppress a group | Groups in the open | Close rooms | Tracer bursts, suppression |
| **Shotgun** (new, `/add-weapon`) | Close (a room, or in among a group): a full hit and the spread on up to two more of that group; far: the spread still reaches the group but each pellet does less, falling off with distance (5a) | Paper swarms, close rooms | Range, plates | A cone blast, bodies thrown back |
| **Sidearm** | Quick single shots | A bit of everything | Nothing much | Muzzle flash |
| **Bow** | Quiet; pin; through two | Stealth, two in a line | Loud fights | Lit string, lint |
| **Close / monk** (nunchaku, fists; a staff later; one close archetype of several, see 7) | A flurry through the group in reach; the Counter | Swarms in among | Ranged, plated | The flurry, the sidestep |

The planning read already shows what the crew will likely meet (`likelyKinds`); with types that answer different enemies, who carries what becomes a choice before the run, which is where the owner put the choices on 2026-11-16 (proposal of 2026-11-15, 2.7).

### 5a. The shotgun is about range (owner, 2026-12-09)

> "It's like how close the shotgun is right, because typically if it's close it can do a lot of damage but far away it's bad."

Range, not bunching, is the shotgun's rule, and the engine already has both ends of it:
- **Close** is what `fight.js atClose` already means for the rifle's penalty: a closed zone (the target room) or the group the shooter is in among (`r.close`). Close, the shotgun is devastating: a full hit on its target and the spread on up to two more of that group.
- **Far** (open ground, not in among): ~~one weak hit, the pellets scattered (a fraction of the damage, no spread)~~. Superseded the same day (owner: "the from range effect should also impact so maybe they dont all die if theyre far away but still caught in the blast"): the spread still reaches the target's group, everyone in it is hit, and the damage falls off with distance. The nearest may drop; the rest take a few points and stay up. A sketch for the sims: close, a full hit on the target plus the spread on up to two more; far, about half a hit on the target and a few points on up to three more of its group.
- **Getting close** uses the close fighters' rule: an attack on a group out of reach becomes `closeIn` (a round spent moving in, shown in the preview), and the map already stands a runner in among their group beside it (`fightmap.js CLOSE_STAND`). So the group is bunched around the shooter on screen when the blast comes, which settles the cone's staging.
- **The payoff on screen:** the run in, then a point-blank blast, bodies thrown back, and often the rest of the group breaking (per-group flee). From range the picture is the same blast thinned out: the whole group jolts and wobbles, one may drop, and bars show what's left (lab card *From range: spread thin*).
- **The rifle's mirror:** the rifle is −2 close, the shotgun is weak far. The sniper can't see the target room; the shotgun is at its best there. A crew with both covers the open ground and the room.

## 6. Paper swarms

- **A paper body:** 10 HP, no plate, a poor aim, its group breaks quickly. Many of them (6–12), in waves. A drone version (a real swarm of small drones, each a body) and a people version (street hires).
- **Why they need the types:** the 2026-11-15 sim found that the number of enemies up at once breaks a fight, not their toughness; a crew of single-target shooters loses to numbers. Spread, flurry, ricochet and through-and-through scale with numbers, so the swarm is the fight where they shine.
- **Length:** more bodies means more happening a round, not more rounds. The stage gathers a type's sweep into one beat ("the shotgun drops three"), and the feed one line.
- **Shown odds:** the round's preview covers every body's shot, as now; many weak shots read as a group ("six shots at Jax, about one lands").

## 7. Open for the owner

1. **One rifle or two?** A rifle that is a sniper on the perch and a rifle inside, or a long rifle for the perch and an assault rifle inside.
2. **The sniper's cost:** heat once a fight; and may the perch be found and shot at (the sniper can be hurt, relocates by themselves on cautious and steady)?
3. **The drone on overwatch:** every round too (limited by the pilot's neural load), or keep its three uses?
4. **First after the sniper:** the shotgun or the close-combat monk style?
5. **Paper swarm:** drones, people, or both first?

Claude's suggestions (2026-12-09, asked "what's your suggestions first"; the owner then went ahead with step 1 of section 8, the questions are not formally answered): (1) two items, a long rifle for the perch and an assault rifle inside; (2) yes to heat once a fight and a perch that can be found, which is what makes the sniper part of the fight; (3) keep the drone's three uses so it stays a different pick; (4) the shotgun first, the sniper's opposite and the answer to swarms; (5) drone swarms first, most of it is built.

**Answered (owner, 2026-12-09):** (1) **two items**, a long rifle for the perch and an assault rifle inside; (2) **yes**, heat once a fight and a perch that can be found and shot at; (3) **the drone keeps its three uses**; (4) **the shotgun first**, and close combat is a family, not one style: the monk (quick, flowing, the flurry and the Counter) is one archetype, and a **brawler** is another (heavy fists or gauntlets, a charge or dash into a body, a big knock-back, hard to stop; the owner named a famous punch-first fighter from a MOBA as the feel, so take that as a vibe, not a design to copy); (5) **drone swarms first** (Claude's rec, taken).

## 8. Order of work (each its own change; sims before and after)

1. **Pictures first** (as the bow went): the Ability Lab (`/mockup-ability`) with the sniper every round (glint, tracer, headshot, the perch shot at and relocating), the shotgun's spread into a paper swarm, the monk's flurry through a group.
2. **The sniper every round**: **slice 1 built 2026-12-09** (every round, no uses, heat once a fight, the scope look and the round screen's line; `docs/BATTLES.md` "The sniper every round"). **Slice 2 built the same day**: the perch spotted after two shots and shot at, moving off it by risk level, knocked off at 0 HP (a serious wound, never a death). **Slice 3, the sniper's orders, built the same day** (Pick off, Cover a runner, Hold fire, Relocate; save v118, v111 on its branch). Also done (2026-12-09/10): the sim with every order (`scripts/sim-sniper.mjs`, `docs/sims/`), the save change (v118, v111 on its branch), `oddsKey` sees the sniper's order, HP and perch. `am.overwatch.left` now counts only crisis saves and engine 1 (no save change needed). **The two rifle items built 2026-12-10** (save v119, v112 on its branch; the owner's picks in `docs/mockups/2026-12-10-two-rifles/`: the long rifle −3 up close inside, the assault rifle damage 4, −1 up close, 1,800, two cells, no overwatch; owned rifles split by frame; carbine and bullpup frames for the assault rifle). **Suppress, the assault rifle's order (step 4), built 2026-12-10** (save v120, v113 on its branch; three sim rounds, `docs/sims/suppress-2026-12-10.md`; the owner kept: halve a group's aimed shots, two magazines a fight, the suppressor in the open that round, a player order only; `docs/BATTLES.md` "Suppress"). Its stage look is a first look; the Ability Lab can give it a proper one.
3. **Paper swarm bodies** and **the shotgun** (`/add-weapon`).
4. **The rifle inside: Suppress.**
5. **Close combat archetypes**: the monk style and the brawler (each its own pictures in the lab first; the brawler is the one to pair with paper swarms, since a charge that bowls through a group is its showcase).
