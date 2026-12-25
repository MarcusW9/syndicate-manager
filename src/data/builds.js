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
    desc: 'Fires one shot through up to three enemies, with a separate roll to hit each. Triggers on the first attack with at least two enemies standing. Once per fight. Works with any weapon except a close weapon.',
    offer: '{op} has the eye to put one shot through several targets.',
  },
  // Counter (2026-12-01, the stat line's slice 2; owner's call 4): Agility's move. When an enemy shot at its carrier misses (the trigger
  // `onMissed`), they close on the shooter and strike (`strike`): a close attack, rolled on Close combat, ignoring cover, with Strength
  // and, for this strike, Agility behind it (FIGHT.close's units: core/fight.js bodyHp). It leaves them close to the shooter's group.
  // Any weapon: a runner with a gun strikes with the butt of it. Name and wording are drafts (drafts/writing-tasks.md).
  counter: {
    id: 'counter', name: 'Counter', uses: 1, look: 'slash',
    pieces: [{ when: 'onMissed', who: 'shooter', what: 'strike' }],
    slot: 'move', needs: { agility: 10 },
    desc: 'Strikes back at the shooter in close combat when an enemy’s shot misses the runner. The strike needs a roll to hit but ignores cover, and high Strength and Agility add damage. Once per fight. Works with any weapon.',
    offer: '{op} is quick enough to reach a shooter who misses, before the next shot comes.',
  },
  // The bow's own moves (2026-12-06; docs/mockups/2026-12-06-cyber-bow, the owner's pick "Bow-only abilities"; any weapon once learned,
  // 2026-12-11). Names and wording are drafts (drafts/writing-tasks.md); every number a first value.
  // Through and Through: a killing arrow carries on into the next enemy of the same group up (`onKill`, `nextInGroup`, 'burst': one
  // attack, rolled as any other). Once a fight. The stage draws the carry-on as the move's look.
  throughAndThrough: {
    id: 'throughAndThrough', name: 'Through and Through', uses: 1, look: 'through', bow: true,
    pieces: [{ when: 'onKill', who: 'nextInGroup', what: 'burst' }],
    slot: 'move', needs: { marksmanship: 10 },
    desc: 'An attack that drops an enemy carries on into another enemy in the same group, as a second attack with a new roll to hit. Once per fight. Learned after bow jobs, and works with any weapon.',
    offer: '{op} could put a shot through one enemy and into the one behind.',
  },
  // Pinning Shot: a hit that gets past the plate pins the target (status `pinned`): its next action is lost. Every such hit, no uses:
  // a pinned body cannot be pinned again until the pin has cost it an action (core/fight.js put).
  // The Liner's own move (2026-12-10; the owner's pick of docs/mockups/2026-12-10-laser-blaster). Overcharge: once a fight, on the first
  // attack whose target a plain hit would leave standing, one shot at LINER.overMore more damage (data/fights.js). Until 2026-12-24 the
  // Liner then vented a round, which cost what the beam gained. Draft name and wording (drafts/writing-tasks.md).
  overcharge: {
    id: 'overcharge', name: 'Overcharge', uses: 1, look: 'overcharge', liner: true,
    pieces: [{ when: 'onAttack', who: 'target', what: 'charge' }],
    slot: 'move', needs: { marksmanship: 9, tech: 7 },
    desc: 'Fires one beam for 12 HP more than a normal shot, at an enemy a normal shot would not drop. Once per fight. Needs a Liner.',
    offer: '{op} has worked out how to dump a Liner’s whole cell into one beam.',
  },
  // Moves, batch 2 (2026-12-24, the owner's go-ahead; drafts/PROPOSAL-moves-batch-2.md; docs/sims/moves-2026-12-23.md). Payback: an enemy's shot
  // hurt another runner, and this one shoots back. I've Got You: this runner took a shot for another, and the one they covered shoots back.
  // Stare Down: every enemy they drop pins the next of its group. Names and wording are Claude's (drafts/writing-tasks.md B23).
  payback: {
    id: 'payback', name: 'Payback', uses: 2,
    pieces: [{ when: 'onMateHit', who: 'shooter', what: 'attack' }],
    slot: 'move', needs: { cool: 9, combat: 8 },
    desc: 'Takes a free shot at an enemy who hurts or drops another runner. Up to twice per fight, at most once a round. Works with any weapon, but a close weapon needs the enemy within reach.',
    offer: '{op} does not let it go when someone hurts another runner, and could shoot straight back.',
  },
  gotYou: {
    id: 'gotYou', name: 'I’ve Got You', uses: 2,
    pieces: [{ when: 'onShield', who: 'covered', what: 'attack' }],
    slot: 'move', needs: { cool: 8, endurance: 8 },
    desc: 'When this runner shields another from a shot and stays up, the shielded runner takes a free shot back at the enemy. Up to twice per fight, at most once a round. A close weapon needs the enemy within reach.',
    offer: '{op} could take a shot meant for another runner and leave that runner free to shoot back.',
  },
  stareDown: {
    id: 'stareDown', name: 'Stare Down', word: 'Pin', lines: { pinned: 'stareDown' },
    pieces: [{ when: 'onKill', who: 'nextInGroup', what: { apply: 'pinned' } }],
    slot: 'move', needs: { cool: 10 },
    desc: 'Dropping an enemy pins the next one in the group. A pinned enemy loses the next action, usually the shot due this round. Works on every enemy dropped, with any weapon.',
    offer: '{op} could drop one enemy and stop the next one cold with a look.',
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
    desc: 'Throws a frost canister instead of attacking, with no roll and no damage. Every enemy in a group of two or more is chilled, delaying the enemy’s turn by a round. A chilled enemy that is hit by another chilling attack, such as Ice Rounds, is frozen. Once per fight.',
    offer: '{op} has a frost canister from the reefer stores, and one throw slows a whole group.',
  },
  // The Frag Grenade (2026-12-11; the owner's pick in the Ability Lab, docs/mockups/ability-lab/abilities/frag.js, "Bounce, fireball (no fuse
  // wait)"). The basic grenade: once a fight, in place of an attack, thrown at the chosen target's group (at least CRYO.grenadeMin of it up):
  // no roll, FRAG.blast HP on each, a plate taking its share as from a shot (a plated body is cracked). Any weapon: it is thrown. The first
  // step of a Grenadier's path (theirs goes off twice); the Frost Grenade is the later one. Draft name and wording (drafts/writing-tasks.md).
  fragGrenade: {
    id: 'fragGrenade', name: 'Frag Grenade', uses: 1, look: 'fragBlast', word: 'Frag',
    pieces: [{ when: 'onAttack', if: { enemiesUp: 2 }, who: 'group', what: { blast: 8 } }],
    slot: 'move', needs: { combat: 5 },
    desc: 'Throws a frag grenade instead of attacking, hitting every enemy in a group of two or more for about 8 HP. An enemy with an armour plate has the plate cracked instead. Once per fight, with no roll.',
    offer: '{op} has been carrying a frag grenade, and one throw hurts a whole group.',
  },
  // Jump Start (2026-12-12; the owner's pick in the Ability Lab, docs/mockups/ability-lab/abilities/jumpstart.js, "Arc across the floor").
  // The first move that protects the crew: once a fight, the moment a crewmate goes down, the runner jolts them back up with 10 HP. No roll,
  // not their action, any weapon. Shock family (drafts/PROPOSAL-elements.md 4.2). Draft name and wording (drafts/writing-tasks.md).
  jumpStart: {
    id: 'jumpStart', name: 'Jump Start', uses: 1, word: 'Jolt',
    pieces: [{ when: 'onDowned', who: 'downed', what: { revive: 10 } }],
    slot: 'move', needs: { tech: 8, medical: 8 },
    desc: 'Brings another runner back up with 10 HP the moment that runner goes down. Needs no roll and does not use up a turn. Once per fight.',
    offer: '{op} has rigged a shock glove from a defib pack, and one jolt puts a downed runner back up.',
  },
  pinningShot: {
    id: 'pinningShot', name: 'Pinning Shot', bow: true, word: 'Pin',
    pieces: [{ when: 'onHit', who: 'target', what: { apply: 'pinned' } }],
    slot: 'move', needs: { marksmanship: 8, cool: 8 },
    desc: 'A hit that gets past the armour pins the enemy. A pinned enemy loses the next action, usually the shot due this round. Works on every hit. Learned after bow jobs, and works with any weapon.',
    offer: '{op} could pin a shooter on the spot, before the enemy gets a shot off.',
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
    desc: 'Fires one slug from cover instead of the spread, the first time the target has an armour plate. A hit does full damage at any range and goes through the plate, cracking it. Once per fight. Needs a shotgun.',
    offer: '{op} keeps one slug back for whatever the spread won’t stop.',
  },
  // Knocked Back: every body a blast of their shotgun fired up close (stepped out of cover) hits past the plate and leaves up is knocked
  // back (first built on the aimed body only; the sim had it rare, as that body up close is mostly dropped or missed): next round its cover counts a step worse (full to half, half to open) for every shot at it (core/fight.js coverOf). A
  // second such hit while knocked back only restarts it. Not a status (the status-reading pieces never count it). Needs the fight map (the cone).
  knockedBack: {
    id: 'knockedBack', name: 'Knocked Back', shotgun: true, word: 'Knocked back',
    pieces: [{ when: 'onHit', who: 'target', what: 'knock' }],
    slot: 'move', needs: { combat: 8, strength: 8 },
    desc: 'A shotgun blast fired up close, out of cover, knocks back each enemy the blast hurts but does not drop. For the next round, that enemy’s cover is a step worse (full to half, half to open), so shots land more easily. Needs a shotgun.',
    offer: '{op} hits hard enough up close to knock people back from cover.',
  },
  // Both Barrels: once a fight, by itself, the first time they fire with at least three enemies up in the target's group: the shotgun fires
  // twice that round at the same target, each blast its own cone with its own rolls and shares.
  bothBarrels: {
    id: 'bothBarrels', name: 'Both Barrels', uses: 1, shotgun: true, word: 'Both barrels',
    pieces: [{ when: 'onAttack', if: { groupUp: 3 }, who: 'target', what: 'barrels' }],
    slot: 'move', needs: { combat: 9, strength: 7 },
    desc: 'Fires the shotgun twice in one round, the first time the runner attacks a group with at least three enemies standing. Each blast can hit every enemy in the spread. Once per fight. Needs a shotgun.',
    offer: '{op} never fires one barrel when two will do.',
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
    desc: 'Infects any enemy hit, even when the shot only cracks the armour. An infected enemy loses 10 HP at the end of every round, from the next round until the enemy goes down. Does nothing to machines.',
    offer: '{op} could carry Cytotoxic Vector, which works through armour and keeps going until the target drops.',
  },
  // Contagion Vector (draft, 2026-11-17): the owner's bio weapon (PROPOSAL-swarm-and-special-moves.md 2.3), a variation of the Cytotoxic Vector (family 'vector'): the same slot, so a
  // runner picks one. It trades staying power for reach: the infection burns out after `rounds` rounds, but it jumps when its host falls.
  contagion: {
    id: 'contagion', name: 'Contagion Vector', family: 'vector', word: 'Contagion', dot: { tick: 10, rounds: 2 }, immune: ['synthetic'],
    pieces: [{ when: 'onHit', who: 'target', what: { apply: 'infected' } }, { when: 'onKill', who: 'nextInGroup', what: { spread: 'infected' } }],
    slot: 'payload', needs: { medical: 8 },
    desc: 'Infects any enemy hit past the armour. An infected enemy loses 10 HP at the end of each of the next two rounds. When that enemy goes down, or the runner drops any enemy, the infection jumps to one other enemy in the group, even through armour. Does nothing to machines.',
    offer: '{op} could carry Contagion Vector, which burns out sooner than Cytotoxic but jumps when the target drops.',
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
    desc: 'Sets any enemy hit burning, even when the shot only cracks the armour. A burning enemy loses 10 HP at the end of each of the next two rounds. Burns machines too, and never spreads.',
    offer: '{op} could leave a target burning, even when the shot only cracks the armour.',
  },
  spotter: {
    id: 'spotter', name: 'Spotter’s Eye', family: 'mark', word: 'Mark', immune: [],
    pieces: [{ when: 'onHit', who: 'target', what: { apply: 'marked' } }, { when: 'onCrack', who: 'target', what: { apply: 'marked' } }],
    slot: 'payload', needs: { cool: 10 },
    desc: 'Marks any enemy hit, even when the shot only cracks the armour. A mark does nothing alone, but sets up another runner’s Breacher or Rout. A mark also counts as a status for Spike, Corrosive Rounds and Adrenaline Rush.',
    offer: '{op} could mark targets, giving the crew something to work with.',
  },
  breacher: {
    id: 'breacher', name: 'Breacher', family: 'breach', word: 'Breach', immune: [], expose: { extra: 10 },
    pieces: [{ when: 'onPlate', who: 'nextInGroup', what: { apply: 'exposed' } }, { when: 'onHit', if: { targetHas: 'marked' }, who: 'nextInGroup', what: { apply: 'exposed' } }],
    slot: 'payload', needs: { tech: 10 },
    desc: 'Breaking an enemy’s armour plate, or hurting a marked enemy, exposes the next enemy in the group with a plate. Does nothing if the first enemy goes down. The next hit on an exposed enemy ignores the plate and does 10 HP more.',
    offer: '{op} could read one enemy’s armour and show us how to get through another’s.',
  },
  rout: {
    id: 'rout', name: 'Rout', family: 'fear', word: 'Fear', immune: [],
    pieces: [{ when: 'onKill', who: 'nextInGroup', what: { apply: 'shaken' } }, { when: 'onKill', if: { targetHas: 'marked' }, who: 'nextInGroup', what: { apply: 'shaken' } }],
    slot: 'payload', needs: { cool: 10 },
    desc: 'Dropping an enemy shakes the next one in the group, or the next two if the dropped enemy was marked. A shaken enemy counts as gone when the group decides whether to run. Security officers, enforcers, bosses and machines cannot be shaken.',
    offer: '{op} could make one enemy’s fall shake the rest of the group, if they are the kind who run.',
  },
});

