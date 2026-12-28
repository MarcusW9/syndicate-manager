// The city round a tilted street (2026-12-23, slice 4 of drafts/PLAN-fight-look.md; the owner: "more high rises and rooftop sort of maps", "random
// drone flying around maybe flying vehicles and other futuristic ideas"). Picture only: what ui/tiltStreet.js puts past the edge of the map, how tall
// it draws the blocks nobody goes into, what is on their roofs, and what flies over it all.
//
// A place has one of its district's cities (CITIES), picked from its key as its light is (ui/sitemood.js moodFor), so a job always looks the same:
//   low      as first drawn: a low skyline, bare roofs
//   towers   high-rises: tenements over the shops, caged balconies, washing on poles, tall signs, more of them behind
//   roofs    (Old Town) tin huts, tanks, aerials and gardens on the roofs, and lower roofs behind
// What flies keeps to the sky past the far edge of the map, so it never covers a person or passes for a drone in the fight; over the street itself
// there is only its shadow on the ground. Pure strings, seeded, no DOM.
import { hashRng } from '../core/rng.js';
import { R, P, L, C, E, op, times, choose, box } from './tiltdraw.js';

/** Each district's cities, with how often each comes up. */
export const CITIES = { docks: [['towers', 3], ['low', 2]], oldTown: [['towers', 4], ['roofs', 4], ['low', 2]], rooftop: [['towers', 1], ['roofs', 1]] };
/** A place's city. key: the job's or stop's (core/multimap.js runPlace), as for its light. */
export function cityFor(key, look) {
  const list = CITIES[look]; if (!list) return 'low';
  let k = hashRng('city', key)() * list.reduce((s, [, w]) => s + w, 0);
  for (const [id, w] of list) { if (k < w) return id; k -= w; }
  return list[0][0];
}

const WARM = '#f2c85a', CYAN = '#5ff5e6', TEAL = '#5fd8cc', RED = '#ff5a72', PINK = '#ff8098', AMBER = '#f2a65a';
/** Painted concrete, gone dull: [wall, shaded, edge]. */
const PAINTS = [['#4d5f60', '#3a494b', '#7b9391'], ['#6a5054', '#513d42', '#9a787c'], ['#63593f', '#4b432f', '#92855f'], ['#4a526b', '#373e53', '#7480a3'], ['#5b5560', '#443f49', '#877f8e']];
const CLOTHES = ['#c9564f', '#4f8fa0', '#d8cbb0', '#6b70ad', '#b59a55', '#e4e0d6'];

/**
 * The front of a high-rise, from its top edge down: a slab line at every floor, windows in bays, air-con boxes, caged balconies and washing out on
 * poles. s: how big a floor is drawn (1 near, less further off). Everything of one colour is one path, so a whole tower is about twenty shapes.
 */
