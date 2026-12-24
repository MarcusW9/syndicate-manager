// Builds, slice 3-ii-a (2026-11-16; drafts/HANDOFF-builds-3iia.md, drafts/PROPOSAL-swarm-and-special-moves.md 2.1-2.3 and 2.6.2,
// drafts/PROPOSAL-combat-builds.md). Content only: the rules that read these words are in core/fight.js, and the stage only draws
// them. Every number is a first value, named and in one place, for the owner to tune by feel (2.6.5); nothing in core hard-codes one.
//
// A runner's build is { moves, payload, passives } (`op.build`, save v127, 2026-12-12: five shared slots): `moves` the ids of the moves
// they hold, in the order learned; `payload` one id or null (one payload at most); `passives` the ids of the always-on kind
// (PASSIVES, 2026-12-22). Moves, payloads and passives share ABILITY_SLOTS places; a specialisation sits outside them. Before v127 it was
// { move, payload }, one of each; `buildMoves` still reads that older form (the tests' and sims' shorthand). The two axes stay
// independent: a move is the DELIVERY (how it gets there), a payload is what a hit CARRIES. They never name each other; the
// combination comes from the rules.
//
// Names are drafts, the owner's to write (drafts/writing-tasks.md): "Ricochet", "Cytotoxic Vector" and the short log word "Vector".
//
// The build vocabulary (2026-11-19, drafts/PROPOSAL-build-vocabulary.md, the generic trigger step): what a piece does is written in
// `pieces`, each { when, if?, who, what }, using only the words below, and never names another piece. core/fight.js runs every piece
// listening for a trigger when it fires (`piecesOn`), in a fixed order (the move's, then the payload's). Words so far:
//   when  'onAttack' (the runner's attack is chosen: a move's chance to fire), 'onHit' (a runner's attack lands past the plate and
//         leaves the target up), 'onKill' (an enemy goes down: to the runner's attack or bounce, or, for a status already on it, to anything),
//         'onMissed' (an enemy shot at the runner misses; 2026-12-01, the Counter)
//   if    { enemiesUp: n } (at least n enemies up)
//   who   'target' (the enemy the trigger was about), 'nextInGroup' (the first other enemy of its group that is up, without the status
//         and not immune to it), 'nearest' (up to the move's `reach` enemies, in the rules' order), 'shooter' (the enemy whose shot missed)
//   what  'burst' (one attack on each of the who), { apply: status } (put a status on), { spread: status } (copy it to the who),
//         'strike' (one close attack on the who, Agility added to its hit: the Counter)
// Statuses: 'infected' (its numbers are the payload's `dot`; it ticks at the round's end, core/fight.js ticksDue); from part B (2026-11-19)
// 'burning', 'marked', 'exposed' and 'shaken' (core/fight.js VOCAB says what each does), with 'onCrack' and the `if` word 'targetHas'. A status a body
// carries brings its payload's onKill pieces with it, so it can jump whoever drops its host. The engine's guardrails: a status never
// stacks or renews; an immune body shrugs it off (said once a body, on any landed hit that carries it) and never passes it on; a fall
// spreads a status at most once (the killer's own piece first).

