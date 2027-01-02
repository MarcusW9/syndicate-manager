// DRAFT upgrades, for measuring only: what a first and a second upgrade could do to each ability. Nothing in src/ reads this.
// `does` is a working note for the owner, not copy. `set` changes the ability's data the way the upgrade would; an entry with no `set` needs new fight code.
const what = (p, k, v) => p.pieces.forEach((x) => { if (x.what?.[k] != null) x.what[k] = v; });
const again = (p, when, who) => { const x = p.pieces.find((y) => y.when === when && y.who === who); p.pieces.push(structuredClone(x)); };
const on = (when, who, st) => (p) => p.pieces.push({ when, who, what: { apply: st } });
const uses = (n) => (p) => { p.uses = n; };
export const UPGRADES = {
  ricochet: [['Reaches 4 enemies, not 3', (p) => { p.reach = 4; }], ['Twice per fight', uses(2)]],
  counter: [['Twice per fight', uses(2)], ['Three times per fight', uses(3)]],
  throughAndThrough: [['Twice per fight', uses(2)], ['Three times per fight', uses(3)]],
  overcharge: [['18 HP more, not 12', null], ['Twice per fight', uses(2)]],
  payback: [['Three times per fight', uses(3)], ['Four times per fight', uses(4)]],
  gotYou: [['Three times per fight', uses(3)], ['The runner doing the shielding shoots back too', null]],
  stareDown: [['Pins the next two in the group', (p) => again(p, 'onKill', 'nextInGroup')], ['Also leaves them exposed', null]],
  frostGrenade: [['Also hits a lone enemy', (p) => { delete p.pieces[0].if; }], ['Twice per fight', uses(2)]],
  fragGrenade: [['12 HP, not 8', (p) => what(p, 'blast', 12)], ['Twice per fight', uses(2)]],
  jumpStart: [['20 HP, not 10', (p) => what(p, 'revive', 20)], ['Twice per fight', uses(2)]],
  pinningShot: [['Works when the shot only cracks the armour', on('onCrack', 'target', 'pinned')], ['Also pins the next in the group on a kill', on('onKill', 'nextInGroup', 'pinned')]],
  slug: [['Twice per fight', uses(2)], ['Leaves the target exposed', null]],
  knockedBack: [['The next round and the one after', null], ['Also pins an enemy already in the open', null]],
  bothBarrels: [['From two enemies in the group, not three', (p) => { p.pieces[0].if = { groupUp: 2 }; }], ['Twice per fight', uses(2)]],
  rend: [['Four times per fight', uses(4)], ['13 HP more per status, not 10', (p) => what(p, 'more', { hp: 13, per: 'status', cap: 3 })]],
  chainReaction: [['Three quarters of normal damage, not half', (p) => what(p, 'splash', 0.75)], ['Twice per fight', uses(2)]],
  cytotoxic: [['12 HP a round, not 10', (p) => { p.dot.tick = 12; }], ['15 HP a round', (p) => { p.dot.tick = 15; }]],
  contagion: [['Lasts three rounds, not two', (p) => { p.dot.rounds = 3; }], ['Works when the shot only cracks the armour', on('onCrack', 'target', 'infected')]],
  incendiary: [['Burns three rounds, not two', (p) => { p.dot.rounds = 3; }], ['13 HP a round, not 10', (p) => { p.dot.tick = 13; }]],
  spotter: [['A kill marks the next in the group', on('onKill', 'nextInGroup', 'marked')], ['A hit marks the next in the group too', on('onHit', 'nextInGroup', 'marked')]],
  breacher: [['Works on a kill too', on('onKill', 'nextInGroup', 'exposed')], ['20 HP more on an exposed enemy, not 10', (p) => { p.expose.extra = 20; }]],
  rout: [['Always shakes the next two', (p) => { p.pieces = p.pieces.slice(0, 1); again(p, 'onKill', 'nextInGroup'); }], ['A hit on a marked enemy shakes that enemy', (p) => p.pieces.push({ when: 'onHit', if: { targetHas: 'marked' }, who: 'target', what: { apply: 'shaken' } })]],
  surgeArrow: [['A kill reaches the next two', (p) => again(p, 'onKill', 'nextInGroup')], ['10 HP more to a machine', (p) => p.pieces.push({ when: 'onHit', if: { targetTag: 'synthetic' }, who: 'target', what: { shock: 10 } })]],
  shortcircuit: [['15 HP more, not 10', (p) => what(p, 'shock', 15)], ['20 HP more', (p) => what(p, 'shock', 20)]],
  iceRounds: [['A kill chills the next in the group', on('onKill', 'nextInGroup', 'chilled')], ['A hit chills the next in the group too', on('onHit', 'nextInGroup', 'chilled')]],
  corrosive: [['25 HP more on an exposed enemy, not 20', (p) => { p.expose.extra = 25; }], ['30 HP more', (p) => { p.expose.extra = 30; }]],
  secondWind: [['Twice per fight', null], ['Also heals a little', null]],
  overHere: [['50% chance, not 40%', (p) => { p.notice.ability = 0.5; }], ['Works down to a quarter of their HP, not half', (p) => { p.notice.above = 0.25; }]],
};
/** Give every ability its first `n` upgrades. Changes the live tables of this process, so one run measures one tier. */
export function upgradeAll(tables, n) {
  for (const [id, list] of Object.entries(UPGRADES)) { const p = tables.map((t) => t[id]).find(Boolean); if (!p) throw new Error(id); for (const [, set] of list.slice(0, n)) set?.(p); }
}
