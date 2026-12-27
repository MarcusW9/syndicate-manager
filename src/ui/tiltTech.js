// The city's newer things on the tilted streets and roofs (2026-12-26, owner: more cyberpunk versions of the map's pieces, "don't need to get rid
// of old ones"). Each is a second look for a piece the maps already have, on the same footprint and about as tall, so cover and spots
// are as they were and whoever walks behind one still shows: `techAt` says which spots get the new one (about half), and ui/tiltStreet.js and ui/tiltRoof.js keep the old drawing for
// the rest. Pure strings; a thing's lights are the colours ui/tiltStreet.js `dusk` leaves alone at night.
import { hashRng } from '../core/rng.js';
import { R, RR, P, L, C, E, op, box, times, choose } from './tiltdraw.js';

const CYAN = '#5ff5e6', RED = '#ff5a72', AMBER = '#f2c85a', VIOLET = '#b48cff', GREEN = '#5fe0a5', DARK = '#0b0d12';
const STEEL = ['#4a5364', '#2b323e', '#8a94a6'], HULL = ['#39424f', '#20262f', '#6a7689'], WHITE = ['#b8c0cd', '#7b8494', '#e4e9f2'];
const HULLS = [HULL, ['#264a5a', '#15303c', '#5a93a8'], ['#4a3350', '#2c1f33', '#8a6a94'], ['#5a4a2c', '#352b19', '#a08a54']];
const HUES = [CYAN, AMBER, VIOLET, GREEN];
export const TECH_SHARE = 0.5;
/** Does the piece standing here have the new look? Always the same answer for the same place in the same layout. */
export const techAt = (look, id, q) => hashRng('tech', look, id, q.x, q.y)() < TECH_SHARE;

/** Text on a small screen, as bars. */
const lines = (x, y, w, n, c, r) => L(times(n, (i) => `M${x} ${y + i * 1.9}h${w * (0.45 + r() * 0.55)}`), c, 0.7);
/** A parcel drone asleep on top of something, its feet at y. */
const drone = (x, y, c = RED) => E(x, y - 0.4, 4.4, 1, '#020306', op(0.45)) + R(x - 3, y - 3.6, 6, 2.6, '#59616f') + R(x - 3, y - 3.6, 6, 0.7, '#98a4b8') + L(`M${x - 6.4} ${y - 4.6}h5M${x + 1.4} ${y - 4.6}h5`, '#98a4b8', 0.7) + C(x + 1.8, y - 2.2, 0.7, c);