// Moves: a burst of attacks with sequential retargeting (2.1), fired by itself when its condition holds (2.2).
//   reach: the most enemies one burst hits, one attack each, in the rules' order. It is agnostic of the rest of the crew (owner, 2026-11-17): a bounce may land on an enemy a teammate is already shooting.
//   uses: how many times a fight (one: a runner's move is a showcase, not a rate of fire).
//   pieces: when it fires by itself (onAttack, read at the start of the runner's action, any round, if its `if` holds) and what it does.
//   look: how the stage draws it (data/fightLooks.js SPECIAL_MOVES).
//   Earning (slice 3-ii-b): slot 'move'; needs: base stats (before gear and traits) a runner needs before Joss can offer it; desc and offer
//   are draft wording, the owner's to write (drafts/writing-tasks.md).
//   gun: the move fires only for a runner carrying a weapon that isn't a close weapon (a sidearm, a rifle, the bow, the Liner as a beam);
//   a runner with a close weapon or bare hands keeps it for when they pick one up (owner, 2026-12-01: "Ricochet needs a gun"; the card
//   says "any weapon except a close weapon" since 2026-12-13, as the code always allowed the bow and the Liner).
//   bow: a piece the bow teaches. It is learned only after BOW_JOBS jobs on the inside team carrying a bow (op.track.bow; owner,
//   2026-12-07, "the bow abilities offered only after bow jobs"): a gate of its own, like a specialisation's overwatch jobs (core/abilities.js
//   skillMenu). Once learned it works with any weapon (owner, 2026-12-11: "less restrictive and more overlapping combinations"; it was
//   bow-only from 2026-12-06): a round, a beam or a blow carries on, pins and shocks as an arrow does (core/fight.js strike, moveOf, payloadOf).
export const BOW_JOBS = 2;
//   liner: the Liner's (data/gear.js GEAR.liner, 2026-12-10): learned only after LINER_JOBS jobs on the inside team carrying one
//   (op.track.liner). Overcharge still works only with a Liner in hand: it is the Liner's cell dumped into one beam, and the vent after it.
export const LINER_JOBS = 2;
//   shotgun: the shotgun's (data/gear.js GEAR.shotgun, 2026-12-17): learned only after SHOTGUN_JOBS jobs on the inside team carrying one
//   (op.track.shotgun), and played only with a shotgun in hand (core/fight.js playable): a slug, a knock-back and two barrels are its own.
export const SHOTGUN_JOBS = 2;
/** A weapon-only piece's gate, or null: the kit it needs in hand, and the jobs carrying it before it is offered (op.track[kit]). */
export const pieceKit = (def) => (def?.bow ? { kit: 'bow', need: BOW_JOBS } : def?.liner ? { kit: 'liner', need: LINER_JOBS } : def?.shotgun ? { kit: 'shotgun', need: SHOTGUN_JOBS } : null);
export const MOVES = {
  ricochet: {
    id: 'ricochet', name: 'Ricochet', reach: 3, uses: 1, look: 'ricochet', gun: true,
    pieces: [{ when: 'onAttack', if: { enemiesUp: 2 }, who: 'nearest', what: 'burst' }],
    slot: 'move', needs: { combat: 10 },
    beamLook: 'beam', // fired from a Liner (2026-12-10): the held beam banking through them (data/fightLooks.js SPECIAL_MOVES beam)
    desc: 'Once per fight, when the runner shoots with at least two enemies standing, the shot ricochets by itself through up to three of them. Each hit is rolled as a normal shot. It works with any weapon except a close weapon.',
    offer: '{op} has the eye for Ricochet: one shot through several targets. We could make something of that.',
  },
  // Counter (2026-12-01, the stat line's slice 2; owner's call 4): Agility's move. When an enemy shot at its carrier misses (the trigger
  // `onMissed`), they close on the shooter and strike (`strike`): a close attack, rolled on Close combat, ignoring cover, with Strength
  // and, for this strike, Agility behind it (FIGHT.close's units: core/fight.js bodyHp). It leaves them close to the shooter's group.
  // Any weapon: a runner with a gun strikes with the butt of it. Name and wording are drafts (drafts/writing-tasks.md).
  counter: {
    id: 'counter', name: 'Counter', uses: 1, look: 'slash',
    pieces: [{ when: 'onMissed', who: 'shooter', what: 'strike' }],
    slot: 'move', needs: { agility: 10 },
    desc: 'Once per fight, when an enemy\'s shot misses the runner, the runner steps in and strikes the shooter in close combat. Agility adds to the blow, on top of Strength.',
    offer: '{op} is never where the shot lands. With Counter, they would be on the shooter before the next one.',
  },
  // The bow's own moves (2026-12-06; docs/mockups/2026-12-06-cyber-bow, the owner's pick "Bow-only abilities"; any weapon once learned,
  // 2026-12-11). Names and wording are drafts (drafts/writing-tasks.md); every number a first value.
  // Through and Through: a killing arrow carries on into the next enemy of the same group up (`onKill`, `nextInGroup`, 'burst': one
  // attack, rolled as any other). Once a fight. The stage draws the carry-on as the move's look.
  throughAndThrough: {
    id: 'throughAndThrough', name: 'Through and Through', uses: 1, look: 'through', bow: true,
    pieces: [{ when: 'onKill', who: 'nextInGroup', what: 'burst' }],
    slot: 'move', needs: { marksmanship: 10 },
    desc: 'Once per fight, an attack that drops its target carries on into the next enemy of the same group, as a second attack. Learned after bow jobs; works with any weapon.',
    offer: '{op} could put an arrow through one of them and into the one behind.',
  },
  // Pinning Shot: a hit that gets past the plate pins the target (status `pinned`): its next action is lost. Every such hit, no uses:
  // a pinned body cannot be pinned again until the pin has cost it an action (core/fight.js put).
  // The Liner's own move (2026-12-10; the owner's pick of docs/mockups/2026-12-10-laser-blaster). Overcharge: once a fight, on the first
  // attack whose target a plain hit would leave standing, one shot at LINER.overMore more damage (data/fights.js); then the Liner vents and
  // its carrier sits the next round out (no attack: their order's fallback). Draft name and wording (drafts/writing-tasks.md).
  overcharge: {
    id: 'overcharge', name: 'Overcharge', uses: 1, look: 'overcharge', liner: true,
    pieces: [{ when: 'onAttack', who: 'target', what: 'charge' }],
    slot: 'move', needs: { marksmanship: 9, tech: 7 },
    desc: 'Once per fight, with a Liner, the runner fires one beam for 6 HP more than a plain shot, at a target a plain shot would not drop. Then the Liner vents and the runner sits out the next round.',
    offer: '{op} has worked out how to dump the whole cell into one beam. The Liner hates it.',
  },
  // The Frost Grenade (2026-12-11; the owner's pick in the Ability Lab, docs/mockups/ability-lab/abilities/frostgrenade.js, "Canister and cloud",
  // billowing). Once a fight, in place of an attack, thrown at the chosen target's group (at least CRYO.grenadeMin of it to chill): no roll,
  // no damage, every enemy of the group up and not already chilled or frozen is chilled (its shot this round comes next round). Any weapon:
  // it is thrown. With Ice Rounds the next hit on any of them freezes it. Draft name and wording (drafts/writing-tasks.md).
  frostGrenade: {
    id: 'frostGrenade', name: 'Frost Grenade', uses: 1, look: 'frostCloud', word: 'Frost',
    pieces: [{ when: 'onAttack', if: { enemiesUp: 2 }, who: 'group', what: { throw: 'chilled' } }],
    lines: { chilled: 'chillCloud', frozen: 'freezeCloud' },
    slot: 'move', needs: { combat: 8, tech: 8 },
    desc: 'Once per fight, instead of shooting, the runner throws a frost canister at a group of two or more enemies. Each enemy in the group is chilled, delaying the enemy\'s turn by a round. A chilled enemy that is hit by another chilling attack, such as Ice Rounds, is frozen.',
    offer: '{op} has been keeping a frost canister from the reefer stores. One throw, and a whole group fires late.',
  },
  // The Frag Grenade (2026-12-11; the owner's pick in the Ability Lab, docs/mockups/ability-lab/abilities/frag.js, "Bounce, fireball (no fuse
  // wait)"). The basic grenade: once a fight, in place of an attack, thrown at the chosen target's group (at least CRYO.grenadeMin of it up):
  // no roll, FRAG.blast HP on each, a plate taking its share as from a shot (a plated body is cracked). Any weapon: it is thrown. The first
  // step of a Grenadier's path (theirs goes off twice); the Frost Grenade is the later one. Draft name and wording (drafts/writing-tasks.md).
  fragGrenade: {
    id: 'fragGrenade', name: 'Frag Grenade', uses: 1, look: 'fragBlast', word: 'Frag',
    pieces: [{ when: 'onAttack', if: { enemiesUp: 2 }, who: 'group', what: { blast: 8 } }],
    slot: 'move', needs: { combat: 5 },
    desc: 'Once per fight, instead of shooting, the runner throws a frag grenade at a group of two or more enemies. It needs no roll and hits every enemy in that group for about 8 HP. A plated enemy only has its plate cracked.',
    offer: '{op} has been carrying a frag grenade since the docks job. One throw, and a whole group gets hurt.',
  },
  // Jump Start (2026-12-12; the owner's pick in the Ability Lab, docs/mockups/ability-lab/abilities/jumpstart.js, "Arc across the floor").
  // The first move that protects the crew: once a fight, the moment a crewmate goes down, the runner jolts them back up with 10 HP. No roll,
  // not their action, any weapon. Shock family (drafts/PROPOSAL-elements.md 4.2). Draft name and wording (drafts/writing-tasks.md).
  jumpStart: {
    id: 'jumpStart', name: 'Jump Start', uses: 1, word: 'Jolt',
    pieces: [{ when: 'onDowned', who: 'downed', what: { revive: 10 } }],
    slot: 'move', needs: { tech: 8, medical: 8 },
    desc: 'Once per fight, the moment a crewmate goes down, the runner jolts that crewmate straight back to their feet with 10 HP. It needs no roll and doesn\'t use up the runner\'s action. It never works on the runner who has it.',
    offer: '{op} has rigged a shock glove off a defib pack. If someone drops, one jolt and they are back up.',
  },
  pinningShot: {
    id: 'pinningShot', name: 'Pinning Shot', bow: true, word: 'Pin',
    pieces: [{ when: 'onHit', who: 'target', what: { apply: 'pinned' } }],
    slot: 'move', needs: { marksmanship: 8, cool: 8 },
    desc: 'A hit that gets past the armour pins its target, which loses its next action, usually the shot it had coming this round. Learned after bow jobs; works with any weapon.',
    offer: '{op} could pin a shooter where they stand, before they get their shot off.',
  },
  // The shotgun's pieces (2026-12-17; the owner's picks of 2026-12-16, looks picked in the Ability Lab: abilities/slug.js "One heavy round",
  // knockedback.js "The cover badge drops a step", bothbarrels.js "Double tap"). `shotgun`: learned only after SHOTGUN_JOBS jobs on the inside
  // team carrying one (op.track.shotgun), and played only with a shotgun in hand: each is the shotgun's own (a slug, its blast, its two barrels).
  // Slug: once a fight, by itself, on the first shotgun attack from cover at an enemy with a plate: one shot at that enemy instead of the
  // spread, at the full hit whatever the range, past the plate (the plate cracks as the slug goes through). Rolled as any shot. From cover
  // only (not when they are out or their call says step out): fired on the first plated shot whatever the stance, it cost the stepped-out
  // blasts and gained nothing in the sim (docs/sims/shotgun-pieces-2026-12-17.md).
  slug: {
    id: 'slug', name: 'Slug', uses: 1, shotgun: true, word: 'Slug',
    pieces: [{ when: 'onAttack', who: 'target', what: 'heavy' }],
    slot: 'move', needs: { combat: 9, cool: 7 },
    desc: 'Once per fight, the first time the runner fires from cover at an enemy with armour plate, the shot is one slug instead of the spread. If it lands, it hits as hard as up close at any range, and goes straight through the plate, cracking it. Needs a shotgun.',
    offer: '{op} keeps one slug back for whatever the spread won’t stop. We could make something of that.',
  },
  // Knocked Back: every body a blast of their shotgun fired up close (stepped out of cover) hits past the plate and leaves up is knocked
  // back (first built on the aimed body only; the sim had it rare, as that body up close is mostly dropped or missed): next round its cover counts a step worse (full to half, half to open) for every shot at it (core/fight.js coverOf). A
  // second such hit while knocked back only restarts it. Not a status (the status-reading pieces never count it). Needs the fight map (the cone).
  knockedBack: {
    id: 'knockedBack', name: 'Knocked Back', shotgun: true, word: 'Knocked back',
    pieces: [{ when: 'onHit', who: 'target', what: 'knock' }],
    slot: 'move', needs: { combat: 8, strength: 8 },
    desc: 'When the runner fires a shotgun from up close, out of cover, every enemy in cover that the blast hurts and leaves standing is knocked back. For the next round that enemy\'s cover is a step worse (full to half, half to the open), so every shot at them lands more easily. Needs a shotgun.',
    offer: '{op} doesn’t just hit people up close: they move them. We could make something of that.',
  },
  // Both Barrels: once a fight, by itself, the first time they fire with at least three enemies up in the target's group: the shotgun fires
  // twice that round at the same target, each blast its own cone with its own rolls and shares.
  bothBarrels: {
    id: 'bothBarrels', name: 'Both Barrels', uses: 1, shotgun: true, word: 'Both barrels',
    pieces: [{ when: 'onAttack', if: { groupUp: 3 }, who: 'target', what: 'barrels' }],
    slot: 'move', needs: { combat: 9, strength: 7 },
    desc: 'Once per fight, the first time the runner fires at a group with three or more enemies still standing, the shotgun fires twice at that group in the same round. Each blast can hit everyone in the spread, as a normal blast does. Needs a shotgun.',
    offer: '{op} never fires one barrel when two will do. We could make something of that.',
  },
};

