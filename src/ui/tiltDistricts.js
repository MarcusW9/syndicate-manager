// The Night Market, Glass Heights and the Basin on the tilted street (2026-12-26; ui/tiltStreet.js, which draws the Docks and Old Town itself):
// what each has that the other streets don't. One entry a district, all of it picture only:
//   K        its paint, as tiltStreet's LOOK
//   behind   past the far edge of the map
//   ground   what lies flat inside it
//   wall     what is on the inside of a building's far wall, by which building it is
//   cover    a piece of cover on its own footprint: [kind, height, svg, options], or null for the street's own
//   block    a block nobody goes into (Glass Heights: the next tower, cut off at the overwatch's roof)
//   stand    what else stands there, and the overwatch's perch: returns { perch, raise } (raise: names that go up with what they name)
// The market's crowd has run: what it dropped is drawn, not people, so nobody in the picture can be taken for someone in the fight.
// Pure strings, seeded, no DOM. The colours that are lights are the ones in tiltStreet's LIGHTS, so the night leaves them alone.
import { R, RR, P, L, C, E, op, times, choose, box } from './tiltdraw.js';
import { CLAW } from '../data/sites.js';
import { tiles, grid } from './tilt.js';
import { tallSign, aerial } from './tiltCity.js';
import { TECH, techAt } from './tiltTech.js';
import * as MT from './tiltMarketTech.js';
import * as MN from './tiltMarketNew.js';
import * as HT from './tiltHeightsTech.js';
import { stableTech, floatTech, hayTech, feedTech, boothTech, counterTech, railTech, viewPod, oddsHolo } from './tiltBasinTech.js';
import { silt } from './tiltSilt.js';

const CYAN = '#5ff5e6', TEAL = '#3de8d8', PINK = '#ff8098', HOT = '#ff3d5f', WARM = '#ffc865', AMBER = '#f2b544', GOLD = '#f2c85a', VIOLET = '#b48cff', PALE = '#dff7ff', LAMP = '#ffe6b0', RED = '#ff5a72', GREEN = '#5fe0a5';
const r2 = (n) => Math.round(n * 100) / 100;
/** Windows of a block far off: the dark ones a dashed line a floor, the lit ones over them, one path a colour. */
function windows(x, t, w, h, r, [sx, sy], [ww, wh], lit, cols, off) {
  const d = cols.map(() => ''), n = Math.floor((w - 4 - ww) / sx) + 1, x0 = Math.round((x + (w - (n - 1) * sx - ww) / 2) * 10) / 10; let dark = '';
  if (n < 1) return '';
  for (let b = Math.round(t + 4); b < t + h - wh; b += sy) { const y = Math.round(b * 10) / 10; dark += `M${x0} ${Math.round((y + wh / 2) * 10) / 10}h${r2((n - 1) * sx + ww)}`; for (let i = 0; i < n; i++) if (r() < lit) d[Math.floor(r() * cols.length)] += `M${Math.round((x0 + i * sx) * 10) / 10} ${y}h${ww}v${wh}h${-ww}Z`; }
  return (off ? L(dark, off, wh, `stroke-dasharray="${ww} ${r2(sx - ww)}"`) : '') + d.map((q, i) => (q ? P(q, cols[i], op(0.75)) : '')).join('');
}
/** Lanterns far off, on their wire: a dot of light each, one path a colour. */
function farLanterns(ax, bx, y, sag, r) {
  const d = ['', '']; for (let x = ax + 11; x < bx - 4; x += 11) { const k = (x - ax) / (bx - ax); d[r() < 0.6 ? 0 : 1] += `M${Math.round(x)} ${Math.round((y + 2.6 + sag * 4 * k * (1 - k)) * 10) / 10}h.01`; }
  return L(`M${ax} ${y}Q${(ax + bx) / 2} ${y + sag * 2} ${bx} ${y}`, '#0b0d12', 0.6) + d.map((q, i) => L(q, [HOT, AMBER][i], 4.4, 'stroke-linecap="round"') + L(q, [PINK, '#ffdf9a'][i], 1.8, 'stroke-linecap="round"')).join('');
}
/** Paper lanterns on a wire from a to b, sagging. */
function lanterns(ax, ay, bx, by, sag, r, step = 11, s = 1) {
  const n = Math.max(2, Math.round((bx - ax) / step)), at = (k) => ay + (by - ay) * k + sag * 4 * k * (1 - k); let q = L(`M${ax} ${ay}Q${(ax + bx) / 2} ${(ay + by) / 2 + sag * 2} ${bx} ${by}`, '#0b0d12', 0.7);
  for (let i = 1; i < n; i++) { const x = ax + ((bx - ax) * i) / n, y = at(i / n), [c, d] = choose(r, [[HOT, '#ff8098'], [AMBER, '#ffdf9a'], [HOT, '#ff8098']]); q += R(x - 1.1 * s, y, 2.2 * s, 1, '#3a2415') + E(x, y + 3.4 * s, 2.7 * s, 2.7 * s, c) + E(x, y + 3.4 * s, 1.1 * s, 2.5 * s, d) + R(x - 1.1 * s, y + 5.8 * s, 2.2 * s, 0.8, '#3a2415') + R(x - 0.2, y + 6.4 * s, 0.5, 2 * s, c); }
  return q;
}
const steam = (x, y) => L(`M${x} ${y}q-1.6 -2.4 0 -4.6t0 -4.4`, PALE, 0.7, op(0.4));

