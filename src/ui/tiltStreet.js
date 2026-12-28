// A district street from a slight tilt, drawn from the site's own data (2026-12-22, slice 4 of drafts/PLAN-fight-look.md): the Docks and Old
// Town (data/sites.js PLOTS), under the new fight look (Save › Look). The street half of ui/tilt.js: it returns the same picture for
// ui/siteplan.js to put in the page and ui/fightbodies.js to stand people on, plus where the overwatch is drawn now that their perch has height.
//
// A site is assembled from parts, so nothing here knows a layout: each kind of shape (`cls`) and prop is drawn once, on its own footprint, its
// height straight up the screen. A building the job goes into has its roof off, its near and side walls cut to the waist; a block nobody goes
// into is solid, with a front. What hides someone fades (`fades`); what hangs overhead says how low it comes (`low`). Cars and the van stand
// on the near lane, past the last place anyone in a fight can stand (core/fightspots.js), so no one is ever drawn inside one.
//
// What is past the map's edge, how tall the blocks stand and what flies over is the place's city (ui/tiltCity.js), `low` unless told.
//
// tiltStreet(site, { mood, district, city }) returns { ground, dark, things, far, labels, box, perch, over } (see ui/tilt.js), and
//   perch   where the overwatch's token goes: on top of the crane or the roof. The body goes in the `.tm-perch` group inside that thing.
//   over    the rain, over everything that stands
// Night and rain are paint, not layers: every colour that is not a light is mixed towards the night (dusk), so nothing is blended while a
// fight plays and the people are never darkened. Pure strings, no DOM; the same site gives the same picture.
import { hashRng } from '../core/rng.js';
import { BAMBOO, BURNER, MOOD_LOOK, PARKED, PIPE, siteHeight } from '../data/sites.js';
import { COVER } from '../core/fightspots.js';
import { R, RR, P, L, C, E, op, times, choose, cast, box, tidy } from './tiltdraw.js';
import { CARS, car, carHeight, van } from './tiltCars.js';
import { TECH, techAt, techLamp } from './tiltTech.js';
import { FEET, tiles, grid, lengths, mat, placeOnFloor } from './tilt.js';
import { tower, tallSign, roofVillage, beyond, sky, passing } from './tiltCity.js';
import { DISTRICTS } from './tiltDistricts.js';

/** The districts drawn here so far; any other keeps today's map. */
export const STREETS = new Set(['docks', 'oldTown', ...Object.keys(DISTRICTS)]);
/** Heights, in map units; a standing person is about 24. */
export const TALL = { wall: 11, back: 26, box: 28, fence: 17, crane: 46, lamp: 46, shop: 17, floor: 11, line: 34 };
/** The near lane: what drives stands here, below the last place anyone can stand (y 232, their feet at 237). */
const LANE = 248;
const VAN_W = 46;

const LOOK = {
  docks: { floor: '#23262c', alt: ['#272b32', '#1f2228'], line: '#17191e', cell: [34, 22], wall: ['#59616f', '#343c4b', '#98a4b8'], inside: ['#2d3138', '#333841'], back: ['#46505f', '#38414e'], glow: '#ff3d5f' },
  oldTown: { floor: '#20242d', alt: ['#242934', '#1d2129'], line: '#191c24', cell: [16, 12], wall: ['#7a625a', '#4a3b37', '#a58a7e'], inside: ['#4a3a2c', '#54422f'], back: ['#5d4a44', '#7a625a'], glow: '#f2b544' },
};
const BOXES = { blue: ['#33506e', '#243a54', '#6f95ba'], red: ['#74343c', '#5a242d', '#b0606a'], green: ['#2f6152', '#21473c', '#69a592'], ochre: ['#80602b', '#5f451d', '#c09a54'], grey: ['#5a6474', '#414957', '#98a4b8'] };
/** The flat map's container tones (data/sites.js CONTAINER_TONES), as paint. */
const TONE = { '#1b2433': 'blue', '#2a1d26': 'red', '#1d2a24': 'green', '#2b2618': 'ochre' };
const GOODS = [['#5b4a2e', '#3f331f', '#8a713f'], ['#4a5a4c', '#303d33', '#7d9782'], ['#6a5535', '#40331f', '#a88b58']];
const BINS = [['#6d4450', '#432934', '#a87082'], ['#3f6e58', '#264637', '#6fa88c'], ['#5f7a6c', '#37493f', '#93b5a2']];
const CLOTHES = ['#c9564f', '#4f8fa0', '#d8cbb0', '#6b70ad', '#b59a55', '#e4e0d6'];
/** What gives light: never darkened by the night. */
const LAMP = '#ffe6b0', WARM = '#ffc865', CYAN = '#5ff5e6', RED = '#ff5a72';
const LIGHTS = new Set([LAMP, WARM, CYAN, RED, '#f2c85a', '#ffdf9a', '#5fd8cc', '#f2a65a', '#ff8098', '#ff6d8a', '#dff7ff', '#fff1c4', '#3de8d8', '#ff3d5f', '#f2d541', '#f2b544', '#ffd48a', '#5fe0a5', '#3d7bff', '#b48cff']);

const overlap = (a, b, pad = 0) => a.x < b.x + b.w + pad && b.x < a.x + a.w + pad && a.y < b.y + b.h + pad && b.y < a.y + a.h + pad;
const within = (q, x, y, m = 0) => x >= q.x - m && x <= q.x + q.w + m && y >= q.y - m && y <= q.y + q.h + m;
/** Every rect a site's shapes stand for, rows expanded. */
const rects = (site) => (site.shapes ?? []).flatMap((s) => (s.t === 'rect' ? [{ ...s }] : s.t !== 'row' ? [] : Array.from({ length: s.n }, (_, i) => i).filter((i) => !s.skip?.includes(i))
  .map((i) => ({ cls: s.cls, x: s.axis === 'y' ? s.x : s.x + i * s.step, y: s.axis === 'y' ? s.y + i * s.step : s.y, w: s.w, h: s.h, fill: s.tones?.[(i + (s.shift ?? 0)) % s.tones.length], row: true }))));

// ---- night and rain
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
/** Paint at night: each colour multiplied towards `night` by k, then a little of `tint`; the lights stay as they are. */
export function dusk(svg, night, k, tint = null, t = 0) {
  const n = hex(night), q = tint && hex(tint), memo = new Map();
  return svg.replace(/#[0-9a-f]{6}/g, (c) => {
    if (LIGHTS.has(c)) return c;
    if (!memo.has(c)) memo.set(c, `#${hex(c).map((v, i) => { const d = v * (1 - k + (k * n[i]) / 255); return Math.round(q ? d + (((q[i] * (d + 24)) / 255) - d) * t : d).toString(16).padStart(2, '0'); }).join('')}`);
    return memo.get(c);
  });
}

// ---- things, each on its own footprint
/** A shipping container: ribs along its side, its number and a plate, or its doors when it is seen from the end. A deep one is two side by side. */
function container(x, y, w, h, z, colour, no) {
  const [t, f, e] = BOXES[colour], top = y + h - z; let s = box(x, y, w, h, z, t, f, e), ribs = '', roof = '';
  for (let i = x + 3; i < x + w - 1; i += 3) { ribs += `M${i} ${top + 2}V${y + h - 2}`; roof += `M${i} ${y - z + 1.4}V${top - 1}`; }
  s += L(roof, '#000', 0.7, op(0.16)); if (h > 24 && w > h) s += R(x, y - z + h / 2 - 0.6, w, 1.4, '#0b0d12', op(0.7)) + R(x, y - z + h / 2 + 0.8, w, 0.6, e, op(0.6));
  if (w < 24) s += R(x + 1.6, top + 2, w - 3.2, z - 4, t) + R(x + w / 2 - 0.4, top + 2, 0.8, z - 4, '#0b0d12') + L([0.22, 0.4, 0.6, 0.78].map((k) => `M${x + w * k} ${top + 3}V${y + h - 3}`).join(''), e, 0.8) + L(`M${x + w * 0.22} ${top + z * 0.6}h${w * 0.14}M${x + w * 0.62} ${top + z * 0.6}h${w * 0.14}`, '#dfe6f2', 0.9);
  else s += L(ribs, '#000', 1, op(0.28)) + R(x + 5, top + 5, 17, 7, f) + `<text x="${x + 6.4}" y="${top + 10.7}" class="tm-name" fill="${e}">${no}</text>` + (w > 40 ? R(x + w - 9, top + 6, 5, 4, '#d9dde6', op(0.7)) : '');
  return s + R(x, top, 1.6, z, e, op(0.8)) + R(x + w - 1.6, top, 1.6, z, e, op(0.45)) + R(x, y + h - 2, w, 2, '#0b0d12', op(0.55));
}
const crate = (x, y, w, h, z, [t, f, e]) => box(x, y, w, h, z, t, f, e) + L(`M${x + 1.6} ${y + h - z + 2}H${x + w - 1.6}V${y + h - 1.8}H${x + 1.6}ZM${x + 1.6} ${y + h - 1.8}L${x + w - 1.6} ${y + h - z + 2}`, e, 0.6, op(0.7)) + times(3, (i) => L(`M${x} ${y - z + (h * (i + 1)) / 4}H${x + w}`, '#000', 0.4, op(0.35)));
/** Loose goods in the yard: crates side by side, or a strapped load under a sheet. */
function goods(q, r) {
  const { x, y, w, h } = q;
  if (w > 20) { const k = w / 2; return crate(x, y, k, h, 10, choose(r, GOODS)) + crate(x + k, y, w - k, h, 12, choose(r, GOODS)); }
  if (r() < 0.4) return box(x, y, w, h, 11, '#35608a', '#234463', '#7fb4d0') + L(`M${x} ${y + h - 7}q${w / 4} 2 ${w / 2} 0t${w / 2} 0M${x + w * 0.34} ${y + h - 10}v9M${x + w * 0.7} ${y + h - 10}v9`, '#1a344d', 0.7) + L(`M${x + 2.4} ${y - 10}V${y + h - 1}M${x + w - 2.4} ${y - 10}V${y + h - 1}`, '#c9b88a', 0.7);
  const c = choose(r, GOODS); return crate(x, y, w, h, 11, c) + (w > 15 ? L(`M${x + 3} ${y - 8.6}h6M${x + 3} ${y - 7}h4`, '#dfe6f2', 0.7, op(0.6)) : '');
}
const bin = (x, y, w, h, z, [t, f, e]) => box(x, y, w, h, z, t, f, e) + R(x, y - z - 0.6, w, 2, e, op(0.6)) + L(`M${x + w / 2} ${y - z}v${h}`, '#000', 0.6, op(0.4)) + R(x + 2, y + h - z + 3.6, w - 4, 1.4, e, op(0.5)) + C(x + 2, y + h - 0.4, 1, '#0b0d12') + C(x + w - 2, y + h - 0.4, 1, '#0b0d12');
const cart = (x, y, w, h) => box(x, y, w, h, 7, '#6a5535', '#40331f', '#a88b58') + L(`M${x + 1.4} ${y + h - 5}h${w - 3}M${x + 1.4} ${y + h - 2.6}h${w - 3}`, '#1f1810', 0.7) + box(x + 3, y + 1, 8, 5, 6, '#8a6a3c', '#5c4627', '#b89c64').replaceAll(`y="${y + 1 - 6}"`, `y="${y - 11}"`) + R(x + 12.6, y - 10, 8, 6, '#3f7a55') + R(x + 12.6, y - 6, 8, 3.4, '#2b563b') + C(x + 4.6, y + h - 0.4, 1.9, '#12151b') + C(x + w - 4.6, y + h - 0.4, 1.9, '#12151b');
/** A cooking stall at the kerb: its counter is the cover, its awning stands on two posts. */
const foodStall = (x, y, w, h) => { const c = x + w / 2, a = y - 23; return R(x + 0.6, a + 3, 1.2, h + 19, '#8b98b0') + R(x + w - 1.8, a + 3, 1.2, h + 19, '#8b98b0') + box(x, y, w, h, 8, '#8a94a6', '#39424f', '#c9d2e0') + R(x + 2, y + h - 6, w - 4, 4.4, '#8a2436') + L(`M${x + 4} ${y + h - 3.8}h${w - 8}`, '#ffdf9a', 1, 'stroke-dasharray="1.6 1"')
  + E(x + 6, y - 5.4, 2.6, 1.2, '#2b323e') + E(x + 12, y - 5, 2.6, 1.2, '#2b323e') + L(`M${x + 6} ${y - 7}q-1.4 -2.6 0 -4.6t0 -4`, '#dfe6f2', 0.6, op(0.5)) + P(`M${x - 1} ${a}h${w + 2}l3 6h${-w - 8}Z`, '#c92a46') + times(4, (i) => P(`M${c - 13 + i * 7} ${a}h3.4l.8 6h-4.2Z`, '#ff8098')) + R(x - 4, a + 6, w + 8, 1.2, '#7a1a2c'); };
