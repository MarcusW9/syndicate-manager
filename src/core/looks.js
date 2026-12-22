// Gear looks and the armoury's weekly stock (DESIGN.md 2026-10-29). Pure logic.
//
// item.look  how a gun is built (ui/art.js draws it): a rifle's { frame, finish, engraving, charm,
//            glow? }, a sidearm's or a folding bow's (2026-12-07) { frame, finish, mod, charm, glow? }
// item.name  "Vermilion Heron"  what it's called
// item.quirk  a sidearm's rolled quirk (data/gear.js SIDEARM_QUIRKS): with its frame, its strengths
// state.armoury { day, offers: [{ oid, type, tier, look, name }] }  this week's guns
//
// Looks come from their own seed (the game's seed and the item's id), not the shared dice, so
// rolling one never changes anything else that happens in the game.

import { makeRng, pick } from './rng.js';
import { RIFLE_LOOKS, SIDEARM_LOOKS, BOW_LOOKS, LINER_LOOKS, LINER_PARTS, SHOTGUN_LOOKS, SHOTGUN_PARTS, RIFLE_PARTS, SIDEARM_PARTS, GLOWS, ARMOURY_STOCK, TOOL_FRAMES, ASSAULT_FRAMES } from '../data/gearLooks.js';
import { SIDEARM_QUIRKS, TIERS } from '../data/gear.js';

/** Types that have looks. */
export const HAS_LOOKS = { rifle: RIFLE_LOOKS, assault: RIFLE_LOOKS, pistol: SIDEARM_LOOKS, bow: BOW_LOOKS, liner: LINER_LOOKS, shotgun: SHOTGUN_LOOKS }; // shotgun: 2026-12-16; the two rifles share one look table, split by frame; liner: the laser blaster (2026-12-10)
// The third part of each look: a rifle's engraving, a sidearm's mod (its key and its table).
const EXTRA = { rifle: ['engraving', 'engravings'], assault: ['engraving', 'engravings'], pistol: ['mod', 'mods'], bow: ['mod', 'mods'], liner: ['mod', 'mods'], shotgun: ['mod', 'mods'] };