// ---- the Night Market
const AWN = { '#ff3d5f': ['#b02a42', '#f0cdb8'], '#3de8d8': ['#1c7472', '#c4ece2'], '#f2d541': ['#b07f1e', '#f6e2ac'], '#b48cff': ['#6545a0', '#ddceff'] };
const LIGHT = { '#ff3d5f': PINK, '#3de8d8': CYAN, '#f2d541': WARM, '#b48cff': VIOLET };
/** What a stall sells, laid out on its counter: x along it, y its back edge, w how much there is. */
const WARES = [
  (x, y, w) => R(x, y + 2, w, 3.4, '#2a1a14') + L(times(w / 2.4, (i) => `M${x + 1 + i * 2.4} ${y + 1}v4.6`), '#c9743a', 1.2) + steam(x + 4, y) + steam(x + w - 4, y - 1),
  (x, y, w) => times(w / 3.4, (i) => C(x + 1.8 + i * 3.4, y + 2, 1.6, ['#d9653a', '#d8a92c', '#7fae4a'][i % 3]) + C(x + 1.8 + i * 3.4, y + 4.6, 1.6, ['#d8a92c', '#7fae4a', '#c9404a'][i % 3])),
  (x, y, w) => times(w / 4.6, (i) => R(x + i * 4.6, y + 0.6, 3.6, 4.8, '#10141b') + R(x + 0.6 + i * 4.6, y + 1.2, 2.4, 3.2, [CYAN, PINK, GOLD][i % 3], op(0.9))),
  (x, y, w) => R(x, y - 3, w, 8, '#1f6a78') + R(x, y - 3, w, 1, '#9fd4ee') + times(w / 4.6, (i) => P(`M${x + 1 + i * 4.6} ${y + (i % 2) * 2.4}l2.6 -1.2v2.6ZM${x + 3.2 + i * 4.6} ${y + (i % 2) * 2.4}l1 -.8v1.8Z`, i % 2 ? '#f2a65a' : '#ff8098')),
  (x, y, w) => times(w / 3, (i) => R(x + i * 3, y + 0.4 + (i % 2), 2.4, 5, ['#a23a52', '#3f7f9c', '#c9a04a', '#6b52a0', '#d8cbb0'][i % 5])),
];
/** A stall trading: a counter of goods (the cover), a striped awning on two posts, its light underneath. */
function openStall({ x, y, w, h, fill }, r) {
  const [c, d] = AWN[fill] ?? AWN['#ff3d5f'], lit = LIGHT[fill] ?? PINK, a = y - 17, b = y + h, n = Math.round(w / 3); let s = L(`M${x + 1} ${a + 6}v${h + 10}M${x + w - 1} ${a + 6}v${h + 10}`, '#59616f', 1.1) + R(x + 1.4, a + 7, w - 2.8, 6, '#1d1622') + R(x + 2.4, a + 7.6, w - 4.8, 1, lit);
  s += box(x, y, w, h, 7, '#4a3f52', '#2a2434', '#8a7a98') + choose(r, WARES)(x + 2, y - 5.4, w - 4) + R(x + 1.4, b - 5, w - 2.8, 3, '#120e18') + L(`M${x + 3} ${b - 3.5}h${w - 6}`, lit, 1, 'stroke-dasharray="2.2 1 1.2 1"');
  s += P(`M${x} ${a}h${w}l1.6 6.4h${-w - 3.2}Z`, c) + P(times(n / 2, (i) => { const u = x + ((i * 2 + 1) * w) / n, k = w / n, f = (v) => r2(x - 1.6 + ((v - x) / w) * (w + 3.2)); return `M${r2(u)} ${a}h${r2(k)}L${f(u + k)} ${a + 6.4}H${f(u)}Z`; }), d) + R(x - 1.6, a + 6.4, w + 3.2, 1.1, '#120e18') + R(x, a, w, 0.8, '#fff1c4', op(0.4));
  return s + E(x + w - 3.4, a + 9.8, 1.7, 1.9, HOT) + R(x + w - 3.8, a + 7.2, 0.8, 1, '#3a2415');
}
/** A stall shut for the night: a roller shutter with somebody's paint on it, its awning rolled up. */
const shutStall = ({ x, y, w, h }, r) => box(x, y, w, h, 13, '#4d4658', '#2f2b3a', '#857c96') + L(times(4, (i) => `M${x + 1.6} ${y + h - 10.6 + i * 2.5}h${w - 3.2}`), '#4f4960', 0.8) + R(x + 0.6, y + h - 14, w - 1.2, 2.2, choose(r, ['#7a2c40', '#24605f', '#7a5c22'])) + (r() < 0.6 ? P(`M${x + 4} ${y + h - 2.4}q1 -6 4 -4t5 -2l-1 5q-4 2 -8 1Z`, choose(r, ['#a8506a', '#3f8a8a', '#8a6ab0']), op(0.75)) : '') + C(x + w / 2, y + h - 1.6, 0.8, '#aab3c4');
/** A folding table at the food court: bowls and bottles on it, plastic stools pushed in all round. */
const eating = (x, y, w, h, r) => { const stool = (a, b, c) => R(a, b, 4, 3.6, c) + R(a, b - 0.8, 4, 1.4, '#ffb0a0', op(0.5)), c = choose(r, ['#b8404a', '#2f7f8c', '#b8404a']); return times(2, (i) => stool(x + 3 + i * 9.4, y - 7.6, c)) + box(x, y, w, h, 8, '#c4c9d2', '#3a3444', '#eef2f8') + R(x + 1.6, y + h - 6, w - 3.2, 6, '#120e18', op(0.75)) + times(3, (i) => E(x + 4 + i * 6, y - 5 + (i % 2) * 3.4, 2.1, 1.3, '#f6f2e8') + E(x + 4 + i * 6, y - 5.3 + (i % 2) * 3.4, 1.4, 0.8, ['#c9743a', '#7fae4a', '#d8a92c'][i])) + R(x + 9.2, y - 8.6, 1.4, 4, '#3f8a5c') + steam(x + 4, y - 7) + times(2, (i) => stool(x + 2.4 + i * 10.6, y + h - 3.4, c)); };
const gas = (x, y, w, h) => { const n = Math.floor(w / 6); return box(x, y, w, h, 2, '#59616f', '#2b323e', '#8a94a6') + times(n, (i) => { const u = x + (w * (i + 0.5)) / n, b = y + h - 2 - (i % 2) * 2, c = i % 2 ? ['#8c3440', '#c9707c'] : ['#7f8894', '#c4cad3']; return RR(u - 2.7, b - 11, 5.4, 11, 1.8, c[0]) + R(u - 1.9, b - 9.6, 1.2, 8, c[1]) + R(u - 1.2, b - 13, 2.4, 2.4, '#3a404d') + R(u - 2, b - 13.4, 4, 0.9, '#aab3c4'); }); };
/** Fish boxes in a stack, ice in the top one. */
const boxes = (x, y, w, h) => { const b = y + h; return box(x, y, w, h, 11, '#b9c6cf', '#7d8d99', '#e8f0f4') + R(x + 1.4, y - 9.8, w - 2.8, h - 2.6, '#5f8fa0') + times(w / 3, (i) => C(x + 2.6 + i * 3, y - 8 + (i % 2) * 3, 1.2, i % 3 ? '#dfeaf0' : '#e8907a')) + L(`M${x} ${b - 7.4}h${w}M${x} ${b - 3.8}h${w}`, '#4a5a66', 0.8) + times(2, (i) => R(x + w / 2 - 2, b - 6.2 + i * 3.6, 4, 1, '#3a4a56')); };
/** A cargo trike with its load under a net. */
const trike = (x, y, w, h, r) => { const b = y + h, c = choose(r, ['#2f7f8c', '#8c3a5c', '#8a6a2a']); return C(x + 4, b - 2.6, 3, '#12151b') + C(x + 4, b - 2.6, 1.3, '#8a94a6') + C(x + w - 6, b - 2.6, 3, '#12151b') + C(x + w - 6, b - 2.6, 1.3, '#8a94a6') + box(x + 7, y, w - 7, h - 2, 8, '#5a4630', '#3a2c1e', '#9a7c50') + R(x + 8.4, y - 9, w - 10, h - 4, c) + L(times((w - 10) / 3.4, (i) => `M${x + 9 + i * 3.4} ${y - 9}v${h - 4}`) + `M${x + 8.4} ${y - 6.4}h${w - 10}`, '#d8cbb0', 0.4, op(0.6)) + L(`M${x + 4} ${b - 3}L${x + 3} ${b - 13}M${x + 0.6} ${b - 13.4}h5M${x + 4} ${b - 3}L${x + 9} ${b - 7}`, '#aab3c4', 1) + R(x + 9, b - 6.4, w - 11, 1, CYAN); };
/** A mahjong table: green felt, a wall of tiles down each side, a hand left standing. */
const mahjong = (x, y, w, h) => box(x, y, w, h, 9, '#2f7a58', '#4a2c24', '#c9925a') + L(`M${x + 1} ${y - 8.2}h${w - 2}v${h - 1.6}h${2 - w}Z`, '#8a5a34', 1.2) + times((w - 6) / 1.9, (i) => R(x + 3 + i * 1.9, y - 6.8, 1.5, 1.8, '#f6f2e8') + R(x + 3 + i * 1.9, y + h - 12.4, 1.5, 1.8, i % 3 ? '#f6f2e8' : '#7fd8b0')) + C(x + w / 2, y - 4, 0.8, HOT) + R(x + w / 2 + 2, y - 4.4, 1.6, 1.2, '#f6f2e8');
const counter = (x, y, w, h, [t, f, e], lit) => box(x, y, w, h, 9, t, f, e) + R(x + 1.4, y + h - 7, w - 2.8, 4.6, '#120e18') + L(`M${x + 2.4} ${y + h - 4.8}h${w - 4.8}`, lit, 0.9, 'stroke-dasharray="3 1.4"');