// Payloads: what a landed hit carries.
//   dot: damage over time. A hit that gets past the plate (damage 1 or more) and leaves the target up infects it; a hit that only cracks a
//        plate does not (owner, 2026-11-17), unless the payload also carries an onCrack piece (Cytotoxic does, 2026-11-20).
//        `tick` HP lost at the end of each round (before the groups' flee checks, so a tick counts like any other loss), for
//        `rounds` rounds (null: until the target dies; owner, 2026-11-16). It does not spread by itself; a re-hit does not stack
//        and does not renew (the first infection stands).
//   the onKill spread piece (Contagion): when an infected enemy goes down (a hit, a tick or the overwatch), or when the killing hit itself carries it (a one-pip enemy never lives to be infected), the infection jumps to one other enemy of its group that is up,
//           not already infected and not immune; the jump is not a hit, so a plate does not stop it. The new infection starts with `rounds` in full
//           and ticks from the next round (Contagion, slice 3-iii, 2026-11-17; draft numbers).
//   immune: enemy tags (data/fights.js ENEMIES `foeTags`) that shrug it off.
//   family: payloads of one family are variations of the same thing and share the slot, so a runner picks one (the vectors: Cytotoxic holds on one target until it falls; Contagion burns out sooner but jumps).
//   word: the short log word.
//   Earning (slice 3-ii-b): slot 'payload', needs and the draft wording, as for a move.
export const PAYLOADS = {
  cytotoxic: {
    id: 'cytotoxic', name: 'Cytotoxic Vector', family: 'vector', word: 'Vector', dot: { tick: 10, rounds: null }, immune: ['synthetic'],
    // Through armour (owner, 2026-11-20; docs/sims/cytotoxic-2026-11-20-identity.md): a hit that only cracks a plate infects too (the onCrack
    // piece), so Cytotoxic is the answer to plates and Contagion to crowds. Supersedes the 2026-11-17 rule for this payload only.
    pieces: [{ when: 'onHit', who: 'target', what: { apply: 'infected' } }, { when: 'onCrack', who: 'target', what: { apply: 'infected' } }],
    slot: 'payload', needs: {},
    desc: 'A hit infects a surviving target, even one that only cracks their armour, costing it 10 HP at the end of each round until it falls. Does not stack or affect machines.',
    offer: '{op} could carry Cytotoxic Vector. Even through armour, it keeps eating away until the target drops.',
  },
  // Contagion Vector (draft, 2026-11-17): the owner's bio weapon (PROPOSAL-swarm-and-special-moves.md 2.3), a variation of the Cytotoxic Vector (family 'vector'): the same slot, so a
  // runner picks one. It trades staying power for reach: the infection burns out after `rounds` rounds, but it jumps when its host falls.
  contagion: {
    id: 'contagion', name: 'Contagion Vector', family: 'vector', word: 'Contagion', dot: { tick: 10, rounds: 2 }, immune: ['synthetic'],
    pieces: [{ when: 'onHit', who: 'target', what: { apply: 'infected' } }, { when: 'onKill', who: 'nextInGroup', what: { spread: 'infected' } }],
    slot: 'payload', needs: { medical: 8 },
    desc: 'A hit that gets past the armour infects its target, costing 10 HP at the end of each of two rounds. If an infected enemy goes down, or the hit drops it, the infection jumps to one other enemy in its group, armour or not. It does not stack and does nothing to machines.',
    offer: '{op} could carry Contagion Vector. It burns out sooner, but jumps when the target drops. We choose this or Cytotoxic, not both.',
  },
};

