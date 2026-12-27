// The Silt on the tilted street (2026-12-27; ui/tiltStreet.js, an entry as in ui/tiltDistricts.js). WORLD.md, "The Silt: life at high water": the shelf at low water,
// homes on stilts, a quay of old pier timbers in the road's place and the Floating Timber Bridge going out over the creek. "Scarcity, not neon": all the
// Silt's own tech is old, repaired and shared (battery packs, relay boards on poles, a patched pump), and the only new things are the port surveyors'.
// Picture only, pure strings, seeded, no DOM.
import { R, RR, P, L, C, E, op, times, choose, box } from './tiltdraw.js';

const LAMP = '#ffe6b0', WARM = '#ffc865', GOLD = '#f2c85a', CYAN = '#5ff5e6', BLUE = '#3d7bff', RED = '#ff5a72', GREEN = '#5fe0a5', PALE = '#dff7ff', RIBBON = '#c8323e';
const WOOD = ['#7a6246', '#4a3a28', '#a88a62'], TINS = [['#6f7a78', '#46504f', '#a3aeaa'], ['#7a5a46', '#4d372a', '#b08468'], ['#4f6e72', '#324a4e', '#7fa3a6'], ['#73704f', '#4a4832', '#a5a176']];
const r2 = (n) => Math.round(n * 100) / 100;
/** Corrugated iron: ribs down a sheet, and rust run from its nails. */
const ribs = (x, y, w, h, r) => L(times((w - 1) / 2.6, (i) => `M${r2(x + 1.4 + i * 2.6)} ${y}v${h}`), '#000', 0.5, op(0.22)) + P(times(w / 9, () => `M${r2(x + 1 + r() * (w - 4))} ${r2(y + r() * h * 0.3)}h2v${r2(h * (0.25 + r() * 0.4))}h-1.4Z`), '#a4552c', op(0.45));
const planks = (x, y, w, h, step = 5) => R(x, y, w, h, '#5e4b34') + L(times(w / step - 0.2, (i) => `M${r2(x + (i + 1) * step)} ${y}v${h}`), '#33281a', 0.7) + R(x, y, w, 0.8, '#94784f');
/** Red ribbons tied to a door post, for the water and whatever rides it. */
const ribbon = (x, y) => P(`M${x} ${y}l-1.6 6l1.4 -1l.6 1.6l1.2 -6.4Z`, RIBBON) + R(x - 1, y - 0.6, 2.4, 1.4, '#ff8098');