const market = {
  dress: true, // a job offered since 2026-12-30 has its own dressing (data/sites.js pickSite)
  K: { floor: '#262230', alt: ['#2c2737', '#211d2b'], line: '#1a1722', cell: [15, 10], wall: ['#7a5a78', '#4a3650', '#b48ab0'], inside: ['#46303c', '#523846'], back: ['#5c3f5e', '#765478'], glow: HOT, room: ['#6a2440', '#c9607c'] },
  behind(r) {
    let s = R(-200, -200, 760, 204, '#100a1c') + R(-200, -70, 760, 74, '#2a1238', op(0.7)) + R(-200, -34, 760, 38, '#5a1a48', op(0.35));
    for (let x = -200; x < 560;) { const w = 22 + r() * 26, t = -64 + r() * 20; s += R(x, t, w, 4 - t, choose(r, ['#1c1330', '#22163a', '#1a1230'])) + windows(x, t, w, -t, r, [5, 6], [2.4, 2.4], 0.3, [PINK, GOLD, VIOLET], null); x += w + 1; }
    for (let x = -200, i = 0; x < 560; i++) {
      const w = 40 + r() * 34, t = -46 + r() * 16, c = choose(r, ['#3a2a4c', '#432c46', '#2f2c4c']), edge = choose(r, [HOT, VIOLET, TEAL]);
      s += R(x, t, w, 4 - t, c) + R(x, t, w, 1, edge) + R(x, t, 0.8, 4 - t, edge, op(0.6)) + windows(x, t + 1, w, -t - 12, r, [9, 9], [5, 5], 0.45, [GOLD, PINK, '#f2a65a'], '#1a1424') + (r() < 0.6 ? aerial(x + w * 0.3, t, 9) : R(x + w * 0.5, t - 5, 10, 5, '#2a2038'));
      const [k, back] = choose(r, [[PINK, '#5a1226'], [CYAN, '#0f3b40'], [WARM, '#4d3a12'], [VIOLET, '#2c1a52']]); s += tallSign(x + w - 9, t + 5, 28, k, back, 8); x += w + 2;
    }
    s += MT.heiLok(72, -44, 0.85) + MT.dragonSign(266, -38);
    // a row of stalls along the far side, each kind of paint one path
    const row = Array.from({ length: 29 }, (_, i) => -200 + i * 27), of4 = (f, c, o) => c.map((k, n) => P(row.filter((_, i) => i % 4 === n).map(f).join(''), k, o)).join(''), awn = Object.values(AWN);
    s += R(-200, -6, 783, 9, '#1d1622') + of4((x) => `M${x + 2} -5h22v5h-22Z`, [WARM, VIOLET, CYAN, PINK], op(0.55)) + P(row.map((x) => times(4, (k) => `M${x + 4 + k * 5} -3.4h2.6v3.6h-2.6Z`)).join(''), '#241a2c') + of4((x) => `M${x} -11h26l1 5h-28Z`, awn.map((k) => k[0])) + of4((x) => times(3, (k) => `M${x + 4 + k * 8} -11h4l.3 5h-4.3Z`), awn.map((k) => k[1]));
    return s + times(6, (i) => farLanterns(-200 + i * 127, -73 + i * 127, -15, 3, r)) + R(-200, 2, 760, 2, '#120e18');
  },
  ground({ of, r, light }) {
    let s = E(103, 142, 13, 3, '#3c2440') + E(214, 184, 20, 3.4, '#3c2440') + E(250, 128, 10, 2.4, '#3c2440') + E(180, 60, 22, 3.4, '#33263f') + L('M208 184h11M99 142h7M174 60h12', PINK, 0.7, op(0.5));
    s += R(6, 137.4, 250, 1.6, '#17131f') + L('M8 138.2H256', '#3a3446', 1, 'stroke-dasharray="2 3"'); // the drain down the middle of the lane
    for (const q of of('sp-crowd')) { const k = r(), [x, y] = [q.x + 1, q.y + 2]; // what the crowd left when it ran
      if (k < 0.3) s += E(x, y + 1.6, 3, 1, '#0f0c15', op(0.7)) + R(x - 1.8, y - 1.6, 3.4, 2.6, '#a83a46') + L(`M${x + 1.6} ${y - 1.4}l2.4 -.6M${x + 1.6} ${y + 0.8}l2.4 .4`, '#a83a46', 0.8);
      else if (k < 0.45) { const c = choose(r, ['#3f7f9c', '#8c3a5c', '#8a7a3a']); s += P(`M${x - 4} ${y + 1}q0 -5 4.4 -5t4.4 5q-1.4 -1.2 -2.8 0q-1.6 -1.2 -3 0q-1.6 -1.2 -3 0Z`, c) + L(`M${x + 0.4} ${y - 4}l3 6`, '#aab3c4', 0.5); }
      else if (k < 0.7) s += P(`M${x - 2} ${y}l2 -1l1.6 1.2l-2 1Z`, '#d8cbb0', op(0.6)) + P(`M${x + 3} ${y + 2}l1.4 -.8l1 1l-1.4 .8Z`, '#c98a9a', op(0.6));
      else if (k < 0.8) s += E(x, y, 1.7, 1, '#f0e3cc') + L(`M${x + 2} ${y - 1.4}l4 1M${x + 2} ${y - 0.4}l4 1.4`, '#c9925a', 0.4); }
    for (const q of of('sp-stall')) if (LIGHT[q.fill]) light(q.x + q.w / 2, q.y + q.h + 3, 15, 8, LIGHT[q.fill], 0.55);
    return s;
  },
  wall(site, a, y, w, Z, i, r) {
    const t = site.parts.target, x = a + 2, k = w - 4, top = y + 6 - Z;
    if (t === 'silk-shop') return R(x, top, k, 15, '#241a2c') + times(k / 3, (j) => R(x + 0.4 + j * 3, top + 1 + (j % 2) * 0.8, 2.4, 13, ['#b8404a', '#c9a04a', '#3f8a8a', '#7a52a8', '#d8cbb0', '#c9607c'][(j + i * 2) % 6])) + R(x, top + 14.4, k, 1.4, '#c9925a');
    if (t === 'tea-house') return R(x, top, k, 15, '#3a2620') + times(3, (j) => R(x, top + 4.4 + j * 5, k, 0.8, '#a06c40') + times(k / 4, (m) => R(x + 0.8 + m * 4, top + 1 + j * 5, 2.6, 3.4, ['#c9a04a', '#7a9a6a', '#b0604a', '#d8cbb0'][(m + j + i) % 4])));
    if (t === 'chrome-clinic') return MN.clinicWall(x, top, k, i);
    if (t === 'pawn-shop') return R(x, top, k, 15, '#16202a') + times(2, (j) => R(x, top + 7 + j * 7, k, 0.8, '#8a94a6')) + times(k / 5, (m) => C(x + 2.4 + m * 5, top + 4, 1.7, m % 2 ? GOLD : '#c4cad3') + R(x + 0.8 + m * 5, top + 9.6, 3.2, 4, ['#8a6a3c', '#3f5f7a', '#6a4a7a'][m % 3])) + L(times(k / 2.6, (m) => `M${x + 1 + m * 2.6} ${top}v15`), '#aab3c4', 0.35, op(0.8));
    return R(x, top + 9, k, 7, '#3a2030') + L(times(k / 4, (j) => `M${x + 2 + j * 4} ${top + 9}v7`), '#5a3448', 0.7) + (i % 2 ? R(x + 3, top, k - 6, 8, '#120e18') + R(x + 4, top + 1, k - 8, 6, '#5a1226') + L(`M${x + 6} ${top + 2.6}h${k - 12}M${x + 6} ${top + 5}h${(k - 12) * 0.6}`, PINK, 1) : E(x + k * 0.3, top + 3, 2.4, 2.8, HOT) + E(x + k * 0.7, top + 3, 2.4, 2.8, HOT) + E(x + k * 0.3, top + 3, 1, 2.6, PINK) + E(x + k * 0.7, top + 3, 1, 2.6, PINK)); // the parlour
  },
  cover(q, { site, r, light, inside }) {
    const { x, y, w, h } = q, tech = techAt('nightMarket', Object.values(site.parts).join('-'), q);
    if (q.cls === 'sp-stall') return LIGHT[q.fill] ? ['stall', 7, tech ? MT.stallTech(q, r, LIGHT[q.fill]) : openStall(q, r), { up: 10, fades: true, shade: 14 }] : ['stall', 13, tech ? TECH.stall(x, y, w, h, 13, r) : shutStall(q, r), { up: 1, fades: true }];
    if (q.cls === 'sp-desk' && site.parts.target === 'chrome-clinic') return w === 18 ? ['chair', 5, MN.clinicChair(x, y, w, h), { up: 18, fades: true }] : ['counter', 9, MN.eyeCounter(x, y, w, h), { fades: true }];
    if (q.cls === 'sp-desk') return site.parts.target === 'parlour' ? ['mahjong', 9, tech ? MT.mahjongTech(x, y, w, h) : mahjong(x, y, w, h), { up: tech ? 8 : 0, fades: true }] : ['counter', 9, tech ? MT.counterTech(x, y, w, h, site.parts.target === 'pawn-shop' ? GOLD : PINK) : counter(x, y, w, h, site.parts.target === 'pawn-shop' ? ['#5a6474', '#343c4b', '#aab3c4'] : ['#7a5644', '#42302c', '#c9925a'], site.parts.target === 'pawn-shop' ? GOLD : PINK), { fades: true }];
    if (q.fill === CLAW) { light(x + w / 2, y + h + 2, 13, 6, PINK, 0.5); return ['claw', 21, MN.clawMachine(x, y, w, h, r), { fades: true }]; }
    if (q.cls !== 'sp-cover' || inside) return null;
    if (site.parts.cover === 'food-court' && w === 20) { light(x + w / 2, y + h, 20, 9, WARM, 0.35); return ['eating', 8, tech ? MT.eatingTech(x, y, w, h, r) : eating(x, y, w, h, r), { up: 2, fades: true }]; }
    if (w === 24 && y >= 190) return null; // a food stall at the gate: the street's own
    if (w === 18) return ['gas', 12, tech ? MT.cellsTech(x, y, w, h) : gas(x, y, w, h), { up: 4, fades: true }];
    if (w >= 22) return ['trike', 8, tech ? MT.sledTech(x, y, w, h, r) : trike(x, y, w, h, r), { up: 3, fades: true }];
    return ['boxes', 11, tech ? MT.tankTech(x, y, w, h) : boxes(x, y, w, h), { fades: true }];
  },
  stand({ site, of, lines, put, light, perchHere, FEET }) {
    const q = of('sp-bridge')[0], z = 36, b = q.y + q.h, top = q.y - z, f = b - z, feet = f - 1, x2 = q.x + q.w, [px] = site.points.perch;
    for (const x of [q.x + 5, x2 - 9]) put('pier', { x, y: b - 4, w: 4, h: 4 }, z - 5, box(x, b - 4, 4, 4, z - 5, '#6a5a7a', '#40344e', '#9a86ac') + R(x + 1.4, b - 22, 1.2, 14, HOT), { fades: false, through: true, shade: 10 });
    // steps down at each end, a deck, a neon edge, and a rail the overwatch kneels behind
    const flight = (x, d) => P(`M${x} ${f - 1}L${x + d * 26} ${b - 2}v3.4L${x} ${f + 4}Z`, '#4a3c5a') + L(times(9, (i) => `M${x + d * i * 2.9} ${r2(f - 1 + (i * (z - 1)) / 9)}h${d * 2.9}`), '#9a86ac', 0.8) + L(`M${x} ${f - 9}L${x + d * 26} ${b - 10}V${b - 1}`, '#8b7a9c', 0.9);
    put('bridge', { x: q.x - 26, y: b - 1, w: q.w + 52, h: 1 }, z, flight(q.x, -1) + flight(x2, 1) + R(q.x, top, q.w, q.h, '#5a4c6a') + L(times(q.w / 7, (i) => `M${q.x + 3.5 + i * 7} ${top}v${q.h}`), '#463a54', 0.6) + R(q.x, top - 6, q.w, 0.9, '#8b7a9c') + times(q.w / 14 + 1, (i) => R(q.x + Math.min(i * 14, q.w - 1), top - 6, 1, 6, '#6a5a7a')) + perchHere(px, feet)
      + R(q.x, f, q.w, 6, '#372c44') + R(q.x, f, q.w, 0.9, '#a994bc') + R(q.x + 2, f + 2.4, q.w - 4, 1.6, HOT) + R(q.x + 2, f + 2.4, q.w - 4, 0.6, PINK) + L(`M${q.x} ${f - 6}h${px - 15 - q.x}M${px + 15} ${f - 6}H${x2}`, '#a994bc', 0.9) + times(q.w / 14 + 1, (i) => { const x = q.x + Math.min(i * 14, q.w - 1); return Math.abs(x - px) < 14 ? '' : R(x, f - 6, 1, 6, '#8b7a9c'); }) + lanterns(q.x + 4, f + 6, x2 - 4, f + 6, 1.4, () => 0.1, 14, 0.8), { up: 10, fades: false, through: true, shade: 0, low: f + 16 });
    light((q.x + x2) / 2, b + 3, 62, 10, HOT, 0.45);
    // the arcade: hoops of light over the walkway, and carp made of light swimming through them
    const hoops = lines.filter((s) => s.cls === 'sp-neon' && s.x2 - s.x1 > 40);
    hoops.forEach((s, i) => { const k = [VIOLET, CYAN, HOT][i % 3], y = s.y1; put('hoop', { x: s.x1, y: y - 1, w: s.x2 - s.x1, h: 1 }, 42, MN.hoop(s.x1, s.x2, y, 43, k) + (i === 1 ? MN.koi(184, y - 35, 0.9, 1, WARM) + MN.koi(212, y - 30, 0.7, -1, PALE) : ''), { fades: false, through: true, shade: 0, low: y - 24 }); light((s.x1 + s.x2) / 2, y, 36, 7, k, 0.55); });
    if (site.parts.target === 'chrome-clinic') { put('eye', { x: 98, y: 67, w: 28, h: 1 }, 38, MN.eyeSign(107, 36), { up: 6, fades: true, shade: 0, low: 46 }); light(108, 70, 24, 9, TEAL, 0.6); }
    // the way in: two red posts and a board of light over people's heads
    const posts = lines.filter((s) => s.cls === 'sp-gatepost');
    if (posts.length === 2) { const [a, c] = posts, yb = Math.max(a.y1, a.y2), t = yb - 38, m = (a.x1 + c.x1) / 2;
      for (const p of posts) put('gatepost', { x: p.x1 - 1.6, y: yb - 3, w: 3.2, h: 3 }, 32, box(p.x1 - 1.6, yb - 3, 3.2, 3, 32, '#c9404a', '#8a2436', '#ff8098') + R(p.x1 - 2.2, yb - 3, 4.4, 3, '#3a2c10'), { fades: false, through: true, shade: 12 });
      put('gate', { x: a.x1 - 6, y: yb - 1, w: c.x1 - a.x1 + 12, h: 1 }, 32, P(`M${a.x1 - 8} ${t + 1}Q${m} ${t + 4} ${c.x1 + 8} ${t + 1}l-2.4 -5Q${m} ${t - 2} ${a.x1 - 5.6} ${t - 4}Z`, '#1f6a5a') + L(`M${a.x1 - 8} ${t + 1}Q${m} ${t + 4} ${c.x1 + 8} ${t + 1}`, '#7fd8b0', 0.9) + R(a.x1 - 1, t + 4, c.x1 - a.x1 + 2, 9, '#1a0c16') + L(`M${m - 9} ${t + 6}h5v5h-5ZM${m - 6.5} ${t + 5.4}v6.6M${m - 1.6} ${t + 6}h5M${m + 0.9} ${t + 5.4}v6.4M${m - 1.6} ${t + 9}h5M${m + 6} ${t + 6}l4 6M${m + 10} ${t + 6}l-4 6M${m + 5.4} ${t + 8.6}h5.2`, WARM, 0.9) + E(a.x1 + 1, t + 16.6, 2.4, 2.8, HOT) + E(c.x1 - 1, t + 16.6, 2.4, 2.8, HOT) + E(a.x1 + 1, t + 16.6, 1, 2.6, PINK) + E(c.x1 - 1, t + 16.6, 1, 2.6, PINK), { up: 10, low: t + 20, shade: 0, fades: true });
      light(m, yb, 24, 9, HOT, 0.7); }
    return { perch: [px, feet - FEET], raise: { FOOTBRIDGE: { x: x2 + 6, y: f - 10 }, CLINIC: { x: 95, y: 53 } } };
  },
  /** The strings over the food court are lamps, not washing. */
  strings: (a, b, z, r) => lanterns(a[0], a[1] - z, b[0], b[1] - z, 4, r),
};