// Part B's first new statuses (2026-11-19; the owner's answers in drafts/HANDOFF-build-vocab-next.md: marked, exposed, shaken and a plain
// burning). Four payloads, one per status, written only in the vocabulary's words. Offered by Joss like the others since the owner's call
// (2026-11-19, "Joss offers them now"); their names and wording are still Claude's drafts (drafts/writing-tasks.md). A piece marked
// `draft: true` would be neither offered nor shown as reachable (core/builds.js eligiblePieces, core/abilities.js). Every number is a first value. All four take the
// payload slot, so the combinations between them (a spotter beside a breacher) are a two-runner job, as the proposal wanted.
//   burning   Incendiary: a hit, or a shot that only cracks a plate, sets the body burning: `dot` like a vector, but it never jumps,
//             and machines burn (no immune tags). The counter to plates and drones the Vectors lack.
//   marked    Spotter's Eye: whatever it hits or cracks is marked. Does nothing by itself; Breacher and Rout read it.
//   exposed   Breacher: a shot that only cracks a plate shows the crew how the next body of that group opens: it is exposed (its next hit
//             taken ignores its plate and deals `expose.extra` more HP; owner, 2026-11-19). A hit on a marked body does the same.
//   shaken    Rout: a kill shakes the next body of the group (it counts as gone when its group decides whether to run); a marked kill
//             shakes one more. Only bodies that break run, so it does nothing to corp, enforcers or drones.
Object.assign(PAYLOADS, {
  incendiary: {
    id: 'incendiary', name: 'Incendiary Rounds', family: 'fire', word: 'Fire', dot: { tick: 10, rounds: 2 }, immune: [],
    pieces: [{ when: 'onHit', who: 'target', what: { apply: 'burning' } }, { when: 'onCrack', who: 'target', what: { apply: 'burning' } }],
    slot: 'payload', needs: { combat: 10 },
    desc: 'Hits and armour cracks set the target burning, costing it 10 HP at the end of each of two rounds. Machines burn too. A burn never spreads, stacks or renews.',
    offer: '{op} could leave a target burning, even when the shot only cracks its armour.',
  },
  spotter: {
    id: 'spotter', name: 'Spotter’s Eye', family: 'mark', word: 'Mark', immune: [],
    pieces: [{ when: 'onHit', who: 'target', what: { apply: 'marked' } }, { when: 'onCrack', who: 'target', what: { apply: 'marked' } }],
    slot: 'payload', needs: { cool: 10 },
    desc: 'Hits and armour cracks mark the target. A mark does nothing alone, but a crewmate\'s Breacher or Rout can use it.',
    offer: '{op} could mark whoever they hit, giving the crew something to work with.',
  },
  breacher: {
    id: 'breacher', name: 'Breacher', family: 'breach', word: 'Breach', immune: [], expose: { extra: 10 },
    pieces: [{ when: 'onCrack', who: 'nextInGroup', what: { apply: 'exposed' } }, { when: 'onHit', if: { targetHas: 'marked' }, who: 'nextInGroup', what: { apply: 'exposed' } }],
    slot: 'payload', needs: { tech: 10 },
    desc: 'Armour cracks, and hits on marked enemies, expose the next enemy in that group with a plate. The next hit it takes skips the plate and does 10 HP extra.',
    offer: '{op} could read one enemy’s armour and show us how to get through another’s.',
  },
  rout: {
    id: 'rout', name: 'Rout', family: 'fear', word: 'Fear', immune: [],
    pieces: [{ when: 'onKill', who: 'nextInGroup', what: { apply: 'shaken' } }, { when: 'onKill', if: { targetHas: 'marked' }, who: 'nextInGroup', what: { apply: 'shaken' } }],
    slot: 'payload', needs: { cool: 10 },
    desc: 'Each enemy they drop shakes the next one in its group who might run, and a marked one shakes two. A shaken enemy counts as gone when its group decides whether to run. Security officers, enforcers and machines never run, but armoured corporate security can.',
    offer: '{op} could make a fall shake the others, if they’re the kind who run.',
  },
});

