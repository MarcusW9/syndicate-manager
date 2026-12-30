// The Night Market's later maps on the tilted street (2026-12-30): the Glow Street arcade (a way in) and a chrome clinic (a target), each piece on
// the footprint data/sites.js gives it. Called by ui/tiltDistricts.js. Pure strings, seeded, no DOM.
import { R, RR, P, L, C, E, op, box, times, choose } from './tiltdraw.js';

const CYAN = '#5ff5e6', PINK = '#ff8098', HOT = '#ff3d5f', WARM = '#ffc865', GOLD = '#f2c85a', VIOLET = '#b48cff', PALE = '#dff7ff', TEAL = '#3de8d8', DARK = '#0b0d12';
const CHROME = ['#aeb8c8', '#5b6576', '#eef4fb'];

// ---- the arcade
/** A hoop of tube light over the walkway, feet at (a, b) and (c, b). */
export const hoop = (a, c, b, z, k) => { const t = b - z, d = `M${a} ${b}V${t + 9}Q${a} ${t} ${a + 9} ${t}H${c - 9}Q${c} ${t} ${c} ${t + 9}V${b}`; return L(d, '#2a2038', 3.6) + L(d, k, 5, op(0.22)) + L(d, k, 1.8) + L(d, PALE, 0.6) + R(a - 2.4, b - 3, 4.8, 3, '#2a2038') + R(c - 2.4, b - 3, 4.8, 3, '#2a2038'); };
/** A carp made of light, swimming in the air: (x, y) its middle, dir which way it goes. */
export const koi = (x, y, s, dir, k) => `<g transform="translate(${x} ${y}) scale(${s * dir} ${s})">` + P('M-11 0Q-4 -5.4 5 -4Q11 -2.6 13 0Q11 2.6 5 4Q-4 5.4 -11 0Z', k, op(0.5)) + P('M-10 0L-19 -5Q-16 0 -19 5ZM1 -4.4L-3 -8.6Q3 -8 6 -4ZM2 4.2L-1 7.6Q4 7 6 3.8Z', k, op(0.4)) + L('M-11 0Q-4 -5.4 5 -4Q11 -2.6 13 0Q11 2.6 5 4Q-4 5.4 -11 0Z', k, 0.7) + P('M-3 -4Q1 -1 -2 3.6L-5 3Q-3 0 -6 -3Z', HOT, op(0.6)) + C(9.4, -0.8, 0.9, PALE) + '</g>';
/** A claw machine: prizes under glass, the claw hanging, its price in light. */
export function clawMachine(x, y, w, h, r) {
  const b = y + h, z = 21, t = b - z, k = choose(r, [[HOT, PINK], [VIOLET, '#ddceff'], [TEAL, CYAN]]), toys = ['#f2a65a', '#8fd0e0', '#d98ab0', '#9ac46a', '#f0e3cc'];
  return box(x, y, w, h, z, '#4a3560', '#2a1d3a', '#9a7cc0') + R(x + 1, t + 3.4, w - 2, 9.6, '#1a3a4a') + times((w - 3) / 2.6, (i) => C(x + 2.6 + i * 2.6, t + 11.4 - (i % 2) * 1.2, 1.6, toys[Math.floor(r() * 5)]))
    + L(`M${x + w * 0.55} ${t + 3.4}v2.8M${x + w * 0.55 - 1.6} ${t + 8}l1.6 -1.8l1.6 1.8`, PALE, 0.7) + P(`M${x + 1.6} ${t + 12}l4 -8.4h1.4l-4 8.4Z`, PALE, op(0.28)) + R(x, t, w, 3, k[0]) + R(x + 1.6, t + 1, w * 0.5, 1, PALE)
    + R(x + 1, b - 7.6, w - 2, 1.8, '#12101a') + C(x + w - 3, b - 6.8, 0.7, WARM) + C(x + 3, b - 6.8, 0.8, HOT) + R(x + 2, b - 4.6, 4.4, 3.2, DARK) + R(x, b - 0.9, w, 0.9, k[1]);
}