/** A pack out of a dead car: a grey case, its terminals, and one cell of light for how much is left. */
const pack = (x, y, w, z, r) => { const full = r(); return R(x, y, w, z, '#39525e') + R(x, y, w, 0.7, '#7fa3a6') + R(x, y + z - 0.6, w, 0.6, '#141c22') + R(x + 1.2, y + 1.6, 1.6, z - 2.8, '#c8743a') + times(3, (i) => R(x + w - 6 + i * 1.7, y + z / 2 - 0.8, 1.2, 1.6, i / 3 < full ? (full > 0.35 ? GREEN : GOLD) : '#1b2428')); };
/** Uncle Po's stacks: packs three high on a pallet, a jump lead clipped across the top. */
export function stackOf(x, y, w, h, r) {
  const n = w > 20 ? 2 : 1, k = w / n, b = y + h; let s = R(x, b - 2, w, 2, '#3a2c1c') + times(w / 5, (i) => R(x + 1 + i * 5, b - 1.6, 2.6, 1.6, '#15100a'));
  s += times(n, (i) => { const u = x + i * k, m = r() < 0.6 ? 3 : 2, t = b - 2 - m * 4.2; return R(u + 0.4, t - h + 2, k - 0.8, h - 2, '#56737e') + L(`M${r2(u + 2)} ${r2(t - h + 4)}h${r2(k - 4)}v${h - 6}h${r2(4 - k)}Z`, '#2b3f4a', 0.6) + C(u + 3, t - h / 2, 0.9, '#c8743a') + C(u + k - 3, t - h / 2, 0.9, '#1b2428') + times(m, (j) => pack(u + 0.4, t + j * 4.2, k - 0.8, 4.2, r)); });
  return s + L(`M${x + 3} ${b - 16}q${w / 2 - 3} -7 ${w - 6} 0`, '#b8323f', 0.8) + (r() < 0.5 ? R(x + w * 0.4, y - 13.4, 5, 3.4, BLUE, op(0.85)) + R(x + w * 0.4, y - 13.4, 5, 0.7, PALE) : '');
}
/** A sampan on trestles, bottom up: planks, a tarred seam, and the patch somebody is halfway through. */
export function hull(x, y, w, h, r) {
  const b = y + h, m = y - 3, c = choose(r, [['#7a5236', '#a87850', '#54341f'], ['#3f6668', '#6f9c9a', '#284446'], ['#8a5a48', '#b88468', '#5c382c']]), u = x + w * (0.3 + r() * 0.2);
  return [x + 6, x + w - 8].map((k) => L(`M${k - 2} ${b}l2 -6l2 6`, WOOD[2], 1.2)).join('') + P(`M${x} ${m + 3}Q${x + w * 0.12} ${m - 8} ${x + w * 0.3} ${m - 9}H${x + w * 0.76}Q${x + w * 0.94} ${m - 8} ${x + w} ${m + 3}Q${x + w * 0.9} ${b - 3} ${x + w * 0.74} ${b - 2.4}H${x + w * 0.24}Q${x + w * 0.08} ${b - 3} ${x} ${m + 3}Z`, c[0])
    + P(`M${x} ${m + 3}Q${x + w * 0.12} ${m - 8} ${x + w * 0.3} ${m - 9}H${x + w * 0.76}Q${x + w * 0.94} ${m - 8} ${x + w} ${m + 3}Q${x + w / 2} ${m - 2} ${x} ${m + 3}Z`, c[1]) + L(`M${x + 1} ${m + 6}Q${x + w / 2} ${m + 1.4} ${x + w - 1} ${m + 6}M${x + 3} ${m + 9}Q${x + w / 2} ${m + 5} ${x + w - 3} ${m + 9}`, c[2], 0.7) + R(x + w * 0.2, m - 6.2, w * 0.6, 1, '#1d1610')
    + R(u, m + 3.4, 8, 4.6, '#c9b88a') + L(`M${u + 1} ${m + 4.4}v2.6M${u + 7} ${m + 4.4}v2.6`, '#4a3a28', 0.6) + (r() < 0.6 ? RR(x + w - 13, b - 5, 5, 5, 1, '#2a2119') + E(x + w - 10.5, b - 5, 2.4, 0.9, '#0b0d12') : '');
}
/** A home: a room of tin on short stilts, one lamp in its window, a ribbon at the door. */
export function home(q, r) {
  const { x, y, w, h } = q, b = y + h, z = 18, t = b - z - 1, [c, f, e] = choose(r, TINS), other = choose(r, TINS), door = r() < 0.5 ? x + 3 : x + w - 9; let s = times(Math.round(w / 9) + 1, (i) => R(r2(x + 0.6 + (i * (w - 2.8)) / Math.round(w / 9)), b - 4, 1.6, 4, '#2c2116'));
  s += R(x, b - 4, w, 1.2, '#0c0e10') + R(x, t, w, z - 3, f) + ribs(x, t, w, z - 3, r) + R(x, b - 5, w, 1.4, WOOD[2]);
  s += R(door, b - 15, 6, 10.4, '#1d1712') + (r() < 0.6 ? R(door + 0.8, b - 14.2, 4.4, 9.4, '#8a5a2a') : R(door, b - 15, 6, 10.4, '#7a3a3a')) + ribbon(door < x + w / 2 ? door + 7.6 : door - 1.4, b - 14);
  const wx = door < x + w / 2 ? x + w - 11 : x + 4; s += R(wx - 0.8, b - 14.6, 8, 6.4, '#14110d') + R(wx, b - 13.8, 6.4, 4.8, r() < 0.75 ? WARM : '#1f2a2e') + R(wx + 3, b - 13.8, 0.6, 4.8, '#14110d');
  // the roof: sheets off different buildings, held down with a tyre and a stone
  s += R(x - 1.6, y - z - 1, w + 3.2, h + 1, c) + R(x + w * 0.46, y - z - 1, w * 0.3, h + 1, other[0]) + L(times((w + 2) / 3, (i) => `M${r2(x - 0.4 + i * 3)} ${y - z - 1}v${h + 1}`), '#000', 0.6, op(0.2)) + R(x - 1.6, t - 0.4, w + 3.2, 1.2, e) + R(x - 1.6, y - z - 1, 0.8, h + 1, e, op(0.5));
  s += P(times(3, () => `M${r2(x + r() * (w - 6))} ${r2(y - z + r() * (h - 7))}h5l-1 4h-3Z`), '#8a4a2a', op(0.4));
  if (r() < 0.55) s += E(x + 7, y - z + h * 0.45, 3.6, 2.4, '#14171a') + E(x + 7, y - z + h * 0.42, 1.6, 0.9, c); else s += R(x + w - 12, y - z + 3, 9, 6, '#1f3440') + L(`M${x + w - 9} ${y - z + 3}v6M${x + w - 6} ${y - z + 3}v6M${x + w - 12} ${y - z + 6}h9`, '#5a8494', 0.5) + R(x + w - 12, y - z + 3, 9, 0.6, '#a3c4cc'); // a cracked solar panel
  return s;
}
const drum = (x, b, c) => R(x, b - 9, 6, 9, c[1]) + R(x, b - 9, 1.6, 9, c[0]) + E(x + 3, b - 9, 3, 1.3, c[2]) + L(`M${x} ${b - 6}h6M${x} ${b - 3}h6`, '#000', 0.5, op(0.4));
/** Drums and salvage, roped together; or a rack of nets hung up to mend. */
const salvage = (x, y, w, h, r) => { const n = Math.floor(w / 6.4), b = y + h; return box(x, y, w, h, 5, WOOD[0], WOOD[1], WOOD[2]) + times(n, (i) => drum(x + (w - n * 6.2) / 2 + i * 6.2, b - 2 - (i % 2) * 2, TINS[Math.floor(r() * 4)])) + L(`M${x} ${b - 6}h${w}`, '#c9b88a', 0.9); };
export const nets = (x, y, w, h) => { const b = y + h, t = b - 19; let d = ''; for (let i = 0; i < w / 3; i++) d += `M${x + 1 + i * 3} ${t + 1}l-2 9l3 7M${x + 1 + i * 3} ${t + 1}l2 8l-2 7`; return box(x, y, w, h, 4, WOOD[0], WOOD[1], WOOD[2]) + R(x, t, 1.4, 19, WOOD[2]) + R(x + w - 1.4, t, 1.4, 19, WOOD[2]) + L(d, '#8fae9a', 0.45) + R(x - 1, t, w + 2, 1.2, WOOD[2]) + times(w / 5, (i) => C(x + 2.4 + i * 5, t + 16.4, 1.1, i % 3 ? '#d8743a' : '#e8e2d0')); };
/** A handcart left where the mud road goes under, charged packs under a tarp. */
const handcart = (x, y, w, h, r) => { const b = y + h; return R(x + 1, b - 6, w - 2, 4, WOOD[1]) + R(x + 1, y - 5, w - 2, h - 0.6, WOOD[0]) + R(x + 2.4, y - 9, w - 5, h, '#35606a') + R(x + 2.4, b - 9.4, w - 5, 3.6, '#24434b') + L(`M${x + w * 0.35} ${y - 9}v${h + 3}M${x + w * 0.68} ${y - 9}v${h + 3}`, '#c9b88a', 0.7) + C(x + 4.4, b - 2, 2.2, '#12151b') + C(x + w - 4.4, b - 2, 2.2, '#12151b') + C(x + 4.4, b - 2, 0.9, '#8a94a6') + C(x + w - 4.4, b - 2, 0.9, '#8a94a6') + (r() < 0.7 ? R(x + w - 5, b - 7.6, 2, 1.2, GREEN) : ''); };
/** The surveyors' cases: the one new, clean thing on the shelf. */
export const survey = (x, y, w, h) => { const b = y + h, u = x + w * 0.7; return box(x, y, w, h, 9, '#d8a92c', '#8a6a1a', '#ffd86a') + R(x + 2, b - 7, w - 4, 1.4, '#1c1f26') + R(x + 3, b - 4.4, 6, 2.4, PALE) + L(`M${u} ${y - 8}l-3 7M${u} ${y - 8}l3 7M${u} ${y - 8}v8`, '#c4cad3', 0.8) + R(u - 2.4, y - 12.6, 5, 4.4, '#dfe6f2') + C(u, y - 10.4, 1.2, RED); };
const table = (x, y, w, h, lit) => box(x, y, w, h, 8, WOOD[0], WOOD[1], WOOD[2]) + L(`M${x + 1} ${y - 8 + h / 2}h${w - 2}`, '#33281a', 0.6) + lit;
/** The ferry hut at the foot of the bridge: a tin booth, the tide table chalked on its side. */
const hut = (x, y, w, h) => { const b = y + h, z = 22, t = b - z; return R(x, y - z, w, h, '#7a5a46') + R(x + w / 2, y - z, w / 2, h, '#6f7a78') + R(x, t, w, z, '#46504f') + L(times(w / 2.6, (i) => `M${r2(x + 1.4 + i * 2.6)} ${t}v${z}`), '#000', 0.5, op(0.22)) + R(x + 2, t + 4, w - 4, 11, '#14181a') + L(times(3, (i) => `M${x + 3.4} ${t + 6.6 + i * 2.9}h${[4, 5, 3][i]}M${x + 10} ${t + 6.6 + i * 2.9}h${[4, 3, 4][i]}`), '#e8e2d0', 0.8) + R(x - 1.4, t - 0.6, w + 2.8, 1.6, '#b08468') + ribbon(x + 1, t + 3) + R(x, b - 3, w, 3, '#2c2116'); };