// Surge Arrow (2026-12-06 as the bow's "Short Circuit"; renamed 2026-12-08, owner: "surge arrow", when the gun payload below took the
// old name first). The bow's payload, the owner's bow-only abilities. `only`: enemy tags (ENEMIES `foeTags`) it works on; every other body
// is untouched and says nothing (core/builds.js offTarget). A shock head: a hit, or a shot that only cracks the plate, shorts a machine
// out for its next action (status `pinned`, as Pinning Shot). Learned with a bow (`bow: true`); any weapon carries it once learned (2026-12-11).
// Next to Surge Rounds below on a gun: the rounds take HP off a machine, the arrow's shock takes its action.
// Since 2026-12-25 (owner: "buff surge arrow") the shock also jumps to the next machine of the group, from a hit, a crack or a drop: a gun drops
// most machines at a hit, so the shock used to be wasted (docs/sims/surge-corrosive-2026-12-25.md).
Object.assign(PAYLOADS, {
  surgeArrow: {
    id: 'surgeArrow', name: 'Surge Arrow', family: 'shock', word: 'Shock', immune: [], only: ['synthetic'], bow: true, lines: { pinned: 'shortOut' }, linesNext: { pinned: 'shortOutNext' },
    pieces: [{ when: 'onHit', who: 'target', what: { apply: 'pinned' } }, { when: 'onCrack', who: 'target', what: { apply: 'pinned' } }, ...['onHit', 'onCrack', 'onKill'].map((when) => ({ when, who: 'nextInGroup', what: { apply: 'pinned' } }))],
    slot: 'payload', needs: { tech: 8 },
    desc: 'Shorts out any machine hit, and the shock jumps to the next machine in the group, even if the first is dropped. A shorted machine loses the next action. Does nothing to people. Learned after bow jobs, and works with any weapon.',
    offer: '{op} could make any shot short out a drone, and the one beside it.',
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
    desc: 'Shocks any machine hit for 10 HP more, straight past the armour, even when the shot only cracks a plate. Does nothing to people.',
    offer: '{op} could load rounds that are useless on people and murder on machines.',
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
    desc: 'Any enemy hit is chilled, even when the shot only cracks the armour, delaying the enemy’s turn by a round. A chilled enemy that is hit by another chilling attack is frozen.',
    offer: '{op} could load ice rounds that slow an enemy with one hit and freeze them solid with a second.',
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
    pieces: [{ when: 'onHit', if: { targetHas: 'any' }, who: 'target', what: { apply: 'exposed' } }, { when: 'onPlate', who: 'target', what: { apply: 'exposed' } }, { when: 'onHit', if: { targetHas: 'any' }, who: 'nextInGroup', what: { apply: 'exposed' } }, { when: 'onKill', who: 'nextInGroup', what: { apply: 'exposed' } }], // onPlate and onKill (2026-12-25, owner: "buff ... corrosive"): it used to need a status, so alone it never fired
    slot: 'payload', needs: { tech: 10 },
    desc: 'Breaking an enemy’s armour plate, or hurting an enemy who already has a status, exposes that enemy. Dropping an enemy, or hurting one who has a status, exposes the next enemy in the group with a plate. The next hit on an exposed enemy ignores the plate and does 20 HP more.',
    offer: '{op} could load rounds that go on eating through armour after they hit.',
  },
  secondWind: {
    id: 'secondWind', name: 'Adrenaline Rush', family: 'payoff', word: 'Rush', immune: [],
    pieces: [{ when: 'onKill', who: 'self', what: 'refresh' }],
    slot: 'payload', needs: { cool: 11 },
    desc: 'Dropping an enemy gives back one use of a move the runner has used up. A move with several uses, such as Spike, must have none left. Once per fight.',
    offer: '{op} gets a rush from dropping an enemy, and can use a spent move again.',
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
  desc: 'Takes a free shot at an enemy when any runner puts a status on that enemy (infected, burning, marked, exposed, shaken, pinned, chilled or frozen). The more statuses the enemy has, the harder the shot hits. Up to three times per fight, at most once a round.',
  offer: '{op} carries an overload rig, and the worse off an enemy is, the harder the spike lands.',
};
MOVES.chainReaction = {
  id: 'chainReaction', name: 'Chain Reaction', uses: 1, look: 'blast',
  pieces: [{ when: 'onFall', if: { targetHas: 'dot' }, who: 'group', what: { splash: 0.5 } }],
  slot: 'move', needs: { combat: 9, tech: 10 },
  desc: 'A burning or infected enemy bursts on going down, hitting every other enemy in the group for half of the runner’s normal damage, with no roll. Works if the runner dropped that enemy or gave that enemy a status. An armour plate stops up to 10 HP. Once per fight.',
  offer: '{op} knows how to make one enemy’s fall hurt the rest of the group.',
};

// Passives (2026-12-22, save v143; the owner: Loudmouth "toned down a bit and then the same stronger effect also be an actual ability you select
// so u can stack it"): always on, no uses, nothing to trigger. `notice`: what it does to whom enemies aim at (core/fight.js noticeOf, pickTarget):
// `ability` is the chance a shot meant for a crewmate comes to them instead, while over `above` of their HP. It adds to Loudmouth's
// (data/traits.js). Numbers measured in docs/sims/draw-fire-2026-12-22.md. The name is a draft.
export const PASSIVES = {
  overHere: {
    id: 'overHere', name: 'Over Here', slot: 'passive', needs: { endurance: 10 },
    notice: { ability: 0.4, above: 0.5 },
    desc: '40% chance to draw each enemy attack aimed at another runner, while above half HP. The Loudmouth trait adds 15%. When several runners draw fire, only the highest chance counts, and those runners share the attacks.',
    offer: '{op} can take a hit, and could draw fire away from the rest of the crew.',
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