// Surge Arrow (2026-12-06 as the bow's "Short Circuit"; renamed 2026-12-08, owner: "surge arrow", when the gun payload below took the
// old name first). The bow's payload, the owner's bow-only abilities. `only`: enemy tags (ENEMIES `foeTags`) it works on; every other body
// is untouched and says nothing (core/builds.js offTarget). A shock head: a hit, or a shot that only cracks the plate, shorts a machine
// out for its next action (status `pinned`, as Pinning Shot). Learned with a bow (`bow: true`); any weapon carries it once learned (2026-12-11).
// Next to Surge Rounds below on a gun: the rounds take HP off a machine, the arrow's shock takes its action.
Object.assign(PAYLOADS, {
  surgeArrow: {
    id: 'surgeArrow', name: 'Surge Arrow', family: 'shock', word: 'Shock', immune: [], only: ['synthetic'], bow: true, lines: { pinned: 'shortOut' },
    pieces: [{ when: 'onHit', who: 'target', what: { apply: 'pinned' } }, { when: 'onCrack', who: 'target', what: { apply: 'pinned' } }],
    slot: 'payload', needs: { tech: 8 },
    desc: 'A hit on a machine, even one that only cracks its armour, shorts it out so it loses its next action. Does nothing to people. Learned after bow jobs; works with any weapon.',
    offer: '{op} could tip their arrows with a shock head. Drones hate it.',
  },
});

