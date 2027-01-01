// The live battle view's looks (ui/fightstage.js; drafts/PROPOSAL-live-battle-view.md 5.3 and 5.4, step 4). Content
// only, and picture only: no rule reads anything here. Who is hit, in what order and with what result is the rules'
// (core/fight.js); a look only says how the stage draws it.

// A special move's choreography, from the star's gear and role (owner, 2026-11-14: "weapon / role / archetype based";
// the weapon's archetype first, then the role). Interim: how a special move is unlocked (chosen for a runner, or one
// they have naturally) is still open, and blades are not in the game yet. Read top to bottom, the first match wins:
//   gear: an item type they carry (data/gear.js GEAR; 'blade' waits for blades), frame: a sidearm's frame
//   (data/gear.js SIDEARM_FRAMES), spec: their specialisation (data/specialisations.js), role: their role.
// core/fightmap.js specialLook reads it when the runner enters a fight.
export const SPECIAL_LOOK_RULES = [
  { gear: 'blade', look: 'slash' },
  { gear: 'rifle', look: 'ricochet' },
  { spec: 'marksman', look: 'ricochet' },
  { gear: 'reflex', look: 'slash' },
  { frame: 'coil', look: 'ping' },
  { gear: 'deck', look: 'ping' },
  { gear: 'drone', look: 'ping' },
  { gear: 'cortex', look: 'ping' },
  { spec: 'droneJockey', look: 'ping' },
  { role: 'tech', look: 'ping' },
];
export const SPECIAL_LOOK_DEFAULT = 'ricochet';

// Counter in the one against one on a roof, by who does it (owner, 2026-12-31: "it would be awesome for it to look different depending on the
// runner archetype like a speed tech might blink vs the speedy physical under the shot"). The rule is the same for all three. First match wins:
//   blink: a tech, or someone wired: the blow goes through an after-image, and they are already there.
//   spin:  a trained fighter (a Duelist, or better at Close combat than Agility) reads it, spins past and comes down on them.
//   under: everyone quick on their feet: time slows, and they run in underneath.
// `stat`/`over`: this stat is higher than that one. core/fightmap.js counterLook reads it; ui/roofduel.js draws it.
export const COUNTER_LOOK_RULES = [
  { role: 'tech', look: 'blink' },
  { spec: 'droneJockey', look: 'blink' },
  { gear: 'reflex', look: 'blink' },
  { gear: 'cortex', look: 'blink' },
  { spec: 'duelist', look: 'spin' },
  { stat: 'closeCombat', over: 'agility', look: 'spin' },
];
export const COUNTER_LOOK_DEFAULT = 'under';

// A close weapon's own blow (2026-12-02, the owner's pick in the Ability Lab: "Spin and flurry", docs/mockups/ability-lab/abilities/nunchaku.js).
// By item type (data/gear.js): 'rods' whirls the rods once round the runner, then the lunge lands two quick cracks. Any tier above Standard
// lights the rods in the tier's colour (the --tier-<colour> tokens), a light trail where they swing. A close weapon not listed here, and bare
// hands, draw the plain close blow (a lunge and a knuckle burst). core/fightmap.js blowLook reads it as the runner enters a fight.
export const CLOSE_WEAPON_LOOKS = { nunchaku: 'rods' };

// The three choreographies (ms at Watch). title: the lineText key of the move's title over the map (its {who} is the
// star). lead: the letterbox and title before the first attack. slow: how many times longer than an ordinary shot each
// attack of the chain is drawn (the slow motion). gap: between two attacks. wave: ping only, the shockwave before the
// bolts. after: the hold before the camera pulls back and the bars go. Fast plays the move at its own rate and
// shorter (SPECIAL_FAST_CUT); Resolve and reduced motion cut (no tween, no bars).
//   ricochet: one round bouncing target to target, each bounce from where the last landed (a sniper's round).
//   slash:    an afterimage dash target to target with a slash arc at each; the star's own token lunges and stays
//             on its spot (owner, 2026-11-14: the rules keep the star in their cover, so only the ghost travels).
//   ping:     a shockwave from the star, then rapid bolts from the star to each target in the rules' order.
export const SPECIAL_MOVES = {
  // near: `slow` for the small people of the new fight look, who stand close (2026-12-25, the owner's pick "Hot round"; ui/fightrounds.js).
  ricochet: { title: 'stage.special.ricochet', lead: 900, slow: 2.6, near: 1.1, gap: 300, after: 900 },
  slash: { title: 'stage.special.slash', lead: 900, slow: 1.8, gap: 180, after: 600 },
  ping: { title: 'stage.special.ping', lead: 700, wave: 650, slow: 1.3, gap: 110, after: 600 },
  // The bow's Through and Through (2026-12-06): from the body that fell (the line's jumpFrom) to the one behind it. Its own look since
  // 2026-12-07, the owner's pick in the Ability Lab, "Straight through" (ui/fightstage.js throughShot; was drawn as the ricochet's round).
  // `draw` (another look's name) is still read, for a move drawn as another while it waits for its own.
  through: { title: 'stage.special.through', lead: 600, slow: 2.2, gap: 200, after: 700 },
  // Ricochet fired from a Liner (2026-12-10, the owner's pick "Bank shot" in docs/mockups/2026-12-10-laser-blaster): the held beam reaches
  // the first, then banks on through the rest, every leg staying lit until the last lands (ui/fightstage.js beamShot).
  beam: { title: 'stage.special.beam', lead: 700, slow: 2.4, gap: 120, after: 900 },
  // Overcharge (the Liner's move): not a burst, so no lead-in; its fat beam is the shot's own look (ui/fightstage.js beamShot, `s.over`).
  overcharge: { title: 'stage.special.overcharge', lead: 500, slow: 1.6, gap: 160, after: 600 },
};
export const SPECIAL_FAST_CUT = 0.6; // Fast plays a special move at this share of its Watch length (on top of the pace's own rate)

// Swarms (5.4): an enemy kind drawn as a knot of small bodies instead of one portrait token. A knot is ONE rules
// enemy: it is shot at as one, carries that enemy's pips and number, and falls all together when that enemy goes
// down. bodies: [fewest, most], picked by hash of the fight's seed and the enemy's number. rotor: drawn as small
// drones. A kind with no entry is a single portrait token.
// Owner, 2026-11-14 (after seeing knots against one token each on the real map): knots are for one new enemy only, a
// swarm of drones; hired guns and drones stay one token each, and an actual crowd of people or drones is shown as many
// tokens (many rules enemies), not as knots. The swarm-drone kind is not in the rules yet (data/fights.js ENEMIES), so
// `planned` marks it: nothing draws a knot until that kind exists. The preview's --knots flag can still show one.
export const ENEMY_LOOKS = {
  swarmDrone: { bodies: [4, 6], rotor: true }, // in the rules since 2026-12-06 (data/fights.js ENEMIES.swarmDrone)
};