// ---- Glass Heights
const GLASS = ['#1f4650', '#173640', '#5fa8b0'];
const V = (x, y, s, c, w) => L(`M${x - s} ${y - s}L${x} ${y + s * 0.8}L${x + s} ${y - s}M${x - s * 0.45} ${y - s}L${x} ${y - s * 0.1}L${x + s * 0.45} ${y - s}`, c, w);
/** Circuit lines climbing a tower's glass, each bending once or twice on its way up. */
const circuit = (x, t, w, h, r) => { let d = '', dots = ''; for (let i = 0; i < 7; i++) { let u = x + (w * (i + 0.5)) / 7, v = t + h; d += `M${r2(u)} ${v}`; while (v > t + 10) { v = Math.max(t + 6 + r() * 6, v - 10 - r() * 16); d += `V${r2(v)}`; if (r() < 0.6) { const k = (r() < 0.5 ? -1 : 1) * 3; if (u + k > x + 2 && u + k < x + w - 2) { u += k; v -= 3; d += `L${r2(u)} ${r2(v)}`; } } } dots += C(r2(u), r2(v), 0.9, PALE); } return L(d, TEAL, 0.6, op(0.75)) + dots; };
const pod = (x, y, w, h, r) => { const b = y + h, z = 13; return RR(x, y - z, w, h + z, 3, '#8fa3ad') + RR(x, y - z, w, h, 3, '#d3e0e5') + RR(x + 0.8, y - z + 0.8, w - 1.6, h - 3, 2.4, '#e8f1f4') + R(x + 3, b - z + 2, w - 6, 6, '#15303a') + R(x + 4, b - z + 3, 8, 4, r() < 0.6 ? CYAN : GOLD) + L(`M${x + 15} ${b - z + 4}h${w - 21}M${x + 15} ${b - z + 6}h${(w - 21) * 0.6}`, PALE, 0.7) + R(x + 1, b - 2.6, w - 2, 1.2, TEAL) + R(x + 1.6, b - 1.4, w - 3.2, 1.4, '#0f1a20') + L(`M${x + w / 2} ${y - z + 1}v${h - 3}`, '#a9bcc5', 0.7) + V(x + w * 0.25, y - z + h / 2, 2.2, '#2f8f8c', 0.8); };
/** A landing box with its delivery drone asleep on it. */
const dronePad = (x, y, w, h) => { const c = x + w / 2, t = y - 9 + h / 2; return box(x, y, w, h, 9, '#46606c', '#27404a', '#9fc4cc') + `<ellipse cx="${c}" cy="${t}" rx="9" ry="5" fill="none" stroke="${CYAN}" stroke-width=".8"/>` + R(x + 2, y + h - 6, w - 4, 3, '#12262e') + L(`M${x + 3} ${y + h - 4.5}h${w - 10}`, GOLD, 0.9, 'stroke-dasharray="2.4 1.2"') + L(`M${c - 7} ${t - 5}L${c + 7} ${t}M${c + 7} ${t - 5}L${c - 7} ${t}`, '#2b3a44', 1.2) + [[-7, -5], [7, -5], [-7, 0], [7, 0]].map(([a, b]) => E(c + a, t + b, 3.4, 1.2, '#c4d4da', op(0.75))).join('') + RR(c - 4, t - 5.4, 8, 5, 2, '#dfe9ee') + R(c - 2.4, t - 2.6, 4.8, 1, RED); };
const queue = (x, y, w, h, z = 10) => R(x, y + h - z, w, z, '#7fd0d8', op(0.2)) + P(times(w / 21, (i) => `M${r2(x + 4 + i * 21)} ${y + h - 1}l5 ${2 - z}h3l-5 ${z - 2}Z`), PALE, op(0.18)) + times(w / 21 + 1, (i) => R(Math.min(x + i * 21, x + w - 1.4), y + h - z - 1, 1.4, z + 1, '#9fb4bd')) + R(x, y + h - 1.4, w, 1.4, '#5a6f7a') + R(x, y + h - z - 0.6, w, 1.1, CYAN);
/** A white trough of clipped green with a strip of light at its foot, and a thin tree. */
const garden = (x, y, w, h) => box(x, y, w, h, 6, '#c3d0d6', '#7c8f99', '#eef6f8') + R(x + 1.4, y - 5, w - 2.8, h - 2, '#16302a') + R(x + 1, y + h - 1.8, w - 2, 1, CYAN) + RR(x + 1.6, y - 9, w - 3.2, h + 0.6, 2.4, '#235a45') + RR(x + 1.6, y - 9, w - 3.2, 3.4, 1.7, '#3f8f6a') + R(x + w / 2 - 0.5, y - 15, 1, 8, '#5a4a3a') + E(x + w / 2, y - 17, 5, 4.6, '#2c6e52') + E(x + w / 2 - 1.2, y - 18.4, 3, 2.4, '#58a880');
const whiteDesk = (x, y, w, h) => box(x, y, w, h, 9, '#d3dfe4', '#7f939d', '#f2f9fb') + R(x + 1, y + h - 2, w - 2, 1, CYAN) + (w > h ? R(x + w * 0.3, y - 14, 8, 6.4, '#0f1a20') + R(x + w * 0.3 + 0.7, y - 13.4, 6.6, 4.8, '#1f8f8c') + L(`M${x + w * 0.3 + 1.6} ${y - 12}h4M${x + w * 0.3 + 1.6} ${y - 10.4}h2.6`, CYAN, 0.6) + R(x + w * 0.3 + 3.2, y - 7.8, 1.6, 1.4, '#59616f') : times(2, (i) => R(x + 1.6, y - 6 + i * h * 0.46, w - 3.6, 6, '#0f1a20') + R(x + 2.2, y - 5.4 + i * h * 0.46, w - 4.8, 4.4, '#1f8f8c')));
const sofa = (x, y, w, h) => box(x, y, w, h, 4, '#5a5580', '#343152', '#8a84b4') + RR(x, y - 9, w, 6, 1.6, '#4a4670') + RR(x, y - 9, w, 1.6, 0.8, '#8a84b4') + R(x + w / 2 - 0.4, y - 3.6, 0.8, h, '#343152') + R(x - 0.4, y - 5, 2, h + 4, '#403c62') + R(x + w - 1.6, y - 5, 2, h + 4, '#403c62');
const cases = (x, y, w, h) => { const k = w > 18 ? w / 2 : w; return times(w / k, (i) => box(x + i * k, y, k, h, 10 - i * 2, '#5f7682', '#38505c', '#a4bcc6') + R(x + i * k + 1.6, y + h - 7 + i * 2, k - 3.2, 1, i ? GOLD : CYAN) + L(`M${x + i * k + 2} ${y + h - 3}h${k - 4}`, '#20343e', 0.8)); };
const medBed = (x, y, w, h) => box(x, y, w, h, 5, '#e8f1f4', '#8aa0aa', '#ffffff') + RR(x + 0.8, y - 4.2, 3.4, h - 1.6, 0.8, '#ffffff') + R(x + 5, y - 5, w - 5, h, '#58b0b4') + R(x + 5, y + h - 5, w - 5, 2.4, '#3a868c') + R(x + 1, y - 13, 5.4, 4.4, '#0f1a20') + L(`M${x + 1.6} ${y - 10.8}h1.2l.7 -1.4l.8 2.4l.6 -1h.9`, GREEN, 0.5) + R(x + 3.4, y - 8.6, 0.7, 4, '#8aa0aa');