/** Containers: servers cooling behind glass, or a sealed one with a lit lock and its manifest on a screen. */
const container = (x, y, w, h, z, r) => {
  const [t, f, e] = choose(r, HULLS), top = y + h - z, c = choose(r, [CYAN, AMBER, GREEN]); let s = box(x, y, w, h, z, t, f, e);
  if (w < 24) { // seen from its end: a lit frame round the doors, fans along the roof
    s += times((h - 6) / 9, (i) => R(x + 2, y - z + 3 + i * 9, w - 4, 6, '#262d39') + C(x + w / 2, y - z + 6 + i * 9, 2.3, DARK) + L(`M${x + w / 2 - 1.8} ${y - z + 6 + i * 9}h3.6`, '#6a7689', 0.7));
    return s + L(`M${x + 1.6} ${y + h - 2}V${top + 2}H${x + w - 1.6}V${y + h - 2}`, c, 0.9) + R(x + w / 2 - 0.4, top + 3, 0.8, z - 5, DARK) + R(x + w / 2 + 1.4, top + z / 2, 2.4, 3, c);
  }
  s += times((w - 6) / 15, (i) => R(x + 4 + i * 15, y - z + 2, 9, Math.max(3, h - 4), '#262d39') + L(`M${x + 5.4 + i * 15} ${y - z + h / 2}h6.2`, '#6a7689', 0.8));
  if (r() < 0.5) { const n = Math.floor((w - 6) / 7), k = (w - 6) / n; s += R(x + 2, top + 3, w - 4, z - 6, '#0f1a24') + times(n, (i) => R(x + 3.4 + i * k, top + 4.2, k - 1.4, z - 8.4, '#1b2836') + times((z - 9) / 2.2, (j) => R(x + 4.2 + i * k, top + 5 + j * 2.2, 1.4, 0.9, r() < 0.12 ? RED : c) + R(x + 6.2 + i * k, top + 5 + j * 2.2, (k - 5) * r() + 0.4, 0.9, '#3f8f8c'))) + P(`M${x + 6} ${y + h - 3}l7 ${6 - z}h3l-7 ${z - 6}Z`, '#dff7ff', op(0.1)); }
  else s += L(times(w / 6, (i) => `M${x + 3 + i * 6} ${top + 2.4}V${y + h - 4.6}`), DARK, 0.8, op(0.55)) + R(x + 5, top + 4, 15, 8, DARK) + lines(x + 6.4, top + 6, 11, 3, c, r) + R(x + w - 9, top + 4, 5, 8, DARK) + C(x + w - 6.5, top + 7, 1.4, c) + R(x + w - 7.6, top + 9.6, 2.2, 0.9, c);
  return s + R(x, y + h - 3.4, w, 0.9, c) + R(x, y + h - 2, w, 2, DARK, op(0.6));
};
/** Loose goods: power cells in a cradle, a hard case with a drone asleep on it, or a loader robot sitting folded. */
const goods = (x, y, w, h, z, r) => {
  const k = r(), b = y + h, top = b - z;
  if (k < 0.36) { const n = Math.max(2, Math.round(w / 6)), u = (w - 2) / n, c = choose(r, [CYAN, GREEN, AMBER]); return box(x, y, w, h, z, ...HULL) + times(n, (i) => E(x + 1 + u * (i + 0.5), y - z + h / 2, u * 0.36, h * 0.28, DARK) + E(x + 1 + u * (i + 0.5), y - z + h / 2, u * 0.24, h * 0.18, c) + R(x + 1.8 + i * u, top + 2, u - 1.6, z - 4.4, DARK) + R(x + 2.4 + i * u, top + 3 + (z - 6) * 0.3, u - 2.8, (z - 6) * 0.7, c, op(0.85))); }
  if (k < 0.7) return box(x, y, w, h, z, ...WHITE) + [x, x + w - 2.6].map((u) => R(u, y - z, 2.6, h, '#39424f') + R(u, top, 2.6, z, '#23272f')).join('') + R(x + 2.6, top + z * 0.45, w - 5.2, 0.8, '#39424f') + R(x + w / 2 - 2.4, top + z * 0.45 - 1.4, 4.8, 3.6, DARK) + R(x + w / 2 - 1.4, top + z * 0.45 - 0.4, 2.8, 1.4, CYAN) + drone(x + w / 2, y - z + h * 0.62);
  const c = x + w / 2, a = Math.min(w, 18) / 2; // the loader: feet, folded arms, one wide eye
  return R(c - a + 0.6, b - 3, 4, 3, DARK) + R(c + a - 4.6, b - 3, 4, 3, DARK) + box(c - a + 1.4, y, a * 2 - 2.8, h - 1, z - 1, '#d8a02c', '#a0741c', '#ffd77a') + R(c - a, top + 3, 2.6, z - 5.4, '#59616f') + R(c + a - 2.6, top + 3, 2.6, z - 5.4, '#59616f') + RR(c - a + 3, top + 2, a * 2 - 6, 3.6, 1.2, DARK) + R(c - 2.4, top + 3.2, 4.8, 1.2, CYAN) + L(`M${c - a + 3} ${b - 3.4}h${a * 2 - 6}`, DARK, 1.2, 'stroke-dasharray="2 1.4"');
};
/** A sorting bin: it reads what is dropped in and says so in light. */
const bin = (x, y, w, h, z, r) => { const c = choose(r, [CYAN, GREEN, RED]), t = y + h - z; return box(x, y, w, h, z, ...STEEL) + R(x + 1.6, t + 1.8, w - 3.2, 2.4, DARK) + R(x + 1.6, t + 2.6, w - 3.2, 0.8, c) + R(x + w / 2 - 2.4, y - z + h / 2 - 1.4, 4.8, 2.8, DARK) + R(x + 1.6, t + 5.8, 2.6, 2.6, c, op(0.85)) + lines(x + 5.4, t + 6.4, Math.max(1, w - 7.4), 2, '#98a4b8', r); };
/** A serving robot's cart: a tray, a face, wheels tucked under. */
const cart = (x, y, w, h, z, r) => { const b = y + h, c = choose(r, [CYAN, AMBER]); return box(x, y, w, h, z, ...WHITE) + R(x, b - 2.2, w, 0.8, c) + RR(x + w - 9, y - z - 5, 8, 6.4, 1.6, '#23272f') + R(x + w - 7.4, y - z - 3.2, 1.4, 1.8, c) + R(x + w - 4, y - z - 3.2, 1.4, 1.8, c) + times((w - 12) / 5, (i) => E(x + 4 + i * 5, y - z + h * 0.4, 2, 1.1, '#39424f') + E(x + 4 + i * 5, y - z + h * 0.4 - 0.5, 1.6, 0.8, choose(r, ['#c9564f', '#d9b13f', '#6fae7a']))) + C(x + 4.4, b - 0.4, 1.6, DARK) + C(x + w - 4.4, b - 0.4, 1.6, DARK); };
/** A cooking stall whose awning is light: a bent sheet of it over a steel counter, an arm at the pans. */
const foodStall = (x, y, w, h) => { const a = y - 23, c = x + w / 2; return R(x + 0.6, a + 3, 1.2, h + 19, '#6a7689') + R(x + w - 1.8, a + 3, 1.2, h + 19, '#6a7689') + box(x, y, w, h, 8, ...STEEL) + R(x + 2, y + h - 6.2, w - 4, 4.2, DARK) + R(x + 3, y + h - 5.4, (w - 6) * 0.6, 0.9, AMBER) + R(x + 3, y + h - 3.8, (w - 6) * 0.85, 0.9, '#ff8098') + E(x + 6, y - 5.2, 2.6, 1.2, DARK) + E(x + 12, y - 5, 2.6, 1.2, DARK) + L(`M${x + w - 5} ${y - 7}V${y - 13}L${x + w - 10} ${y - 15}L${x + 12} ${y - 9}`, '#b8c0cd', 1.2) + C(x + w - 5, y - 13, 1, AMBER)
  + P(`M${x - 1} ${a}h${w + 2}l3 6h${-w - 8}Z`, VIOLET, op(0.45)) + L(`M${x - 1} ${a}h${w + 2}l3 6h${-w - 8}Z`, VIOLET, 0.9) + L(`M${c - 7} ${a + 3}h5M${c} ${a + 3}h8`, '#dff7ff', 1); };