const bench = (x, y, w, h) => box(x, y, w, h, 6, '#7a5c3d', '#2a2119', '#b58b5a') + L(`M${x + 1} ${y - 6 + h / 2}h${w - 2}`, '#3a2b1e', 0.6) + R(x + 2, y + h - 4, w - 4, 3.4, '#12151b', op(0.7));
/** A market stall shut for the night: its shutter down, a sheet over the top. */
function stall(q, r) {
  const { x, y, w, h } = q, lit = !/^#3[0-9a-f]4|^#49/.test(q.fill ?? '#35414a'), c = lit ? q.fill : choose(r, ['#4a6a72', '#6a4a50', '#5f5a48']);
  return box(x, y, w, h, 13, c, '#2a313d', '#8b98b0') + L(times(w / 5, (i) => `M${x + 2.5 + i * 5} ${y - 13}v${h}`), '#000', 1.6, op(0.16)) + L(times(3, (i) => `M${x + 2} ${y + h - 9 + i * 2.6}h${w - 4}`), '#48536a', 0.8) + R(x, y + h - 1.6, w, 1.6, '#12151b') + P(`M${x - 1} ${y + h - 13}h${w + 2}l-.6 2.6h${-w - 0.8}Z`, '#000', op(0.28));
}
const table = (x, y, w, h, look, r) => {
  const [t, f, e] = look === 'docks' ? ['#4a5364', '#2c3342', '#8a94a6'] : ['#7a5c3d', '#3a2b1e', '#b58b5a'], low = box(x, y, w, h, 9, t, f, e), sx = x + w * 0.3;
  if (h > 12) return box(x, y, w, h, 12, t, f, e) + R(x + w / 2 - 3, y + h - 8, 6, 4, '#11151c') + C(x + w / 2, y + h - 6, 1.2, RED) + L(`M${x + 2} ${y - 9}h${w - 4}v${h - 5}h${4 - w}Z`, e, 0.5, op(0.5));
  return low + R(sx + 3, y - 7, 4, 2, '#1a1e26') + R(sx, y - 14.4, 10, 8, '#10141b') + R(sx + 0.8, y - 13.6, 8.4, 6.2, '#1f7f7c') + L(`M${sx + 2} ${y - 11.8}h4M${sx + 2} ${y - 10}h6`, CYAN, 0.6) + P(`M${x + w - 4.6} ${y - 6}l3 .4l-.5 3.4l-3 -.4Z`, '#ded8c8') + (r() < 0.5 ? C(x + 2, y - 5, 0.9, '#c6453f') : '');
};
/** Bamboo scaffolding: planks stacked at its foot (the cover), poles lashed above them, a green net over one bay. */
const scaffold = (x, y, w, h) => { const n = Math.max(2, Math.round(w / 13)), k = (w - 3) / n, b = y + h, t = b - 34; return box(x, y, w, h, 8, '#8a6d38', '#5a4522', '#c4a262') + L(`M${x + 1} ${b - 5.4}h${w - 2}M${x + 1} ${b - 2.8}h${w - 2}`, '#33260f', 0.7) + R(x + 1.5 + k, t + 3, k, 19, '#3f8a62', op(0.4))
  + L(times(n + 1, (i) => `M${x + 1.5 + i * k} ${b - 1}V${t}`) + `M${x - 1} ${t + 3}h${w + 2}M${x - 1} ${t + 14}h${w + 2}M${x + 1.5} ${t + 14}L${x + 1.5 + k} ${t + 3}`, '#b8944e', 1.3) + L(times(n + 1, (i) => `M${x + 0.4 + i * k} ${t + 3}h2.2M${x + 0.4 + i * k} ${t + 14}h2.2`), '#c6453f', 1); };
/** A stone planter with shrubs in it, and a bronze incense burner with its sticks lit. */
const planter = (x, y, w, h) => box(x, y, w, h, 7, '#6d7078', '#43464e', '#9a9da6') + R(x + 1.6, y - 5.6, w - 3.2, h - 2.4, '#1c1a16') + times(w / 6, (i) => { const c = x + 4 + i * 6, r = 3.4 + (i % 2); return C(c, y - 5 + h * 0.3, r, '#23523a') + C(c + 1, y - 6 + h * 0.3, r * 0.6, '#3f8a5c'); });
const burner = (x, y, w, h) => { const c = x + w / 2, b = y + h; return R(x + 1.4, b - 5, 2, 5, '#6a4a1c') + R(x + w - 3.4, b - 5, 2, 5, '#6a4a1c') + P(`M${x} ${b - 13}h${w}l-2 9h${4 - w}Z`, '#8a6428') + R(x, b - 13, 1.8, 6, '#d8b060') + E(c, b - 13, w / 2, 2.4, '#d8b060') + E(c, b - 13, w / 2 - 1.4, 1.5, '#2a1c10') + L(times(3, (i) => `M${c - 3 + i * 3} ${b - 13}v-6`), '#c6453f', 0.7) + times(3, (i) => C(c - 3 + i * 3, b - 19, 0.7, LAMP)) + L(`M${c} ${b - 20}q-3 -4 0 -8t0 -8`, '#dfe6f2', 0.8, op(0.4)); };
const cot = (x, y, w, h) => box(x, y, w, h, 5, '#d8d2c0', '#39424f', '#f2ede0') + RR(x + 0.8, y - 4.2, 3, h - 1.6, 0.8, '#f6f2e8') + R(x + 4.6, y - 5, w - 4.6, h, '#4f8fa0') + R(x + 4.6, y + h - 5, w - 4.6, 3, '#35626f') + R(x + 4.6, y - 5, 1, h, '#8fc3d0');

/** A car waiting to be shipped: the cover is its own length and depth, a white sheet of numbers on its door. */
const SHIPPED = [['#2f62a8', '#1f3f70', '#7fb4f0'], ['#9a3040', '#5c222c', '#d9707c'], ['#8a94a6', '#59616f', '#d6deea']];
const parked = (x, y, w, h, fill, kind, ring) => car(x - 1, y + h, SHIPPED[PARKED.indexOf(fill)], { kind, ring }) + R(x + 20.4, y + h - 9, 4, 3.4, '#f6f2e8') + L(`M${x + 21.2} ${y + h - 7.8}h2.4M${x + 21.2} ${y + h - 6.7}h1.6`, '#59616f', 0.5);
/** A bundle of steel pipe on timbers, strapped: lengths along the top, open ends at the right. */
const pipes = (x, y, w, h) => { const b = y + h, z = 11, n = 4, k = (z - 2) / 2; return box(x, y, w, h, z, '#7c8592', '#4b525e', '#b4bcc8') + times(n, (i) => R(x, y - z + 1 + (i * h) / n, w, 0.7, '#c4cad3', op(0.7)) + R(x, y - z + (i + 0.8) * (h / n), w, 0.6, '#2b323e')) + R(x, b - z + k, w, 0.8, '#23272f') + R(x, b - z + 1.4, w, 0.8, '#aab3c4') + R(x, b - z + k + 1.6, w, 0.8, '#aab3c4')
  + times(2, (i) => C(x + w - 2, b - z + 2.4 + i * k, 1.7, '#0b0d12') + L(`M${x + w - 3.6} ${b - z + 2.4 + i * k}a1.6 1.6 0 0 1 3.2 0`, '#c4cad3', 0.6)) + [0.2, 0.76].map((f) => R(x + w * f, y - z, 1.6, h + z - 2, '#d8a02c') + R(x + w * f - 2, b - 2, 6, 2, '#6a4a2c')).join(''); };
const PAINT = { '#f2d541': ['#d8a92c', '#8a6a1a', '#ffd86a'], '#ff3d5f': ['#8c3440', '#5c222c', '#c9707c'] };