/** A relay on a pole: boards out of dead machines in a biscuit tin, an aerial made of what there was. */
export const relay = (x, b, z = 44) => R(x - 0.8, b - z, 1.6, z, WOOD[2]) + R(x + 0.2, b - z, 0.6, z, WOOD[1]) + L(`M${x - 6} ${b - z + 3}h12M${x - 4} ${b - z + 6}h8M${x} ${b - z}v-7M${x - 3} ${b - z - 4}h6`, '#aab3c4', 0.7) + R(x - 3.4, b - z + 11, 7, 9, '#39525e') + R(x - 3.4, b - z + 11, 7, 0.8, '#7fa3a6') + R(x - 2.2, b - z + 13, 4.6, 5, '#1c4a38') + C(x - 1, b - z + 14.6, 0.7, GREEN) + C(x + 1.2, b - z + 16.4, 0.7, GOLD);
/** A survey drone in somebody's net, its lamp still going. */
const netted = (x, y) => E(x, y, 7, 2.4, '#10130f', op(0.6)) + RR(x - 5, y - 4, 10, 4.4, 1.6, '#c4cad3') + R(x - 5, y - 2, 10, 2, '#7f8894') + L(`M${x - 8} ${y - 4.6}h5M${x + 3} ${y - 4}l5 -2.4`, '#dfe6f2', 0.8) + C(x + 2, y - 1.6, 1, RED) + L(times(6, (i) => `M${x - 9 + i * 3.4} ${y + 2}l3 -8M${x - 8 + i * 3.4} ${y - 6}l3 8`), '#8fae9a', 0.4) + times(4, (i) => C(x - 8 + i * 5, y + 2.4, 0.9, '#d8743a'));
/** A sampan with its lamp lit; `s` how big. */
const sampan = (x, b, s = 1) => `<g transform="translate(${x} ${b}) scale(${s})">${E(26, 0, 30, 2.6, '#05080a', op(0.6)) + P('M-3 -10Q6 -5 26 -5T56 -11Q53 1 42 1H9Q0 1 -3 -10Z', '#5c4330') + P('M-3 -10Q6 -5 26 -5T56 -11L55 -8.4Q44 -3 26 -3T-2 -7.6Z', '#a88a62') + P('M14 -5Q14 -17 27 -17T40 -5Z', '#6f6a4a') + L('M18 -5Q18 -15 21 -16.4M24 -5V-17M30 -5V-17M36 -5Q36 -14 33 -16.4', '#4a4832', 0.8) + P('M17 -5Q17 -13 24 -14V-5Z', '#1c1712') + R(44, -24, 1, 17, '#a88a62') + RR(42.4, -23, 4, 5, 1, WARM) + L('M50 -9L62 -22', '#a88a62', 1) + R(4, -13, 7, 5, '#35606a') + R(4, -13, 7, 0.8, '#7fa3a6') + C(-2, -9, 1.3, RIBBON)}</g>`;