// Surge Rounds (2026-12-06 as "Short Circuit"; renamed 2026-12-08, owner: "Rename both to surge rounds / surge arrow", so the bow's
// payload above and this one don't share a name; the id stays `shortcircuit`, which saves hold; owner's pick of the bank's first batch,
// decision log; look: the Ability Lab's Crackle and flicker). The answer
// to machines the vectors lack: a landed hit on a machine (`synthetic`), even one that only cracks a plate, shocks it for `shock` HP straight
// off the body, past any plate. Nothing on people. Name, numbers and wording are first values (Claude's; drafts/writing-tasks.md).
Object.assign(PAYLOADS, {
  shortcircuit: {
    id: 'shortcircuit', name: 'Surge Rounds', family: 'shock', word: 'Shock', immune: [],
    pieces: [{ when: 'onHit', if: { targetTag: 'synthetic' }, who: 'target', what: { shock: 10 } }],
    slot: 'payload', needs: { tech: 10 },
    desc: 'A hit on a machine shocks it for 10 HP more, straight past its armour, even when the shot only cracks a plate. Does nothing to people.',
    offer: '{op} could load rounds that short out drones. Useless on people; murder on machines.',
  },
});

// Ice Rounds (2026-12-11; drafts/PROPOSAL-elements.md 4.4, the owner's go-ahead to build the cryo family; look: the Ability Lab's Frost on the
// body, then Second chill: frozen, then shattered, docs/mockups/ability-lab/abilities/chill.js). A hit, or a shot that only cracks a plate,
// chills the body: its shot is held a round (core/fight.js `chilled`). A second chill freezes it: it loses its next action and the next hit
// on it lands double, past the plate, and shatters it (`frozen`). Machines chill and freeze too. Name, numbers and wording are first values
// (Claude's drafts).
Object.assign(PAYLOADS, {
  iceRounds: {
    id: 'iceRounds', name: 'Ice Rounds', family: 'cryo', word: 'Ice', immune: [],
    pieces: [{ when: 'onHit', who: 'target', what: { apply: 'chilled' } }, { when: 'onCrack', who: 'target', what: { apply: 'chilled' } }],
    slot: 'payload', needs: { combat: 10 },
    desc: 'A hit or an armour crack chills the enemy, delaying the enemy\'s turn by a round. A chilled enemy that is hit again is frozen.',
    offer: '{op} could load frangible ice rounds: whatever they hit fires late, and a second hit freezes it solid.',
  },
});
// Combo batch 1 (2026-12-12; drafts/PROPOSAL-combo-batch-1.md; owner: "I want to start developing new combos and abilities", all four picked).
// Payoffs: pieces that cash in what the rest of the crew applies, each reading a status family (core/fight.js HAS_GROUPS) so a future status
// joins them for free. `draft: true`: neither offered nor reachable until the combo sweep has been read with the owner. Names, numbers, gates
// and wording are Claude's first values (drafts/writing-tasks.md).
//   Cash In: onLand `more`: 10 HP more a hit past the plate for each status the target carries, at most 3. Nothing on its own. Its onAim piece
//   (the uptime pass, same day) points a runner with no named target at the enemy carrying the most statuses, so the pay-off meets the set-up.
//   Corrosive: a hit, or a crack, on a burning or infected body exposes it (its next hit from the crew skips its plate, 10 HP more).
//   Second Wind: once a fight, a kill on a body carrying any status gives the killer's spent move back its use.
//   Chain Reaction (a move): once a fight, a burning or infected body the carrier dropped or put a status on bursts as it falls, a tick's fall
//   included: half the carrier's hit on every other enemy up in its group, no roll, plates as any hit (armour is its counter).
Object.assign(PAYLOADS, {
  cashIn: {
    id: 'cashIn', name: 'Cash In (rider)', family: 'payoff', word: 'Cash', immune: [], draft: true,
    pieces: [{ when: 'onLand', if: { targetHas: 'any' }, who: 'target', what: { more: { hp: 10, per: 'status', cap: 3 } } }, { when: 'onAim', who: 'loaded', what: 'aim' }],
    slot: 'payload', needs: { cool: 10 },
    desc: 'A hit that gets past the armour deals 10 HP more for each status the target carries (burning, infected, marked, exposed, shaken, pinned, chilled or frozen), up to 30. Without an order to shoot someone else, the runner goes for the enemy with the most statuses. Does nothing on a clean target.',
    offer: '{op} knows how to hurt someone who is already in trouble.',
  },
  corrosive: {
    id: 'corrosive', name: 'Corrosive Rounds', family: 'acid', word: 'Acid', immune: [], expose: { extra: 20 }, lines: { exposed: 'corrode' }, linesNext: { exposed: 'corrodeNext' },
    pieces: [{ when: 'onHit', if: { targetHas: 'any' }, who: 'target', what: { apply: 'exposed' } }, { when: 'onCrack', if: { targetHas: 'any' }, who: 'target', what: { apply: 'exposed' } }, { when: 'onHit', if: { targetHas: 'any' }, who: 'nextInGroup', what: { apply: 'exposed' } }],
    slot: 'payload', needs: { tech: 10 },
    desc: 'When this runner hits an enemy who already has a status, that enemy is exposed, and so is the next armoured enemy in their group. A shot that only cracks the armour counts too. An exposed enemy\'s next hit goes straight through their armour plate and deals 20 HP more. Burning, infected, marked, shaken, pinned, chilled and frozen all count as a status.',
    offer: '{op} could load rounds that eat through the armour of anyone the crew has already hurt.',
  },
  secondWind: {
    id: 'secondWind', name: 'Adrenaline Rush', family: 'payoff', word: 'Rush', immune: [],
    pieces: [{ when: 'onKill', if: { targetHas: 'any' }, who: 'self', what: 'refresh' }],
    slot: 'payload', needs: { cool: 11 },
    desc: 'Once a fight, when this runner drops an enemy who has a status, they get back one use of a special move they have already used. It only helps if they have used one.',
    offer: '{op} gets a rush from a clean drop and can use their special move a second time.',
  },
});
// Cash In as a move (2026-12-13; owner: "build Cash In as a move and sim it", after the sweeps found a payload on one runner's hits is capped by how
// many hits that runner makes: about two shots a fight on an extraction, docs/sims/spotter-group-2026-12-12.md). A showcase like Ricochet's: once a
// fight, the first time the carrier attacks with two or more enemies carrying statuses, one attack on each of up to `reach` of them, the most loaded first,
// each dealing 10 HP more for each status it carries (at most 3). The bonus is the burst's only (`inMove`). The payload above stays, for the sweep
// to compare, until the owner picks. Draft name, numbers, gate and wording; `look` is Ricochet's as a placeholder (the Ability Lab's pick comes first).
MOVES.cashInMove = {
  id: 'cashInMove', name: 'Cash In (burst)', reach: 3, uses: 1, look: 'ricochet', gun: true, said: 'cash', draft: true,
  pieces: [
    { when: 'onAttack', if: { loaded: 2 }, who: 'loaded', what: 'burst' },
    { when: 'onLand', if: { targetHas: 'any', inMove: true }, who: 'target', what: { more: { hp: 10, per: 'status', cap: 3 } } },
  ],
  slot: 'move', needs: { combat: 9, cool: 10 },
  desc: 'Once per fight, with a gun, the first time two or more enemies are carrying a status (burning, infected, marked, exposed, shaken, pinned, chilled or frozen), one round goes through up to three of them, the most loaded first, and each hit deals 10 HP more for each status the target carries, up to 30.',
  offer: '{op} can see who the crew has already put in trouble. One burst, and everything marked pays.',
};
// Rend (2026-12-13; owner: "a free extra hit ... waits for a status to be applied, then rends the status-affected"). A move, but not an action:
// whenever someone on the crew puts a status on an enemy (a hit that infects, burns, marks, pins, exposes or shakes), the carrier takes one free attack on
// it, with the cash bonus (10 HP more for each status it carries, at most 3). At most once a round and twice a fight; a close fighter needs it in reach.
// Learnable since 2026-12-14 (owner: "make them learnable"), with Adrenaline Rush, Chain Reaction and Corrosive Rounds.
// Owner, 2026-12-13: this is the one named Spike (was Cash In; the burst above, still named Cash In (burst), is the shelved version). Id stays `rend`; draft numbers and wording; no look yet.
MOVES.rend = {
  id: 'rend', name: 'Spike', uses: 3, look: 'slash', said: 'rend',
  pieces: [
    { when: 'onApplied', who: 'target', what: 'attack' },
    { when: 'onLand', if: { targetHas: 'any', inMove: true }, who: 'target', what: { more: { hp: 10, per: 'status', cap: 3 } } },
  ],
  slot: 'move', needs: { combat: 9, tech: 10 },
  desc: 'When anyone on the crew puts a status on an enemy (burning, infected, marked, exposed, shaken, pinned, chilled or frozen), this runner gets a free shot at them. The more statuses the enemy has, the harder it hits. Up to three times a fight, and at most once a round.',
  offer: '{op} carries an overload rig and waits for the moment someone is left weak. The worse off they are, the harder the spike lands.',
};
MOVES.chainReaction = {
  id: 'chainReaction', name: 'Chain Reaction', uses: 1, look: 'blast',
  pieces: [{ when: 'onFall', if: { targetHas: 'dot' }, who: 'group', what: { splash: 0.5 } }],
  slot: 'move', needs: { combat: 9, tech: 10 },
  desc: 'Once a fight, when a burning or infected enemy goes down and this runner either dropped it or gave it that status, it bursts. Every other enemy in its group takes half of the hit that dropped it, and armour still takes its share.',
  offer: '{op} knows how to make one enemy’s fall hurt the rest of their group.',
};