/** Bars of light standing in for a sign's words: the city's languages are many (as ui/siteprops.js glyphs). */
const glyphs = (x, y, w, h, c, r) => { let s = ''; const rows = Math.max(1, Math.floor(h / 4)); for (let j = 0; j < rows; j++) { const b = y + 1.2 + (j * (h - 1.6)) / rows; for (let u = x + 1.4; u < x + w - 3;) { const k = Math.min(1.6 + r() * 3.4, x + w - 1.4 - u); s += R(u, b, k, Math.min(1.8, (h - 1.6) / rows - 0.7), c); u += k + 1; } } return s; };
/** Characters down a tall sign. */
const strokes = (x, y, h, c) => L(times(h / 12, (i) => [`M${x - 2.5} ${y + 2 + i * 12}h5M${x} ${y + 0.6 + i * 12}v8M${x - 2.5} ${y + 6 + i * 12}h5`, `M${x - 2.5} ${y + 1 + i * 12}h5v7h-5ZM${x - 2.5} ${y + 4.4 + i * 12}h5`, `M${x - 2.5} ${y + 2 + i * 12}l5 6M${x + 2.5} ${y + 2 + i * 12}l-5 6M${x} ${y + 1 + i * 12}v3`][i % 3]), c, 1);

// ---- a block's front
const pane = (x, y, w, h, on) => R(x - 0.7, y - 0.7, w + 1.4, h + 1.4, '#0c0f15') + R(x, y, w, h, on ?? '#1b2533') + (on ? R(x, y + h * 0.55, w, h * 0.45, '#000', op(0.18)) + R(x + w * 0.45, y, 0.6, h, '#0c0f15') : P(`M${x} ${y + h}L${x + w * 0.6} ${y}h1.4L${x + 1.4} ${y + h}Z`, '#5b7590', op(0.35))) + R(x - 1, y + h + 0.6, w + 2, 1, '#5a6070');
const LIT = { '#f2d541': '#f2c85a', '#3de8d8': '#5fd8cc', '#ff3d5f': '#f2a65a' }; // the flat map's window tones, as rooms with a lamp on
const SHOPS = {
  noodles: { w: 36, light: WARM, draw: (x, b, w) => R(x + 2, b - 14, w - 4, 14, WARM) + R(x + 2, b - 14, w - 4, 14, '#7a3b10', op(0.25)) + R(x + 4, b - 6, w - 14, 6, '#5a3318') + times(3, (i) => C(x + 8 + i * 6, b - 9, 1.7, '#2a1a14') + R(x + 6.4 + i * 6, b - 7.6, 3.2, 3, '#2a1a14')) + R(x + w - 9, b - 12, 6, 12, '#3a2415') + P(`M${x} ${b - 18}h${w}l2 5.4h${-w - 4}Z`, '#b8323f') + times((w - 4) / 8, (i) => P(`M${x + 3 + i * 8} ${b - 18}h4l.6 5.4h-4.6Z`, '#f0e3cc', op(0.85))) },
  chemist: { w: 30, light: CYAN, draw: (x, b, w) => R(x + 2, b - 15, w - 4, 15, '#1c5a5a') + R(x + 2, b - 15, w - 4, 15, '#3de8d8', op(0.3)) + times((w - 8) / 4.8, (i) => R(x + 4 + i * 4.8, b - 12, 3, 4, ['#ff6d8a', '#f2c85a', '#dff7ff'][i % 3]) + R(x + 4 + i * 4.8, b - 6, 3, 4, ['#dff7ff', '#ff6d8a', '#f2c85a'][i % 3])) + R(x + 1, b - 18, w - 2, 3.4, '#0b0d12') + L(`M${x + 4} ${b - 16.3}h${w - 8}`, CYAN, 1.5, 'stroke-dasharray="3 1.4 1.6 1.4"') },
  shutter: { w: 22, draw: (x, b, w, r) => R(x + 2, b - 14, w - 4, 14, '#2a313d') + L(times(4, (i) => `M${x + 2} ${b - 11 + i * 3}h${w - 4}`), '#48536a', 0.7) + (r() < 0.6 ? P(`M${x + 5} ${b - 2}l4 -7l3 5l4 -6l4 8`, '#a8506a', op(0.6)) : '') },
  door: { w: 15, draw: (x, b, w) => R(x + 2, b - 14, w - 4, 14, '#2a313d') + R(x + 3.4, b - 12.6, w - 6.8, 12.6, '#3a4557') + C(x + w - 5, b - 6, 0.7, '#f2c85a') + R(x + 2, b - 17.6, w - 4, 2, '#3de8d8') },
};
/** A block nobody goes into: its roof with a low wall round it, and a front with windows (the flat map's own rows) over shops. `extra`: what stands on the roof. */
function block(q, z, rows, K, r, light, extra) {
  const { x, y, w, h } = q, b = y + h, top = b - z, brick = K.wall; let s = R(x, y - z, w, h, '#1a202b') + L(times((w - 8) / 15, (i) => `M${x + 12 + i * 15} ${y - z + 3}V${top - 3}`), '#242b38', 0.7) + E(x + w * 0.6, top - 16, 12, 2.6, '#202a38') + R(x + w - 22, top - 13, 15, 3, '#39424f') + R(x + w - 22, top - 13, 3, 11, '#39424f') + L(`M${x + 1.4} ${y - z + 1.4}H${x + w - 1.4}V${top - 1.4}H${x + 1.4}Z`, brick[2], 1.6) + R(x, top, w, z, brick[1]) + R(x, top, w, 1.4, brick[2]) + R(x + w - 5, top + 1.4, 5, z - 1.4, '#000', op(0.16));
  s += P(times((w * (z - 18)) / 30, () => `M${x + 1 + r() * (w - 6)} ${top + 3 + r() * (z - 22)}h3.6v1.2h-3.6Z`), brick[0], op(0.4));
  rows.forEach((s0, j) => { for (let i = 0; i < s0.n; i++) s += pane(s0.x + i * s0.step, top + 4 + j * TALL.floor, 6, 6.4, LIT[s0.tones[i % s0.tones.length]]); });
  for (let i = 0; i < 2; i++) { const ax = x + 10 + r() * (w - 24), ay = top + 5 + Math.floor(r() * rows.length) * TALL.floor; s += R(ax, ay, 7, 5, '#8a94a6') + R(ax, ay + 3.6, 7, 1.4, '#59616f') + C(ax + 2.8, ay + 2.2, 1.6, '#2b323e'); }
  return s + shops(q, r, light) + extra;
}
/** The shops along the foot of a block. */
function shops(q, r, light) {
  const { x, y, w, h } = q, b = y + h; let s = R(x, b - TALL.shop - 1, w, TALL.shop + 1, '#1d1b22');
  const kinds = r() < 0.5 ? ['noodles', 'shutter', 'door', 'chemist'] : ['chemist', 'door', 'shutter', 'noodles'], row = []; let used = 0;
  for (const k of [...kinds, 'shutter', 'door']) if (used + SHOPS[k].w <= w - 2) { row.push(k); used += SHOPS[k].w; }
  let u = x + 1; const gap = (w - 2 - used) / Math.max(1, row.length); for (const k of row) { const d = SHOPS[k]; s += d.draw(u, b, d.w, r); if (d.light) light(u + d.w / 2, b + 9, d.w * 0.8, 12, d.light, 0.5); u += d.w + gap; }
  return s;
}
/** A high-rise in a block's place (city `towers`): it goes up past the top of the picture. */
const RISE = 162;
function highrise(q, r, light) {
  const { x, y, w, h } = q, b = y + h, c = r() < 0.5 ? ['#ff8098', '#5a1226', '#ff3d5f'] : [CYAN, '#0f3b40', '#3de8d8']; light(x + w - 8, b + 12, 20, 9, c[2], 0.5);
  return tower(x, b - RISE, w, RISE - TALL.shop, r) + shops(q, r, light) + R(x - 2, b - TALL.shop - 3, w + 4, 2.4, '#59616f') + R(x - 2, b - TALL.shop - 3, w + 4, 0.8, '#98a4b8') + tallSign(x + w - 13, b - 76, 48, c[0], c[1]);
}
const tank = (x, b, r0) => E(x, b, r0 + 2, 3, '#0c1018') + R(x - r0, b - 14, r0 * 2, 14, '#6d5a3a') + R(x - r0, b - 14, r0 * 0.6, 14, '#93794c') + E(x, b, r0, 2.8, '#6d5a3a') + E(x, b - 14, r0, 3.2, '#a88b58') + L(`M${x - r0} ${b - 9}h${r0 * 2}M${x - r0} ${b - 4}h${r0 * 2}`, '#3f331f', 0.7);
const dish = (x, b) => R(x - 0.6, b - 5, 1.2, 5, '#59616f') + E(x, b - 8, 4.4, 3.8, '#59616f') + E(x + 0.8, b - 8.4, 3.2, 2.9, '#8a94a6') + L(`M${x} ${b - 8}l4 -3`, '#c4cad3', 0.6) + C(x + 4, b - 11, 0.8, RED);
const mast = (x, b) => L(`M${x} ${b}v-20M${x - 3} ${b - 16}h6M${x - 2} ${b - 12}h4`, '#8b98b0', 0.7) + C(x, b - 20.4, 0.9, RED);

/** The overwatch's body goes here (ui/fightbodies.js), their feet at (x, feet): it draws them 5 lower than a body on the ground. */
export const perchHere = (x, feet) => `<g class="tm-perch" transform="translate(${x} ${feet - FEET - 5})"></g>`;