// ---- the clinic
/** Round dots, one path a colour: a map is a few thousand shapes, and these come by the dozen. */
const dots = (at, size, c) => L(at.map(([x, y]) => `M${Math.round(x * 10) / 10} ${Math.round(y * 10) / 10}h.01`).join(''), c, size, 'stroke-linecap="round"');
/** Eyes looking a little to the right, their colours in turn. */
const EYES = [CYAN, HOT, GOLD, VIOLET];
const eyes = (at) => dots(at, 3.6, '#eef4fb') + EYES.map((k, i) => { const own = at.filter((_, j) => j % 4 === i).map(([x, y]) => [x + 0.3, y]); return own.length ? dots(own, 2, k) : ''; }).join('') + dots(at.map(([x, y]) => [x + 0.3, y]), 0.9, DARK);
const list = (n, f) => Array.from({ length: Math.max(0, Math.floor(n)) }, (_, i) => f(i));
/** Chrome hands hung up by the wrist, fingers up. */
const hands = (at) => { const d = (f) => at.map(([x, y]) => f(x, y)).join(''); return L(d((x, y) => `M${x - 1.4} ${y - 5}v-2.6M${x - 0.4} ${y - 5}v-3.6M${x + 0.7} ${y - 5}v-3.2M${x + 1.7} ${y - 4.4}v-1.8`), CHROME[0], 0.85) + P(d((x, y) => `M${x - 1.6} ${y - 5.6}h3.4v2.6h-1.2v3h-1.2v-3h-1Z`), CHROME[0]) + P(d((x, y) => `M${x - 1.2} ${y - 1.6}h2.4v1.8h-2.4Z`), '#d8a02c') + dots(at.map(([x, y]) => [x, y - 4.2]), 1, CYAN); };
/** What is on the clinic's far wall, a length at a time: hands on hooks, eyes in a lit tank, a scan of somebody, drawers. */
export function clinicWall(x, top, k, i) {
  const back = R(x, top, k, 15, '#17323a') + L(`M${x} ${top + 5}h${k}M${x} ${top + 10}h${k}`, '#1f434c', 0.5);
  if (i % 4 === 0) return back + R(x, top + 1, k, 0.9, '#8a94a6') + hands(list((k - 2) / 5.4, (j) => [x + 3 + j * 5.4, top + 11]));
  if (i % 4 === 1) return back + R(x + 1, top + 1, k - 2, 12.4, '#0f4a4c') + R(x + 1, top + 1, k - 2, 1, CYAN) + eyes(list((k - 5) / 5, (j) => [[x + 4 + j * 5, top + 5 + (j % 2) * 0.8], [x + 5.6 + j * 5, top + 10 - (j % 2) * 0.8]]).flat()) + P(`M${x + 3} ${top + 13}l5 -11.6h1.8l-5 11.6Z`, PALE, op(0.25));
  if (i % 4 === 2) return back + R(x + 1, top + 0.6, k - 2, 13.4, DARK) + C(x + k * 0.32, top + 3.6, 1.8, 'none', `stroke="${CYAN}" stroke-width=".7"`) + L(`M${x + k * 0.32} ${top + 5.4}v4.6M${x + k * 0.32 - 3} ${top + 10}l1 -4.2h4l1 4.2M${x + k * 0.32} ${top + 10}l-1.6 3M${x + k * 0.32} ${top + 10}l1.6 3`, CYAN, 0.7) + C(x + k * 0.32 + 2.9, top + 8.6, 1, HOT) + L(`M${x + k * 0.58} ${top + 4}h${k * 0.3}M${x + k * 0.58} ${top + 6.4}h${k * 0.2}`, PINK, 0.8) + L(`M${x + k * 0.56} ${top + 10.4}h2l1 -2.4l1.4 4l1 -1.6h2`, CYAN, 0.6);
  return back + times(3, (j) => R(x + 1, top + 1 + j * 4.6, k - 2, 3.8, CHROME[1]) + R(x + 1, top + 1 + j * 4.6, k - 2, 0.6, CHROME[2]) + R(x + k / 2 - 2, top + 2.8 + j * 4.6, 4, 0.7, DARK) + C(x + k - 3, top + 3 + j * 4.6, 0.6, j === 1 ? HOT : CYAN));
}
/** The chair people wake up in: chrome, half reclined, a ring lamp and three steel arms over it. */
export function clinicChair(x, y, w, h) {
  const b = y + h, m = x + w * 0.4;
  return box(x, y, w, h, 5, '#39424f', '#222935', '#8a94a6') + RR(x + 1, y - 7, w - 6, h - 1.4, 2, '#8c3454') + RR(x + 1, y - 7, 5, h - 1.4, 2, '#c9607c') + R(x + w - 6, y - 5.4, 5, h - 3, '#8c3454') + L(`M${x + 6.6} ${y - 6.4}v${h - 3}M${x + 11} ${y - 6.4}v${h - 3}`, '#5a1f38', 0.7) + R(x, b - 1.8, w, 0.8, CYAN)
    + L(`M${x + w - 2} ${y - 2}V${y - 19}L${m + 3} ${y - 22}V${y - 17}`, CHROME[1], 1.5) + L(`M${x + w - 2} ${y - 19}L${m + 3} ${y - 22}`, CHROME[2], 0.6) + L(`M${m + 3} ${y - 17}l-5 3l1 4.4M${m + 3} ${y - 17}l4 3.4l-1.4 4M${m + 3} ${y - 17}v6`, CHROME[0], 0.9) + C(m - 1, y - 9.4, 0.8, HOT) + C(m + 5.6, y - 9.4, 0.8, CYAN) + E(m + 3, y - 17.4, 5, 1.7, 'none', `stroke="${PALE}" stroke-width="1.3"`) + P(`M${m - 2} ${y - 16.4}h10l3 12h-16Z`, PALE, op(0.13));
}
/** The front counter: eyes in rows under the glass, sold by the pair. */
export const eyeCounter = (x, y, w, h) => box(x, y, w, h, 9, '#2f4a58', '#1a2a36', CHROME[2]) + R(x + 1.2, y - 7.8, w - 2.4, h - 2.6, '#12202a') + eyes(list((w - 3) / 4.4, (i) => [x + 3.4 + i * 4.4, y - 7.8 + (h - 2.6) / 2])) + R(x + 1.2, y + h - 6.8, w - 2.4, 4, DARK) + L(`M${x + 2.4} ${y + h - 4.8}h${w - 4.8}`, CYAN, 1, 'stroke-dasharray="4 1.6 2 1.6"');
/** The clinic's sign, an eye in tube light on a bracket at the corner. (x, y): its middle. */
export const eyeSign = (x, y) => { const d = `M${x - 12} ${y}Q${x} ${y - 11} ${x + 12} ${y}Q${x} ${y + 11} ${x - 12} ${y}Z`; return L(`M${x + 12} ${y - 3}h7M${x + 12} ${y + 3}h7`, '#59616f', 1.2) + P(d, '#0d1c22') + L(d, TEAL, 4, op(0.3)) + L(d, TEAL, 1.8) + L(d, PALE, 0.6) + C(x, y, 4, 'none', `stroke="${HOT}" stroke-width="1.6"`) + C(x, y, 1.6, PINK) + L(`M${x} ${y - 4}v-2.4M${x + 4} ${y}h3M${x} ${y + 4}v2.4M${x - 4} ${y}h-3`, HOT, 0.8); };
