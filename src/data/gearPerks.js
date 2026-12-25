// Gear perks (2026-11-14, owner; docs/design). Content only: the rules that read them live in
// core/gear.js. A Custom item carries one perk and a Premium item two different ones (TIERS `perks`
// in data/gear.js), rolled when the item is made from the perks valid for its type, by weight.
//
// Perks are sideways. The risk read and the fights are balanced around +1 a tier step on an item's
// own stat, so a perk never adds to the stat its item already boosts (core/gear.js `perksFor` drops
// any that would). Each perk has one effect key:
//   bonus: { stat: n }  a roll bonus in a different stat (named in the roll breakdown, like traits)
//   serious: n          takes this off the share of HP below which a wound takes 7 days to heal, not 3 (0.1: below 15%, not 25%)
//   patch: n            a healer's patch and a medic's aura give the wearer FIGHT.sutureHeal HP more a point; it does not make a healer of anyone
//                       (in the old fights, HP more from the wearer's own patches)
//   armour: n           flat soak in a fight, taken off every hit (a worn weave; a vest stays the vest)
//   pierce: n           armour points the wielder's hits ignore
//   damage: n           what the wielder's hits do in a fight
//   uses: n             more shots or drone actions from overwatch (the kit that carries it)
//   heat: n             heat on every overwatch shot (negative: less)
//   floor: n            lowers the neural load their implants hold them above
// types: the item types it can roll on. weight: how often, among the perks its type can roll.
// PERK_CAPS: the most one runner gets from perks of one kind across everything they carry (a
// bonus is capped per stat), so a bag full of perks never stacks into a different game.
export const PERK_CAPS = { bonus: 2, serious: 0.1, patch: 1, armour: 1, pierce: 1, damage: 1, floor: 10 };

export const PERKS = {
  padded: { name: 'Padded fit', desc: 'A snug, padded fit. +1 Nerve.', weight: 3, effect: { bonus: { cool: 1 } }, types: ['nunchaku', 'bow', 'liner', 'shotgun', 'pistol', 'vest', 'deck', 'medkit', 'picks', 'rifle', 'assault', 'drone', 'reflex', 'charges'] },
  muffled: { name: 'Muffled fittings', desc: 'Nothing rattles or glints. +1 Stealth.', weight: 3, effect: { bonus: { stealth: 1 } }, types: ['nunchaku', 'pistol', 'vest', 'rifle', 'assault', 'drone', 'deck', 'medkit', 'reflex', 'cortex', 'charges'] },
  sparechip: { name: 'Spare chip', desc: 'A second chip taped inside the casing. +1 Hacking.', weight: 3, effect: { bonus: { tech: 1 } }, types: ['vest', 'rifle', 'assault', 'drone', 'medkit', 'picks', 'reflex', 'charges'] },
  dressings: { name: 'Sewn-in dressings', desc: 'Dressings stitched into the lining. +1 Medical.', weight: 3, effect: { bonus: { medical: 1 } }, types: ['bow', 'liner', 'shotgun', 'pistol', 'vest', 'rifle', 'assault', 'drone', 'deck', 'picks', 'reflex', 'cortex'] },
  linked: { name: 'Linked controls', desc: 'Controls wired into the runner\'s own rig. +1 Piloting.', weight: 2, effect: { bonus: { piloting: 1 } }, types: ['deck', 'cortex', 'picks'] },
  shockpad: { name: 'Shock padding', desc: 'Padding that softens a bad hit. A runner who ends a fight below 25% HP needs 7 days to heal instead of 3. With this, it only happens below 15%.', weight: 2, effect: { serious: 0.1 }, types: ['nunchaku', 'bow', 'liner', 'shotgun', 'pistol', 'rifle', 'assault', 'drone', 'deck', 'medkit', 'picks', 'reflex', 'cortex'] },
  sutures: { name: 'Suture strip', desc: 'A strip of ready sutures. +5 HP each time a medic or a trauma kit heals the runner in a fight.', weight: 2, effect: { patch: 1 }, types: ['vest', 'drone', 'deck', 'picks', 'reflex', 'cortex'] },
  weave: { name: 'Skin weave', desc: 'A weave under the skin. −5 HP damage from every hit taken in a fight.', weight: 1, effect: { armour: 1 }, types: ['reflex', 'cortex'] },
  hardened: { name: 'Hardened rounds', desc: 'Hits with this gun ignore enemy armour plates in a fight.', weight: 2, effect: { pierce: 1 }, types: ['pistol'] },
  overlay: { name: 'Targeting overlay', desc: '+3 HP damage on the runner\'s own hits in a fight, but not on overwatch shots.', weight: 2, effect: { damage: 1 }, types: ['deck', 'reflex', 'cortex'] },
  magazine: { name: 'Spare magazine', desc: '+1 overwatch action a job on a drone. +1 overwatch shot a job on a rifle, outside fights.', weight: 2, effect: { uses: 1 }, types: ['rifle', 'drone'] },
  suppressor: { name: 'Suppressor', desc: 'Overwatch shots from this rifle draw no heat.', weight: 2, effect: { heat: -1 }, types: ['rifle'] },
  damped: { name: 'Damped feedback', desc: '−5 to the runner\'s resting neural load.', weight: 2, effect: { floor: 5 }, types: ['reflex', 'cortex'] },
};