export function tower(x, top, w, h, r, { s = 1, lit = 0.3, paint = choose(r, PAINTS), plain = false } = {}) {
  const FH = 11 * s, bays = Math.max(1, Math.round(w / (14 * s))), bw = w / bays, floors = Math.ceil(h / FH), d = { dark: '', shade: '', warm: '', teal: '', amber: '', ac: '', fan: '', cage: '', pole: '' }, wash = {}, caged = Array.from({ length: bays }, () => !plain && r() < 0.4);
  for (let j = 0; j < floors; j++) for (let i = 0; i < bays; i++) {
    const a = x + i * bw + bw * 0.16, b = top + j * FH + 2.6 * s, ww = bw * 0.62, wh = 5.6 * s; if (b + wh > top + h) continue;
    const k = r(); d[k < lit * 0.6 ? 'warm' : k < lit * 0.8 ? 'amber' : k < lit ? 'teal' : 'dark'] += `M${a} ${b}h${ww}v${wh}h${-ww}Z`;
    if (s > 0.8) d.shade += `M${a + ww * 0.48} ${b}h${0.7 * s}v${wh}h${-0.7 * s}Z`;
    if (plain) continue;
    if (caged[i]) { d.cage += `M${a - 1} ${b + 1.6}h${ww + 2}v${wh}h${-ww - 2}ZM${a - 1} ${b + 1.6 + wh / 2}h${ww + 2}`; if (s > 0.8) for (let u = a + 1.4; u < a + ww; u += 2.6) d.cage += `M${u} ${b + 1.6}v${wh}`; }
    else if (r() < 0.45) { const u = a + ww * 0.55; d.ac += `M${u} ${b + wh - 0.6}h4.4v3.4h-4.4Z`; d.fan += `M${u + 1} ${b + wh + 0.5}h1.6v1.4h-1.6Z`; }
    if (r() < 0.12) { d.pole += `M${a} ${b + wh + 1}l${bw * 0.7} 1.6`; for (let u = 0; u < 3; u++) { const c = choose(r, CLOTHES); wash[c] = `${wash[c] ?? ''}M${a + 1 + u * 3.2} ${b + wh + 1.2 + u * 0.5}h2.4v${2.6 + r() * 1.6}h-2.4Z`; } }
  }
  return R(x, top, w, h, paint[1]) + P(times(bays, (i) => (i % 2 ? '' : `M${x + i * bw} ${top}h${bw}v${h}h${-bw}Z`)), paint[0]) + P(times(floors, (j) => `M${x} ${top + j * FH}h${w}v${0.9 * s}h${-w}Z`), paint[2], op(0.5))
    + P(d.dark, '#141b26') + P(d.warm, WARM, op(0.85)) + P(d.amber, AMBER, op(0.8)) + P(d.teal, TEAL, op(0.75)) + (d.shade && P(d.shade, '#0c0f15', op(0.7))) + (d.ac && P(d.ac, '#8a94a6') + P(d.fan, '#2b323e')) + (d.cage && L(d.cage, '#a3adbd', 0.35, op(0.75))) + (d.pole && L(d.pole, '#aab3c4', 0.4)) + Object.entries(wash).map(([c, p]) => P(p, c)).join('')
    + L(`M${x + w * 0.5} ${top}v${h}`, '#23282f', 1.1 * s) + R(x, top, 1, h, paint[2], op(0.6)) + R(x + w - 3 * s, top, 3 * s, h, '#000', op(0.22));
}
/** A tall lit sign on a bracket, bars of light for its characters. */
export const tallSign = (x, y, h, c, back, w = 8) => R(x - 3, y + 4, 4, 1, '#59616f') + R(x - 3, y + h - 6, 4, 1, '#59616f') + R(x - 0.8, y - 0.8, w + 1.6, h + 1.6, '#0b0d12') + R(x, y, w, h, back) + L(times((h - 3) / 9, (i) => [`M${x + 1.6} ${y + 2.6 + i * 9}h${w - 3.2}M${x + w / 2} ${y + 1.6 + i * 9}v6.4M${x + 1.6} ${y + 5.8 + i * 9}h${w - 3.2}`, `M${x + 1.6} ${y + 2 + i * 9}h${w - 3.2}v5.4h${3.2 - w}ZM${x + 1.6} ${y + 4.7 + i * 9}h${w - 3.2}`][i % 2]), c, 0.9);

// ---- roofs people live on
export const TIN = [['#4d6a74', '#334a53', '#7fa1ac'], ['#6d4a40', '#4c332c', '#a0746a'], ['#4f6350', '#374638', '#7f987f']];
/** A tin hut: a corrugated roof, a door and a lit window. */
export const hut = (x, y, w, h, z, r) => { const c = choose(r, TIN); return box(x, y, w, h, z, c[0], c[1], c[2]) + L(times(w / 2.6, (i) => `M${x + 1.4 + i * 2.6} ${y - z + 0.6}v${h}`), '#000', 0.7, op(0.22)) + R(x + 2, y + h - z + 2.4, 4, z - 2.4, '#1a1e26') + R(x + w - 7, y + h - z + 2.6, 4.6, 3.4, r() < 0.7 ? WARM : '#1b2533') + R(x + w * 0.4, y - z + h * 0.3, 4, 3, '#8a6a3c'); };
export const aerial = (x, b, h) => L(`M${x} ${b}v${-h}M${x - 4} ${b - h + 1.4}h8M${x - 3} ${b - h + 4}h6M${x - 2} ${b - h + 6.6}h4`, '#8b98b0', 0.6);
export const plants = (x, y, n) => times(n, (i) => R(x + i * 5, y - 2.6, 4, 2.6, '#7a4a36') + C(x + 1 + i * 5, y - 3.8, 1.7, '#3f7a55') + C(x + 3 + i * 5, y - 4.2, 1.6, '#4f9468'));
export const pad = (x, y) => E(x, y, 9, 4.6, '#1c232e') + `<ellipse cx="${x}" cy="${y}" rx="7.4" ry="3.6" fill="none" stroke="${CYAN}" stroke-width=".7" opacity=".85"/>` + L(`M${x - 2.4} ${y - 1.6}v3.2M${x + 2.4} ${y - 1.6}v3.2M${x - 2.4} ${y}h4.8`, CYAN, 0.7);
/** A roof as a village: huts at the back, a drone pad, washing, plants, aerials. (x, y, w, h) is the roof as drawn; clear: a span [a, b] along the front kept bare. */
export function roofVillage(x, y, w, h, r, clear = null) {
  const back = y + 9, wide = Math.min(26, w * 0.3); let s = R(x + 3, y + h * 0.52, w - 6, 0.7, '#242b38') + hut(x + 4, back + 4, wide, 12, 11, r) + hut(x + 6 + wide, back + 1, wide * 0.8, 11, 15, r) + aerial(x + 10, back + 2, 15) + aerial(x + wide + 14, back - 6, 12);
  if (w > 60) s += hut(x + w - 25, back + 5, 20, 13, 10, r) + aerial(x + w - 9, back + 4, 17);
  s += L(`M${x + wide + 6} ${back + 18}Q${x + w * 0.6} ${back + 23} ${x + w - 8} ${back + 17}`, '#aab3c4', 0.4) + times((w - wide - 22) / 8, (i) => R(x + wide + 11 + i * 8, back + 19.4 + (i % 2), 4.4, 5, CLOTHES[(i * 5) % 6]));
  const open = (a, b) => !clear || b < clear[0] || a > clear[1];
  if (open(x + 5, x + 24)) s += pad(x + 14, y + h - 9); if (open(x + w - 24, x + w - 4)) s += plants(x + w - 24, y + h - 4, 4); if (open(x + 28, x + 44)) s += plants(x + 29, y + h - 4, 3);
  return s;
}