/** A bench that charges what is put down on it. */
const bench = (x, y, w, h, z) => box(x, y, w, h, z, ...HULL) + R(x + 1, y + h - z + 1.4, w - 2, 0.9, CYAN) + times(w / 9, (i) => C(x + 4.5 + i * 9, y - z + h / 2, 1.5, DARK) + C(x + 4.5 + i * 9, y - z + h / 2, 0.8, CYAN));
/** A market stall as a shut kiosk: a dark glass front with its hours still scrolling. */
const stall = (x, y, w, h, z, r, fill) => { const t = y + h - z, c = /^#(ff|3d|f2|b4)/.test(fill ?? '') ? fill : choose(r, HUES); return box(x, y, w, h, z, ...HULL) + R(x, y - z, w, 1.2, c) + R(x + 1.4, t + 1.6, w - 2.8, z - 4.6, '#0f1a24') + lines(x + 3, t + 3.6, (w - 6) * 0.8, 3, c, r) + R(x + w - 4.6, t + 3, 2, 3, c, op(0.8)) + R(x + w * 0.3, y - z + h * 0.35, w * 0.4, h * 0.3, '#262d39') + R(x, y + h - 1.6, w, 1.6, DARK); };
/** Greens under a grow light, in a white trough. */
const planter = (x, y, w, h, z) => box(x, y, w, h, z, ...WHITE) + R(x + 1.6, y - z + 1.4, w - 3.2, h - 2.4, '#2a1c3a') + times((w - 2) / 5, (i) => C(x + 3.4 + i * 5, y - z + 1.6 + h * 0.3, 2.4, '#3f8a5c') + C(x + 4.2 + i * 5, y - z + 0.4 + h * 0.3, 1.4, '#7fd08f')) + R(x + 0.8, y - z - 4, 0.9, h + 2, '#59616f') + R(x + w - 1.7, y - z - 4, 0.9, h + 2, '#59616f') + R(x + 0.8, y - z - 4.4, w - 1.6, 1.1, VIOLET) + R(x + 2, y + h - 2.2, w - 4, 0.7, VIOLET, op(0.8));

/** By the kind of piece it stands in for: (x, y, w, h, z (as tall as the old one), r (seeded), fill). */
export const TECH = { container, goods, crate: goods, bin, cart, foodStall, bench, stall, planter };

/** Roof cover, as ui/tiltRoof.js COVERS: [how tall, how far it is drawn above that, its picture]. */
export const TECH_ROOF = {
  tanks: ({ x, y, w, h }) => { const n = Math.max(1, Math.round(w / 15)), k = w / n; return [19, 2, times(n, (i) => { const u = x + i * k + 0.8, a = k - 1.8, b = y + h - 1; return RR(u, b - 19, a, 19, 2.4, '#39424f') + RR(u, b - 19, a * 0.55, 19, 2.4, '#59616f') + E(u + a / 2, b - 18.6, a / 2, 2, '#8a94a6') + R(u + a * 0.4, b - 14, a * 0.22, 10.6, DARK) + R(u + a * 0.4, b - 14 + 3 * (i + 1), a * 0.22, 10.6 - 3 * (i + 1), CYAN) + R(u, b - 2.4, a, 0.8, AMBER); })]; },
  vents: ({ x, y, w, h }) => { const n = Math.max(1, Math.round(w / 13)), k = w / n; return [11, 0, times(n, (i) => { const a = x + i * k, f = y + h; return box(a, y, k - 0.8, h, 11, ...HULL) + times(3, (j) => R(a + 1.6, f - 8.8 + j * 2.4, k - 4, 1.1, j === 1 ? CYAN : DARK)) + C(a + k / 2 - 0.4, y - 11 + h / 2, Math.min(3, h / 2 - 0.6), DARK) + C(a + k / 2 - 0.4, y - 11 + h / 2, 0.9, RED); })]; },
  glass: ({ x, y, w, h }) => [8, 0, box(x, y, w, h, 8, '#3a2a55', '#39424f', '#8a94a6') + times(w / 5 - 0.6, (i) => C(x + 4 + i * 5, y - 7 + h * 0.5, 1.9, '#3f8a5c') + C(x + 4.6 + i * 5, y - 7.8 + h * 0.5, 1, '#7fd08f')) + R(x + 1.4, y - 6.6, w - 2.8, h - 2.8, VIOLET, op(0.3)) + L(`M${x + 1} ${y - 7.4}h${w - 2}`, VIOLET, 0.9)],
  beds: ({ x, y, w, h }) => [8, 4, planter(x, y, w, h, 7)],
  crates: (q) => { const r = hashRng('tech', 'roof-crates', q.x, q.y); return [8, 5, goods(q.x, q.y, q.w, q.h, 8, r)]; },
};
/** A street lamp as a blade of light with a camera under it, its foot at x, b. */
export const techLamp = (x, b, tall) => { const t = b - tall; return R(x - 0.8, t + 1, 1.6, tall - 1, '#39424f') + R(x + 0.5, t + 10, 0.6, tall - 16, CYAN) + R(x - 1.8, b - 3, 3.6, 3, '#23272f') + P(`M${x - 1} ${t + 1}L${x + 14} ${t - 3}V${t - 1.4}L${x - 1} ${t + 3}Z`, '#59637a') + L(`M${x + 2} ${t + 1.6}L${x + 14} ${t - 1.4}`, '#dff7ff', 1.1) + R(x + 0.8, t + 5, 4, 2.4, '#59637a') + C(x + 5, t + 6.2, 0.9, RED); };