export function tiltStreet(site, { mood = 'plain', district = site.look, city: around = 'low' } = {}) {
  const look = site.look, D = DISTRICTS[look], city = D?.low ? 'low' : around, // the Silt: no towers out on the flats
     K = D?.K ?? LOOK[look], id = Object.values(site.parts ?? {}).join('-') + (D?.dress && site.dress ? `-${site.dress}` : ''), r = hashRng('street', look, id), H = siteHeight(site), T = TALL;
  const all = [], pools = [], solid = rects(site), of = (...cls) => solid.filter((q) => cls.includes(q.cls)), lines = site.shapes.filter((s) => s.t === 'line' || s.t === 'poly'), props = site.props ?? [];
  /** A sign at the foot of a building hangs on its near wall. */
  const onWall = (q, s) => (D ? within(q, s.x, s.y, 4) && Math.abs(q.y + q.h - s.y) < 16 : within(q, s.x, s.y) && q.y + q.h - s.y < 16);
  const seedAt = (q, k) => hashRng('street', look, k, q.x, q.y);
  let n = 0, perch = null;
  /** Stands a thing on its footprint. up: how far it rises above z. low: the lowest it is drawn, for what hangs in the air. shade: the height its shadow is cast from. */
  const put = (kind, q, z, svg, { up = 0, fades = z + up > 12, through = false, shade = z, low, cover = false } = {}) => { all.push({ id: `${kind}${n++}`, kind, x: q.x, y: q.y, w: q.w, h: q.h, z, base: q.y + q.h, top: q.y - z - up, fades, through, flat: false, shade, svg, ...(low == null ? {} : { low }), ...(z > 20 ? { soon: 3 } : {}), ...(cover ? { cover: true } : {}) }); };
  const light = (x, y, rx, ry, c, o) => pools.push([x, y, rx, ry, c, o]);
  const water = D ? null : of('sp-water')[0], edge = water ? water.x : 560, blocks = of('sp-block'), houses = of('sp-building', 'sp-tower'), rooms = of('sp-room'), steps = site.shapes.filter((s) => s.cls === 'sp-step');
  const legs = [site.paths.in, site.paths.inside, site.paths.target].flatMap((p) => p.slice(1).map((b, i) => { const a = p[i]; return { x: Math.min(a[0], b[0]), y: Math.min(a[1], b[1]), w: Math.abs(a[0] - b[0]), h: Math.abs(a[1] - b[1]) }; }));

  // ---- the ground, out past the edge of the map, and what is beyond it
  const road = of('sp-road')[0], kerb = road?.y ?? 212, all0 = { x: -198, y: 2, w: edge + 198, h: kerb - 2 };
  let g = R(-200, -200, 760, 720, '#05070a') + R(all0.x, all0.y, all0.w, all0.h, K.floor) + P(tiles(all0, K.cell, 0, () => r() < 0.17), K.alt[0]) + P(tiles(all0, K.cell, 0, () => r() < 0.17), K.alt[1]) + L(grid(all0, K.cell), K.line, 0.6);
  g += city !== 'low' ? beyond(city, look, look === 'docks' ? edge : 560, 2, hashRng('city', look, city, id)) : look === 'docks' ? skyline(edge, r) : D ? D.behind(r) : backStreet(r);
  if (city !== 'low' && look === 'docks') g += R(edge, -200, 300, 204, '#080d18') + R(edge, -12, 300, 16, '#1c2c4c', op(0.4)) + P(times(14, () => `M${edge + r() * 90} ${-14 - r() * 12}h1.4v1h-1.4Z`), '#f2c85a', op(0.5));
  g += sky(city, look, look === 'docks' ? edge : 560, hashRng('sky', look, id));
  for (const q of of('sp-yard')) {
    if (q.h < 20) { g += R(q.x, q.y, q.w, q.h, '#1b1f27') + L(`M${q.x + 1} ${q.y + 1}h${q.w - 2}v${q.h - 2}h${2 - q.w}Z`, '#d8a92c', 1, op(0.6)) + L(times(q.w / 10, (i) => `M${q.x + 6 + i * 10} ${q.y + q.h - 3}l6 ${6 - q.h}`), '#d8a92c', 0.8, op(0.22)); continue; } // a bay painted on the road
    let d = ['', '', '']; for (let j = 0; j < Math.floor(q.h / 3); j++) for (let x = q.x + (j % 2) * 2.5; x < q.x + q.w - 4; x += 5) if (r() < 0.6) d[Math.floor(r() * 3)] += `M${x + 0.4} ${q.y + 1.6 + j * 3}a2.1 1.1 0 0 1 4.2 0a2.1 1.1 0 0 1 -4.2 0Z`;
    g += R(q.x, q.y, q.w, q.h, '#2c2a26') + d.map((p, i) => P(p, ['#36332d', '#312e2a', '#3a362f'][i])).join('') + L(`M${q.x} ${q.y + q.h}h${q.w}`, '#55503f', 1);
  }
  const lie = D?.ground({ site, of, r, light }) ?? '', within0 = lie.within ?? ''; // within: what lies on a building's own floor
  g += lie.under ?? lie;
  for (const q of of('sp-alley')) {
    const flight = steps.find((s) => within(q, s.x, s.y, 2)), rails = lines.filter((s) => s.t === 'line' && s.cls === 'sp-fence' && within(q, s.x1, s.y1, 1));
    g += R(q.x, q.y, q.w, q.h, '#171a21');
    if (flight) g += times((q.h - 2) / 6, (i) => R(q.x + 1, q.y + 2 + i * 6, q.w - 2, 3.6, '#3a404d') + R(q.x + 1, q.y + 2 + i * 6, q.w - 2, 0.7, '#5d6678') + R(q.x + 1, q.y + 5.6 + i * 6, q.w - 2, 2.4, '#12151b')) + R(q.x - 1, q.y, 1.6, q.h, '#2c313c') + R(q.x + q.w - 0.6, q.y, 1.6, q.h, '#2c313c');
    else if (rails.length) g += times(q.w / 7, (i) => R(q.x + 2 + i * 7, q.y + 2, 3, q.h - 4, '#2b2622')) + rails.map((s) => R(q.x, s.y1 - 0.8, q.w, 1.6, '#59616f') + R(q.x, s.y1 - 0.8, q.w, 0.6, '#aab3c4')).join('');
    else g += L(times(q.h / 9, (i) => `M${q.x} ${q.y + 6 + i * 9}h${q.w}`), '#20242d', 0.7) + R(q.x + q.w / 2 - 1, q.y, 2, q.h, '#0c0e13') + R(q.x, q.y, 1, q.h, '#2c313c') + R(q.x + q.w - 1, q.y, 1, q.h, '#2c313c');
  }
  if (look === 'docks') g += L('M98 212C100 170 96 140 130 118S190 96 222 96M106 212C108 176 106 146 136 126S190 104 222 104', '#101216', 2.2, op(0.5)) + L('M88 98V146M122 98V146M236 118H288', '#d8a92c', 1, 'stroke-dasharray="6 3" opacity=".28"') + E(112, 178, 13, 3.4, '#14181f') + E(200, 132, 17, 4, '#14181f') + E(98, 112, 9, 2.6, '#0f1217');
  else if (!D) g += E(196, 122, 15, 3, '#1c232d') + E(82, 136, 12, 2.6, '#1a2028');
  if (road) { // the kerb, the road and its line
    const w = edge + 200; g += R(-200, kerb, w, 3.2, '#59606f') + R(-200, kerb, w, 0.8, '#8f98aa') + R(-200, kerb + 3.2, w, 300, '#14171d') + P(times(110, () => `M${-190 + r() * (w - 20)} ${kerb + 5 + r() * 70}h${1 + r() * 3}v.5h-3Z`), '#232833');
    for (const s of lines.filter((q) => q.cls === 'sp-road__line')) g += P(times((w - 12) / 22, (i) => `M${-190 + i * 22} ${s.y1 + 2}h11v1.4h-11Z`), '#a8a182', op(0.6));
    g += E(120, kerb + 26, 24, 3, '#1b2531') + E(214, kerb + 10, 17, 2.4, '#1b2531') + E(270, kerb + 24, 20, 2.6, '#1b2531') + E(24, kerb + 9, 14, 2, '#1b2531') + E(140, kerb + 10, 4.4, 1.8, '#0c0e13') + L(`M136.6 ${kerb + 10}h6.8M137.6 ${kerb + 9}h4.8M137.6 ${kerb + 11}h4.8`, '#3a404d', 0.5);
  }
  if (water) {
    g += R(edge, -40, 300, 560, '#0c1a2a') + [0, 1, 2].map((k) => P(times(46, () => `M${edge + 5 + r() * 90} ${-34 + r() * 330}h${3 + r() * 9}v.6h-6Z`), ['#1d3a55', '#2a5474', '#16304a'][k])).join('') + P(times(12, () => `M${edge + 8 + r() * 36} ${6 + r() * 220}h${2 + r() * 6}v.7h-4Z`), RED, op(0.35));
    for (const q of of('sp-jetty')) g += R(q.x, q.y + 2, q.w, q.h, '#0b0d12', op(0.6)) + R(q.x, q.y, q.w, q.h, '#5a4630') + L(times(q.w / 4, (i) => `M${q.x + 4 + i * 4} ${q.y}v${q.h}`), '#2c2116', 0.7) + R(q.x, q.y, q.w, 0.8, '#8a6d48') + C(q.x + q.w - 2, q.y + 1, 1.2, '#2c2116') + C(q.x + q.w - 2, q.y + q.h - 1, 1.2, '#2c2116');
    g += R(edge - 5, 2, 6, 500, '#4b515d') + R(edge - 5, 2, 0.9, 500, '#8a94a6') + R(edge + 1, 2, 3, 500, '#05080d') + times(12, (i) => R(edge - 4.4, 8 + i * 28, 5, 5, '#d8a92c', op(0.75)) + E(edge + 2.6, 22 + i * 28, 2, 3.4, '#07090d')) + boat(edge + 7, 86);
    for (const s of lines.filter((q) => q.cls === 'sp-cable')) g += L(`M${s.x1} ${s.y1}C${s.x1 + 12} ${s.y1 + 1} ${s.x1 + 10} ${s.y2} ${s.x2} ${s.y2}`, '#07090d', 3) + L(`M${s.x1} ${s.y1 - 0.6}C${s.x1 + 12} ${s.y1} ${s.x1 + 10} ${s.y2 - 0.6} ${s.x2} ${s.y2 - 0.6}`, '#3de8d8', 0.6, 'stroke-dasharray="5 4" opacity=".7"');
  }

  // ---- the place the job goes into: no roof, the far wall whole, the rest cut to the waist, open where the door is
  for (const q of houses) {
    const doors = of('sp-door').filter((d) => within(q, d.x + d.w / 2, d.y + d.h / 2, 4)).map((d) => { const cx = d.x + d.w / 2, cy = d.y + d.h / 2, flat = d.w > d.h; return { face: flat ? (cy < q.y + q.h / 2 ? 'n' : 's') : cx < q.x + q.w / 2 ? 'w' : 'e', at: flat ? cx : cy, len: flat ? d.w : d.h }; });
    if (D && !doors.length) for (const a of rooms.filter((p) => p.x >= q.x && p.x + p.w <= q.x + q.w && Math.abs(p.y - q.y - q.h) < 2)) doors.push({ face: 's', at: a.x + a.w / 2, len: a.w, plain: true }); // a room that runs on through its near wall
    const open = !doors.length, tin = site.parts?.target === 'container-409', [t, f, e] = tin ? BOXES.green : K.wall, r1 = seedAt(q, 'house'), Z = tin ? 22 : T.back; // no door: a shelter, open in front
    if (tin) g += R(q.x, q.y, q.w, q.h, '#3a3226') + L(times(q.w / 6, (i) => `M${q.x + 3 + i * 6} ${q.y}v${q.h}`), '#251f17', 0.6);
    else if (open) g += R(q.x, q.y, q.w, q.h, '#2f3541') + L(grid(q, [9, 9]), '#262b35', 0.6) + L(`M${q.x} ${q.y + q.h - 1}h${q.w}`, '#d8a92c', 1.4, op(0.7));
    else g += R(q.x, q.y, q.w, q.h, K.inside[0]) + (look === 'docks' ? P(tiles(q, [12, 12], 0, (x, y) => (x + y - q.x - q.y) % 24 === 0), K.inside[1]) : look === 'heights' ? L(grid(q, [14, 14]), '#22313a', 0.6) : L(times(q.h / 6, (i) => `M${q.x} ${q.y + 6 + i * 6}h${q.w}M${q.x + 10 + r1() * (q.w - 20)} ${q.y + i * 6}v6`), '#33281f', 0.5));
    for (const a of rooms.filter((p) => overlap(p, q) && !open)) g += R(a.x, a.y, a.w, a.h, D ? K.room[0] : look === 'docks' ? '#3a2a30' : '#5a2530', op(0.75)) + L(`M${a.x + 2} ${a.y + 2}h${a.w - 4}v${a.h - 4}h${4 - a.w}Z`, D ? K.room[1] : '#a5525f', 0.7, op(0.8));
    light(q.x + q.w / 2, q.y + q.h * 0.6, q.w * 0.55, q.h * 0.5, tin ? RED : '#ffd48a', 0.4);
    lengths(q.x, q.x + q.w).forEach(([a, b], i) => { // the far wall
      const w = b - a, y = q.y; let s = R(a, y + 2.6 - Z, w, Z, open ? '#39465c' : K.back[0], open ? op(0.75) : '') + R(a, y - Z, w, 2.6, t) + R(a, y + 2.6 - Z, w, 0.8, e) + R(a, y + 1, w, 1.6, '#000', op(0.35));
      if (tin) s = R(a, y + 2.6 - Z, w, Z, f) + R(a, y - Z, w, 2.6, t) + R(a, y + 2.6 - Z, w, 0.8, e) + L(times(w / 3, (k) => `M${a + 2 + k * 3} ${y + 4 - Z}V${y + 1}`), '#000', 0.9, op(0.3));
      else if (open) s += R(a + 2, y + 6 - Z, w - 4, 14, choose(r1, ['#1c5a5a', '#5a2a3c', '#4d4426'])) + glyphs(a + 4, y + 8 - Z, w - 8, 9, choose(r1, [CYAN, '#ff8098', '#f2c85a']), r1);
      else if (look === 'docks') s += L(times(w / 4, (k) => `M${a + 2 + k * 4} ${y + 4 - Z}V${y + 1}`), K.back[1], 0.7) + (i % 2 ? R(a + 3, y + 7 - Z, w - 7, 11, '#23272f') + times(6, (k) => R(a + 4.4 + (k % 3) * 5, y + 8.4 - Z + Math.floor(k / 3) * 4.6, 3.4, 3.4, ['#d9dde6', '#e0b23e', '#c9707c'][Math.floor(r1() * 3)])) : R(a + 3, y + 7 - Z, w - 7, 9, '#0c0f15') + R(a + 4, y + 8 - Z, w - 9, 7, '#f2c85a', op(0.75)) + R(a + w / 2 - 0.6, y + 8 - Z, 0.8, 7, '#0c0f15'));
      else if (D) s += rooms.some((p) => p.y < q.y - 4 && p.x < b - 2 && a < p.x + p.w - 2 && Math.abs(p.y + p.h - q.y) < 2) ? R(a + 1.6, y + 5 - Z, w - 3.2, Z - 5, '#0f2a34') + L(`M${a + 1.6} ${y + 1}V${y + 5 - Z}H${b - 1.6}V${y + 1}`, '#5ff5e6', 1.2) : D.wall(site, a, y, w, Z, i, r1); // or the way through to the next building
      else s += P(times(w / 3, () => `M${a + 1 + r1() * (w - 6)} ${y + 5 - Z + r1() * (Z - 8)}h3.6v1.2h-3.6Z`), K.back[1], op(0.4)) + (i % 2 ? R(a + 4, y + 8 - Z, w - 9, 8, '#3a2f2c') + R(a + 5, y + 9 - Z, w - 11, 6, '#8a3a48') : pane(a + 5, y + 7 - Z, w - 11, 9.4, r1() < 0.3 ? '#f2c85a' : null));
      put('wall', { x: a, y, w, h: 2.6 }, Z - 2.6, s, { up: 2.6 });
    });
    const cut = (lo, hi, face) => { const out = []; let at = lo; for (const d of doors.filter((k) => k.face === face).sort((a, b) => a.at - b.at)) { if (d.at - d.len / 2 > at) out.push([at, d.at - d.len / 2]); at = d.at + d.len / 2; } if (at < hi) out.push([at, hi]); return out; };
    if (open) for (const x of [q.x, q.x + q.w - 2]) put('post', { x, y: q.y + q.h - 3, w: 2, h: 2 }, 25, box(x, q.y + q.h - 3, 2, 2, 25, '#8b98b0', '#59616f', '#c4cad3'), { fades: false, through: true, shade: 8 });
    else {
      const b = q.y + q.h, own = of('sp-sign').filter((s) => onWall(q, s));
      for (const [a0, c0] of cut(q.x, q.x + q.w, 's')) for (const [a, c] of lengths(a0, c0)) {
        const w = c - a; let s = box(a, b - 2.6, w, 2.6, T.wall, t, f, e) + (tin ? L(times(w / 3, (k) => `M${a + 2 + k * 3} ${b - T.wall + 1}V${b - 1}`), '#000', 0.9, op(0.3)) : look === 'docks' ? L(times(w / 4, (k) => `M${a + 2 + k * 4} ${b - T.wall + 1}V${b - 1}`), '#000', 0.6, op(0.25)) : look === 'heights' ? R(a, b - T.wall + 2, w, T.wall - 4, '#5fb8c4', op(0.4)) + R(a, b - 1.8, w, 0.8, '#5ff5e6') + R(a, b - T.wall, 0.8, T.wall, e) : P(times(w / 5, () => `M${a + 1 + r1() * (w - 5)} ${b - 9 + r1() * 7}h3.6v1.2h-3.6Z`), K.back[1], op(0.4)));
        if (tin && c === q.x + q.w) s += `<text x="${q.x + q.w - 21}" y="${b - 2.4}" class="tm-name tm-name--big" fill="#dff7ff">409</text>`;
        for (const g0 of own.filter((k) => k.x + k.w / 2 >= a && k.x + k.w / 2 < c)) { const sx = Math.max(a, Math.min(c - g0.w, g0.x)); s += R(sx - 0.8, b - 9.4, g0.w + 1.6, 6.4, '#0b0d12') + glyphs(sx, b - 8.6, g0.w, 5, g0.fill, r1); light(sx + g0.w / 2, b + 4, 16, 7, g0.fill, 0.6); }
        put('wall', { x: a, y: b - 2.6, w, h: 2.6 }, T.wall, s, { fades: true });
      }
      for (const face of ['w', 'e']) { const x = face === 'w' ? q.x : q.x + q.w - 2.6; for (const [a, c] of cut(q.y, b, face)) put('wall', { x, y: a, w: 2.6, h: c - a }, T.wall, box(x, a, 2.6, c - a, T.wall, t, f, e)); }
      for (const d of doors) { // two lit posts, and a mat with arrows outside
        const dx = d.face === 'w' ? -1 : 1, x = d.face === 'w' ? q.x : q.x + q.w - 2.6, k = d.len / 2;
        if (d.face === 'w' || d.face === 'e') { for (const v of [-k - 1, k - 1]) put('door', { x: x - 0.4, y: d.at + v, w: 3.4, h: 2 }, 16, box(x - 0.4, d.at + v, 3.4, 2, 16, RED, f, e), { fades: false, through: true, shade: 0 }); g += R(x, d.at - k, 2.6, d.len, RED, op(0.6)) + mat(x + (dx < 0 ? 0 : 2.6), d.at, k, dx, RED); } else if (!d.plain) g += R(d.at - k, d.face === 'n' ? q.y : b - 2.6, d.len, 2.6, RED, op(0.6));
        if (d.face === 'w' || d.face === 'e' || !D) light(x + dx * 12, d.at, 18, 10, RED, 0.5); else if (!d.plain) light(d.at, d.face === 'n' ? q.y : b + 4, 14, 8, RED, 0.5);
      }
    }
  }
  g += within0;
  // ---- the blocks nobody goes into, what is on their roofs, and the overwatch where the roof is their perch
  const P0 = site.points.perch, aloft = new Set(), up = (q) => T.shop + 4 + T.floor * Math.max(1, site.shapes.filter((s) => s.cls === 'sp-window' && s.t === 'row' && within(q, s.x, s.y)).length);
  for (const q of blocks) {
    const z = up(q), r1 = seedAt(q, 'block'), rows = site.shapes.filter((s) => s.cls === 'sp-window' && s.t === 'row' && within(q, s.x, s.y)), home = within(q, P0[0], P0[1]); let on = '';
    if (city === 'towers' && !home) { put('block', q, z, highrise(q, hashRng('rise', q.x, q.y), light), { up: RISE - z - q.h, fades: true, shade: 24 }); for (const p of props.filter((k) => k.kind === 'dish' && within(q, k.x, k.y))) aloft.add(p); continue; }
    if (city === 'towers') { const b = q.y + q.h - z - 24, r2 = hashRng('rise', q.x, q.y); on += tower(q.x + 6, b - 100, q.w - 12, 100, r2, { s: 0.9, lit: 0.22 }) + R(q.x + 6, b - 2, q.w - 12, 2, '#0b0d12', op(0.6)) + tallSign(q.x + q.w - 17, b - 52, 39, '#5fd8cc', '#0f3b40', 7); } // the shops' roof is the foot of a tower: the overwatch kneels at its edge
    else if (D) on = '';
    else if (city === 'roofs') on += roofVillage(q.x, q.y - z, q.w, q.h, hashRng('roof', q.x, q.y), home ? [P0[0] - 18, P0[0] + 18] : null);
    else {
    on += box(q.x + 8, q.y + 14 - z, 16, 12, 7, '#4b5262', '#2f3541', '#7d8799') + C(q.x + 16, q.y + 13 - z, 3.4, '#1d222b') + mast(q.x + 32, q.y + q.h - z - 14) + (q.w < 86 ? box(q.x + q.w - 28, q.y + 16 - z, 14, 12, 13, '#5d4a44', '#3a2e2b', '#93796d') + R(q.x + q.w - 24, q.y + 18 - z, 6, 10, '#241c1a') : '');
    for (const s of site.shapes.filter((k) => k.cls === 'sp-tank' && within(q, k.cx, k.cy))) on += tank(s.cx, s.cy + 4 - z, s.r + 1);
    for (const p of props.filter((k) => k.kind === 'dish' && within(q, k.x, k.y))) { aloft.add(p); on += dish(p.x + 4, p.y + 9 - z); }
    }
    if (city !== 'low') for (const p of props.filter((k) => k.kind === 'dish' && within(q, k.x, k.y))) aloft.add(p);
    if (home) { const feet = q.y + q.h - z - 3; perch = [P0[0], feet - FEET]; on += perchHere(P0[0], feet) + R(P0[0] - 16, q.y + q.h - z - 3, 32, 4.4, K.wall[1]) + R(P0[0] - 16, q.y + q.h - z - 3, 32, 1.2, K.wall[2]); } // they kneel at the low wall over the street
    put('block', q, z, D?.block ? D.block(q, z, r1) + on : block(q, z, rows, K, r1, light, on), { fades: true, shade: 24 });
  }
  // ---- the gantry crane: the plan's three lines are its beam and its two legs
  const beam = lines.filter((s) => s.cls === 'sp-perch' && s.y1 === s.y2)[0];
  if (beam) {
    const y = beam.y1, top = y - T.crane, x1 = beam.x1 - 8, x2 = beam.x2 + 8; perch = [P0[0], top - FEET];
    for (const s of lines.filter((k) => k.cls === 'sp-perch' && k.x1 === k.x2)) { const b = Math.max(s.y1, s.y2), x = s.x1; put('crane', { x: x - 4, y: b - 3, w: 8, h: 3 }, T.crane, P(`M${x - 4} ${b}L${x - 1.6} ${top + 6}h3.2L${x + 4} ${b}h-2.6L${x} ${top + 24}L${x - 1.4} ${b}Z`, '#c08a22') + L(`M${x - 2.4} ${b - 14}h4.8M${x - 1.8} ${b - 28}h3.6`, '#e8bd55', 1.2) + R(x - 5, b - 3, 10, 3, '#3a2c10'), { fades: false, through: true, shade: 14 }); }
    put('beam', { x: x1, y: y - 4, w: x2 - x1, h: 8 }, T.crane - 6, R(x1, top, x2 - x1, 8, '#d8a02c') + R(x1, top, x2 - x1, 1.4, '#ffd77a') + R(x1, top + 7, x2 - x1, 2, '#7d5a16') + L(`M${x1 + 4} ${top + 7}${times((x2 - x1 - 8) / 16, () => 'l8 -5l8 5')}`, '#7d5a16', 0.9)
      + R(x2 - 24, top + 8, 13, 10, '#39465c') + R(x2 - 22.6, top + 9.4, 8, 5.4, '#9fd4ee', op(0.7)) + L(`M${x2 - 30} ${top + 9}v20M${x2 - 27} ${top + 9}v20`, '#8a94a6', 0.5) + R(x2 - 33, top + 29, 9, 3, '#d8a02c') + L(`M${x2 - 28.5} ${top + 32}v2q-3 1 -2 3.4t4 .4`, '#dfe6f2', 1.1) + C(x1 + 3, top - 1, 1.2, RED) + C(x2 - 3, top - 1, 1.2, RED)
      + perchHere(P0[0], top) + R(P0[0] - 14, top - 5, 28, 0.8, '#ffd77a') + times(4, (i) => R(P0[0] - 14 + i * 9, top - 5, 0.9, 5, '#d8a02c')), { up: 40, fades: false, through: true, shade: 0, low: top + 38 });
  }
  const extra = D?.stand({ site, of, lines, put, light, perchHere, FEET, houses, g: (s) => { g += s; } }), raise = extra?.raise ?? {};
  if (extra?.perch) perch = extra.perch;
  // ---- fences: see-through, with a post at each side of the gap that is the way in
  for (const s of lines.filter((k) => k.t === 'poly' && k.cls === 'sp-fence')) for (let i = 1; i < s.points.length; i++) {
    const [ax, y] = s.points[i - 1], x1 = Math.max(ax, 0), x2 = Math.min(s.points[i][0], edge - 5), z = T.fence; let d = ''; for (let x = x1 - z; x < x2; x += 4) { const a = Math.max(x, x1), b = Math.min(x + z, x2); if (b > a) d += `M${a} ${y - (a - x)}L${b} ${y - (b - x)}M${a} ${y - z + (a - x)}L${b} ${y - z + (b - x)}`; }
    put('fence', { x: x1, y: y - 0.6, w: x2 - x1, h: 0.6 }, z, D?.fence ? D.fence(x1, x2, y) : L(d, '#7f8ba0', 0.35, op(0.6)) + R(x1, y - z, x2 - x1, 1, '#98a4b8') + R(x1, y - 1.4, x2 - x1, 1.4, '#59616f') + times((x2 - x1) / 22 + 1, (k) => R(Math.min(x1 + k * 22, x2 - 1.4), y - z - 2, 1.4, z + 2, '#7d8797')), { fades: false, through: true, shade: 0 });
    for (const x of [x1, x2]) if (x > 12 && x < edge - 12) { put('gatepost', { x: x - 1.6, y: y - 2, w: 3.2, h: 3 }, 24, box(x - 1.6, y - 2, 3.2, 3, 23, '#d8a02c', '#a87a1e', '#ffd77a') + C(x, y - 27, 1.6, RED) + C(x, y - 27, 3.6, RED, op(0.2)), { fades: false, through: true, shade: 10 }); light(x, y + 3, 13, 6, RED, 0.4); }
  }

  // ---- cover, each piece as the rules have it
  const nos = new Set([409]), number = (r1) => { let v; do v = 100 + Math.floor(r1() * 900); while (nos.has(v)); nos.add(v); return v; };
  for (const q of solid.filter((k) => COVER.has(k.cls))) {
    const { x, y, w, h } = q, r1 = seedAt(q, 'cover'), as = (kind, z, svg, o = {}) => { const tech = TECH[kind] && techAt(look, id, q); put(kind, q, z, tech ? TECH[kind](x, y, w, h, z, seedAt(q, 'tech'), q.fill) : svg, { ...o, ...(tech && kind === 'goods' && { up: 5 }), cover: true }); };
    const own = D?.cover(q, { site, r: r1, light, inside: houses.some((k) => within(k, x, y)) });
    if (own) put(own[0], q, own[1], own[2], { ...own[3], cover: true }); // its own pieces are never swapped for ui/tiltTech.js's
    else if (q.cls === 'sp-stall') as('stall', 13, stall(q, r1), { fades: true });
    else if (q.cls === 'sp-desk') as('table', h > 12 ? 12 : 9, table(x, y, w, h, look, r1), { up: h > 12 ? 0 : 6, fades: true });
    else if (q.cls === 'sp-cot') as('cot', 5, cot(x, y, w, h));
    else if (q.cls === 'sp-planter') as('planter', 7, planter(x, y, w, h), { up: 4, fades: true });
    else if (q.fill === BAMBOO) as('scaffold', 8, scaffold(x, y, w, h), { up: 26 - h, fades: true });
    else if (q.fill === BURNER) as('burner', 13, burner(x, y, w, h), { up: 7, fades: true });
    else if (PARKED.includes(q.fill)) { const kind = choose(r1, CARS); as('parked', carHeight(kind), parked(x, y, w, h, q.fill, kind, r1() < 0.3 ? CYAN : null), { up: -h, fades: true }); }
    else if (q.fill === PIPE) as('pipes', 11, pipes(x, y, w, h), { fades: true });
    else if (q.cls !== 'sp-cover') as('crate', 11, crate(x, y, w, h, 11, GOODS[0]), { fades: true }); // not drawn yet: a crate on its footprint, so cover is never missing
    else if (look === 'docks') { if (Math.max(w, h) >= 27) as('container', T.box, container(x, y, w, h, T.box, TONE[q.fill] ?? 'grey', number(r1)), { shade: 22 }); else as('goods', w > 20 ? 12 : 11, goods(q, r1), { fades: true }); }
    else if (houses.some((k) => within(k, x, y))) as('bench', 6, bench(x, y, w, h));
    else if (w >= 20 && y >= 190) { as('foodStall', 8, foodStall(x, y, w, h), { up: 15, shade: 12 }); light(x + w / 2, y + h + 2, w * 1.3, 10, '#ff3d5f', 0.6); }
    else if (w >= 20) as('cart', 7, cart(x, y, w, h), { up: 4, fades: true });
    else if (w > 12 && r1() < 0.55) as('crate', 7, crate(x, y, w, h, 7, GOODS[2]) + crate(x + 2, y - 7, w * 0.6, h * 0.7, 5.6, GOODS[0]), { up: 6, fades: true });
    else as('bin', 10, bin(x, y, w, h, 10, choose(r1, BINS)), { up: 0.6, fades: true });
  }
  // ---- signs on two posts, over people's heads (a building's own hang on its wall, above)
  for (const q of of('sp-sign')) {
    if (houses.some((k) => onWall(k, q)) || (D && solid.some((k) => COVER.has(k.cls) && within(k, q.x, q.y)))) continue; // on its wall, or part of the piece of cover it is on
    const b = q.y + q.h, z = 31, r1 = seedAt(q, 'sign'), t = b - z, tall = 9; put('sign', { x: q.x, y: b - 1, w: q.w, h: 1 }, z - 1, R(q.x + 0.4, t + tall, 1, z - tall, '#59616f') + R(q.x + q.w - 1.4, t + tall, 1, z - tall, '#59616f') + R(q.x - 1, t - 1, q.w + 2, tall + 1, '#0b0d12') + R(q.x, t, q.w, tall - 1, '#1f1218') + glyphs(q.x, t, q.w, tall - 1, q.fill, r1), { low: t + tall, shade: 0, fades: true });
    light(q.x + q.w / 2, b + 3, q.w * 0.9, 10, q.fill, 0.6);
  }
  // ---- washing on its lines, high enough to walk under
  for (const s of lines.filter((k) => k.cls === 'sp-laundry')) {
    const [a, m, b] = [s.points[0], s.points[1], s.points.at(-1)], y = Math.max(a[1], b[1]), z = T.line, r1 = hashRng('wash', a[0], a[1]); if (D?.strings) { put('lamps', { x: a[0], y: y - 1, w: b[0] - a[0], h: 1 }, z, D.strings(a, b, z, r1) + [a, b].map((p) => R(p[0] - 0.7, p[1] - z - 1, 1.4, z + 1, '#6a5a7a')).join(''), { fades: true, shade: 0, low: y - z + 16 }); light((a[0] + b[0]) / 2, y, 56, 10, WARM, 0.5); continue; }
    const Y = (x) => { const k = (x - a[0]) / (b[0] - a[0]); return a[1] - z + (b[1] - a[1]) * k + (m[1] - Math.min(a[1], b[1])) * 2 * k * (1 - k); };
    let q = L(`M${a[0]} ${a[1] - z}Q${(a[0] + b[0]) / 2} ${2 * Y((a[0] + b[0]) / 2) - (a[1] + b[1]) / 2 + z} ${b[0]} ${b[1] - z}`, '#aab3c4', 0.5) + [a, b].map((p) => R(p[0] - 0.7, p[1] - z - 1, 1.4, z + 1, '#6a7389') + R(p[0] - 3, p[1] - z, 6, 1, '#6a7389')).join('');
    for (let x = a[0] + 5, i = 0; x < b[0] - 9; x += 8 + r1() * 5, i++) { const v = Y(x), w = 4 + r1() * 2.4, h = 5 + r1() * 3, c = choose(r1, CLOTHES); q += i % 3 ? R(x, v, w, h, c) + R(x + w * 0.62, v, w * 0.38, h, '#000', op(0.18)) : P(`M${x - 1} ${v}h${w + 2}v2.4h-1.6v${h - 2}h${1.2 - w}v${2 - h}h-1.6Z`, c); }
    put('washing', { x: a[0], y: y - 1, w: b[0] - a[0], h: 1 }, z, q, { fades: true, shade: 0, low: y - z + 14 });
  }

  // ---- the city's tech (data/sites.js props), the lamps, the traffic and the van
  for (const p of props) {
    const r1 = seedAt(p, p.kind), c = p.c ?? '#3de8d8';
    if (aloft.has(p) || (D && p.kind === 'billboard' && houses.some((k) => within(k, p.x, p.y)))) continue;
    if (p.kind === 'vending') { put('vending', { x: p.x, y: p.y, w: 10, h: 6 }, 20, box(p.x, p.y, 10, 6, 20, '#59616f', c === '#ff3d5f' ? '#8a2436' : '#28505a', c) + R(p.x + 1.2, p.y - 12.6, 5.4, 12, '#dff7ff') + times(3, (i) => R(p.x + 1.8, p.y - 11.6 + i * 3.8, 4.2, 2.2, ['#3de8d8', '#f2c85a', '#ff6d8a'][i])) + R(p.x + 7.4, p.y - 9, 1.6, 4, '#0b0d12')); light(p.x + 5, p.y + 10, 14, 6, '#dff7ff', 0.4); }
    else if (p.kind === 'junction') put('junction', { x: p.x, y: p.y, w: 7, h: 5 }, 11, box(p.x, p.y, 7, 5, 11, '#59616f', '#343c4b', '#8a94a6') + C(p.x + 3.4, p.y - 2, 0.8, CYAN) + C(p.x + 3.4, p.y + 1, 0.8, '#ff6d8a'));
    else if (p.kind === 'vent') { g += R(p.x, p.y, 8, 6, '#0c0e13') + L(`M${p.x + 1} ${p.y + 1.6}h6M${p.x + 1} ${p.y + 3.2}h6M${p.x + 1} ${p.y + 4.8}h6`, '#3a404d', 0.7); put('steam', { x: p.x, y: p.y + 5, w: 8, h: 1 }, 16, E(p.x + 4, p.y - 2, 4, 5, '#c9d3e0', op(0.07)) + E(p.x + 6, p.y - 8, 5, 5, '#c9d3e0', op(0.05)), { fades: false, through: true, shade: 0 }); }
    else if (p.kind === 'drone') { const [x, y] = [p.x + 5, p.y - 14]; put('drone', { x: p.x, y: p.y + 4, w: 10, h: 4 }, 28, E(x, y, 5, 1.6, c, op(0.25)) + E(x, y, 3.4, 2, '#59616f') + P(`M${x - 3.4} ${y}a3.4 2 0 0 0 6.8 0Z`, '#2b323e') + L(`M${x - 7} ${y - 2.4}h5M${x + 2} ${y - 2.4}h5`, '#8a94a6', 0.8) + C(x + 1.4, y + 0.4, 0.8, RED), { fades: false, through: true, shade: 0, low: y + 3 }); }
    else if (p.kind === 'holo') { const t = p.y - 16; put('holo', { x: p.x, y: p.y + p.h, w: p.w, h: 3 }, p.h + 16, R(p.x, t, p.w, p.h, c, op(0.16)) + glyphs(p.x + 1, t + 1, p.w - 2, p.h - 2, c, r1).replaceAll('/>', ' opacity="0.8"/>') + L(`M${p.x} ${t}h${p.w}v${p.h}h${-p.w}Z`, c, 0.6, op(0.8)) + P(`M${p.x + p.w / 2 - 1} ${p.y + p.h + 1}h2L${p.x + p.w * 0.8} ${t + p.h}H${p.x + p.w * 0.2}Z`, c, op(0.14)) + R(p.x + p.w / 2 - 2.5, p.y + p.h, 5, 3, '#23272f'), { fades: false, through: true, shade: 0 }); light(p.x + p.w / 2, p.y + p.h + 4, p.w * 0.7, 9, c, 0.4); }
    else if (p.kind === 'billboard' && p.h > p.w) { const b = p.y + p.h + 16, t = b - 52; put('hanging', { x: p.x, y: b - 17, w: p.w + 3, h: 1 }, b - 17 - t, R(p.x - 7, t + 14, 7, 1.2, '#59616f') + R(p.x - 7, t + 38, 7, 1.2, '#59616f') + R(p.x - 1, t, p.w + 3, 52, '#1a1014') + R(p.x, t + 1, p.w + 1, 50, '#5a1226') + strokes(p.x + p.w / 2 + 0.5, t + 3, 48, '#ff8098'), { fades: true, shade: 0, low: b }); light(p.x + p.w / 2, b + 12, 24, 10, c, 0.5); }
    else if (p.kind === 'billboard') { const b = p.y + p.h, t = b - 28; put('board', { x: p.x, y: b - 1, w: p.w, h: 1 }, 27, R(p.x + 3, t + 14, 1.4, 14, '#4b515d') + R(p.x + p.w - 4.4, t + 14, 1.4, 14, '#4b515d') + R(p.x - 1, t - 1, p.w + 2, 15, '#1a0c12') + R(p.x, t, p.w, 13, '#4a1020') + glyphs(p.x + 1, t + 1, p.w - 2, 11, '#ff8098', r1), { low: t + 14, shade: 0 }); light(p.x + p.w / 2, b + 4, p.w * 0.7, 9, c, 0.5); }
    else if (p.kind === 'dish') put('dish', { x: p.x, y: p.y + 6, w: 9, h: 3 }, 13, dish(p.x + 4, p.y + 9), { fades: false, shade: 4 });
    else if (p.kind === 'cables') { const lift = 38, ys = p.points.map((k) => k[1]), [a, m, b] = [p.points[0], p.points[1], p.points.at(-1)]; put('cables', { x: a[0], y: Math.max(...ys), w: b[0] - a[0], h: 1 }, lift + 6, [0, 2.6].map((d) => L(`M${a[0]} ${a[1] - lift + d}Q${m[0]} ${m[1] - lift + 9 + d} ${b[0]} ${b[1] - lift + d}`, '#0b0d12', 0.9)).join(''), { fades: false, through: true, shade: 0, low: Math.max(...ys) - lift + 14 }); }
  }
  if (road) {
    // the van: past the crew's meeting place on the side they don't walk to, unless that is in the harbour
    const [vx] = site.points.van, right = site.paths.in[1][0] < vx || (site.paths.in[1][0] === vx && vx > 180), near = right ? vx + 12 : vx - 12 - VAN_W, x0 = near + VAN_W > edge - 6 ? vx - 14 - VAN_W : near;
    put('van', { x: x0, y: LANE - 10, w: 50, h: 10 }, 29, van(x0, LANE), { up: -10, fades: true, shade: 0 });
    const taken = [{ x: x0 - 4, w: 58 }];
    for (const p of props.filter((k) => k.kind === 'car')) {
      const free = (x) => x > -30 && x + 42 < Math.min(edge - 6, 380) && !taken.some((k) => x < k.x + k.w && k.x < x + 44); let x = null; for (let d = 0; d < 200 && x == null; d += 4) x = free(p.x + d) ? p.x + d : free(p.x - d) ? p.x - d : null;
      if (x == null) continue;
      taken.push({ x, w: 44 }); const r1 = hashRng('street', look, 'car', id, p.x), taxi = p.c === '#f2d541', kind = taxi ? 'fastback' : choose(r1, CARS); put('car', { x, y: LANE - 9, w: 42, h: 9 }, carHeight(kind), car(x, LANE - 1, PAINT[p.c] ?? (look === 'docks' ? ['#5a6474', '#414957', '#98a4b8'] : ['#3f6f8c', '#274a60', '#7fb4d0']), { kind, taxi, ring: taxi || r1() < 0.5 ? null : CYAN }), { up: -9, fades: true, shade: 0 });
      light(x + 54, LANE - 2, 18, 4, '#fff1c4', 0.3);
    }
    // street lamps at the kerb, clear of the way in and of anything standing there
    for (const at of [60, 180, 300]) {
      const free = (x) => x < edge - 8 && !solid.some((k) => (COVER.has(k.cls) || k.cls === 'sp-sign' || k.cls === 'sp-alley') && overlap({ x: x - 5, y: 200, w: 10, h: 12 }, k, 2)) && !legs.some((k) => overlap({ x: x - 9, y: 198, w: 18, h: 12 }, k, 0.1)) && !props.some((k) => k.kind !== 'car' && k.kind !== 'cables' && Math.abs(k.x + 4 - x) < 12 && k.y > 180);
      let x = null; for (let d = 0; d < 44 && x == null; d += 3) x = free(at + d) ? at + d : free(at - d) ? at - d : null;
      if (x == null) continue;
      const b = kerb - 2, t = b - T.lamp; put('lamp', { x: x - 1, y: b - 2, w: 2, h: 2 }, T.lamp, (techAt(look, id, { x: at, y: b }) ? techLamp(x, b, T.lamp) : R(x - 0.7, t + 2, 1.4, T.lamp - 2, '#4b5568') + R(x - 1.8, b - 3, 3.6, 3, '#39424f') + L(`M${x} ${t + 3}q0 -5 8 -5`, '#4b5568', 1.4) + P(`M${x + 6} ${t - 3}h7l1 2.4h-9Z`, '#59637a') + E(x + 9.6, t, 3.4, 1, LAMP)) + P(`M${x + 6.4} ${t}h6.6l10 ${T.lamp + 2}h-27Z`, '#ffd48a', op(mood === 'plain' ? 0.05 : 0.1)), { fades: false, through: true, shade: 10 });
      light(x + 9, b + 2, 40, 13, '#ffd48a', 0.9);
    }
  }
  light(site.points.target[0], site.points.target[1], 34, 20, K.glow, 0.35);

  // ---- put together: back to front, the light over the ground, the night into the paint
  all.sort((a, b) => a.base - b.base || a.x - b.x);
  let shade = ''; for (const q of all) if (q.shade) shade += cast(q.x, q.y, q.w, q.h, q.shade);
  const night = mood === 'night', rain = mood === 'rain', M = MOOD_LOOK[district] ?? MOOD_LOOK.generic, paint = (s) => (rain ? dusk(s, M.night, 0.4, M.tint, 0.1) : night ? dusk(s, '#0a1024', D?.dusk ?? 0.42) : s);
  const flat = paint(tidy(g + P(shade, '#020306', `${op(night || rain ? 0.6 : 0.45)} class="tm-shade"`))) + passing(look) + lightsOver(pools, `${look}-${id}-${mood}`, night || rain) + (rain ? wet(pools, kerb, edge) : '') + (water && (night || rain) ? shimmer(water, M.water) : '');
  const bare = ({ svg, shade: s, ...q }) => q; // eslint-disable-line no-unused-vars
  const things = all.map((q) => ({ ...bare(q), svg: paint(tidy(q.svg)) })), area = [0, -66, 360, H + 66 + 18];
  const roofed = blocks.flatMap((q) => site.labels.filter((l) => within(q, l.x, l.y)).map((l) => [l, { ...l, y: Math.max(l.y, q.y + 12) - up(q) }])), high = new Map(roofed), crane = beam && site.labels.find((l) => Math.hypot(l.x - beam.x2, l.y - beam.y1) < 12);
  for (const l of site.labels) if (raise[l.text]) high.set(l, { ...l, ...raise[l.text] });
  if (crane) high.set(crane, { ...crane, x: beam.x2 + 12, y: beam.y1 - T.crane + 8 });
  const floor = placeOnFloor({ ...site, rooms: [], labels: site.labels.filter((l) => !high.has(l)) }, all.map((q) => (q.low == null ? q : { ...q, base: q.low })), null, [], 236, 72);
  return { ground: flat, dark: '', things, far: [], labels: site.labels.map((l) => high.get(l) ?? floor.shift()), box: area, perch, over: rain ? rainOver(`${look}-${id}`, M, area) : '' };
}

