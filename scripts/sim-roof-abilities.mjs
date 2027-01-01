// What each ability is worth on a roof (core/roofduel.js, FEUD.duel.abilities): evenly matched random pairs, the same fight with and without it on
// our side. Points of winning chance, how many blows the fight takes, and how often the ability is used.
//   node scripts/sim-roof-abilities.mjs [pairs=400]
import { createNewGame } from '../src/core/state.js';
import { dossierOf } from '../src/core/dossier.js';
import { cardRating } from '../src/core/rating.js';
import { playDuel, rivalFighter, rivalAbility } from '../src/core/roofduel.js';
import { buildWith } from '../src/core/builds.js';
import { hashRng } from '../src/core/rng.js';
import { FEUD } from '../src/data/feuds.js';

const N = Number(process.argv[2] ?? 400), EACH = 60, rng = hashRng(2, 'sim-roof-abilities');
const games = [1, 2, 3, 4].map((seed) => { const s = createNewGame({ seed, startCrew: 'fresh', pyramid: true }); return s.rivals.cards.map((c) => { const d = dossierOf(s, c); return { r: cardRating(c), knows: rivalAbility(s, c, d.stats), f: { ...rivalFighter(s, c, d), build: null } }; }); });
const count = {}; for (const c of games.flat()) { const band = c.r < 30 ? 'under 30' : c.r < 55 ? '30 to 54' : '55 and up'; ((count[band] ??= {})[c.knows ?? 'none'] ??= 0); count[band][c.knows ?? 'none'] += 1; }
console.table(count);
const arm = (op, type) => (type ? { ...op, gear: { ...op.gear, bag: [{ item: { uid: 'x', type, tier: 'standard' }, x: 0, y: 0 }] } } : op);
const pairs = []; while (pairs.length < N) { const g = games[Math.floor(rng() * 4)], a = g[Math.floor(rng() * g.length)], b = g[Math.floor(rng() * g.length)]; if (a !== b && Math.abs(a.r - b.r) <= 8) pairs.push([a.f, b.f]); }
const rate = (us, them, tag) => { let won = 0, beats = 0, used = 0; pairs.forEach(([a, b], i) => { for (let k = 0; k < EACH; k++) { const d = playDuel(us(a), them(b), 'read', 7, tag, i, k); won += d.won; beats += d.beats.length; used += d.beats.some((x) => x.by === 'us' && (x.do === 'answer' || x.pin || x.knock || x.ice)); } }); const n = N * EACH; return { won: 100 * won / n, beats: beats / n, used: 100 * used / n }; };
const out = {}; const ALL = { moves: ['counter', 'pinningShot', 'knockedBack'], payload: 'iceRounds', passives: [] };
for (const [name, build] of [...FEUD.duel.abilities.map((id) => [id, buildWith(id)]), ['all four', ALL]]) for (const [vs, foe] of [['any', null], ['a close fighter', 'nunchaku']]) {
  const gun = name === 'knockedBack' ? 'shotgun' : null, me = (a) => arm(a, gun), it = (b) => (foe ? arm(b, foe) : b);
  const off = rate(me, it, name), on = rate((a) => ({ ...me(a), build }), it, name);
  out[`${name} v ${vs}`] = { 'win % without': +off.won.toFixed(1), 'win % with': +on.won.toFixed(1), points: +(on.won - off.won).toFixed(1), 'blows without': +off.beats.toFixed(1), 'blows with': +on.beats.toFixed(1), 'used %': +on.used.toFixed(0) };
}
console.table(out);
