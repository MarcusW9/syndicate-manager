// The rooftop maps (data/rooftops.js) from a slight tilt, under the new fight look (Save › Look; 2026-12-23): two roofs with a drop between, the
// city's high-rises round them (ui/tiltCity.js). The third of the tilted maps, beside ui/tilt.js (the floors) and ui/tiltStreet.js (the streets),
// and the same picture for ui/siteplan.js and ui/fightbodies.js: { ground, dark, things, far, labels, box, perch, over }.
//
// Each kind of shape is drawn once on its own footprint, its height straight up the screen, so nothing here knows a layout. The target's hut has its
// roof off and its near and side walls cut to the waist. The drop is ground: nobody stands on it, and the ways over it lie across. What only the
// picture has (the huts past the map's edge, the aerials) keeps off the map or against the far wall. Pure strings, seeded, no DOM.
import { hashRng } from '../core/rng.js';
import { MOOD_LOOK, siteHeight } from '../data/sites.js';
import { ROOF_TONES } from '../data/rooftops.js';
import { COVER } from '../core/fightspots.js';
import { R, P, L, C, E, op, times, choose, cast, box, tidy } from './tiltdraw.js';
import { FEET, tiles, grid, lengths, placeOnFloor } from './tilt.js';
import { dusk, lightsOver, rainOver, perchHere } from './tiltStreet.js';
import { TECH_ROOF, techAt } from './tiltTech.js';
import { tower, tallSign, hut, aerial, plants, pad, beyond, sky, TIN } from './tiltCity.js';

const CYAN = '#5ff5e6', RED = '#ff5a72', WARM = '#f2c85a', WALL = 11, BACK = 25, NEAR = 243;
const COPING = ['#a58a7e', '#5d4a44', '#c4a89a'];
const KIND = Object.fromEntries(Object.entries(ROOF_TONES).map(([k, c]) => [c, k]));

// ---- cover, each on its own footprint (x, y, w, h): [how tall it stands, how far it is drawn above that, its picture]
const COVERS = {
  tanks: ({ x, y, w, h }) => { const n = Math.max(1, Math.round(w / 15)), k = w / n; return [19, 2, times(n, (i) => { const u = x + k * (i + 0.5), b = y + h - 1, a = k / 2 - 0.9; return L(`M${u - a + 1.6} ${b}v-5M${u + a - 1.6} ${b}v-5`, '#59616f', 1.4) + R(u - a, b - 18, a * 2, 14, '#4f8fa0') + R(u - a, b - 18, a * 0.6, 14, '#8fc3d0') + R(u + a * 0.55, b - 18, a * 0.45, 14, '#35697a') + E(u, b - 4, a, 1.8, '#35697a') + E(u, b - 18, a, 2.6, '#8fc3d0') + E(u, b - 18, a * 0.4, 1, '#35697a'); })]; },
  vents: ({ x, y, w, h }) => { const n = Math.max(1, Math.round(w / 13)), k = w / n; return [11, 0, times(n, (i) => { const a = x + i * k, f = y + h; return box(a, y, k - 0.8, h, 11, '#8a94a6', '#59616f', '#c4cad3') + C(a + k / 2 - 0.4, f - 5.4, 3.7, '#2b323e') + L(`M${a + k / 2 - 3.2} ${f - 5.4}h5.6M${a + k / 2 - 0.4} ${f - 8.2}v5.6`, '#8a94a6', 0.6) + E(a + k / 2 - 0.4, y - 11 + h / 2, 3.9, 2.2, '#2b323e'); })]; },
  glass: ({ x, y, w, h }) => [8, 0, box(x, y, w, h, 8, '#f2c85a', '#59616f', '#c4cad3') + R(x + 1.4, y - 6.6, w - 2.8, h - 2.8, '#fff1c4', op(0.35)) + L(times(w / 6 - 0.5, (i) => `M${x + 6 + i * 6} ${y - 8}v${h}`) + `M${x} ${y - 8 + h / 2}h${w}`, '#39424f', 0.8)],
  beds: ({ x, y, w, h }) => [8, 4, box(x, y, w, h, 7, '#3a2b1e', '#6d4a40', '#a0746a') + times(w / 4.6, (i) => C(x + 2.4 + i * 4.6, y - 5.6 + (i % 2) * 2, 2.5, i % 2 ? '#3f7a55' : '#4f9468') + C(x + 3.6 + i * 4.6, y - 8, 1.4, i % 3 ? '#4f9468' : '#c9564f'))],
  crates: ({ x, y, w, h }) => { const c = ['#6a5535', '#40331f', '#a88b58'], one = (a, b, u, v, z) => box(a, b, u, v, z, ...c) + L(`M${a + 1.2} ${b + v - z + 1.6}H${a + u - 1.2}V${b + v - 1.4}H${a + 1.2}ZM${a + 1.2} ${b + v - z + 1.6}L${a + u - 1.2} ${b + v - 1.4}`, c[2], 0.6, op(0.7)); return [8, 5, one(x, y, w, h, 8) + one(x + 1.6, y - 8 + h * 0.2, w * 0.62, h * 0.66, 5)]; },
};
/** A fixed ladder's top over the roof's edge: two rails and its rungs, going down away from us (at the back) or towards us (at the front). */
const ladder = (x, y, front) => L(`M${x - 4} ${y + (front ? 14 : 2)}V${y - 12}q0 -3 3 -3M${x + 4} ${y + (front ? 14 : 2)}V${y - 12}q0 -3 -3 -3`, '#d8a92c', 1.3) + L(times(front ? 5 : 3, (i) => `M${x - 4} ${y - 6 + i * 4}h8`), '#a87a1e', 1);