/** Light lying on the ground: soft-edged pools, brighter at night. The first sign flickers there. */
export function lightsOver(pools, id, dark) {
  const cols = [...new Set(pools.map((p) => p[4]))], gid = (c) => `tm-light-${id}-${c.slice(1)}`;
  return `<defs>${cols.map((c) => `<radialGradient id="${gid(c)}"><stop offset="0" stop-color="${c}" stop-opacity=".5"/><stop offset=".45" stop-color="${c}" stop-opacity=".2"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join('')}</defs><g class="tm-lights">${pools.map(([x, y, rx, ry, c, o]) => tidy(E(x, y, rx, ry, `url(#${gid(c)})`, op(Math.min(1, o * (dark ? 1 : 0.5)))))).join('')}</g>`;
}
/** The road in the rain: each light drawn out down the wet tarmac, and a few puddles. */
const wet = (pools, kerb, edge) => tidy(pools.filter(([x, y]) => y > kerb - 26 && x < edge - 4).map(([x, , , , c, o]) => E(x, kerb + 17, 2.6, 14, c, op(0.22 * o)) + E(x + 1, kerb + 22, 1.2, 9, c, op(0.35 * o))).join('') + L(`M20 ${kerb + 14}h26M92 ${kerb + 30}h34M170 ${kerb + 18}h30M236 ${kerb + 34}h28M64 176h22M206 128h18M150 118h16`, '#9fb6ff', 0.7, 'stroke-dasharray="7 4" opacity=".28"'));
const shimmer = (q, c) => `<g class="sp-mood__water">${times(q.h / 24, (i) => `<rect x="${q.x + 8 + ((i * 13) % 26)}" y="${20 + i * 24}" width="${10 + (i % 3) * 5}" height=".9" fill="${c}" opacity=".4" style="animation-delay:-${i * 0.7}s"/>`)}</g>`;
/** The rain itself, falling over everything that stands, thin enough to read a face through. */
export const rainOver = (id, M, [x, y, w, h]) => `<g class="sp-mood sp-mood--rain" aria-hidden="true"><defs><pattern id="tm-rain-${id}" width="14" height="22" patternUnits="userSpaceOnUse"><path d="M4 0L2.5 7M11 11L10 16" stroke="${M.fog}" stroke-width=".35" opacity=".3"/></pattern></defs><g class="sp-mood__rain"><rect x="${x - 60}" y="${y - 22}" width="${w + 120}" height="${h + 44}" fill="url(#tm-rain-${id})"/></g></g>`;

/** Past the yard: the city over the harbour wall, stacks of containers and another crane, all far off. */
function skyline(edge, r) {
  let s = R(-200, -200, edge + 200, 202, '#080d18') + R(-200, -26, edge + 200, 26, '#1c2c4c', op(0.35)), win = ['', '', ''];
  for (let x = -200; x < edge;) { const w = 10 + r() * 18, h = 14 + r() * 34; s += R(x, -8 - h, Math.min(w, edge - x), h + 4, choose(r, ['#0f1828', '#131f35', '#0c1422'])); for (let k = 0; k < 7; k++) if (r() < 0.55) win[Math.floor(r() * 3)] += `M${x + 2 + r() * (w - 5)} ${-6 - h + r() * (h - 6)}h1.3v1h-1.3Z`; x += w; }
  s += win.map((d, i) => P(d, ['#f2c85a', CYAN, '#ff6d8a'][i], op(0.65))).join('');
  for (let x = -190; x < edge - 30; x += 31) { const k = Math.floor(r() * 3.4); for (let j = 0; j < k; j++) { const [, f, e] = BOXES[choose(r, Object.keys(BOXES))]; s += R(x, -20 - j * 11, 30, 11, f) + R(x, -20 - j * 11, 30, 0.7, e, op(0.6)) + R(x, -20 - j * 11, 30, 11, '#05070a', op(0.45)); } }
  s += R(-200, -9, edge + 200, 11, '#343a45') + R(-200, -9, edge + 200, 1, '#6a7389') + P(times((edge + 200) / 16, (i) => `M${-190 + i * 16} -9h1v11h-1Z`), '#23272f');
  return s + R(edge, -200, 300, 204, '#080d18') + R(edge, -12, 300, 16, '#1c2c4c', op(0.4)) + P(times(14, () => `M${edge + r() * 90} ${-14 - r() * 12}h1.4v1h-1.4Z`), '#f2c85a', op(0.5));
}
/** Past the lane: the backs of the next street's blocks, a window lit here and there. */
function backStreet(r) {
  let s = R(-200, -200, 760, 204, '#080a12'), win = ['', '', ''], off = '';
  for (let x = -200; x < 560;) { const w = 34 + r() * 40, h = 34 + r() * 36; s += R(x, 2 - h, w, h, choose(r, ['#1b1a22', '#1f1d24', '#191b25'])) + R(x, 2 - h, w, 1.2, '#38343f') + R(x + w - 1, 2 - h, 1, h, '#0b0c12'); for (let a = x + 5; a < x + w - 7; a += 9) for (let b = 8 - h; b < -8; b += 10) { const k = r(); if (k < 0.16) win[Math.floor(r() * 3)] += `M${a} ${b}h4.4v5h-4.4Z`; else off += `M${a} ${b}h4.4v5h-4.4Z`; } x += w; }
  return s + P(off, '#12151e') + win.map((d, i) => P(d, ['#f2c85a', '#5fd8cc', '#f2a65a'][i], op(0.6))).join('') + R(-200, 0, 760, 3, '#0b0c12');
}
const boat = (x, y) => P(`M${x + 1} ${y + 26}Q${x + 15} ${y} ${x + 29} ${y + 26}V${y + 62}Q${x + 15} ${y + 68} ${x + 1} ${y + 62}Z`, '#0a121c', op(0.7)) + P(`M${x} ${y + 22}Q${x + 14} ${y - 6} ${x + 28} ${y + 22}V${y + 56}Q${x + 14} ${y + 62} ${x} ${y + 56}Z`, '#8c97a8') + P(`M${x + 3} ${y + 23}Q${x + 14} ${y + 2} ${x + 25} ${y + 23}V${y + 53}Q${x + 14} ${y + 57.6} ${x + 3} ${y + 53}Z`, '#6b5238') + L(`M${x + 6} ${y + 20}V${y + 55}M${x + 10} ${y + 13}V${y + 56}M${x + 14} ${y + 9}V${y + 56}M${x + 18} ${y + 13}V${y + 56}M${x + 22} ${y + 20}V${y + 55}`, '#4b3824', 0.5)
  + P(`M${x} ${y + 56}Q${x + 14} ${y + 62} ${x + 28} ${y + 56}V${y + 63}Q${x + 14} ${y + 69} ${x} ${y + 63}Z`, '#39465c') + R(x + 5, y + 26, 18, 14, '#dfe6f2') + R(x + 5, y + 40, 18, 8, '#a9b3c2') + R(x + 7, y + 41.4, 14, 4.4, '#1c3a48') + L(`M${x - 7} ${y + 32}L${x + 2} ${y + 30}M${x - 7} ${y + 54}L${x + 1} ${y + 52}`, '#c9b88a', 0.8);
