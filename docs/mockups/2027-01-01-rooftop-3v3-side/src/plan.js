// Settles a three against three from a seed, before anything is drawn, as core/roofduel.js does for one against one. Numbers are made up.
// A fighter: { name, max, hit, land, melee, held, can: [ability], look }. 0-2 are ours, 3-5 theirs. Nobody dies: at 0 they are out.
// A beat: { do, by, on, left (the health `on` has after it), hit, strong, far, pin|knock|ice, with (who joined in), solo (nothing else happens meanwhile) }.
const rngOf = (seed) => { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const side = (i) => (i < 3 ? 0 : 1);

export function plan(cast, mode, call, seed) {
  const rng = rngOf(seed + 1), P = cast.map((c, i) => ({ ...c, i, hp: c.max, foe: null, near: null, used: {}, lose: null, cold: false })), beats = [], once = [{}, {}];
  const team = (s) => P.filter((p) => side(p.i) === s), up = (s) => team(s).filter((p) => p.hp > 0), over = () => !up(0).length || !up(1).length;
  const on = [0, 3]; if (mode === 'line') on[0] = call; // one at a time: who is on the roof for each side
  const add = (b) => beats.push(b);
  const fall = (v) => { P.forEach((p) => { if (p.near === v.i) p.near = null; }); v.near = null; };

  function target(a) {
    const foes = up(1 - side(a.i)); if (mode === 'line') return P[on[1 - side(a.i)]];
    if (a.foe != null && P[a.foe].hp > 0) return P[a.foe];
    const busy = (v) => team(side(a.i)).filter((p) => p !== a && p.hp > 0 && p.foe === v.i).length;
    if (side(a.i) === 0 && call === 'gang' && foes.length > 1) { const first = foes.find((v) => busy(v) === 1); if (first) return first; } // two on one, and the third keeps the others busy
    const own = foes.find((v) => v.i % 3 === a.i % 3); if (own && !busy(own)) return own;
    return [...foes].sort((x, y) => busy(x) - busy(y) || x.hp - y.hp)[0];
  }
  function land(a, v, b, mult = 1, sure = false) {
    const roll = rng(), p = a.land - (a.cold ? 0.15 : 0), hits = sure || roll < p; b.strong = sure || (hits && roll < p - 0.42);
    b.hit = hits ? Math.min(v.hp, Math.round(a.hit * mult * (b.strong ? 1.4 : 1) * (0.85 + rng() * 0.3))) : 0; return hits;
  }
  function take(v, b) { v.hp -= b.hit; b.left = v.hp; if (!v.hp) { fall(v); b.solo = true; } }

  function turn(a) {
    const v = target(a), s = side(a.i); a.foe = v.i;
    if (a.lose) { add({ do: 'lost', by: a.i, on: v.i, why: a.lose }); a.lose = null; return; }
    // one at a time: someone hurt may swap out, once for each side
    if (mode === 'line' && a.hp < a.max * 0.34 && !once[s].swap) { const next = up(s).find((p) => p !== a && p.hp > a.hp); if (next) { once[s].swap = true; fall(a); on[s] = next.i; add({ do: 'swap', by: a.i, on: v.i, with: next.i, solo: true }); return; } }
    // two on the same one: both at once, which always lands. Once for each side
    const g = mode === 'all' && !once[s].pair && up(s).find((p) => p !== a && p.foe === v.i && !p.lose);
    if (g) { once[s].pair = true; const b = { do: 'together', by: a.i, on: v.i, with: g.i, solo: true, hit: 0 }; land(a, v, b, 1.25, true); take(v, b); for (const p of [a, g]) if (p.melee && v.hp) p.near = v.i; add(b); return; }
    const far = a.near !== v.i && v.near !== a.i, b = { do: a.melee ? (far ? 'rush' : 'swing') : 'shot', by: a.i, on: v.i, far };
    const hits = land(a, v, b); if (a.melee) a.near = v.i; a.cold = false;
    if (!hits) {
      b.left = v.hp; add(b);
      if (v.can.includes('counter') && !v.used.counter && !v.lose) { v.used.counter = true; const c = { do: 'answer', by: v.i, on: a.i, look: v.look, solo: true }; land(v, a, c, 1, true); take(a, c); if (v.melee && a.hp) v.near = a.i; add(c); }
      return;
    }
    // a blow that would put them out: a teammate who can stand it takes it instead. Once for each side
    const h = b.hit >= v.hp && mode === 'all' && !once[1 - s].step && up(1 - s).filter((p) => p !== v && !p.lose && p.hp > b.hit).sort((x, y) => y.hp - x.hp)[0];
    if (h) { once[1 - s].step = true; const c = { ...b, do: 'step', on: h.i, with: v.i, solo: true }; take(h, c); h.foe = a.i; add(c); return; }
    take(v, b);
    if (v.hp) {
      const can = (id) => a.can.includes(id) && !a.used[id];
      if (can('knockedBack') && !far && a.held === 'shotgun') { a.used.knockedBack = true; b.knock = true; v.lose = 'knock'; v.near = null; }
      else if (can('iceRounds')) { if (v.cold) { a.used.iceRounds = true; v.cold = false; v.lose = 'ice'; b.ice = 'freeze'; } else { v.cold = true; b.ice = 'chill'; } }
      else if (can('pinningShot')) { a.used.pinningShot = true; b.pin = true; v.lose = 'pin'; }
    }
    add(b);
  }
  for (let n = 0; n < 60 && !over(); n++) {
    if (mode === 'line') {
      for (const s of rng() < 0.5 ? [0, 1] : [1, 0]) {
        if (!over() && P[on[s]].hp > 0) turn(P[on[s]]);
        for (const q of [0, 1]) if (P[on[q]].hp <= 0 && up(q).length) { const was = on[q], next = up(q)[0], drag = up(q)[1]; on[q] = next.i; add({ do: 'next', by: next.i, on: on[1 - q], out: was, with: drag?.i, solo: true }); }
      }
    } else for (const a of P.map((p) => [rng(), p]).sort((x, y) => x[0] - y[0]).map((x) => x[1])) if (a.hp > 0 && !over()) turn(a);
  }
  return { beats, won: up(0).length > 0, hp: P.map((p) => p.hp), start: P.map((p) => p.max), first: [...on], mode, call };
}
/** About how often ours win, in ten. */
export const odds = (cast, mode, call) => { let w = 0; for (let i = 0; i < 600; i++) w += plan(cast, mode, call, 9000 + i).won; return Math.round(w / 60); };