export function tiltRoof(site, { mood = 'plain', district = 'oldTown', city = 'towers' } = {}) {
  const id = Object.values(site.parts).join('-'), r = hashRng('roof', id), H = siteHeight(site), all = [], pools = [];
  const rects = site.shapes.flatMap((s) => (s.t === 'rect' ? [s] : s.t !== 'row' ? [] : Array.from({ length: s.n }, (_, i) => ({ cls: s.cls, x: s.axis === 'y' ? s.x : s.x + i * s.step, y: s.axis === 'y' ? s.y + i * s.step : s.y, w: s.w, h: s.h }))));
  const of = (cls) => rects.filter((q) => q.cls === cls), at = (q, x, y) => x >= q.x && x <= q.x + q.w && y >= q.y && y <= q.y + q.h, seedAt = (q, k) => hashRng('roof', k, q.x, q.y);
  let n = 0, perch = null;
  /** As in ui/tiltStreet.js: up, how far it rises above z; low, the lowest it is drawn, for what hangs in the air; shade, the height its shadow is cast from. */
  const put = (kind, q, z, svg, { up = 0, fades = z + up > 12, through = false, shade = z, low, cover = false } = {}) => { all.push({ id: `${kind}${n++}`, kind, x: q.x, y: q.y, w: q.w, h: q.h, z, base: q.y + q.h, top: q.y - z - up, fades, through, flat: false, shade, svg, ...(low == null ? {} : { low }), ...(z > 20 ? { soon: 3 } : {}), ...(cover ? { cover: true } : {}) }); };
  const light = (x, y, rx, ry, c, o) => pools.push([x, y, rx, ry, c, o]);

  // ---- the city, the drop with the street at the bottom of it, and the two roofs, on past the edge of the map
  const [A, B] = of('sp-roof'), gap = [A.x + A.w, B.x], mid = (gap[0] + gap[1]) / 2, wide = gap[1] - gap[0], spans = [{ x: -200, w: gap[0] + 200 }, { x: gap[1], w: 560 - gap[1] }];
  let g = R(-200, -200, 760, 720, '#05070a') + beyond(city, 'rooftop', 560, 2, hashRng('city', 'rooftop', city, id)) + sky(city, 'rooftop', 560, hashRng('sky', 'rooftop', id));
  g += R(gap[0], 2, wide, 500, '#070a12') + P(`M${gap[0]} 2L${mid - 6} 22V500H${gap[0]}Z`, '#1a2030') + P(`M${gap[1]} 2L${mid + 6} 22V500H${gap[1]}Z`, '#141926') + R(mid - 6, 22, 12, 478, '#10141f')
    + times(13, (i) => R(mid - 4 + (i % 2) * 5, 30 + i * 21, 3, 5, i % 3 ? '#ffc865' : '#ff3d5f', op(0.8))) + times(22, () => R(gap[0] + 2 + r() * 7, 12 + r() * 236, 3, 4, choose(r, [WARM, '#5fd8cc', '#141b26', '#141b26']), op(0.6)) + R(gap[1] - 6 - r() * 6, 12 + r() * 236, 3, 4, choose(r, [WARM, '#f2a65a', '#141b26', '#141b26']), op(0.6)));
  for (const q of spans) {
    const floor = { x: q.x, y: 2, w: q.w, h: NEAR - 2 };
    g += R(floor.x, floor.y, floor.w, floor.h, '#252a34') + P(tiles(floor, [24, 24], 0, () => r() < 0.2), '#292f3a') + P(tiles(floor, [24, 24], 0, () => r() < 0.16), '#21252e') + L(grid(floor, [24, 24]), '#1c2028', 0.7);
    g += R(q.x, -5, q.w, 8, COPING[1]) + R(q.x, -6, q.w, 2.4, COPING[0]) + R(q.x, 3, q.w, 2, '#000', op(0.3)); // the low wall at the back
    g += tower(q.x, NEAR + 3, q.w, 140, r, { lit: 0.34 });
    for (let x = q.x; x < q.x + q.w;) { const w = Math.min(60, q.x + q.w - x); put('parapet', { x, y: NEAR, w, h: 3 }, 5, box(x, NEAR, w, 3, 5, ...COPING), { shade: 0, fades: false }); x += w; }
  }
  for (const x of [gap[0] - 3, gap[1]]) g += R(x, 2, 3, NEAR - 2, COPING[1]) + R(x, 2, 1, NEAR - 2, COPING[0]);
  g += E(118, 134, 18, 3.6, '#1b2331') + E(286, 182, 22, 4, '#1b2331') + E(56, 88, 13, 2.8, '#1b2331') + E(150, 222, 12, 2.6, '#1b2331');
  // the ways over
  for (const q of of('sp-planks')) { g += R(q.x, q.y + 4, q.w, q.h, '#020306', op(0.55)) + R(q.x, q.y, q.w, q.h, '#7a5c3d') + L(times(q.w / 5.5 - 0.5, (i) => `M${q.x + 5.5 + i * 5.5} ${q.y}v${q.h}`), '#2c2116', 0.8) + R(q.x, q.y, q.w, 1, '#b58b5a') + R(q.x, q.y + q.h - 1.2, q.w, 1.2, '#4b3824'); put('rail', { x: q.x, y: q.y - 1, w: q.w, h: 1 }, 11, L(`M${q.x + 1} ${q.y}v-11h${q.w - 2}v11M${mid} ${q.y}v-11`, '#aab3c4', 0.6), { fades: false, through: true, shade: 0 }); light(mid, q.y + q.h / 2, 26, 9, '#ffd48a', 0.4); }
  for (const q of of('sp-pipes')) { g += R(q.x, q.y + 3, q.w, q.h, '#020306', op(0.55)) + R(q.x, q.y, q.w, q.h, '#59616f') + R(q.x, q.y, q.w, 1.2, '#98a4b8') + L(`M${q.x} ${q.y + q.h / 2}h${q.w}`, '#343c4b', 1.4) + times(4, (i) => R(q.x + 4 + i * 11, q.y - 0.6, 2, q.h + 1.2, '#39424f')) + R(q.x, q.y + q.h - 1, q.w, 1, '#2b323e'); }

  // ---- the target's hut: no roof, the far wall whole, the rest cut to the waist, open where the door is
  for (const q of of('sp-building')) {
    const d = of('sp-door')[0], b = q.y + q.h, [t, f, e] = TIN[site.parts.target === 'radio' ? 0 : 1], ribs = (a, w, y, z) => L(times(w / 3, (k) => `M${a + 2 + k * 3} ${y - z + 1}V${y - 0.6}`), '#000', 0.7, op(0.24)), r1 = seedAt(q, 'hut');
    g += R(q.x, q.y, q.w, q.h, '#4a3a2c') + L(times(q.h / 6, (i) => `M${q.x} ${q.y + 6 + i * 6}h${q.w}M${q.x + 10 + r1() * (q.w - 20)} ${q.y + i * 6}v6`), '#33281f', 0.5);
    for (const a of of('sp-room')) g += R(a.x, a.y, a.w, a.h, '#5a2530', op(0.75)) + L(`M${a.x + 2} ${a.y + 2}h${a.w - 4}v${a.h - 4}h${4 - a.w}Z`, '#a5525f', 0.7, op(0.8));
    light(q.x + q.w / 2, q.y + q.h * 0.6, q.w * 0.6, q.h * 0.55, '#ffd48a', 0.7);
    lengths(q.x, q.x + q.w).forEach(([a, c], i) => { const w = c - a, y = q.y; put('wall', { x: a, y, w, h: 2.6 }, BACK - 2.6, R(a, y + 2.6 - BACK, w, BACK, f) + ribs(a, w, y + 2.6, BACK) + R(a, y - BACK, w, 2.6, t) + R(a, y + 2.6 - BACK, w, 0.8, e)
      + (site.parts.target === 'radio' ? (i % 2 ? R(a + 3, y + 7 - BACK, w - 6, 11, '#1b212c') + times(6, (k) => R(a + 4.6 + (k % 3) * 4.6, y + 8.6 - BACK + Math.floor(k / 3) * 4.4, 3, 2.6, [WARM, '#f2a65a', CYAN][k % 3])) : R(a + 3, y + 8 - BACK, w - 6, 9, '#2c2116') + times((w - 8) / 2.4, (k) => R(a + 4 + k * 2.4, y + 9 - BACK, 1.6, 7, ['#8a3a48', '#4f8fa0', '#d8cbb0', '#b59a55'][k % 4]))) : R(a + 5, y + 7 - BACK, w - 10, 9, '#0c0f15') + R(a + 6, y + 8 - BACK, w - 12, 7, i % 2 ? WARM : '#5fd8cc')), { up: 2.6 }); });
    for (const [a0, c0] of [[q.x, d.x], [d.x + d.w, q.x + q.w]]) for (const [a, c] of lengths(a0, c0)) put('wall', { x: a, y: b - 2.6, w: c - a, h: 2.6 }, WALL, box(a, b - 2.6, c - a, 2.6, WALL, t, f, e) + ribs(a, c - a, b, WALL), { fades: true });
    for (const x of [q.x, q.x + q.w - 2.6]) put('wall', { x, y: q.y, w: 2.6, h: q.h }, WALL, box(x, q.y, 2.6, q.h, WALL, t, f, e));
    for (const x of [d.x - 1, d.x + d.w - 1]) put('door', { x, y: b - 2.8, w: 2, h: 3.2 }, 16, box(x, b - 2.8, 2, 3.2, 16, RED, f, e), { fades: false, through: true, shade: 0 });
    g += R(d.x, b - 2.6, d.w, 2.6, RED, op(0.6)) + R(d.x, b + 1, d.w, 8, RED, op(0.18)); light(d.x + d.w / 2, b + 9, 16, 9, RED, 0.5);
    if (site.parts.target === 'radio') for (const [x, h] of [[q.x + 10, 34], [q.x + 30, 26], [q.x + q.w - 8, 38]]) put('aerial', { x: x - 1, y: q.y - 1, w: 2, h: 1 }, BACK, aerial(x, q.y, h + BACK) + C(x, q.y - h - BACK, 0.9, RED), { up: h, fades: false, through: true, shade: 0 });
  }
  // ---- the tank room, the overwatch on top of it; the stairs' own house
  const P0 = site.points.perch;
  for (const q of of('sp-block')) {
    const z = 28, b = q.y + q.h, top = b - z, feet = top - 3; perch = [P0[0], feet - FEET];
    put('block', q, z, R(q.x, q.y - z, q.w, q.h, '#2a2f3a') + L(`M${q.x + 1} ${top}V${q.y - z + 1}H${q.x + q.w - 1}V${top}`, COPING[0], 1.4) + COVERS.tanks({ x: q.x + 3, y: q.y - z + 6, w: 15, h: 12 })[2] + R(q.x, top, q.w, z, COPING[1]) + P(times(26, () => `M${q.x + 1 + r() * (q.w - 6)} ${top + 3 + r() * (z - 5)}h3.6v1.2h-3.6Z`), '#6d5a52', op(0.6)) + R(q.x + q.w - 15, b - 18, 10, 18, '#1b2028') + R(q.x + 6, b - 17, 12, 8, '#0c0f15') + R(q.x + 7, b - 16, 10, 6, WARM, op(0.8))
      + perchHere(P0[0], feet) + R(q.x, top - 3.4, q.w, 4.4, COPING[1]) + R(q.x, top - 3.4, q.w, 1.2, COPING[0]), { fades: true, shade: 20 });
  }
  for (const q of of('sp-house')) { const b = q.y + q.h; put('stairs', q, 27, box(q.x, q.y, q.w, q.h, 27, '#5d4a44', '#3a2e2b', '#93796d') + R(q.x + q.w / 2 - 6, b - 22, 12, 22, '#0c0f15') + R(q.x + q.w / 2 - 5, b - 21, 10, 21, WARM, op(0.55)) + L(times(4, (i) => `M${q.x + q.w / 2 - 5} ${b - 3 - i * 3}h10`), '#3a2e2b', 0.8) + R(q.x + q.w / 2 - 6, b - 24.4, 12, 2, CYAN), { fades: true, shade: 20 }); light(q.x + q.w / 2, b + 7, 22, 9, WARM, 0.7); }
  // ---- the ladders over the edge
  for (const s of site.shapes.filter((k) => k.cls === 'sp-step')) { const x = s.x + s.w / 2, front = s.y > H / 2; if (front) put('ladder', { x: x - 5, y: NEAR + 1, w: 10, h: 3 }, 12, ladder(x, NEAR, true), { up: 4, fades: false, through: true, shade: 0 }); else put('ladder', { x: x - 5, y: 1, w: 10, h: 2 }, 16, ladder(x, 5, false), { fades: false, through: true, shade: 0 }); }

  for (const q of rects.filter((k) => COVER.has(k.cls))) {
    if (q.cls === 'sp-desk') { put('table', q, 9, box(q.x, q.y, q.w, q.h, 9, '#6a5535', '#40331f', '#a88b58') + R(q.x + 1.6, q.y - 13, 6, 6, '#1b212c') + R(q.x + 2.4, q.y - 12, 4.4, 3, CYAN), { up: 5, fades: true, cover: true }); continue; }
    if (q.cls === 'sp-cot') { put('cot', q, 5, box(q.x, q.y, q.w, q.h, 5, '#4f8fa0', '#40331f', '#8fc3d0') + R(q.x + 1, q.y - 4.4, 3.4, q.h - 1, '#d8cbb0'), { cover: true }); continue; }
    const kind = KIND[q.fill] ?? 'crates', [z, up, svg] = (techAt('rooftop', id, q) ? TECH_ROOF : COVERS)[kind](q); put(kind, q, z, svg, { up, fades: z + up > 7, cover: true });
    if (kind === 'glass') light(q.x + q.w / 2, q.y + q.h + 4, q.w * 0.8, 10, WARM, 0.7);
  }
  // ---- washing on its line, high enough to walk under
  for (const s of site.shapes.filter((k) => k.cls === 'sp-laundry')) {
    const [a, m, b] = s.points, y = Math.max(a[1], b[1]), z = 34, r1 = hashRng('wash', a[0], a[1]), Y = (k) => a[1] - z + (b[1] - a[1]) * k + (m[1] - Math.min(a[1], b[1])) * 2 * k * (1 - k); let q = L(`M${a[0]} ${a[1] - z}Q${m[0]} ${m[1] - z} ${b[0]} ${b[1] - z}`, '#aab3c4', 0.5) + [a, b].map((p) => R(p[0] - 0.7, p[1] - z - 1, 1.4, z + 1, '#6a7389') + R(p[0] - 3, p[1] - z, 6, 1, '#6a7389')).join('');
    for (let x = a[0] + 6; x < b[0] - 9; x += 8 + r1() * 5) { const w = 4 + r1() * 2.4, h = 5 + r1() * 3, c = choose(r1, ['#c9564f', '#4f8fa0', '#d8cbb0', '#6b70ad', '#b59a55', '#e4e0d6']); q += R(x, Y((x - a[0]) / (b[0] - a[0])), w, h, c) + R(x + w * 0.62, Y((x - a[0]) / (b[0] - a[0])), w * 0.38, h, '#000', op(0.18)); }
    put('washing', { x: a[0], y: y - 1, w: b[0] - a[0], h: 1 }, z, q, { fades: true, shade: 0, low: y - z + 14 });
  }
  // ---- the city's tech (site.props)
  for (const p of site.props ?? []) {
    if (p.kind === 'dish') put('dish', { x: p.x, y: p.y + 6, w: 9, h: 3 }, 13, R(p.x + 3.4, p.y + 4, 1.2, 5, '#59616f') + E(p.x + 4, p.y + 1, 4.4, 3.8, '#59616f') + E(p.x + 4.8, p.y + 0.6, 3.2, 2.9, '#8a94a6') + C(p.x + 8, p.y - 2, 0.8, RED), { fades: false, shade: 4 });
    else if (p.kind === 'junction') put('junction', { x: p.x, y: p.y, w: 7, h: 5 }, 11, box(p.x, p.y, 7, 5, 11, '#59616f', '#343c4b', '#8a94a6') + C(p.x + 3.4, p.y - 2, 0.8, CYAN), { fades: false });
    else if (p.kind === 'vent') g += R(p.x, p.y, 8, 6, '#0c0e13') + L(`M${p.x + 1} ${p.y + 1.6}h6M${p.x + 1} ${p.y + 3.2}h6M${p.x + 1} ${p.y + 4.8}h6`, '#3a404d', 0.7);
    else if (p.kind === 'drone') g += pad(p.x + 5, p.y + 4); // the parcel drones' landing pad
    else if (p.kind === 'cables') { const [a, m, b] = p.points, lift = 34; put('cables', { x: a[0], y: Math.max(a[1], b[1]), w: b[0] - a[0], h: 1 }, lift, L(`M${a[0]} ${a[1] - lift}Q${m[0]} ${m[1] - lift + 9} ${b[0]} ${b[1] - lift}`, '#0b0d12', 0.9), { fades: false, through: true, shade: 0, low: Math.max(a[1], b[1]) - lift + 12 }); }
  }
  // ---- past the map's edges, for a wide screen: more of the same roofs
  const r2 = hashRng('roof', 'aside'); for (const x of [-176, -128, -64, 384, 436, 500]) g += hut(x, 30 + r2() * 40, 30, 16, 16, r2) + aerial(x + 36, 60, 18) + plants(x + 4, 150 + r2() * 30, 5);
  g += tallSign(384, 96, 48, '#ff8098', '#5a1226', 14) + pad(-60, 130) + pad(420, 180);
  light(site.points.target[0], site.points.target[1], 34, 20, WARM, 0.35);

  // ---- put together, as a street is (ui/tiltStreet.js)
  all.sort((a, b) => a.base - b.base || a.x - b.x);
  const over = of('sp-drop'), shade = all.filter((q) => q.shade).map((q) => cast(q.x, q.y, q.w, q.h, Math.min(q.shade, 20))).join('');
  const night = mood === 'night', rain = mood === 'rain', M = MOOD_LOOK[district] ?? MOOD_LOOK.oldTown, paint = (s) => (rain ? dusk(s, M.night, 0.4, M.tint, 0.1) : night ? dusk(s, '#0a1024', 0.42) : s), key = `rooftop-${id}`;
  const flat = paint(tidy(g + P(shade, '#020306', `${op(night || rain ? 0.6 : 0.45)} class="tm-shade"`))) + lightsOver(pools, `${key}-${mood}`, night || rain) + (rain ? tidy(L('M20 214h26M92 176h30M70 128h22M226 186h26M300 206h28M250 128h18', '#9fb6ff', 0.7, 'stroke-dasharray="7 4" opacity=".28"')) : '');
  const bare = ({ svg, shade: s, ...q }) => q; // eslint-disable-line no-unused-vars
  const area = [0, -66, 360, H + 66 + 18], roofed = new Map(site.labels.filter((l) => of('sp-block').some((q) => at(q, l.x, l.y))).map((l) => [l, { ...l, y: l.y - 34 }]));
  const floor = placeOnFloor({ ...site, rooms: [], labels: site.labels.filter((l) => !roofed.has(l)) }, [...all.map((q) => (q.low == null ? q : { ...q, base: q.low })), ...over.map((q) => ({ ...q, top: q.y, base: q.y + q.h }))], null, [], 236, 72);
  return { ground: flat, dark: '', things: all.map((q) => ({ ...bare(q), svg: paint(tidy(q.svg)) })), far: [], labels: site.labels.map((l) => roofed.get(l) ?? floor.shift()), box: area, perch, over: rain ? rainOver(key, M, area) : '' };
}