const heights = {
  K: { floor: '#1e2a31', alt: ['#222f37', '#1a252c'], line: '#17212a', cell: [20, 14], wall: ['#a9c0c8', '#4a6470', '#e2f2f5'], inside: ['#2b3b44', '#32444e'], back: ['#2a4a54', '#1f3a44'], glow: TEAL, room: ['#1c5058', '#5fc4c8'] },
  behind(r) {
    let s = R(-200, -200, 760, 204, '#06121a') + R(-200, -50, 760, 54, '#0f3a44', op(0.55));
    for (let x = -200; x < 560;) { const w = 14 + r() * 18, t = -64 + r() * 26; s += R(x, t, w, 4 - t, choose(r, ['#0f2029', '#13262f', '#1a2228'])) + windows(x, t, w, -t, r, [3.6, 4.6], [1.4, 1.4], 0.22, [TEAL, GOLD], null); if (r() < 0.4) s += R(x + w / 2, t - 8, 0.6, 8, '#3a4e58') + C(x + w / 2 + 0.3, t - 8, 0.8, RED); x += w; }
    for (let x = -196, i = 0; x < 560; i++) { // the near ones: slabs of glass, each cut its own way at the top
      const w = 38 + r() * 26, t = -58 + r() * 18, k = i % 3, [a, b, e] = choose(r, [GLASS, ['#234a4e', '#19383c', '#6ab4a8'], ['#23405a', '#1a3146', '#6a9ec4']]), slope = k === 0 ? 14 : 0, m = x + w * 0.62;
      s += k === 1 ? P(`M${x} 4V${t + 14}Q${x + w / 2} ${t - 10} ${x + w} ${t + 14}V4Z`, a) : P(`M${x} 4V${t + slope}L${x + w} ${t}V4Z`, a);
      s += P(`M${m} 4V${k === 1 ? t + 5 : t + slope * 0.38}${k === 1 ? `Q${x + w * 0.86} ${t + 7} ${x + w} ${t + 14}` : `L${x + w} ${t}`}V4Z`, b) + L(times((-t - 14) / 5, (j) => `M${x} ${r2(t + 18 + j * 5)}h${w}`), e, 0.35, op(0.45)) + windows(x, t + 16, w, -t - 18, r, [5, 5], [3, 2], 0.22, [CYAN, TEAL, GOLD], '#12303a') + L(`M${x} 4V${t + (k === 1 ? 14 : slope)}`, e, 0.9);
      if (i % 3 === 1) s += V(x + w * 0.4, t + 12, 4.4, CYAN, 1.2);
      if (r() < 0.75) s += R(x + w - 2, -22 - (i % 2) * 11, 14, 4, '#3f5f6a') + R(x + w - 2, -21 - (i % 2) * 11, 14, 1.6, CYAN, op(0.8)); // a bridge to the next
      x += w + 8 + r() * 6;
    }
    return s + R(-200, -6, 760, 9, '#22343d') + R(-200, -6, 760, 0.9, '#8fb4be') + times(32, (i) => R(-196 + i * 24, -4, 18, 4.6, '#17414a') + P(`M${-192 + i * 24} .6l4 -4.6h3l-4 4.6Z`, PALE, op(0.3))) + R(-200, 2, 760, 1.4, CYAN, op(0.55));
  },
  ground({ of, site }) {
    const q = of('sp-plaza')[0]; let s = R(q.x, q.y, q.w, q.h, '#33444e') + P(tiles(q, [17, 17], 0, (x, y) => ((x - q.x) / 17 + (y - q.y) / 17) % 2 === 0), '#3a4d58') + L(grid(q, [17, 17]), '#283842', 0.7) + P(`M${q.x + 40} ${q.y}h26l-60 ${q.h}h-6v-40ZM${q.x + 120} ${q.y}h12l-70 ${q.h}h-12Z`, PALE, op(0.05)) + L(`M${q.x} ${q.y + q.h}V${q.y}H${q.x + q.w}`, '#7fa0aa', 1.2) + L(`M${q.x + 2.4} ${q.y + q.h}V${q.y + 2.4}H${q.x + q.w}`, TEAL, 0.7, op(0.7));
    if (site.parts.cover !== 'security-queue') s += `<ellipse cx="128" cy="148" rx="22" ry="11" fill="none" stroke="#5f7f8a" stroke-width="1"/><ellipse cx="128" cy="148" rx="17" ry="8.4" fill="none" stroke="${TEAL}" stroke-width=".8" opacity=".7"/>` + V(128, 148, 5, '#6fb8bc', 1.4) + (site.parts.cover === 'planters' && techAt('heights', Object.values(site.parts).join('-'), { x: 'helix', y: 0 }) ? HT.helix(128, 148) : '');
    const steps = of('sp-step').filter((k) => k.y > 180 && k.x < 230), flat = of('sp-step').filter((k) => !steps.includes(k));
    if (steps.length) { const x = steps[0].x, y = steps[0].y, w = steps[0].w; s += R(x, y - 1, w, 26, '#1b2830') + times(5, (i) => R(x, y - 1 + i * 5, w, 3.4, '#8ea5af') + R(x, y - 1 + i * 5, w, 0.8, '#d3e4e9') + R(x, y + 2.4 + i * 5, w, 0.8, CYAN, op(0.6))) + R(x - 2, y - 2, 2, 27, '#5a6f7a') + R(x + w, y - 2, 2, 27, CYAN, op(0.8)); }
    return { under: s, within: flat.map((k) => R(k.x, k.y, k.w, 2.6, '#7f98a4') + R(k.x, k.y, k.w, 0.7, '#d3e4e9') + R(k.x, k.y + 2.6, k.w, 1.4, '#14222a')).join('') };
  },
  wall(site, a, y, w, Z, i, r) {
    const t = site.parts.target, x = a + 1.6, k = w - 3.2, top = y + 5 - Z, view = R(x, top, k, 17, '#143844') + times(k / 6, (j) => R(x + j * 6, top + 4 + r() * 8, 4.4, 13, '#0f2a34')) + P(`M${x + 2} ${top + 17}l9 -17h4l-9 17Z`, PALE, op(0.16));
    if (t === 'server-room' && a > 274) return times(k / 7.4, (j) => R(x + j * 7.4, top, 6.4, 18, '#0f1a20') + R(x + j * 7.4, top, 6.4, 0.7, '#5a7a86') + times(6, (m) => R(x + 1 + j * 7.4, top + 1.8 + m * 2.7, 3, 1, r() < 0.75 ? CYAN : r() < 0.5 ? GOLD : RED) + R(x + 4.6 + j * 7.4, top + 1.8 + m * 2.7, 1, 1, '#2f4a56')));
    if (t === 'clinic-floor' && a > 264) return R(x, top, k, 17, '#b4ccd3') + R(x, top + 12, k, 5, '#7f9aa4') + (i % 2 ? R(x + 2, top + 2, k - 4, 8, '#0f2a34') + L(`M${x + 3} ${top + 6}h${k * 0.2}l1.4 -3l2 6l1.6 -4.4l1 1.4h${k * 0.25}`, GREEN, 0.8) : R(x + 2, top + 2, k - 4, 8, '#dfeef2') + times((k - 6) / 3.4, (j) => R(x + 3.4 + j * 3.4, top + 3.6, 2, 5, ['#58b0b4', '#c98a9a', '#d8c06a'][j % 3])));
    if (t === 'executive-lobby' && a > 250) return R(x, top, k, 17, '#3a3048') + L(times(k / 3, (j) => `M${x + 1.4 + j * 3} ${top}v17`), '#6a5a80', 1.3) + (i % 2 ? V(x + k / 2, top + 8, 5, VIOLET, 1.4) : '');
    if (t === 'shift-records' && y < 60) return R(x, top, k, 17, '#23323a') + times(k / 5, (j) => R(x + j * 5, top + 1, 4.2, 15.4, '#7f949e') + times(4, (m) => R(x + 0.6 + j * 5, top + 2 + m * 3.7, 3, 2.6, '#4f646e') + R(x + 1.6 + j * 5, top + 3 + m * 3.7, 1, 0.6, GOLD)));
    return view + R(x + k / 2 - 0.4, top, 0.8, 17, '#7fa0aa');
  },
  cover(q, { site, r, light, old = false }) {
    const { x, y, w, h } = q, tech = !old && techAt('heights', Object.values(site.parts).join('-'), q);
    if (q.cls === 'sp-planter') { light(x + w / 2, y + h, 16, 5, CYAN, 0.4); return ['planter', 6, tech ? HT.gardenTech(x, y, w, h, r) : garden(x, y, w, h), { up: 16, fades: true, shade: 14 }]; }
    if (q.cls === 'sp-cot') return ['cot', 5, tech ? HT.bedTech(x, y, w, h) : medBed(x, y, w, h), { up: 8, fades: true }];
    if (q.cls === 'sp-desk') return ['table', 9, tech ? HT.deskTech(x, y, w, h) : whiteDesk(x, y, w, h), { up: w > h ? 5 : 0, fades: true }];
    if (h === 4) return ['queue', 10, tech ? HT.queueTech(x, y, w, h) : queue(x, y, w, h), { up: 1, fades: true, shade: 0 }];
    if (w === 37) { light(x + w / 2, y + h + 3, 24, 7, HOT, 0.5); return ['checkpoint', 10, tech ? HT.checkTech(x, y, w, h) : whiteDesk(x, y, w, h) + R(x + 20, y - 24, 14, 9, '#0f1a20') + R(x + 21, y - 23, 12, 7, '#4a1020') + L(`M${x + 23} ${y - 21}l8 4M${x + 31} ${y - 21}l-8 4`, PINK, 1.2) + R(x + 26.4, y - 15, 1.2, 8, '#59616f'), { up: 14, fades: true }]; }
    if (w === 21 && h === 6) return ['sofa', 4, tech ? HT.sofaTech(x, y, w, h) : sofa(x, y, w, h), { up: 5, fades: true }];
    if (h === 16 && w === 32) { light(x + w / 2, y + h + 2, 20, 5, CYAN, 0.4); return ['pod', 13, tech ? HT.podTech(x, y, w, h, r) : pod(x, y, w, h, r), { fades: true }]; }
    if (h === 16) return ['pad', 9, tech ? HT.padTech(x, y, w, h) : dronePad(x, y, w, h), { up: tech ? 6 : 0, fades: true }];
    return ['cases', 10, tech ? HT.casesTech(x, y, w, h) : cases(x, y, w, h), { up: tech ? 3 : 0, fades: true }];
  },
  /** The next tower, cut off at the roof the overwatch is on: its landing ring behind them, its glass below. */
  block(q, z, r) {
    const { x, y, w, h } = q, t = y - z, f = y + h - z; let s = R(x, t, w, h, '#2b3d47') + L(grid({ x, y: t, w, h }, [15, 12]), '#24343d', 0.6) + E(x + 30, t + 24, 21, 13, '#22323b') + `<ellipse cx="${x + 30}" cy="${t + 24}" rx="19" ry="11.6" fill="none" stroke="${CYAN}" stroke-width="1"/><ellipse cx="${x + 30}" cy="${t + 24}" rx="14" ry="8.4" fill="none" stroke="#8fb4be" stroke-width=".6"/>` + L(`M${x + 25} ${t + 19}v10M${x + 35} ${t + 19}v10M${x + 25} ${t + 24}h10`, PALE, 1.4);
    s += box(x + w - 28, t + 16, 20, 11, 9, '#6a828d', '#3f5661', '#b4ccd3') + times(2, (i) => E(x + w - 23 + i * 10, t + 12.4, 3.8, 2.4, '#1d2c34') + L(`M${x + w - 26 + i * 10} ${t + 12.4}h6`, '#8fb4be', 0.6)) + aerial(x + w - 6, t + 14, 13) + C(x + w - 6, t + 0.6, 1, RED) + L(`M${x + 0.8} ${f}V${t + 0.8}H${x + w - 0.8}V${f}`, '#b4ccd3', 1.6);
    s += R(x, f, w, z, GLASS[0]) + P(`M${x + w * 0.6} ${f}h${w * 0.4}v${z}h${-w * 0.52}Z`, GLASS[1]) + windows(x, f, w, z - 4, r, [7, 7], [5, 4], 0.36, [CYAN, GOLD, TEAL], '#12303a') + P(`M${x + 8} ${f + z}l14 ${-z}h6l-14 ${z}Z`, PALE, op(0.1)) + L(times(w / 7, (i) => `M${x + 1.8 + i * 7} ${f}v${z}`), '#4f8a94', 0.5) + R(x, f, w, 1.6, '#e2f2f5') + R(x, f + 1.6, w, 0.9, CYAN) + R(x, f + z - 3, w, 3, '#0f1a20');
    return s;
  },
  stand({ site, of, lines, put, light, g, houses }) {
    for (const s of lines.filter((k) => k.cls === 'sp-barrier')) { // the bay's barrier, up: the way in goes under it
      const { x1: x, x2, y1: y } = s; put('gatepost', { x: x - 5, y: y - 3, w: 4, h: 4 }, 12, box(x - 5, y - 3, 4, 4, 12, '#d8a92c', '#8a6a1a', '#ffe08a') + C(x - 3, y - 13, 1.2, RED) + L(`M${x - 3} ${y - 9}L${x + 7} ${y - 37}`, '#dfe9ee', 2) + L(`M${x - 3} ${y - 9}L${x + 7} ${y - 37}`, HOT, 2, 'stroke-dasharray="4 4"'), { fades: false, through: true, shade: 8 });
      put('gatepost', { x: x2 + 2, y: y - 2, w: 3, h: 3 }, 8, box(x2 + 2, y - 2, 3, 3, 8, '#d8a92c', '#8a6a1a', '#ffe08a'), { fades: false, through: true, shade: 6 }); light((x + x2) / 2, y + 3, 22, 7, GOLD, 0.6);
    }
    // the glass bridge between the break room and the records office: a lit floor, a low pane each side
    for (const q of of('sp-room').filter((p) => !houses.some((k) => p.x >= k.x && p.y >= k.y && p.x + p.w <= k.x + k.w && p.y + p.h <= k.y + k.h))) {
      g(R(q.x + 3, q.y, q.w, q.h, '#060a0e', op(0.5)) + R(q.x, q.y, q.w, q.h, '#2f5560') + L(grid(q, [7, 7]), '#4f8a94', 0.5) + R(q.x + 3, q.y, 1, q.h, CYAN) + R(q.x + q.w - 4, q.y, 1, q.h, CYAN));
      for (const x of [q.x, q.x + q.w - 2]) put('pane', { x, y: q.y, w: 2, h: q.h }, 10, R(x, q.y - 10, 2, q.h + 10, '#8fe0e8', op(0.3)) + R(x, q.y - 10, 2, 1, '#e2f2f5') + R(x, q.y - 10, 0.7, q.h + 10, '#e2f2f5', op(0.7)), { fades: false, through: true, shade: 0 });
    }
    return { perch: null, raise: {} };
  },
};