function seedOf(state, key) {
  let h = 2166136261;
  for (const ch of `${state.seed}|${key}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  return h;
}

/** Does anything on it light up? Only then does it have a glow colour. */
function lightsUp(type, look) {
  const L = HAS_LOOKS[type];
  const [slot, table] = EXTRA[type];
  return Boolean(L.frames[look.frame]?.glows || L.finishes[look.finish]?.glows || L[table][look[slot]]?.glows || L.charms[look.charm]?.glows);
}

/** A gun's look and name for this tier, from its own seed. */
export function rollLook(state, key, tier = 'standard', type = 'rifle') {
  const rng = makeRng(seedOf(state, key));
  const L = HAS_LOOKS[type];
  const [slot, table] = EXTRA[type];
  const shelf = (TIERS[tier]?.step ?? 0) > 0 ? 'verified' : 'standard'; // a look shelf: plain or dressed up (a tier above Verified wears the Verified shelf for now)
  const odds = L.odds[shelf];
  const onShelf = (t) => Object.keys(L[t]).filter((k) => !L[t][k].tier || L[t][k].tier === shelf);
  // The two rifles (2026-12-10): an assault rifle rolls the short frames, a long rifle the rest.
  const fits = (f) => (type === 'assault' ? ASSAULT_FRAMES.includes(f) : type === 'rifle' ? !ASSAULT_FRAMES.includes(f) : true);
  const frame = pick(rng, onShelf('frames').filter(fits));
  const finish = pick(rng, onShelf('finishes'));
  const extra = rng() < odds[slot] ? pick(rng, odds[table] ?? Object.keys(L[table])) : null;
  const charm = rng() < odds.charm ? pick(rng, odds.charms) : null;
  const look = { frame, finish, [slot]: extra, charm };
  if (lightsUp(type, look)) look.glow = pick(rng, odds.glows ?? Object.keys(GLOWS)); // odds.glows: a shelf's own colours (a street Liner's red diode)
  if (PARTS_OF[type]) look.parts = rollParts(type, look, makeRng(seedOf(state, `${key}|parts`))); // its parts, from a seed of their own (2026-12-10)
  const out = { look, name: nameFor(look, rng, type) };
  // A sidearm's quirk, from a seed of its own (so adding it changed no look or name).
  if (type === 'pistol') out.quirk = rollQuirk(makeRng(seedOf(state, `${key}|quirk`)));
  return out;
}

const weighted = (rng, odds) => {
  const e = Object.entries(odds);
  let at = rng() * e.reduce((n, [, w]) => n + w, 0);
  for (const [k, w] of e) if ((at -= w) < 0) return k;
  return e[0][0];
};
const between = (rng, [a, b]) => Math.round((a + rng() * (b - a)) * 10) / 10;
const intIn = (rng, a, b) => a + Math.floor(rng() * (b - a + 1));

/**
 * A Liner's parts (2026-12-10; data/gearLooks.js LINER_PARTS): { stock, body, cell, barrel, emitter, top, dress, hanzi, readout, nums }.
 * Its frame's family sets the odds; a street finish wears tape and one salvaged part. A bank sight mod sits on top. Looks only.
 */
export function linerParts(look, rng) {
  const F = LINER_PARTS.families[look.frame] ?? LINER_PARTS.families.strobe;
  const street = LINER_LOOKS.finishes[look.finish]?.tier !== 'verified';
  const p = {};
  for (const slot of ['stock', 'body', 'cell', 'barrel', 'emitter', 'top']) p[slot] = weighted(rng, F[slot]);
  if (look.mod === 'sight') p.top = 'sight';
  const pool = [...LINER_PARTS.dress];
  p.dress = [];
  for (let i = intIn(rng, street ? 0 : 1, 2); i > 0; i--) p.dress.push(pool.splice(Math.floor(rng() * pool.length), 1)[0]);
  if (street) p.dress.push('tape');
  p.hanzi = Math.floor(rng() * LINER_PARTS.hanzi.length);
  p.readout = String(intIn(rng, 7, 99)).padStart(2, '0');
  p.nums = { body: between(rng, F.bodyLen), barrel: between(rng, F.barrelLen), stock: between(rng, [10, 15]), rings: intIn(rng, 2, 5),
    plates: intIn(rng, 4, 7), fins: intIn(rng, 4, 8), depth: between(rng, [7.4, 10]), veins: Math.floor(rng() * 1e6),
    salvage: street ? pick(rng, ['barrel', 'stock', 'cell']) : null };
  return p;
}

/**
 * A rifle's or a sidearm's parts (2026-12-10; data/gearLooks.js RIFLE_PARTS, SIDEARM_PARTS): a choice per slot by its frame's odds
 * ('own' keeps the frame's piece), the dress (the Liners'), and numbers: { optic|muzzle|mag|under or muzzle|grip|slide, dress, hanzi,
 * readout, nums }. Looks only.
 */
export function gunParts(type, look, rng) {
  const T = PARTS_OF[type];
  const F = T.families[look.frame] ?? Object.values(T.families)[0];
  const street = HAS_LOOKS[type].finishes[look.finish]?.tier !== 'verified';
  const p = {};
  for (const slot of Object.keys(T.names)) p[slot] = weighted(rng, F[slot]);
  const pool = [...LINER_PARTS.dress];
  p.dress = [];
  for (let i = intIn(rng, 0, street ? 1 : 2); i > 0; i--) p.dress.push(pool.splice(Math.floor(rng() * pool.length), 1)[0]);
  if (street && rng() < 0.5) p.dress.push('tape');
  p.hanzi = Math.floor(rng() * LINER_PARTS.hanzi.length);
  p.readout = String(intIn(rng, 7, 99)).padStart(2, '0');
  p.nums = { scope: between(rng, [12, 18]), can: between(rng, [7, 12]), ports: intIn(rng, 2, 4), drum: between(rng, [3, 4]),
    wrap: intIn(rng, 0, 3), windows: intIn(rng, 2, 3), vents: intIn(rng, 4, 7) };
  return p;
}

/**
 * A shotgun's parts (2026-12-16; data/gearLooks.js SHOTGUN_PARTS): { stock, action, barrel, mag, shroud, muzzle, top, panel, dress, hanzi,
 * nums }. Its frame's family sets the odds; a street finish may wear tape. Looks only.
 */
export function shotgunParts(look, rng) {
  const F = SHOTGUN_PARTS.families[look.frame] ?? SHOTGUN_PARTS.families.gangway;
  const street = SHOTGUN_LOOKS.finishes[look.finish]?.tier !== 'verified';
  const p = {};
  for (const slot of Object.keys(SHOTGUN_PARTS.names)) p[slot] = weighted(rng, F[slot]);
  const pool = [...SHOTGUN_PARTS.dress];
  p.dress = [];
  for (let i = intIn(rng, 0, street ? 2 : 1); i > 0; i--) p.dress.push(pool.splice(Math.floor(rng() * pool.length), 1)[0]);
  if (street && rng() < 0.5) p.dress.push('tape');
  p.hanzi = Math.floor(rng() * LINER_PARTS.hanzi.length);
  p.nums = { body: between(rng, F.bodyLen), barrel: between(rng, F.barrelLen), stock: between(rng, [13, 18]), holes: intIn(rng, 5, 9),
    shells: intIn(rng, 3, 5), drum: between(rng, [5.6, 7]), pips: intIn(rng, 2, 6) };
  return p;
}

/** Any gun's parts, by type. */
export const rollParts = (type, look, rng) => (type === 'liner' ? linerParts(look, rng) : type === 'shotgun' ? shotgunParts(look, rng) : gunParts(type, look, rng));
const PARTS_OF = { liner: LINER_PARTS, shotgun: SHOTGUN_PARTS, rifle: RIFLE_PARTS, assault: RIFLE_PARTS, pistol: SIDEARM_PARTS }; // the assault rifle wears the rifle's parts (its frames are the carbine and bullpup)

/** Parts for a gun that has none (a save from before 2026-12-10), from its own key: the same every load. */
export const partsFor = (state, key, look, type = 'liner') => rollParts(type, look, makeRng(seedOf(state, `${key}|parts`)));

/** A sidearm's quirk, by weight (data/gear.js SIDEARM_QUIRKS). */
function rollQuirk(rng) {
  const total = Object.values(SIDEARM_QUIRKS).reduce((n, q) => n + q.weight, 0);
  let at = rng() * total;
  for (const [id, q] of Object.entries(SIDEARM_QUIRKS)) if ((at -= q.weight) < 0) return id;
  return 'none';
}

/** A two-word name from what it's made of (and the colour it glows), then a word from its frame. */
export function nameFor(look, rng, type = 'rifle') {
  const L = HAS_LOOKS[type];
  const [slot, table] = EXTRA[type];
  const words = [...L.finishes[look.finish].words, ...(look[slot] ? L[table][look[slot]].words : []), ...(look.charm ? L.charms[look.charm].words : []), ...(look.glow ? GLOWS[look.glow].words : []), ...partWords(look.parts, type)];
  return `${pick(rng, words)} ${pick(rng, L.frames[look.frame].nouns)}`;
}

/** The parts that give a name a word: a crystal tip, three barrels bound, a suppressor, a 龍 decal. */
const partWords = (parts, type = 'liner') => {
  if (!parts || !PARTS_OF[type]) return [];
  const T = PARTS_OF[type];
  const slots = type === 'liner' ? ['barrel', 'emitter', 'body', 'stock', 'cell'] : Object.keys(T.names);
  return [...slots.map((s) => T.standout[parts[s]]).filter(Boolean), ...(parts.dress?.includes('hanzi') ? [LINER_PARTS.hanzi[parts.hanzi]?.[1]].filter(Boolean) : [])];
};

/** A gun's parts in words, the sheet's line: "three barrels bound, a crystal tip, a canister cell, a 龍 decal". A frame's own piece says nothing. */
export function partsText(parts, type = 'liner') {
  if (!parts || !PARTS_OF[type]) return '';
  const N = PARTS_OF[type].names;
  const decal = parts.dress?.includes('hanzi') && `a ${LINER_PARTS.hanzi[parts.hanzi]?.[0]} decal`;
  if (type !== 'liner') return [...Object.keys(N).map((s) => N[s][parts[s]]), decal].filter(Boolean).join(', ');
  return [N.barrel[parts.barrel], N.emitter[parts.emitter], N.cell[parts.cell], N.stock[parts.stock] !== 'no stock' && N.stock[parts.stock], decal].filter(Boolean).join(', ');
}

/** A name for a gun that already has its look (old saves). */
export const nameLook = (state, key, look, type = 'rifle') => nameFor(look, makeRng(seedOf(state, key)), type);

/** What it's made of, in words: "Carbine in carbon, a neon circuit, neon purple lights". */
export function lookText(item) {
  if (TOOL_FRAMES[item?.type]) { const n = TOOL_FRAMES[item.type][toolFrameOf(item)].name; return n.charAt(0).toUpperCase() + n.slice(1); }
  const L = HAS_LOOKS[item?.type];
  if (!L || !item.look) return '';
  const [slot, table] = EXTRA[item.type];
  const { frame, finish, charm, glow } = item.look;
  const parts = partsText(item.look.parts, item.type);
  const base = `${L.frames[frame]?.name} in ${L.finishes[finish]?.name}${parts ? `: ${parts}` : ''}`; // a gun names its parts (2026-12-10)
  return [base.charAt(0).toUpperCase() + base.slice(1), item.look[slot] && L[table][item.look[slot]]?.name, charm && L.charms[charm]?.name, glow && (item.type === 'bow' ? `a ${GLOWS[glow].name} string` : item.type === 'liner' ? `a ${GLOWS[glow].name} beam` : `${GLOWS[glow].name} lights`)].filter(Boolean).join(', '); // a bow's glow is its draw-lit string, a Liner's its beam
}

/** A frame by weight (data/gearLooks.js TOOL_FRAMES), from a number in [0, 1). */
function frameAt(type, r) {
  const F = TOOL_FRAMES[type];
  const total = Object.values(F).reduce((n, f) => n + f.weight, 0);
  let at = r * total;
  for (const [id, f] of Object.entries(F)) if ((at -= f.weight) < 0) return id;
  return Object.keys(F)[0];
}

/**
 * A drone's or a deck's frame: the one it rolled when it came in, or, for one from before frames
 * (2026-11-06) or a catalogue row with no item yet, one fixed by its uid (the first, with none).
 */
export function toolFrameOf(item) {
  const F = TOOL_FRAMES[item?.type];
  if (!F) return null;
  if (item.look?.frame && F[item.look.frame]) return item.look.frame;
  if (!item.uid) return Object.keys(F)[0];
  let h = 2166136261;
  for (const ch of `frame|${item.uid}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  return frameAt(item.type, (h % 10000) / 10000);
}

/** A new item gets a look if its type has them (rifles and sidearms; a drone's or deck's frame). Mutates and returns item. */
export function giveLook(state, item) {
  if (TOOL_FRAMES[item.type] && !item.look) item.look = { frame: frameAt(item.type, makeRng(seedOf(state, `frame|${item.uid}`))()) };
  if (HAS_LOOKS[item.type] && !item.look) Object.assign(item, rollLook(state, `item|${item.uid}`, item.tier, item.type));
  return item;
}

/** This week's guns of one type: each a different frame and finish. */
export function stockShelf(state, type) {
  const offers = [];
  for (const [tier, n] of Object.entries(ARMOURY_STOCK[type] ?? {})) {
    for (let i = 0; i < n; i++) {
      // The id keeps the old shelf names (street, pro) so an offer's look and name seed never moved.
      const oid = `o${state.day}-${type}-${tier === 'verified' ? 'pro' : 'street'}-${i}`;
      // Reroll (from the same seed, so it stays fixed) until it differs from the others.
      let roll;
      for (let t = 0; t < 12; t++) {
        roll = rollLook(state, `armoury|${oid}|${t}`, tier, type);
        if (!offers.some((o) => o.look.frame === roll.look.frame || o.look.finish === roll.look.finish)) break;
      }
      offers.push({ oid, type, tier, ...roll });
    }
  }
  return offers;
}

/** A fresh week of guns in the armoury (each Monday, and when a game starts). */
export function refreshArmoury(state) {
  state.armoury = { day: state.day, offers: Object.keys(ARMOURY_STOCK).flatMap((type) => stockShelf(state, type)) };
  return state;
}