// ---- past the edge of the map
const haze = (y, h, c, o, w = 760) => R(-200, y, w, h, c, op(o));
/** A carp of light swimming between the towers: an advertisement as big as a building. */
const carp = (x, y) => { const body = 'M-26 1Q-18 -11 0 -11Q17 -11 25 1Q15 10 -2 10Q-18 10 -26 1Z'; let scales = ''; for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) scales += `M${-18 + i * 5 + (j % 2) * 2.5} ${-6 + j * 4}q2.5 3 5 0`;
  return `<g class="tm-carp"><g transform="translate(${x} ${y})">${P('M-24 1Q-34 -13 -42 -12Q-36 -3 -37 1Q-37 7 -43 14Q-33 13 -24 1Z', '#e0486a', op(0.8)) + P('M-10 -10Q-6 -20 8 -17Q5 -12 8 -9Z', '#e0486a', op(0.8)) + P('M2 9Q0 17 -8 18Q-8 12 -6 9Z', '#e0486a', op(0.75)) + P(body, '#f2708c', op(0.82)) + P('M-26 1Q-18 -11 0 -11Q17 -11 25 1Q10 -5 -26 1Z', '#ffd9e0', op(0.35)) + L(scales, '#ffd9e0', 0.6, op(0.75)) + L('M14 -8Q9 0 14 8', '#ffd9e0', 0.9) + C(19, -1.6, 1.8, '#fff1c4') + C(19.4, -1.6, 0.8, '#5a1226') + L('M24 3q5 1 5 5M22 5q3 2 2 5', '#ffd9e0', 0.6) + L('M-40 -4h62M-34 5h52', '#0a0e1a', 0.5, op(0.35))}</g></g>`; };
/** A tram on a viaduct between the towers. */
const rail = (y, w) => R(-200, y, w, 3.4, '#2c3342') + R(-200, y, w, 0.8, '#7480a3') + P(times(w / 58, (i) => `M${-180 + i * 58} ${y + 3}h4v16h-4Z`), '#232936');
const tram = R(0, -8.6, 64, 8.2, '#39465c') + R(0, -8.6, 64, 1, '#98a4b8') + times(9, (i) => R(3 + i * 6.8, -6.6, 5, 3.4, WARM)) + R(62, -4, 2, 2, '#fff1c4') + R(0, -1.6, 64, 0.8, CYAN);