// Passives (2026-12-22, save v143; the owner: Loudmouth "toned down a bit and then the same stronger effect also be an actual ability you select
// so u can stack it"): always on, no uses, nothing to trigger. `notice`: what it does to whom enemies aim at (core/fight.js noticeOf, pickTarget):
// `ability` is the chance a shot meant for a crewmate comes to them instead, while over `above` of their HP. It adds to Loudmouth's
// (data/traits.js). Numbers measured in docs/sims/draw-fire-2026-12-22.md. The name is a draft.
export const PASSIVES = {
  overHere: {
    id: 'overHere', name: 'Over Here', slot: 'passive', needs: { endurance: 10 },
    notice: { ability: 0.4, above: 0.5 },
    desc: 'In a fight, a 40% chance to draw each enemy attack aimed at a crewmate, while above half HP. The Loudmouth trait adds 15%. When several runners draw fire, only the highest chance counts, and they share it.',
    offer: '{op} can take a hit, and could keep the guns pointed that way instead of at the rest of the crew.',
  },
};

// Level-ups (save v83, 2026-11-20; drafts/PROPOSAL-runner-shaping.md step 4). They replaced Joss's offers (slice 3-ii-b, 2026-11-17,
// `BUILD_OFFER`), keeping its rhythm so the pace holds: a runner levels up when a skill is ready for them (its stat gates met, its
// place open, and for a specialisation its jobs on overwatch done) and they have `firstAtJobs` jobs with the crew, then `everyJobs`
// more after each pick. The player then picks any ready skill on their page (core/levelup.js).
export const LEVEL_UP = { firstAtJobs: 4, everyJobs: 4 };

// Five shared slots (owner, 2026-12-12; DESIGN.md 2026-12-12): moves, payloads and passives compete for the same ABILITY_SLOTS places, any
// mix, with at most PAYLOAD_MAX payload (payloads ride every hit, so two would stack statuses on each shot). Learned one a level-up and
// never replaced, so a full runner is about 20 jobs in. A specialisation is a career role, not an ability: it takes a level-up but no slot.
export const ABILITY_SLOTS = 5;
export const PAYLOAD_MAX = 1;
/** The moves a build holds, as ids in the order learned. Reads the v127 form ({ moves }) and the older one ({ move }). */
export const buildMoves = (b) => (Array.isArray(b?.moves) ? b.moves : b?.move ? [b.move] : []);
/** How many of the shared slots a build fills: its moves, its payload and its passives. */
export const slotsUsed = (b) => buildMoves(b).length + (b?.payload ? 1 : 0) + (b?.passives?.length ?? 0);

// The build the sims and the tests give (drafts/HANDOFF-builds-3iia.md: "given, not earned"). core/builds.js `withBuild` puts it on
// the best combat runner of a crew. Not read by the game itself.
export const GIVEN_BUILD = { moves: ['ricochet'], payload: 'cytotoxic', passives: [] };