// ---- the Basin
const TIN = ['#4a6a5c', '#35503f', '#86ab98'], WOOD = ['#7a5238', '#54371f', '#b58455'], HIDES = [['#6a4028', '#2a1a14'], ['#3a2c2a', '#14100f'], ['#8a5c36', '#3a2618'], ['#a8a096', '#5a544c']];
/** A horse looking out over its half door: neck, head, ear, blaze. */
export const horse = (x, y, [c, m], s = 1) => P(`M${x - 2.4 * s} ${y + 4 * s}L${x - 1.6 * s} ${y - 1.6 * s}L${x - 0.4 * s} ${y - 3.6 * s}l${0.8 * s} ${1 * s}L${x + 3.4 * s} ${y + 1 * s}l${-0.4 * s} ${1.4 * s}L${x + 1.4 * s} ${y + 1.2 * s}L${x + 1.6 * s} ${y + 4 * s}Z`, c) + L(`M${x - 2.2 * s} ${y + 3.6 * s}L${x - 1.6 * s} ${y - 1.4 * s}L${x - 0.6 * s} ${y - 3 * s}`, m, 0.8 * s) + C(x + 0.7 * s, y - 0.8 * s, 0.35 * s, '#0b0d12');
function stable({ x, y, w, h }, r, store) {
  const b = y + h, z = 17, f = b - z, n = Math.max(1, Math.round(w / 16)), k = w / n; let s = box(x, y, w, h, z, TIN[0], WOOD[1], TIN[2]) + L(times(w / 4, (i) => `M${x + 2 + i * 4} ${y - z}v${h}`), TIN[1], 0.7) + R(x - 1, y - z + h * 0.42, w + 2, 1.6, TIN[2]) + L(times(4, (i) => `M${x} ${f + 4 + i * 3.6}h${w}`), '#41290f', 0.5) + R(x - 1, f - 0.6, w + 2, 2.4, TIN[1]) + R(x - 1, f - 0.6, w + 2, 0.8, TIN[2]);
  for (let i = 0; i < n; i++) { const c = x + (i + 0.5) * k;
    if (store) s += i % 3 === 1 ? R(c - 6, f + 3, 12, 14, '#241a12') + R(c - 5, b - 6, 5, 6, '#b89a5a') + R(c + 0.4, b - 5, 5, 5, '#a88848') + R(c - 3, b - 10, 5, 4.4, '#c4a868') + C(c, f + 5, 1, LAMP) : R(c - 6, f + 3.4, 12, 13.6, WOOD[0]) + L(`M${c - 5.4} ${f + 4}L${c + 5.4} ${b - 1}M${c} ${f + 4}V${b - 1}`, WOOD[2], 0.8) + R(c - 7, f + 2.6, 14, 1, '#59616f');
    else { const full = r() < 0.72; s += R(c - 5, f + 3, 10, 14, '#1c130d') + (full ? E(c, f + 6, 4.4, 3, '#8a5c1e', op(0.5)) + horse(c, f + 6.6, choose(r, HIDES), 1.15) : '') + R(c - 5, b - 7.4, 10, 7.4, WOOD[0]) + L(`M${c - 4.4} ${b - 6.8}L${c + 4.4} ${b - 0.6}M${c + 4.4} ${b - 6.8}L${c - 4.4} ${b - 0.6}`, '#5c3c22', 0.8) + R(c - 5, b - 7.4, 10, 0.9, WOOD[2]) + R(c + 5.8, f + 4, 1.4, 4, '#0f1a20') + R(c + 6, f + 4.4, 1, 1, full ? GREEN : RED) + R(c + 6, f + 6, 1, 1.4, CYAN); } }
  return s + R(x, b - 0.8, w, 0.8, '#0b0d12', op(0.6));
}
/** A horse float: a trailer with a window for whoever is in it, a ramp up at the back. */
function float({ x, y, w, h }, r) {
  const b = y + h, z = 15, [t, f, e, band] = choose(r, [['#d8d2c0', '#a39c88', '#f6f0de', '#2f6a55'], ['#c9d0d4', '#8f999f', '#eef4f6', '#8a3040']]); return R(x + 3, b - 3, w - 6, 3, '#0b0d12') + box(x, y, w, h - 2, z, t, f, e) + L(times(w / 9, (i) => `M${x + 5 + i * 9} ${y - z + 1}v${h - 4}`), '#000', 0.5, op(0.14)) + R(x, b - 7, w, 3, band) + R(x, b - 7, w, 0.7, AMBER) + times(w > 40 ? 2 : 1, (i) => R(x + 6 + i * 15, b - 14.6, 10, 6, '#241a12') + horse(x + 10.4 + i * 15, b - 10.6, choose(r, HIDES), 0.85) + R(x + 6, b - 8.8, 25, 0, e)) + L(`M${x + w - 9} ${b - 14}v9M${x + w - 9} ${b - 14}h7`, '#6b665a', 0.8) + R(x + w - 1.6, b - 8, 1.6, 2, RED) + [0.36, 0.56].map((k) => C(x + w * k, b - 1.6, 3, '#12151b') + C(x + w * k, b - 1.6, 1.3, '#aab3c4')).join('') + L(`M${x} ${b - 3}h-4`, '#8a94a6', 1.4); }