/** Out to the side of the map, where only a wide screen looks: drawn with less on it. */
const aside = (x, w) => x + w < -10 || x > 370;
/** The high-rises past the far edge, from x -200 to `to`, standing on y `foot`. */
function towersBehind(to, foot, r) {
  let s = R(-200, -200, to + 200, 200 + foot, '#0a0e1a'), far = ''; const span = to + 200;
  for (let x = -200; x < to;) { const w = 14 + r() * 16, t = -52 - r() * 60; far += R(x, t, Math.min(w, to - x), foot - t, choose(r, ['#141b2b', '#182034', '#121826'])) + P(times(26, () => `M${x + 1.5 + r() * (w - 4)} ${Math.max(t, -66) + 2 + r() * 60}h1.5v1.2h-1.5Z`), choose(r, [WARM, TEAL, AMBER]), op(0.5)); x += w + r() * 5; }
  s += far + haze(-66, 66 + foot, '#24365c', 0.22, span);
  let x = -200, i = 0; while (x < to - 12) { const w = Math.min(28 + r() * 26, to - x), gap = i % 3 === 2 ? 26 + r() * 14 : 3 + r() * 5, t = r() < 0.6 ? -72 : -44 - r() * 16; s += tower(x, t, w, foot - t, r, { s: 0.72, lit: 0.3, plain: aside(x, w) }) + (t > -70 ? R(x - 1, t - 1.4, w + 2, 2, '#59616f') + aerial(x + w * 0.3, t, 10) + R(x + w * 0.55, t - 6, 9, 6, '#4b4238') : ''); if (r() < 0.6) { const [c, b] = choose(r, [[PINK, '#5a1226'], [CYAN, '#0f3b40'], [WARM, '#4d3a12']]); s += tallSign(x + w - 4, -46 + r() * 10, 30, c, b, 6); } x += w + gap; i++; }
  return s + haze(-72, 74 + foot, '#0c1426', 0.4, span);
}
/** Lower roofs past the lane, each a village, and high-rises beyond them. */
function roofsBehind(to, foot, r) {
  let s = R(-200, -200, to + 200, 200 + foot, '#0a0e1a');
  for (let x = -200; x < to;) { const w = 20 + r() * 22, t = -72 + r() * 14; s += tower(x, t, Math.min(w, to - x), foot - t, r, { s: 0.55, lit: 0.36, plain: true }); x += w + 4 + r() * 12; }
  s += haze(-66, 66 + foot, '#1c2c4c', 0.42, to + 200);
  for (let x = -200; x < to;) { const w = 58 + r() * 34, t = -36 + r() * 12, d = 17; s += tower(x, t + d, w, foot - t - d, r, { s: 0.78, lit: 0.26, plain: aside(x, w) }) + R(x, t, w, d, '#232a36') + L(`M${x + 0.7} ${t + d}V${t + 0.7}H${x + w - 0.7}V${t + d}`, '#6a7389', 1.2) + hut(x + 5, t + 4, 16, 8, 9, r) + (r() < 0.7 ? hut(x + w - 24, t + 5, 18, 8, 12, r) : pad(x + w - 14, t + 10)) + aerial(x + w * 0.45, t + 9, 15) + aerial(x + w * 0.56, t + 8, 11) + plants(x + 26, t + d - 1, 3); x += w + 3 + r() * 5; }
  return s + haze(-72, 74 + foot, '#0c1426', 0.3, to + 200);
}

/** Past the far edge of the map in a city other than `low`, from the left to `to`. */
export function beyond(city, look, to, foot, r) {
  let s = city === 'roofs' ? roofsBehind(to, foot, r) : towersBehind(to, foot, r);
  if (city === 'towers') s += rail(-17, to + 200);
  if (look === 'docks') s += R(-200, -9, to + 200, 11, '#343a45') + R(-200, -9, to + 200, 1, '#6a7389') + P(times((to + 200) / 16, (i) => `M${-190 + i * 16} -9h1v11h-1Z`), '#23272f'); // the harbour wall
  else if (look === 'oldTown') s += R(-200, 0, to + 200, 3, '#0b0c12');
  return s;
}