export const silt = {
  K: { floor: '#34332b', alt: ['#3a3930', '#2f2e27'], line: '#2f2e27', cell: [30, 14], wall: ['#6f7a78', '#46504f', '#a3aeaa'], inside: ['#54452f', '#5e4e36'], back: ['#4c5654', '#3b4442'], glow: WARM, room: ['#4a5a3c', '#a5b086'] },
  low: true,
  behind(r) { // the flats, the next rows of homes, the Docks' cranes over the water, and what is going up next door
    let s = R(-200, -200, 760, 204, '#0b1416') + R(-200, -58, 760, 40, '#1d3034', op(0.6)) + R(-200, -40, 760, 22, '#4a4a36', op(0.5)), win = '';
    for (let x = -200; x < 560;) { const w = 9 + r() * 16, h = 8 + r() * 22; s += R(r2(x), r2(-36 - h), r2(w), r2(h + 6), '#14222a'); for (let k = 0; k < 4; k++) if (r() < 0.5) win += `M${r2(x + 2 + r() * (w - 4))} ${r2(-34 - r() * h)}h1.2v1h-1.2Z`; x += w + r() * 5; }
    s += P(win, GOLD, op(0.55)) + [-60, 36, 210].map((x) => L(`M${x} -30V-62M${x + 9} -30V-62M${x - 14} -56H${x + 34}M${x + 5} -70L${x + 32} -56M${x + 5} -70L${x - 13} -56M${x + 5} -70V-56`, '#26383e', 1.8) + C(x + 5, -71, 1, RED)).join(''); // the Docks
    s += [104, 146].map((x, i) => R(x, -58 + i * 9, 24, 34 - i * 9, '#1c2a2c') + L(times(4, (j) => `M${x} ${-52 + i * 9 + j * 7}h24`) + times(3, (j) => `M${x + 6 + j * 6} ${-58 + i * 9}v${34 - i * 9}`), '#40544f', 0.7)).join('') + L('M134 -26V-82M112 -76H172M134 -82L168 -76M134 -82L114 -76M160 -76V-60', '#7a6a3a', 1.2) + C(134, -83, 1.1, RED) + R(131, -73, 6, 5, PALE, op(0.8)); // the development on the flats
    s += R(-200, -28, 760, 32, '#1a2a2c') + P(times(60, () => `M${r2(-198 + r() * 750)} ${r2(-27 + r() * 12)}h${r2(3 + r() * 9)}v.6h-5Z`), '#3c5a5a') + R(-200, -12, 760, 16, '#2b2c25') + P(times(40, () => `M${r2(-198 + r() * 750)} ${r2(-10 + r() * 10)}h${r2(6 + r() * 12)}v1h-9Z`), '#3f4a42');
    for (let x = -196; x < 226;) { const w = 18 + r() * 15, h = 11 + r() * 7, [c, f, e] = choose(r, TINS), b = 0; if (r() < 0.82) { s += times(3, (i) => R(r2(x + 1 + i * (w / 2 - 1.4)), b - 7, 1.2, 8, '#17130d')) + R(r2(x), r2(b - 6 - h), r2(w), r2(h), f) + L(times(w / 3, (i) => `M${r2(x + 1.6 + i * 3)} ${r2(b - 6 - h)}v${r2(h)}`), '#000', 0.5, op(0.25)) + P(`M${r2(x - 1.6)} ${r2(b - 6 - h)}l2 -4h${r2(w - 1)}l2.2 4Z`, c) + R(r2(x - 1.6), r2(b - 6.6 - h), r2(w + 3.2), 0.8, e) + (r() < 0.7 ? R(r2(x + 4), r2(b - 2.6 - h), 5, 4.4, r() < 0.7 ? WARM : '#f2a65a') : '') + R(r2(x + w - 7), b - 14, 4, 8, '#17130d') + (r() < 0.6 ? ribbon(r2(x + w - 8.4), b - 13.4) : ''); } x += w + 3 + r() * 9; }
    return s + relay(8, 2, 48) + relay(214, 2, 42) + L('M8 -39Q110 -18 214 -33', '#0b0d0e', 0.8);
  },
  ground({ site, of, r, light }) {
    const water = of('sp-water'), creek = water.find((q) => q.y === 0), quay = of('sp-pier')[0], bridge = of('sp-jetty')[0], rip = (q, n, c) => P(times(n, () => `M${r2(q.x + 2 + r() * (q.w - 14))} ${r2(q.y + 2 + r() * (q.h - 4))}h${r2(3 + r() * 8)}v.6h-5Z`), c);
    // mud: ripples the tide left, pools, footprints
    let s = R(-200, 2, 760, 212, '#34332b');
    for (const [c, n] of [['#3b392f', 26], ['#2d2c25', 26], ['#403c2f', 12]]) s += P(times(n, () => { const x = r2(-60 + r() * 460), y = r2(4 + r() * 200), a = r2(12 + r() * 26), b = r2(2.4 + r() * 5); return `M${x} ${y}q${a * 0.4} ${-b} ${a} ${-b * 0.4}t${a * 0.7} ${b}q${-a * 0.5} ${b * 1.2} ${-a} ${b * 0.7}t${-a * 0.7} ${-b * 1.3}Z`; }), c);
    // the tide's own channels, running down to the creek, and what it left: a net spread to dry, a keel's ribs, an old mooring chain
    s += L('M360 116Q318 118 300 134T252 146Q232 150 222 168T204 206M300 134Q312 150 338 152', '#25241d', 7, 'stroke-linecap="round"') + L('M360 116Q318 118 300 134T252 146Q232 150 222 168T204 206M300 134Q312 150 338 152', '#1f3236', 4, 'stroke-linecap="round"') + L('M352 115Q322 118 306 129M286 139Q262 143 246 147', '#5a8080', 0.7);
    s += L(times(9, (i) => `M${268 + i * 6} 176l-8 15M${262 + i * 6} 176l8 15`), '#6f8a78', 0.45) + L('M258 176h64l4 15h-70Z', '#c9b88a', 0.7) + times(9, (i) => C(259 + i * 7.6, 191, 1.2, i % 3 ? '#d8743a' : '#e8e2d0'));
    s += L('M214 92Q196 88 184 96', '#5c4330', 2) + L(times(5, (i) => `M${188 + i * 6} ${95 - i * 0.8}q-3 -4 -1 -7M${188 + i * 6} ${95 - i * 0.8}q3 3 1 6`), '#7a6246', 1.1);
    s += L(times(46, () => { const x = r2(-20 + r() * 380), y = r2(8 + r() * 196), w = 8 + r() * 16; return `M${x} ${y}q${r2(w / 4)} -1.4 ${r2(w / 2)} 0t${r2(w / 2)} 0`; }), '#45443a', 0.8) + L(times(30, () => { const x = r2(-20 + r() * 380), y = r2(8 + r() * 196); return `M${x} ${y}q4 1.4 8 0`; }), '#27261f', 0.8);
    for (const [x, y, a, b] of [[204, 128, 13, 3.4], [16, 118, 10, 2.6], [344, 176, 12, 3], [100, 156, 9, 2], [184, 60, 13, 4]]) s += E(x, y, a + 1.6, b + 1, '#27261f') + E(x, y, a, b, '#22363a') + L(`M${x - a * 0.5} ${y - b * 0.2}h${r2(a * 0.7)}M${x - a * 0.1} ${y + b * 0.4}h${r2(a * 0.5)}`, '#5a8080', 0.6);
    // duckboards along the ways through
    const way = [site.paths.in.slice(1), site.paths.inside.slice(0, -1)].flat(), seen = new Set();
    for (let i = 1; i < way.length; i++) { const [a, b] = [way[i - 1], way[i]]; if (a[0] !== b[0] && a[1] !== b[1]) continue; const v = a[0] === b[0], x = Math.min(a[0], b[0]) - (v ? 6 : 2), y = Math.min(a[1], b[1]) - (v ? 2 : 4), w = v ? 12 : Math.abs(a[0] - b[0]) + 4, h = v ? Math.abs(a[1] - b[1]) + 4 : 8, k = `${x},${y}`; if (seen.has(k) || y > 205) continue; seen.add(k); s += R(x + 1, y + 1.6, w, h, '#1b1a15', op(0.7)) + (v ? R(x, y, w, h, '#33281a') + times(h / 4, (j) => R(x, y + j * 4, w, 3, j % 5 === 2 ? '#7f6a4a' : '#6b563c') + R(x, y + j * 4, w, 0.6, '#94784f')) : R(x, y, w, h, '#33281a') + times(w / 4, (j) => R(x + j * 4, y, 3, h, j % 5 === 2 ? '#7f6a4a' : '#6b563c') + R(x + j * 4, y, 3, 0.6, '#94784f'))); }
    // the creek, its bank, the bridge on its pontoons
    s += R(creek.x - 5, 2, 330, creek.h + 4, '#25241d') + R(creek.x, 2, 320, creek.h - 2, '#15292d') + rip({ ...creek, w: 200 }, 34, '#2c4a4e') + rip({ ...creek, w: 190 }, 16, '#4f7674') + L(`M${creek.x - 5} 2V${creek.h + 6}H560`, '#4d4a3c', 1.2);
    s += times(6, (i) => RR(bridge.x - 4, 6 + i * 17, bridge.w + 8, 6, 2, '#0d1719') + RR(bridge.x - 4, 4.6 + i * 17, bridge.w + 8, 6, 2, i % 2 ? '#35606a' : '#7a5a46') + R(bridge.x - 3, 5 + i * 17, bridge.w + 6, 0.9, i % 2 ? '#7fa3a6' : '#b08468')) + R(bridge.x, 0, bridge.w, bridge.h + 5, '#33281a') + times((bridge.h + 4) / 4, (j) => R(bridge.x, j * 4, bridge.w, 3.1, j % 6 === 4 ? '#8a7450' : '#6b563c') + R(bridge.x, j * 4, bridge.w, 0.6, '#a88a62')) + L(`M${bridge.x + 0.6} 0V${bridge.h + 4}M${bridge.x + bridge.w - 0.6} 0V${bridge.h + 4}`, '#c9b88a', 0.9);
    s += times(3, (i) => [bridge.x - 1, bridge.x + bridge.w - 0.6].map((x) => R(x, 14 + i * 32, 1.6, 11, WOOD[2]) + (i === 1 ? '' : ribbon(x + 0.8, 15 + i * 32))).join(''));
    for (const y of [20, 52, 86]) { s += RR(bridge.x + bridge.w - 1.6, y - 4, 3.4, 4.4, 1, WARM); light(bridge.x + 9, y + 3, 24, 11, WARM, 0.6); }
    s += sampan(244, 34, 0.62) + sampan(318, 72, 0.7); light(272, 24, 12, 6, WARM, 0.5); light(350, 60, 14, 6, WARM, 0.5);
    // the Signal 10 marker in the shallows, its water line painted, incense at its foot
    s += E(254, 92, 11, 2.4, '#0d1719') + box(250, 86, 7, 5, 30, '#9a9a8e', '#75766c', '#c4c4b4') + R(250, 66, 7, 1.6, RIBBON) + L('M251.4 72h4M251.4 75h3M251.4 78h4', '#33342e', 0.8) + times(3, (i) => R(251 + i * 2.2, 88, 0.6, 4, '#c6453f') + C(251.3 + i * 2.2, 88, 0.6, LAMP)); light(254, 92, 13, 6, WARM, 0.5);
    // the quay: old pier timbers, bollards, the drop, the tide beyond
    s += R(-200, quay.y - 1.6, 760, 1.6, '#1b1a15') + R(-200, quay.y, 760, quay.h + 5, '#5a4832') + L(times(3, (i) => `M-200 ${quay.y + 6.2 + i * 6.2}h760`), '#33281a', 0.9) + L(times(40, () => { const x = Math.round(-196 + r() * 750), j = Math.floor(r() * 4); return `M${x} ${r2(quay.y + 0.4 + j * 6.2)}v5.6`; }), '#33281a', 0.8) + P(times(26, () => `M${r2(-196 + r() * 750)} ${r2(quay.y + 1.4 + Math.floor(r() * 4) * 6.2)}h${r2(8 + r() * 14)}v3.4h-9Z`), '#6d583d', op(0.7)) + R(-200, quay.y, 760, 0.9, '#94784f');
    s += R(-200, 237, 760, 6, '#33281a') + R(-200, 237, 760, 0.9, '#a88a62') + times(30, (i) => R(-196 + i * 26, 238, 4, 8, '#241b11') + R(-196 + i * 26, 243, 4, 3, '#4f6a4a')) + R(-200, 246, 760, 200, '#112226') + rip({ x: -190, y: 246, w: 740, h: 50 }, 90, '#24403f') + rip({ x: -190, y: 246, w: 740, h: 40 }, 34, '#4f7674') + P(times(12, () => `M${r2(r() * 340)} ${r2(250 + r() * 9)}h${r2(3 + r() * 5)}v.8h-4Z`), WARM, op(0.4));
    if (site.parts.approach === 'tide-steps') { const x = 128; s += times(3, (i) => R(x - i * 2, 236 + i * 3.6, 62 + i * 4, 4, ['#8e8f84', '#7b7c72', '#5f655c'][i]) + R(x - i * 2, 236 + i * 3.6, 62 + i * 4, 0.8, '#c4c4b4')) + L(times(4, (i) => `M${x + 8 + i * 13} 238v5`), RIBBON, 0.9); }
    s += netted(322, 160);
    const a = of('sp-building')[0], t = site.parts.target; let on = '';
    if (t === 'survey-pad') on = R(a.x + 2.6, a.y + 2.6, a.w - 5.2, a.h - 5, '#6d7682') + L(times(a.w / 12, (i) => `M${a.x + 8 + i * 12} ${a.y + 3}v${a.h - 6}`) + times(a.h / 12, (i) => `M${a.x + 3} ${a.y + 12 + i * 12}h${a.w - 6}`), '#59616f', 0.6) + R(62, 43, 34, 25, '#0f2a34') + L('M66 62l6 -9l7 4l6 -8l7 5M66 47h9M84 64h8', CYAN, 0.8) + L('M64 45h30v21h-30Z', '#d8a92c', 0.8, 'stroke-dasharray="3 1.6"'); // a plan of the shelf, and the line somebody means to put round it
    else if (t === 'pump-house') on = R(35, 57, 46, 27, '#14181a') + L('M35 57h46v27h-46Z', '#7fa3a6', 1.4) + times(2, (i) => E(47 + i * 22, 71, 9, 7, '#39525e') + E(47 + i * 22, 70, 8, 6, '#6f9c9a') + E(47 + i * 22, 70, 3.4, 2.6, i ? '#b08468' : '#dfe6f2') + L(`M${47 + i * 22} 63v14M${39 + i * 22} 70h16`, '#284446', 1)) + L('M56 71h4M81 66h22M81 75h22', '#a5b0ac', 2.4); // the two pumps in their pit, one with a newer hub
    else if (t === 'high-water-kitchen') on = R(33, 48, 40, 23, '#7a3a34') + L('M35 50h36v19h-36Z', '#c9925a', 0.7) + times(2, (i) => E(44 + i * 18, 60, 6, 4.4, '#14110d') + E(44 + i * 18, 59, 5.4, 3.8, '#59616f') + E(44 + i * 18, 59, 4, 2.7, ['#c9743a', '#e8e2d0'][i])); // two big pots on the mat
    else on = times(8, (i) => R(23 + (i % 4) * 8.6, 72 + Math.floor(i / 4) * 11, 7, 9, '#39525e') + R(23 + (i % 4) * 8.6, 72 + Math.floor(i / 4) * 11, 7, 1, '#7fa3a6') + C(26.4 + (i % 4) * 8.6, 77 + Math.floor(i / 4) * 11, 0.9, i % 5 === 3 ? GOLD : GREEN)) + L('M22 70h36v24', '#b8323f', 0.8); // cells on charge
    return { under: s, within: on };
  },
  wall(site, a, y, w, Z, i, r) {
    const t = site.parts.target, x = a + 2, k = w - 4, top = y + 6 - Z;
    if (t === 'pump-house') return i % 2 ? R(x, top + 4, k, 3.4, '#7fa3a6') + R(x, top + 10, k, 3.4, '#b08468') + R(x, top + 4, k, 0.8, '#dfe6f2') + C(x + k / 2, top + 5.6, 4, '#dfe6f2') + C(x + k / 2, top + 5.6, 3, '#14181a') + L(`M${x + k / 2} ${top + 5.6}l1.6 -1.8`, RED, 0.8) + R(x + k * 0.2, top + 9.4, 2.4, 4.8, '#c9b88a') : R(x + 1, top + 1, k - 2, 13, '#14181a') + L(times(4, (j) => `M${x + 2.6} ${top + 3.6 + j * 2.8}h${r2(k * (0.3 + ((j * 3) % 4) * 0.1))}`), '#e8e2d0', 0.8); // pipes and a gauge; the rota on a slate
    if (t === 'survey-pad') return R(x, top, k, 15, '#c4cad3') + R(x, top, k, 1, '#f2f6fa') + (i % 2 ? R(x + 1.6, top + 2, k - 3.2, 9, '#0f2a34') + L(`M${x + 3} ${top + 9}l${k * 0.2} -4l${k * 0.2} 2l${k * 0.25} -5`, CYAN, 0.8) + C(x + k * 0.62, top + 5, 1, RED) : R(x + 2, top + 2.6, k - 4, 8, '#e8e2d0') + L(`M${x + 3} ${top + 5}h${k - 7}M${x + 3} ${top + 8}h${k * 0.5}`, '#59616f', 0.7)); // a plan of the shelf with somebody else's line on it
    if (t === 'battery-shed') return R(x, top + 1, k, 14, '#1b2428') + times(2, (j) => R(x + 0.6, top + 2 + j * 6.6, k - 1.2, 5, '#39525e') + R(x + 0.6, top + 2 + j * 6.6, k - 1.2, 0.7, '#7fa3a6') + times((k - 3) / 3, (m) => C(x + 2.4 + m * 3, top + 4.8 + j * 6.6, 0.8, r() < 0.65 ? GREEN : r() < 0.5 ? GOLD : '#14181a')));
    return i % 2 ? R(x, top + 6, k, 1, WOOD[2]) + R(x, top + 13, k, 1, WOOD[2]) + times(k / 4, (j) => C(x + 2 + j * 4, top + 4, 1.7, ['#c9743a', '#d8cbb0', '#7fae9a'][j % 3]) + R(x + 0.8 + j * 4, top + 9, 2.6, 4, ['#7fa3a6', '#b8404a', '#d8a92c'][(j + i) % 3])) : R(x + 1, top + 1, k - 2, 11, '#14110d') + R(x + 2, top + 2, k - 4, 9, WARM, op(0.8)) + R(x + k / 2, top + 2, 0.8, 9, '#14110d') + ribbon(x + 1.4, top + 1);
  },
  cover(q, { site, r, light, inside }) {
    const { x, y, w, h } = q, t = site.parts.target;
    if (q.cls === 'sp-stable') { light(x + w / 2, y + h + 3, w * 0.5, 7, WARM, 0.6); return ['home', 18, home(q, r), { up: 1, fades: true, shade: 14 }]; }
    if (q.cls === 'sp-desk') return ['table', 8, table(x, y, w, h, t === 'high-water-kitchen' ? times(w / 6, (i) => E(x + 3.4 + i * 6, y - 5, 2.2, 1.3, '#e8e2d0') + E(x + 3.4 + i * 6, y - 5.3, 1.4, 0.8, '#c9743a')) + L(`M${x + 9} ${y - 7}q-1.6 -2.4 0 -4.6t0 -4.4`, PALE, 0.7, op(0.4)) : t === 'survey-pad' ? R(x + 3, y - 14, 10, 7, '#10141b') + R(x + 4, y - 13.2, 8, 5.2, '#1f7f7c') + L(`M${x + 5} ${y - 9.6}l2 -2l2 1l2 -2`, CYAN, 0.6) : R(x + 3, y - 10, 6, 4, '#c8743a') + R(x + 11, y - 9, 5, 3, '#7fa3a6') + C(x + w - 3, y - 6, 1.2, '#dfe6f2')), { up: 6, fades: true }];
    if (q.cls !== 'sp-cover' || inside) return null;
    if (w === 18 && h === 16) { light(x + w / 2, y + h + 3, 18, 7, WARM, 0.5); return ['hut', 22, hut(x, y, w, h), { fades: true, shade: 16 }]; }
    if (q.fill === '#6b5a2e') return ['survey', 9, survey(x, y, w, h), { up: 5, fades: true }];
    if (h === 10 && w === 18 && y > 190) return ['handcart', 9, handcart(x, y, w, h, r), { fades: true }];
    if (w >= 26 && q.fill === '#4a3a28') return ['hull', 13, hull(x, y, w, h, r), { up: 0, fades: true }];
    if (q.fill === '#2b3f4a' || q.fill === '#3a3344') { light(x + w / 2, y + h + 2, w * 0.7, 6, GREEN, 0.3); return ['packs', 15, stackOf(x, y, w, h, r), { up: 3, fades: true }]; }
    if (w < 12) return ['pipes', 9, box(x, y, w, h, 9, '#6f9c9a', '#284446', '#a3c4c0') + times(2, (i) => R(x + 1 + i * 4.6, y - 9, 3.4, h, i ? '#b08468' : '#7fa3a6') + C(x + 2.7 + i * 4.6, y + h - 4.6, 1.8, '#0d1719') + L(`M${x + 1 + i * 4.6} ${y - 2}h3.4M${x + 1 + i * 4.6} ${y + 6}h3.4`, '#c9b88a', 0.9)), { fades: true }]; // lengths of pipe for the pump
    return w > 12 && r() < 0.55 ? ['nets', 4, nets(x, y, w, h), { up: 16 - h > 0 ? 16 - h : 8, fades: true }] : ['salvage', 13, salvage(x, y, w, h, r), { fades: true }];
  },
  fence: (x1, x2, y) => { const n = Math.max(1, Math.round((x2 - x1) / 18)), at = (i) => r2(Math.min(x1 + (i * (x2 - x1)) / n, x2 - 2)); return times(n + 1, (i) => R(at(i), y - 12, 2, 12, WOOD[2]) + R(at(i) + 1.3, y - 12, 0.7, 12, WOOD[1]) + (i % 3 === 1 ? ribbon(at(i) + 1, y - 10) : '')) + L(times(n, (i) => `M${at(i) + 1} ${y - 10.4}Q${r2((at(i) + at(i + 1)) / 2 + 1)} ${y - 6.6} ${at(i + 1) + 1} ${y - 10.4}M${at(i) + 1} ${y - 5.6}Q${r2((at(i) + at(i + 1)) / 2 + 1)} ${y - 2.4} ${at(i + 1) + 1} ${y - 5.6}`), '#c9b88a', 0.9); },
  stand({ site, of, put, light, perchHere, FEET }) { // the watch platform: decking on the stumps of the old pier
    const q = of('sp-stand')[0], { x, y, w, h } = q, z = 40, b = y + h, f = b - z, t = y - z, [px] = site.points.perch, feet = f - 1.4, [vx] = site.points.van;
    let s = R(x + 2, f, w - 4, z, '#191a16', op(0.75)) + [x + 2, x + w * 0.35, x + w * 0.65, x + w - 8].map((u) => R(r2(u), f, 6, z, '#6d6e64') + R(r2(u), f, 1.6, z, '#9a9a8e') + R(r2(u), b - 9, 6, 9, '#4c5a48') + R(r2(u), b - 14, 6, 1, RIBBON)).join('') + L(`M${x + 5} ${b - 3}L${x + w * 0.38} ${f + 5}M${x + w - 6} ${b - 3}L${x + w * 0.7} ${f + 5}`, WOOD[2], 1.6);
    s += planks(x - 3, t, w + 6, h, 6) + P(`M${x - 1} ${t + 2}h24l2 17h-26Z`, '#35606a') + L(`M${x + 6} ${t + 2}v17M${x + 15} ${t + 2}l1 17`, '#24434b', 0.8) + R(x + 38, t + 4, 10, 6, WOOD[0]) + R(x + 38, t + 10, 10, 3, WOOD[1]) + C(x + 45, t + 6.4, 1.6, '#e8e2d0') + relay(x + 7, t + 15, 32) + perchHere(px, feet) + R(x - 3, f, w + 6, 4, WOOD[1]) + R(x - 3, f, w + 6, 1, WOOD[2]) + L(`M${x - 1} ${f}v-6h${px - x - 14}v6M${px + 15} ${f}v-6`, WOOD[2], 1) + R(x + w - 6, f - 9, 0.9, 9, WOOD[2]) + RR(x + w - 7.6, f - 10, 4, 5, 1, WARM);
    put('stand', q, z, s, { up: 14, fades: true, shade: 22 }); light(x + w / 2, b + 4, 36, 9, WARM, 0.6);
    if (site.parts.target === 'survey-pad') { put('flood', { x: 30, y: 27, w: 4, h: 3 }, 48, R(31.4, -16, 1.4, 46, '#aab3c4') + R(28, 27, 8, 3, '#59616f') + R(25, -21, 15, 7, '#59616f') + times(3, (i) => R(26 + i * 4.6, -20, 3.6, 5, PALE)) + P('M27 -14h11L92 26H20Z', PALE, op(0.08)), { fades: false, through: true, shade: 0 }); light(66, 66, 60, 40, PALE, 0.6); }
    const bx = vx > 180 ? vx + 14 : vx < 50 ? vx + 22 : vx - 58; put('boat', { x: bx - 3, y: 246, w: 62, h: 8 }, 22, sampan(bx, 256), { up: -4, fades: true, shade: 0 }); light(bx + 45, 246, 26, 8, WARM, 0.8); // the boat that brought them
    return { perch: [px, feet - FEET], raise: {} };
  },
};