/** Hay: bales in two courses, twine round each, straw at the foot. */
const hay = (x, y, w, h, r) => { const b = y + h, z = 11, n = Math.max(1, Math.round(w / 12)); return box(x, y, w, h, z, '#c4a04e', '#8f6f2e', '#ecd08a') + P(times(w * h / 14, () => `M${r2(x + 1 + r() * (w - 4))} ${r2(y - z + 1 + r() * (h - 2))}h2.6v.5h-2.6Z`), '#e2c274') + R(x, b - z / 2 - 0.4, w, 0.9, '#5f481a') + P(times(w * 0.8, () => `M${r2(x + r() * (w - 2))} ${r2(b - 1 - r() * 9)}h1.8v.4h-1.8Z`), '#c9a656') + L(times(n, (i) => `M${r2(x + (w * (i + 0.3)) / n)} ${y - z}V${b}M${r2(x + (w * (i + 0.7)) / n)} ${y - z}V${b}`), '#7a3a3a', 0.5) + L(`M${x - 2} ${b + 0.6}l4 -1M${x + w - 3} ${b + 0.8}l4 -.6M${x + w * 0.5} ${b + 1}l3 -1`, '#c4a04e', 0.6); };
const feedBin = (x, y, w, h) => box(x, y, w, h, 9, WOOD[0], WOOD[1], WOOD[2]) + times(2, (i) => R(x + 2 + (i * w) / 2, y - 7.6, w / 2 - 3.4, h - 3, i ? '#c4a868' : '#8a6a3a') + E(x + w * (0.25 + i * 0.5), y - 5.4, w / 5, 2, i ? '#e0c88c' : '#a8854c')) + L(`M${x} ${y + h - 4.6}h${w}M${x + w / 2} ${y + h - 9}v9`, '#33200f', 0.8) + R(x + w / 2 + 3, y - 10.6, 3.4, 5, '#aab3c4');
const booth = (x, y, w, h) => { const b = y + h, z = 24; return box(x, y, w, h, z, '#7a3440', '#2f4a40', '#c9707c') + L(times(3, (i) => `M${x + 3 + i * 6} ${y - z + 1}v${h - 2}`), '#5c222c', 1.6) + R(x - 1, b - z, w + 2, 5.4, '#120e10') + L(`M${x + 2} ${b - z + 2.6}h${w - 4}`, AMBER, 1.6, 'stroke-dasharray="3 1 1.6 1"') + R(x + 2.4, b - 17, w - 4.8, 8, LAMP) + R(x + 2.4, b - 17, w - 4.8, 8, '#a8702a', op(0.35)) + L(times(3, (i) => `M${x + 5.4 + i * 3.6} ${b - 17}v8`), '#3a2c1e', 0.6) + R(x + 1, b - 9, w - 2, 1.6, '#d8b060') + R(x + 3, b - 5.6, w - 6, 3.4, '#24382f'); };

/** The curve of Lantern Course that is on the map, `d` in from its outer edge: from the far edge of the map round to the left. */
const bend = (q, d, lift = 0) => { const out = [], a = q.rx - d, b = q.ry - d; for (let i = 0; i <= 44; i++) { const t = (Math.PI / 2) * (i / 44) * 1.42 + 0.29, x = q.cx + a * Math.cos(t), y = q.cy + b * Math.sin(t); if (y >= 2 && x >= -200) out.push([r2(x), r2(y - lift)]); } return out; };
const trail = (pts) => `M${pts.map((p) => p.join(' ')).join('L')}`;