// ---- what flies
const glow = (x, y, w, c) => E(x, y, w, 1.6, c, op(0.35)) + R(x - w * 0.7, y - 0.4, w * 1.4, 0.8, c);
export const FLY = { // each flies to the right, its middle at 0,0
  taxi: () => glow(0, 5, 10, CYAN) + P('M-14 3V-1Q-13 -3 -9 -3.4L-5 -8H5L10 -3.4Q14 -3 14 0V3Z', '#b8323f') + P('M-4.4 -7.4H4.4L5 -8H-5Z', '#dfe6f2') + R(-5, -8.6, 10, 1.6, '#dfe6f2') + P('M-7.4 -3.4L-4.2 -7H-0.6V-3.4ZM0.6 -3.4V-7H4.6L8 -3.4Z', '#1c3a48') + R(-2.6, -11, 5.2, 2.2, '#ffe6b0') + R(12, -1, 2, 1.8, '#fff1c4') + R(-14, -0.8, 1.6, 2, '#ff3d5f'),
  minibus: () => glow(-9, 6, 6, CYAN) + glow(9, 6, 6, CYAN) + P('M-18 4V-7Q-18 -9 -16 -9H13Q17 -8 18 -2V4Z', '#d8cbb0') + R(-18, -9.6, 32, 2.2, '#3f7a55') + times(5, (i) => R(-15.4 + i * 5.6, -6, 4.4, 4, i % 2 ? WARM : '#1c3a48')) + R(12.8, -6, 3.6, 4.4, '#1c3a48') + R(-18, 0, 36, 1.2, '#3f7a55') + R(16.6, 0.6, 1.6, 2, '#fff1c4'),
  police: () => glow(0, 5, 11, '#3d7bff') + P('M-15 3L-13 -3L-5 -7.4H4L12 -2.6L16 1V3Z', '#26375f') + P('M-3 -6.4H3.6L9 -2.8H-3Z', '#9fd4ee', op(0.7)) + R(-13, -0.6, 27, 1.2, '#dfe6f2') + `<g class="tm-beacon">${R(-4, -9.2, 3.4, 1.8, '#ff3d5f') + R(0, -9.2, 3.4, 1.8, '#3d7bff')}</g>`,
  lifter: () => glow(-13, 1, 7, AMBER) + glow(13, 1, 7, AMBER) + R(-20, -5, 40, 4.6, '#c08a22') + R(-20, -5, 40, 1, '#ffd77a') + R(11, -9, 8, 4.4, '#39465c') + R(13, -8, 5, 2.6, '#9fd4ee') + L('M-15 0L-13 6M15 0L13 6', '#8a94a6', 0.6) + R(-16, 6, 32, 10, '#2f6152') + R(-16, 6, 32, 1, '#69a592') + L(times(10, (i) => `M${-13.4 + i * 3} 7.4v7.8`), '#21473c', 0.9) + C(-19, -6, 1, RED),
  parcel: () => L('M-7 -3h5M2 -3h5', '#8a94a6', 0.8) + E(0, -1, 3.4, 1.8, '#59616f') + R(-2.4, 0.6, 4.8, 3.6, '#8a6a3c') + C(2, -1, 0.8, CYAN),
};
/** Which fly over each district: [what, how high (y), seconds to cross, seconds late, to the left]. */
const LANES = {
  docks: [['taxi', -31, 23, 4, true], ['parcel', -22, 27, 9], ['lifter', -46, 38, 27], ['police', -57, 19, 13, true]],
  oldTown: [['taxi', -34, 23, 8], ['parcel', -24, 26, 4, true], ['minibus', -48, 31, 19, true], ['parcel', -40, 33, 24]],
};
LANES.rooftop = LANES.oldTown; LANES.nightMarket = LANES.oldTown;
LANES.heights = [['parcel', -26, 24, 6], ['police', -44, 21, 13, true], ['parcel', -36, 30, 2, true], ['taxi', -54, 26, 19]];
LANES.basin = [['taxi', -30, 24, 5, true], ['parcel', -42, 28, 12], ['police', -56, 22, 9], ['minibus', -48, 33, 21, true]];
LANES.silt = [['lifter', -58, 44, 12], ['parcel', -36, 34, 3, true], ['lifter', -44, 52, 30, true], ['parcel', -26, 38, 20]]; // the port's lighters and its survey drones: nobody else flies over
/** What flies past beyond the far edge, and the shadow one of them drags over the street. The first two of LANES fly in a fight too, the rest only on the walk. Moved by styles.css `tm-fly`. */
export function sky(city, look, to, r) {
  const at = r() * 40, fly = ([kind, y, secs, late, left], i) => `<g class="tm-fly${left ? ' tm-fly--left' : ''}${i > 1 ? ' tm-fly--walk' : ''}" style="animation-duration:${secs}s;animation-delay:-${Math.round((at + late) % secs)}s"><g transform="translate(0 ${y})${left ? ' scale(-1 1)' : ''}">${FLY[kind]()}</g></g>`;
  return (city === 'towers' ? `<g class="tm-fly" style="animation-duration:19s;animation-delay:-${Math.round(at % 19)}s"><g transform="translate(0 -17)">${tram}</g></g>` : '') + (city === 'low' ? '' : carp(look === 'docks' ? 96 : 118, -40)) + LANES[look].map(fly).join('');
}
/** The shadow of something overhead, crossing the street. */
export const passing = (look) => `<g class="tm-fly tm-fly--shade" style="animation-duration:${look === 'docks' ? 17 : 21}s"><ellipse cx="0" cy="${look === 'docks' ? 150 : 170}" rx="26" ry="8" fill="#020306" fill-opacity=".38"/></g>`;