const basin = {
  K: { floor: '#332c26', alt: ['#39322b', '#2d2721'], line: '#28221c', cell: [12, 8], wall: ['#8a5a48', '#58382e', '#c98f70'], inside: ['#54422f', '#604c36'], back: ['#6a4538', '#85594a'], glow: AMBER, room: ['#2f5a48', '#86ab98'] },
  behind(r) {
    let s = R(-200, -200, 760, 204, '#1a120e') + R(-200, -66, 760, 70, '#3a2314', op(0.8)) + R(-200, -38, 760, 42, '#7a4218', op(0.55)) + R(-200, -18, 760, 22, '#b0641e', op(0.4));
    for (let x = -200; x < 560;) { const w = 13 + r() * 22, t = -54 + r() * 30; s += R(x, t, w, 4 - t, choose(r, ['#2a1c16', '#33211a', '#241a18'])) + windows(x, t, w, -t, r, [4.4, 5.4], [1.8, 1.8], 0.28, [GOLD, '#f2a65a', TEAL], '#1c1310'); x += w + (r() < 0.3 ? 5 : 0); }
    for (const [x, d] of [[-70, 1], [92, 1], [288, -1], [430, -1]]) // the floodlights, and their light over the course
      s += P(`M${x - 9} -52L${x - 40 + d * 60} 4h96L${x + 9} -52Z`, '#ffdf9a', op(0.09)) + P(`M${x - 5} -52L${x - 10 + d * 60} 4h40L${x + 5} -52Z`, '#ffdf9a', op(0.09)) + L(`M${x - 2} -46L${x - 4} 3M${x + 2} -46L${x + 4} 3M${x - 2.4} -36h4.8L${x - 3} -24h6L${x - 3.6} -12h7.2`, '#6b5a4a', 1) + R(x - 11, -57, 22, 9, '#2a211c') + times(10, (i) => R(x - 10 + (i % 5) * 4.2, -56 + Math.floor(i / 5) * 4, 3.4, 3, i % 7 ? '#fff1c4' : '#ffdf9a'));
    s += R(-200, -14, 760, 17, '#33241c') + times(48, (i) => R(-198 + i * 16, -12, 12, 5, i % 3 ? '#5a3a22' : '#8a5a26') + R(-198 + i * 16, -5, 14, 3, ['#7a2c40', '#24605f', '#7a5c22'][Math.floor(i / 3) % 3])) + R(-200, -14, 760, 1, '#c98f50'); // the far rail's boards
    s += R(128, -46, 46, 25, '#59616f') + R(129, -45, 44, 23, '#120e10') + times(4, (j) => L(`M132 ${-40.6 + j * 4.8}h5M140 ${-40.6 + j * 4.8}h${13 + ((j * 5) % 8)}`, j === 1 ? GREEN : AMBER, 1.6) + L(`M163 ${-40.6 + j * 4.8}h6`, j === 1 ? GREEN : PINK, 1.6)) + R(134, -21, 2, 24, '#59616f') + R(166, -21, 2, 24, '#59616f'); // the tote
    s += viewPod(62, -34, 34, 0.8) + viewPod(258, -36, 34, 0.7, VIOLET); // the viewing pods, over the far side of the course
    return s + R(-200, 1.6, 760, 1.6, '#1c1310');
  },
  ground({ site, r }) {
    const at = (cls) => site.shapes.find((s) => s.t === 'ellipse' && s.cls === cls), o = at('sp-track'), i0 = at('sp-infield'), d = o.rx - i0.rx, fill = (pts) => `${trail(pts)}L-200 ${pts.at(-1)[1]}V2Z`;
    let s = P(times(420, () => `M${r2(150 + r() * 206)} ${r2(6 + r() * 200)}h${r2(0.8 + r())}v.8h-1Z`), '#4b4238') + P(times(140, () => `M${r2(150 + r() * 206)} ${r2(6 + r() * 200)}h1.2v.7h-1.2Z`), '#625646') + L('M8 208H352', '#28221c', 1.4);
    s += P(times(26, () => `M${r2(205 + r() * 130)} ${r2(150 + r() * 10)}l3.4 -.8l.3 .6l-3.4 .8Z`), '#b8994e', op(0.7)); // straw between the rows
    s += P(fill(bend(o, -4)), '#46543a') + P(fill(bend(o, 0)), '#7a5a3c') + L([3, 5.6, 8.4, 11, 13.6].map((k) => trail(bend(o, k))).join(''), '#664930', 0.6) + L(trail(bend(o, 7)), '#94714c', 0.7, 'stroke-dasharray="3 7 1 5"') + P(fill(bend(o, d)), '#2f5a3c') + [14, 42, 70, 98].map((k) => `${L(trail(bend(o, d + k)), '#37694a', 13)}`).join('');
    // hoofprints on the dirt, a furlong post, and a rail each side of the course
    s += P(bend(o, 9).filter((_, i) => i % 3).map(([x, y], i) => `M${x} ${y + (i % 2) * 3}a1 .7 0 0 1 1.8 0l-.5 .5h-.8Z`).join(''), '#553b25');
    for (const [k, c] of [[d - 0.4, 7], [-0.6, 8]]) { const p = bend(o, k), up = bend(o, k, c); s += L(trail(p), '#120e0c', 1.6, op(0.45)) + L(p.filter((_, i) => i % 2 === 0).map(([x, y]) => `M${x} ${y}V${r2(y - c)}`).join(''), '#c9c2b0', 1) + L(trail(up), '#f2ecdc', 1.5) + L(trail(bend(o, k, c - 1)), '#8f8878', 0.5); }
    s += R(60, 92, 1.4, 17, '#f2ecdc') + C(60.7, 90, 4, '#c9404a') + C(60.7, 90, 2.4, '#f2ecdc') + E(96, 156, 14, 2.6, '#251f1a') + E(208, 190, 16, 2.6, '#251f1a');
    if (techAt('basin', Object.values(site.parts).join('-'), { x: 'odds', y: 0 })) s += oddsHolo(66, 12, horse);
    return s;
  },
  wall(site, a, y, w, Z, i) {
    const t = site.parts.target, x = a + 2, k = w - 4, top = y + 6 - Z;
    if (t === 'vet-block') return R(x, top, k, 16, '#a9b8ac') + R(x, top + 11, k, 5, '#5f7f70') + (i % 2 ? R(x + 2, top + 1.6, k - 4, 8, '#120e10') + horse(x + k * 0.4, top + 5.6, ['#5fe0a5', '#3de8d8'], 0.9) + L(`M${x + k * 0.65} ${top + 6}l1.4 -2l1 3l1 -1h1.4`, GREEN, 0.6) : R(x + 2, top + 1.6, k - 4, 8, '#dfe6dc') + times((k - 6) / 3.4, (j) => R(x + 3.4 + j * 3.4, top + 4, 2.2, 5, ['#58a0a4', '#c9784a', '#d8c06a'][j % 3])));
    if (t === 'betting-office') return R(x, top, k, 16, '#1c1614') + times(4, (j) => L(`M${x + 1.6} ${top + 2.6 + j * 3.6}h${k * 0.5}`, j === i % 4 ? GREEN : AMBER, 1.2, 'stroke-dasharray="3 1 1.6 1"') + L(`M${x + k * 0.72} ${top + 2.6 + j * 3.6}h${k * 0.22}`, j === i % 4 ? GREEN : PINK, 1.2));
    return i % 2 ? R(x + 1, top + 1, k - 2, 13, '#3a2618') + times(4, (j) => R(x + 2.4 + j * ((k - 3) / 4), top + 2.4, (k - 8) / 4, 10, ['#b8404a', '#3f7f9c', '#c9a04a', '#5f9a6a'][j]) + R(x + 2.4 + j * ((k - 3) / 4), top + 6, (k - 8) / 4, 2, '#f2ecdc')) : C(x + k / 2, top + 6.6, 6, '#d8b060') + C(x + k / 2, top + 6.6, 5, '#f6f0de') + L(`M${x + k / 2} ${top + 6.6}l2.4 -3M${x + k / 2 - 3.4} ${top + 9}a4.4 4.4 0 0 1 6.8 0`, '#8a2436', 0.7) + R(x + 1, top + 14, k - 2, 1.6, '#c98f70'); // the weighing room: the jockeys' silks, and the scale's face
  },
  cover(q, { site, r, light, inside }) {
    const { x, y, w, h } = q, part = site.parts.cover, tech = techAt('basin', Object.values(site.parts).join('-'), q);
    if (q.cls === 'sp-stable') { light(x + w / 2, y + h + 3, w * 0.55, 8, AMBER, 0.5); return ['stable', 17, (tech ? stableTech(q, r, part === 'feed-stores', horse, HIDES) : stable(q, r, part === 'feed-stores')), { up: 1, fades: true, shade: 15 }]; }
    if (q.cls === 'sp-desk') return ['counter', 9, tech ? counterTech(x, y, w, h) : counter(x, y, w, h, ['#8a6244', '#4a3020', '#d0a070'], AMBER), { fades: true }];
    if (q.cls !== 'sp-cover' || inside) return null;
    if (part === 'horse-floats' && w >= 34) return ['float', 15, tech ? floatTech(q, r, horse, HIDES) : float(q, r), { up: 0, fades: true }];
    if (w === 18 && h === 16) { light(x + w / 2, y + h + 3, 18, 7, AMBER, 0.6); return ['booth', 24, tech ? boothTech(x, y, w, h) : booth(x, y, w, h), { fades: true, shade: 18 }]; }
    if (w === 27) return ['feed', 9, tech ? feedTech(x, y, w, h) : feedBin(x, y, w, h), { up: 2, fades: true }];
    return ['hay', 11, tech ? hayTech(x, y, w, h, r) : hay(x, y, w, h, r), { fades: true }];
  },
  fence: (x1, x2, y, tech = techAt('basin', 'rail', { x: x1 + x2, y })) => { if (tech) return railTech(x1, x2, y); const n = Math.max(1, Math.round((x2 - x1) / 16)); return times(n + 1, (i) => R(r2(Math.min(x1 + (i * (x2 - x1)) / n, x2 - 1.8)), y - 13, 1.8, 13, '#d8d2c0') + R(r2(Math.min(x1 + (i * (x2 - x1)) / n, x2 - 1.8)) + 1.2, y - 13, 0.6, 13, '#8f8878')) + [12, 8, 4].map((k) => R(x1, y - k, x2 - x1, 1.4, '#f2ecdc') + R(x1, y - k + 1.4, x2 - x1, 0.5, '#7a7466')).join(''); },
  stand({ site, of, put, light, perchHere, FEET }) {
    const q = of('sp-stand')[0], { x, y, w, h } = q, z = 44, b = y + h, f = b - z, t = y - z, [px] = site.points.perch, feet = f - 1.4; let s = R(x + 2, f, w - 4, z, '#33231a');
    s += times(3, (j) => { const v = f + 6 + j * 8; return R(x + 2, v, w - 4, 8, ['#2a1c14', '#3a271a', '#4a3322'][j]) + times((w - 8) / 3, (i) => C(x + 5 + i * 3, v + 3 + ((i + j) % 2), 1.1, ['#8a5a3a', '#6a4a52', '#4f6a6a', '#a07a4a'][(i * 7 + j * 3) % 4])) + R(x + 2, v + 6.4, w - 4, 1.2, '#c98f50'); }); // the tiers, and who is still in them
    s += R(x, b - 14, w, 14, '#6a4538') + R(x, b - 14, w, 1.2, '#e0a878') + times(4, (i) => { const u = x + 3 + i * 12.6; return P(`M${u} ${b}v-7q0 -4 5 -4t5 4v7Z`, i === 1 ? '#1c130d' : '#ffc865') + (i === 1 ? '' : R(u, b - 5, 10, 5, '#5a3418') + R(u + 4.6, b - 10, 0.7, 6, '#3a2418')); }) + [0, 0.333, 0.667, 1].map((k) => R(x + k * (w - 2), f, 2, z - 14, '#d8c8a8') + R(x + k * (w - 2) + 1.4, f, 0.6, z - 14, '#8a7a5e')).join('');
    s += R(x - 3, t, w + 6, h, '#3f6354') + L(times((w + 6) / 5, (i) => `M${x + i * 5} ${t}v${h}`), '#2f4d40', 0.9) + R(x - 3, t + h * 0.4, w + 6, 1.4, '#86ab98') + R(x - 3, t, w + 6, 0.9, '#86ab98') + perchHere(px, feet) + R(x - 3, f, w + 6, 5, '#d8c8a8') + R(x - 3, f, w + 6, 1, '#f6f0de') + P(times((w + 6) / 4, (i) => `M${x - 3 + i * 4} ${f + 5}h4l-2 2.4Z`), '#b84a4a') + L(`M${x} ${f + 2.8}h${w}`, AMBER, 1.2, 'stroke-dasharray="1.2 2.4"');
    s += times(3, (i) => { const u = x + 2 + i * 24; return R(u, t - 11, 0.8, 12, '#d8c8a8') + P(`M${u + 0.8} ${t - 11}l7 2l-7 2.4Z`, [HOT, AMBER, TEAL][i]); });
    put('stand', q, z, s, { up: 11, fades: true, shade: 24 }); light(x + w / 2, b + 4, 40, 10, WARM, 0.7);
    return { perch: [px, feet - FEET], raise: {} };
  },
};

export { HIDES };
/** The Basin's older pieces, for the old-and-new sheet (scripts/mock-basin.mjs). */
export const OLD = { stable, float, hay, feedBin, booth, openStall, eating, gas, boxes, trike, mahjong, counter, garden, pod, dronePad, queue, whiteDesk, sofa, cases, medBed };
export const DISTRICTS = { nightMarket: market, heights, basin, silt };
