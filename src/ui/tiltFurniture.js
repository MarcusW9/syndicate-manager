// The furniture pack seen from a slight tilt (2026-12-22, slice 1 of drafts/PLAN-fight-look.md), beside ui/furniture.js FURNITURE_ART (straight
// down). The pieces a tower floor can roll (core/towerfloor.js, data/furniture.js ROOM_KITS office and store) are drawn here; any other
// falls back to a plain crate on its footprint, so nothing that is cover is ever missing. Pure strings, no DOM, no game state.
//
// TILT_FURNITURE[id]: { z (how tall the body is), up (how far what stands on it rises above z), fades?, flat?, draw(x, y, w, h, o) }.
// draw stays on its footprint: nothing below y + h or beyond x..x + w by more than a unit. o: { r (a seeded 0..1), back (the side its back is
// to: n, s, e, w), wood ([top, front, edge], the building's) }.
import { FURNITURE } from '../data/furniture.js';
import { R, RR, P, L, C, E, op, box, times, choose } from './tiltdraw.js';

const WOOD = ['#7a5c3d', '#3a2b1e', '#b58b5a'];
const STEEL = ['#39455a', '#1c2431', '#7d8ca6'];
const SOFAS = [['#5b4a72', '#3b2f4d', '#8d76ad'], ['#3f6674', '#294653', '#6ba3b4'], ['#74503f', '#4b3229', '#ab7c63'], ['#4c5f4a', '#313f31', '#7f9c7a']];
const GOODS = ['#7a5c3d', '#4a6a7a', '#6d4450', '#4f6b52', '#8a7a4a', '#59617a'];
const BOX = [['#5b4a2e', '#3f331f', '#8a713f'], ['#4a5364', '#2f3643', '#7f8ca5'], ['#5d4138', '#3d2a25', '#94695a'], ['#46574a', '#2d3a31', '#728d78']];

const crate = (x, y, w, h, z, c) => box(x, y, w, h, z, c[0], c[1], c[2]) + L(`M${x + 1.6} ${y + h - z + 2}H${x + w - 1.6}V${y + h - 1.8}H${x + 1.6}ZM${x + 1.6} ${y + h - 1.8}L${x + w - 1.6} ${y + h - z + 2}`, c[2], 0.6, op(0.7))
  + times(3, (i) => L(`M${x} ${y - z + (h * (i + 1)) / 4}H${x + w}`, '#000', 0.4, op(0.35)));
/** An office chair, its wheels at y. */
const chair = (x, y, c = ['#2c3342', '#3a4357', '#6c7a96']) => E(x, y - 0.8, 4, 1.4, '#020306', op(0.5)) + R(x - 0.6, y - 6, 1.2, 5, '#59637a') + L(`M${x - 3} ${y - 0.6}L${x} ${y - 2}L${x + 3} ${y - 0.6}`, '#59637a', 0.9)
  + RR(x - 3.8, y - 8, 7.6, 3, 1.2, c[0]) + RR(x - 3.4, y - 14.4, 6.8, 7.2, 1.6, c[1]) + L(`M${x - 2.4} ${y - 13.6}h4.8`, c[2], 0.6);
/** A screen on its stand, its foot at y. */
const screen = (x, y, w, on, r) => R(x + w / 2 - 2.5, y - 2, 5, 2.2, '#1a1e26') + R(x, y - 11.4, w, 9.6, '#10141b') + R(x + 0.8, y - 10.6, w - 1.6, 7.8, on ? '#1f7f7c' : '#1b2431')
  + (on ? L(times(3, (i) => `M${x + 2} ${y - 9 + i * 2}h${2 + r() * (w - 6)}`), '#9ff8ee', 0.7) : P(`M${x + 2} ${y - 3}l4 -7.4h1.6l-4 7.4Z`, '#5b7590', op(0.35)));
const plant = (cx, b, r) => P(`M${cx - 3.4} ${b - 6}h6.8l-1 6h-4.8Z`, '#8f99ab') + P(`M${cx + 0.6} ${b - 6}h2.8l-1 6h-1.8Z`, '#5b6577')
  + [[-6, -13], [-3.6, -18], [0, -21], [3.8, -17.4], [6.2, -12], [-4.6, -9.4], [4.6, -9]].map(([dx, dy0], i) => { const dy = dy0 * (0.86 + r() * 0.24); return P(`M${cx} ${b - 6}Q${cx + dx * 0.2 - 1.6} ${b + dy * 0.7} ${cx + dx} ${b + dy}Q${cx + dx * 0.7 + 1.8} ${b + dy * 0.55} ${cx} ${b - 6}Z`, ['#2f7d5b', '#3b9a6d', '#2a6e52'][i % 3]); }).join('');
/** Small lights in a row, some of them red. */
const lights = (x, y, n, step, r) => times(n, (i) => R(x + i * step, y, 1, 0.9, r() < 0.2 ? '#ff4d62' : r() < 0.6 ? '#5ff5e6' : '#2c7f7a'));

const desk = (x, y, w, h, { r, wood = WOOD }) => {
  const [t, f, e] = wood, deep = h - 7, z = 9, top = y - z, on = r() < 0.72; // the chair stands on the last 7 of its footprint
  const wide = w > 22, sx = x + (wide ? 4 : 3);
  let s = box(x, y, w, deep, z, t, f, e) + R(x + 1.5, y + deep - 7.4, 5, 6, '#000', op(0.35)) + R(x + w - 6, y + deep - 7.6, 5, 6.4, f) + R(x + w - 6, y + deep - 7.6, 5, 0.6, e, op(0.7)) + R(x + w - 4.4, y + deep - 5.4, 1.8, 0.6, e);
  s += screen(sx, top + 3.4, 12, on, r) + R(sx + 1, top + 4.6, 8, 2.2, '#232833') + L(`M${sx + 1.4} ${top + 5.7}h7.2`, '#59637a', 0.5, 'stroke-dasharray=".7 .4"');
  s += P(`M${x + w - 5.4} ${top + 2.6}l3.4 .5l-.6 4.2l-3.4 -.5Z`, '#ded8c8');
  if (wide) { const k = r(); s += k < 0.35 ? screen(x + 15.4, top + 3, 8.4, on && r() < 0.6, r) : k < 0.7 ? R(x + 18, top + 1, 5, 1.4, '#6d4450') + R(x + 18.4, top - 0.4, 4.6, 1.4, '#4a6a7a') + R(x + 18, top - 1.8, 5, 1.4, '#c9b88a') : P(`M${x + 20} ${top + 2}v-6l3 -1.6l.6 1l-2.4 1.4v5.2Z`, '#8b98b0') + E(x + 22, top - 4, 1.8, 0.8, '#ffe6b0'); }
  s += C(x + 1.9, top + deep - 2, 0.9, choose(r, ['#c6453f', '#d9b13f', '#dfe6f2']));
  return s + chair(x + w * (0.4 + r() * 0.2), y + h, r() < 0.2 ? ['#4b2f38', '#6d4450', '#a87082'] : undefined);
};

const sofa = (x, y, w, h, { r, back }) => {
  const [c0, c1, c2] = choose(r, SOFAS), cushion = choose(r, ['#d9b13f', '#c9564f', '#4fb0a8']);
  if (w < h) { // along a side wall: seen from its end
    const b = back === 'e' ? x + w - 5 : x, seat = back === 'e' ? x : x + 5;
    return box(seat, y + 1, w - 5, h - 1, 5.4, c2, c1, c2) + L(`M${seat} ${y + h / 2 - 5}h${w - 5}`, c1, 0.8) + P(`M${seat + 1.6} ${y - 1}l5 -.8l.8 4.6l-5 .8Z`, cushion)
      + box(b, y, 5, h, 13, c0, c1, c2) + box(x, y + h - 4, w, 4, 8.4, c0, c1, c2);
  }
  if (back === 's') // its back to us
    return R(x + 3, y - 5, w - 6, h - 4, c2, op(0.75)) + R(x, y - 8, 4, h, c0) + R(x + w - 4, y - 8, 4, h, c1) + RR(x, y + h - 14.4, w, 5, 1.6, c0) + L(`M${x + 1.6} ${y + h - 14}H${x + w - 1.6}`, c2, 0.7) + R(x, y + h - 11, w, 10.2, c1) + L(`M${x + w / 2} ${y + h - 10.4}v8.6`, '#000', 0.6, op(0.35)) + R(x + 1, y + h - 0.8, 2, 0.8, '#0b0d12') + R(x + w - 3, y + h - 0.8, 2, 0.8, '#0b0d12');
  return R(x, y + h - 16, w, 9, c1) + RR(x, y + h - 17.5, w, 8, 2, c0) + L(`M${x + 2} ${y + h - 17}H${x + w - 2}`, c2, 0.7) + RR(x + 2.5, y + h - 10, w / 2 - 3, 5, 1.2, c2, op(0.75)) + RR(x + w / 2 + 0.5, y + h - 10, w / 2 - 3, 5, 1.2, c2, op(0.75))
    + R(x + 2, y + h - 5.4, w - 4, 4.6, c1) + RR(x, y + h - 12, 4, 11.4, 1.4, c0) + RR(x + w - 4, y + h - 12, 4, 11.4, 1.4, c1) + P(`M${x + (r() < 0.5 ? 6 : w - 12)} ${y + h - 14.6}l5.4 -.8l.8 5l-5.4 .8Z`, cushion) + R(x + 1, y + h - 0.8, 2, 0.8, '#0b0d12') + R(x + w - 3, y + h - 0.8, 2, 0.8, '#0b0d12');
};

const rack = (x, y, w, h, { r }) => {
  const z = 17; let s = box(x, y, w, h, z, '#2a3444', '#141b26', '#4d6380');
  if (w < h) s += times((h - 3) / 3.8, (j) => R(x + 1.6, y - z + 2.4 + j * 3.8, w - 3.2, 2, '#1b2431')); else s += times((w - 3) / 3.8, (j) => R(x + 2.4 + j * 3.8, y - z + 1.6, 2, h - 3.2, '#1b2431'));
  const bays = Math.max(1, Math.round(w / 12)), bw = w / bays; // a long rack is bays side by side
  s += times(bays, (k) => { const bx = x + k * bw; return (k ? R(bx - 0.3, y + h - z, 0.6, z, '#4d6380', op(0.6)) : '') + times(6, (j) => { const b = y + h - z + 1.8 + j * 2.5; return R(bx + 1.2, b, bw - 2.4, 1.8, '#0b1018') + lights(bx + 2, b + 0.5, 4, 2.1, r); }); });
  return s;
};

const shelving = (x, y, w, h, { r, back }) => {
  const z = 22; let s = '';
  if (w < h) { // along a side wall: its open side faces the room, so we see its end and what is on top
    s = box(x, y, w, h, z, '#59616f', '#20262f', '#8b98b0') + times(h / 9, (i) => { const c = choose(r, GOODS); return R(x + 1.2, y - z + 1.4 + i * 9, w - 2.4, 6.4, c) + R(x + 1.2, y - z + 6 + i * 9, w - 2.4, 1.8, '#000', op(0.25)); });
    return s + times(3, (i) => R(x + 1, y + h - z + 6 + i * 6, w - 2, 1, '#7d8797')) + R(back === 'e' ? x : x + w - 0.8, y - z, 0.8, h + z, '#8b98b0', op(0.5));
  }
  s = box(x, y, w, h, z, '#59616f', '#161b23', '#8b98b0');
  for (let i = 0; i < 3; i++) { const b = y + h - z + 6.6 + i * 6.4; s += R(x + 1, b, w - 2, 1, '#7d8797'); for (let u = x + 2; u < x + w - 5;) { const bw = 3 + r() * 4, bh = 2.6 + r() * 2.2; if (r() < 0.84) s += R(u, b - bh, Math.min(bw, x + w - 2 - u), bh, choose(r, GOODS)); u += bw + 0.8; } }
  return s + R(x, y + h - z, 1, z, '#8b98b0') + R(x + w - 1, y + h - z, 1, z, '#8b98b0');
};

const HOLO = (x, y, w, h, r) => R(x, y, w, h, '#3de8d8', op(0.26)) + L(`M${x} ${y}h${w}v${h}h${-w}Z`, '#8ffbf0', 0.6) + L(times(3, (i) => `M${x + 1.6} ${y + 2.6 + i * 2.1}h${(w - 4) * (0.5 + r() * 0.5)}`), '#c8fff9', 0.6);

export const TILT_FURNITURE = {
  desk: { z: 9, up: 9, fades: true, draw: desk }, // low, but a runner between two of them vanishes behind the screens (the mockup's lesson)
  sofa: { z: 13, up: 4, draw: sofa },
  serverRack: { z: 17, up: 0, draw: rack },
  shelving: { z: 22, up: 0, draw: shelving },
  plant: { z: 6, up: 10, thin: true, fades: true, draw: (x, y, w, h, { r }) => plant(x + w / 2, y + h - 1, r) },
  terminal: { z: 9, up: 10, fades: true, draw: (x, y, w, h, { r, back }) => { const z = 9; let s = box(x, y, w, h, z, ...STEEL);
    if (w < h) { const a = back === 'e' ? x + w - 4 : x + 1.4; s += R(x + 5 - (back === 'e' ? 3 : 0), y - z + 3, 7, h - 6, '#0f151e') + times((h - 8) / 2, (i) => R(x + (back === 'e' ? 3.4 : 6.4), y - z + 4.4 + i * 2, 4, 0.8, r() < 0.5 ? '#ff6d8a' : '#5ff5e6')); for (let i = 0; i < 3; i++) s += P(`M${a} ${y - z + 2 + i * 9.4}l2.6 -1.6v-7.6l-2.6 1.6Z`, '#3de8d8', op(0.4)) + L(`M${a} ${y - z + 2 + i * 9.4}l2.6 -1.6v-7.6l-2.6 1.6Z`, '#8ffbf0', 0.6); return s + R(x + 3, y + h - 6, w - 6, 3, '#3de8d8', op(0.35)); }
    s += R(x + 3, y - 1, w - 6, 5, '#0f151e') + L(`M${x + 4.5} ${y + 1}h${w - 10}M${x + 4.5} ${y + 2.8}h${w - 15}`, '#ff6d8a', 0.8, 'stroke-dasharray="1 1.4"') + R(x + 4, y + h - 6, w - 8, 3, '#3de8d8', op(0.35));
    const k = (w - 2) / 3; return s + times(3, (i) => HOLO(x + 0.8 + i * k, y - z - 9.4, k - 0.8, 9.4, r)); } },
  holoTable: { z: 9, up: 11, fades: true, draw: (x, y, w, h, { r }) => { const cx = x + w / 2, m = y - 9 + h / 2, rx = Math.min(9, w / 2 - 3), ry = Math.min(5.6, h / 2 - 2), k = 0.7 + r() * 0.5; return box(x, y, w, h, 9, '#1e3a44', '#132129', '#5ff5e6') + L(`M${cx} ${m - ry}l${rx} ${ry}l${-rx} ${ry}l${-rx} ${-ry}Z`, '#5ff5e6', 0.8)
    + [[-6, 9], [-2, 14], [3.4, 8]].map(([dx, q]) => P(`M${cx + dx} ${m + 2}V${m + 2 - q * k}l3 -1V${m + 1}Z`, '#5ff5e6', op(0.45))).join('') + R(x, y + h - 3, w, 0.8, '#5ff5e6', op(0.5)); } },
  rug: { z: 0, up: 0, flat: true, draw: (x, y, w, h, { r }) => { const [a, b] = choose(r, [['#5a2530', '#a5525f'], ['#23405a', '#5f8fb5'], ['#4d4426', '#a08d4c'], ['#3b2f4d', '#8d76ad']]), m = `M${x + w / 2} ${y + 4}L${x + w - 6} ${y + h / 2}L${x + w / 2} ${y + h - 4}L${x + 6} ${y + h / 2}Z`; return R(x, y, w, h, a, op(0.85)) + L(`M${x + 1.6} ${y + 1.6}H${x + w - 1.6}V${y + h - 1.6}H${x + 1.6}Z`, b, 0.7, op(0.75)) + L(m, b, 0.6, op(0.6)) + (w > h ? L(times(h / 1.6, (i) => `M${x - 0.8} ${y + 0.8 + i * 1.6}h.8M${x + w} ${y + 0.8 + i * 1.6}h.8`), b, 0.4, op(0.6)) : ''); } },
  safe: { z: 11, up: 0, draw: (x, y, w, h) => box(x, y, w, h, 11, '#4a5364', '#2c3342', '#8a94a6') + L(`M${x + 1.4} ${y + h - 9.4}h${w - 2.8}v7.4h${2.8 - w}Z`, '#59637a', 0.6) + C(x + w / 2 - 1, y + h - 5.6, 2, '#151a22') + L(`M${x + w / 2 - 1} ${y + h - 7.4}v3.6M${x + w / 2 - 2.8} ${y + h - 5.6}h3.6`, '#c4cad3', 0.6) + R(x + w - 3, y + h - 7.4, 1.2, 1.2, '#3de8d8') },
  gunLocker: { z: 21, up: 0, draw: (x, y, w, h) => { const t = y + h - 21; return box(x, y, w, h, 21, '#3a4250', '#262d39', '#7d8797') + R(x + w / 2 - 0.3, t + 1, 0.6, 19, '#0c1018') + L([0, 1].map((k) => `M${x + 2 + (k * w) / 2} ${t + 3}h${w / 2 - 4}m0 1.6h${4 - w / 2}m0 1.6h${w / 2 - 4}`).join(''), '#0c1018', 0.6) + R(x + 1.4, t + 9, w - 2.8, 1.4, '#ff3d5f') + R(x + w / 2 + 1, t + 12, 1.4, 2.6, '#c4cad3') + R(x + w / 2 - 2.4, t + 12, 1.4, 2.6, '#c4cad3'); } },
  // The vault: a steel frame as tall as a door with the round door in it. Set in a side wall it is seen edge on, the door swung a hand open.
  vaultDoor: { z: 26, up: 0, draw: (x, y, w, h, { back }) => { const z = 26, t = y + h - z; let s = box(x, y, w, h, z, '#4a5364', '#2b3341', '#98a4b8');
    if (w < h) { const c = [x + w / 2, y - z + h / 2]; return s + E(...c, 4, 9, '#59657a') + E(...c, 2.8, 7, '#333c4c') + L(`M${c[0]} ${c[1] - 6}v12M${c[0] - 2.4} ${c[1]}h4.8`, '#d8c07a', 0.8) + times(4, (i) => R(x + 1.4, t + 3 + i * 5.6, w - 2.8, 3, '#59657a') + C(x + 3, t + 4.5 + i * 5.6, 0.6, '#d8c07a')) + R(back === 'e' ? x : x + w - 1, y - z + 3, 1, h - 6, '#ff5a72'); }
    const c = [x + w / 2, t + z / 2 + 0.6]; s += C(...c, 11, '#151a22') + C(...c, 10, '#6a7689') + C(...c, 8.4, '#434d5f') + P(`M${c[0] - 7} ${c[1] + 4}A8.4 8.4 0 0 1 ${c[0] + 2} ${c[1] - 8}`, '#8b98b0', op(0.35)); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; s += C(c[0] + Math.cos(a) * 9.2, c[1] + Math.sin(a) * 9.2, 0.7, '#c4cad3'); }
    return s + L([0, 60, 120].map((a) => { const u = (a * Math.PI) / 180, dx = Math.cos(u) * 5, dy = Math.sin(u) * 5; return `M${c[0] - dx} ${c[1] - dy}L${c[0] + dx} ${c[1] + dy}`; }).join(''), '#d8c07a', 1.1) + C(...c, 1.7, '#f1dc9a') + R(x + w - 3.4, t + 4, 1.6, 2.4, '#ff5a72'); } },
  // Hung at eye height: on a stand where the wall behind it is cut to the waist.
  scrollPainting: { z: 22, up: 0, thin: true, fades: true, draw: (x, y, w, h) => { const z = 22, t = y + h - z; if (w < h) return R(x + w / 2 - 0.8, y - z, 1.6, h + z, '#e8e0c8', op(0.9)) + R(x + w / 2 - 1.4, y - z, 2.8, 1.2, '#7a2f2a') + R(x + w / 2 - 1.4, y + h - 1.4, 2.8, 1.4, '#7a2f2a') + L(`M${x + w / 2 + 0.2} ${y - z + 6}v${h}`, '#59637a', 0.5);
    return R(x, y + h - 1.4, 1, 1.4, '#59637a') + R(x + w - 1, y + h - 1.4, 1, 1.4, '#59637a') + R(x + 1, t + 1, w - 2, 18, '#e8e0c8') + R(x, t, w, 1.4, '#7a2f2a') + R(x, t + 18.6, w, 1.6, '#7a2f2a') + P(`M${x + 2} ${t + 14}l3 -6l2 3l2.4 -5l3 8Z`, '#59637a', op(0.75)) + L(`M${x + 3} ${t + 16}h5`, '#3a3a4a', 0.5) + C(x + w - 3.6, t + 4.4, 1.2, '#c0303a'); } },
  aquarium: { z: 15, up: 0, draw: (x, y, w, h, { r }) => { const z = 15, t = y + h - z; return box(x, y, w, h, z, '#2a7aa0', '#1a2a3a', '#9deefc') + R(x + 0.8, t + 1.2, w - 1.6, 8.8, '#1c5f86') + R(x + 0.8, t + 1.2, w - 1.6, 1.2, '#7fe0f5', op(0.7)) + R(x + 0.8, t + 8.6, w - 1.6, 1.4, '#c9b37a', op(0.8)) + times(w / 6, (i) => L(`M${x + 2.4 + i * 6} ${t + 9}q-1.4 -2.4 0 -${3 + Math.round(r() * 3)}`, '#3b9a6d', 0.8))
    + times(Math.max(1, w / 8), (i) => { const fx = x + 2.4 + i * 7 + r() * 2, fy = t + 3.4 + r() * 3; return P(`M${fx} ${fy}l2.4 -1.1l1.4 1.1l-1.4 1.1Z`, choose(r, ['#ff8a3c', '#f2d541', '#ff6d8a'])); }) + (w < h ? R(x + 1.2, y - z + 1.2, w - 2.4, h - 2.4, '#1c5f86') + times(3, (i) => P(`M${x + 3} ${y - z + 5 + i * 7}l1.6 -1l1.4 1l-1.4 1Z`, '#ff8a3c')) : '') + R(x, y + h - 4.6, w, 0.6, '#3de8d8', op(0.6)); } },
  fridge: { z: 22, up: 0, draw: (x, y, w, h) => { const t = y + h - 22; return box(x, y, w, h, 22, '#c4cad3', '#8f99ab', '#eef1f6') + R(x, t + 8, w, 0.8, '#59637a') + R(x + w - 2.6, t + 3, 1, 4, '#39424f') + R(x + w - 2.6, t + 10, 1, 5, '#39424f') + R(x + 2, t + 11, 3, 3.4, '#f2d541', op(0.8)) + R(x + 5.4, t + 10.6, 2, 2, '#ff6d8a', op(0.8)) + R(x + 2, t + 2.4, 3, 1.4, '#3de8d8'); } },
  sink: { z: 9, up: 4, draw: (x, y, w, h) => box(x, y, w, h, 9, '#aab3c4', '#59616f', '#e4e9f2') + RR(x + 2, y - 7.4, w - 4, h - 3.4, 1, '#2f3d4c') + L(`M${x + w / 2} ${y - 7.6}v-3.4q0 -1.2 2 -1v1.6`, '#e4e9f2', 0.9) + R(x + w / 2 - 0.3, y + h - 7.6, 0.6, 6.4, '#39424f') },
  stools: { z: 8, up: 0, thin: true, draw: (x, y, w, h) => times(Math.max(w, h) / 9, (i) => { const cx = x + 3 + (w >= h ? i * 9 : 0), b = w >= h ? y + h - 0.6 : y + 6 + i * 9; return E(cx, b, 2.6, 0.9, '#020306', op(0.5)) + R(cx - 0.5, b - 7, 1, 7, '#8a94a6') + E(cx, b - 7, 2.9, 1.5, '#8a4052') + E(cx, b - 7.5, 2.7, 1.2, '#b0606a'); }) },
  roundTable: { z: 8, up: 4, draw: (x, y, w, h) => { const cx = x + w / 2, cy = y + h / 2, st = (a, b) => E(a, b + 1.6, 2.6, 0.9, '#020306', op(0.4)) + R(a - 0.5, b - 3.4, 1, 5, '#59637a') + E(a, b - 3.8, 2.9, 1.5, '#6b5a45'); return st(cx, y + 4) + st(x + 3, cy + 2) + st(x + w - 3, cy + 2) + E(cx, cy + 4, 5, 1.7, '#020306', op(0.4)) + R(cx - 0.9, cy - 4, 1.8, 8, '#59637a') + E(cx, cy - 4, 7.6, 4, '#8a8474') + E(cx, cy - 4.8, 7.6, 4, '#c9c3b0') + R(cx - 3.4, cy - 7.8, 1.8, 2.6, '#dfe6f2') + R(cx + 1.6, cy - 6.6, 1.8, 2.4, '#c9564f') + st(cx, y + h - 2.6); } },
  barCounter: { z: 11, up: 5, draw: (x, y, w, h, { r }) => { const z = 11, t = y - z; let s = box(x, y, w, h, z, '#59616f', '#2c3342', '#c4cad3'); if (w < h) return s + R(x + 1.4, t + 1.4, w - 2.8, h - 2.8, '#6a7389') + times(h / 11, (i) => (r() < 0.6 ? P(`M${x + 3} ${t + 4 + i * 11}l5 .6l-.5 4l-5 -.6Z`, '#ded8c8') : R(x + 3, t + 4 + i * 11, 5, 3, '#35608a'))) + R(x, y + h - 4, w, 0.9, '#3de8d8', op(0.8));
    s += R(x, y + h - 3.4, w, 0.9, '#3de8d8', op(0.85)) + times(w / 14 - 1, (i) => R(x + 13 + i * 14, y + h - z + 1.4, 0.6, z - 5, '#000', op(0.35))); return s + screen(x + 5, t + 5, 10, true, r) + times(4, (i) => R(x + 21 + i * 4.4, t + 3.4, 3.4, 4.6, choose(r, ['#ded8c8', '#c9b88a', '#8fb0c4']))) + P(`M${x + 43} ${t + 5}l6 .6l-.6 4l-6 -.6Z`, '#ded8c8'); } },
  diningTable: { z: 9, up: 4, draw: (x, y, w, h, { wood = WOOD, r }) => { const [t0, f0, e0] = wood, seat = (a, b, near) => (near ? R(a - 2.6, b - 11, 5.2, 7, '#5a4a3a') + R(a - 2.6, b - 11, 5.2, 0.7, '#9a8264') : R(a - 2.6, b - 9, 5.2, 8, '#463a2f') + R(a - 2.6, b - 9, 5.2, 0.7, '#8a7459')) + R(a - 2.4, b - 4, 0.8, 4, '#2c241c') + R(a + 1.6, b - 4, 0.8, 4, '#2c241c');
    const plate = (a, b) => E(a, b, 2, 1.1, '#e4e9f2') + E(a, b, 1.1, 0.6, '#aab3c4');
    if (w < h) { const k = 3; let s = times(k, (i) => box(x, y + 5 + i * ((h - 13) / (k - 1)), 3, 5, 6, '#5a4a3a', '#3a2f25', '#9a8264') + box(x + w - 3, y + 5 + i * ((h - 13) / (k - 1)), 3, 5, 6, '#5a4a3a', '#3a2f25', '#9a8264')); s += box(x + 3, y + 2, w - 6, h - 4, 9, t0, f0, e0) + R(x + w / 2 - 1.2, y - 5, 2.4, h - 7, '#8a4052', op(0.75)); return s + times(k, (i) => plate(x + 5.6, y - 2 + i * ((h - 13) / (k - 1))) + plate(x + w - 5.6, y - 2 + i * ((h - 13) / (k - 1)))); }
    const k = Math.max(2, Math.floor((w - 8) / 9)), at = (i) => x + 6 + i * ((w - 12) / (k - 1)); return times(k, (i) => seat(at(i), y + 5, false)) + box(x + 2, y + 3, w - 4, h - 7, 9, t0, f0, e0) + R(x + 5, y - 2.4, w - 10, 2.2, '#8a4052', op(0.75)) + times(k, (i) => plate(at(i), y - 4) + plate(at(i), y + 1.8)) + R(x + w / 2 - 0.6, y - 6.6, 1.2, 4.6, '#e4e0d6') + C(x + w / 2, y - 7.4, 0.9, '#ffd48a') + times(k, (i) => (r() < 0.8 ? seat(at(i), y + h, true) : '')); } },
  bed: { z: 8, up: 7, draw: (x, y, w, h, { r, back }) => { const [c, d, e] = choose(r, [['#3f5a78', '#293d54', '#7a9dc2'], ['#6b4a5c', '#48313e', '#a87d93'], ['#4b6354', '#324338', '#82a08c']]), z = 7;
    if (w > h) { const l = back !== 'e', hx = l ? x : x + w - 3, px = l ? x + 4 : x + w - 11; return box(x, y, w, h, z, '#d8d2c0', '#4a3a2c', '#f2ede0') + R(l ? x + 13 : x, y - z, w - 13, h, c) + R(l ? x + 13 : x + w - 15, y - z, 2, h, e) + R(l ? x + 13 : x, y + h - z, w - 13, z - 2, d) + RR(px, y - z + 2, 7, h / 2 - 3, 1.4, '#f6f2e8') + RR(px, y - z + h / 2 + 1, 7, h / 2 - 3, 1.4, '#e8e2d2') + box(hx, y, 3, h, 14, '#7a5c3d', '#3a2b1e', '#b58b5a'); }
    return box(x, y, w, 3, 14, '#7a5c3d', '#4a3826', '#b58b5a') + box(x, y + 3, w, h - 3, z, '#d8d2c0', '#4a3a2c', '#f2ede0') + RR(x + 2.4, y - 2.6, w / 2 - 3.4, 6, 1.4, '#f6f2e8') + RR(x + w / 2 + 1, y - 2.6, w / 2 - 3.4, 6, 1.4, '#e8e2d2') + R(x, y + 5, w, h - 5 - z, c) + R(x, y + 5, w, 2, e) + R(x, y + h - z, w, z - 2, d) + L(`M${x + 4} ${y + 11}q6 3 ${w - 9} 1`, d, 0.7, op(0.7)); } },
  crate: { z: 11, up: 5, draw: (x, y, w, h, { r }) => crate(x, y, w, h, 11, choose(r, BOX)) + (r() < 0.45 ? box(x + 2, y - 9, 8, 6, 5, '#8a7448', '#5f4f30', '#b89c64') : L(`M${x + 2.4} ${y - 8}h5M${x + 2.4} ${y - 6.4}h3`, '#dfe6f2', 0.7, op(0.7))) },
  hazardCrate: { z: 11, up: 0, draw: (x, y, w, h) => { const t = y + h - 11; return box(x, y, w, h, 11, '#8a7327', '#4d401a', '#e0b23e') + times(w / 4, (i) => P(`M${x + i * 4} ${t + 3.4}l2 -2.6h2l-2 2.6Z`, '#12151b')) + P(`M${x + w / 2} ${t + 4.4}l3 5h-6Z`, '#e0b23e') + R(x + w / 2 - 0.4, t + 6, 0.8, 1.8, '#12151b') + L(`M${x + 2} ${y - 9}h${w - 4}v${h - 4}h${4 - w}Z`, '#e0b23e', 0.6, op(0.6)); } },
  pallet: { z: 13, up: 0, draw: (x, y, w, h, { r }) => R(x, y + h - 2, w, 2, '#6a5a3a') + times(4, (i) => R(x + 1 + i * (w / 4), y + h - 1.4, 2.4, 1.4, '#12151b')) + box(x + 0.6, y, w - 1.2, h - 2, 11, '#a08a5a', '#6f5d39', '#c9b07a') + L(`M${x + w / 2} ${y - 11}v${h + 9}M${x + 0.6} ${y - 11 + h / 2}h${w - 1.2}M${x + 0.6} ${y + h - 7.4}h${w - 1.2}`, '#4d3f25', 0.7) + R(x + 3, y + h - 11, 5, 2.4, '#dfe6f2', op(0.8)) + (r() < 0.5 ? R(x + w - 8, y + h - 5.8, 4.6, 2, '#ff3d5f', op(0.7)) : '') + P(`M${x + 1} ${y - 10}l7 0l-7 7Z`, '#fff', op(0.12)) },
  barrels: { z: 13, up: 0, draw: (x, y, w, h, { r }) => times(w / 9, (i) => { const cx = x + 4.5 + i * 9, b = y + h - 1.6, [c, d, e] = choose(r, [['#8a3a3a', '#5a2424', '#c06a60'], ['#35608a', '#234463', '#7fb4d0'], ['#7d6a2c', '#54471c', '#c2a84e']]); return P(`M${cx - 4.2} ${b - 12}V${b - 0.6}Q${cx} ${b + 2.2} ${cx + 4.2} ${b - 0.6}V${b - 12}Z`, d) + P(`M${cx - 4.2} ${b - 12}V${b - 0.6}Q${cx - 3} ${b + 0.6} ${cx - 1.4} ${b + 0.8}V${b - 12}Z`, c) + L(`M${cx - 4.2} ${b - 8}Q${cx} ${b - 5.6} ${cx + 4.2} ${b - 8}M${cx - 4.2} ${b - 4}Q${cx} ${b - 1.6} ${cx + 4.2} ${b - 4}`, e, 0.6) + E(cx, b - 12, 4.2, 1.9, c) + E(cx, b - 12, 3, 1.2, d) + C(cx + 1.4, b - 12.2, 0.6, e); }) },
  riceSacks: { z: 9, up: 0, draw: (x, y, w, h) => [[0, 0.4], [w / 2, 0.4], [w / 4, 0]].map(([dx, k], i) => { const b = i === 2 ? y + h - 5 : y + h, sw = w / 2; return RR(x + dx, b - 8, sw, 8, 2.4, i === 2 ? '#d8cfa8' : '#b9ae86') + RR(x + dx + 0.6, b - 8, sw - 1.2, 3.4, 1.6, i === 2 ? '#ece5c6' : '#cfc49c') + R(x + dx + 2.4, b - 3.8 - k, sw - 5, 1.8, '#c0303a', op(0.7)); }).join('') },
  tvStack: { z: 16, up: 0, draw: (x, y, w, h, { r }) => { let s = R(x, y - 16, w, h, '#343c4b'); for (const [a, b] of [[0, 8], [w / 2, 8], [0, 0], [w / 2, 0]]) { const c = choose(r, ['#3de8d8', '#ff5fae', null, null]), t = y + h - b - 8; s += R(x + a, t, w / 2, 8, '#232833') + R(x + a, t, w / 2, 0.6, '#6c7a96') + RR(x + a + 1, t + 1.4, w / 2 - 2, 5, 0.8, c ?? '#0b0f16', c ? op(0.65) : '') + (c ? L(`M${x + a + 1.6} ${t + 3}h${w / 2 - 3.4}M${x + a + 1.6} ${t + 4.8}h${w / 2 - 4.6}`, '#fff', 0.4, op(0.5)) : ''); } return s; } },
  mattress: { z: 3, up: 0, draw: (x, y, w, h) => box(x, y, w, h, 3, '#59617a', '#343a4b', '#8b93ac') + RR(x + 2.4, y - 1.4, w - 6, 6, 1.6, '#d9d3c2') + R(x + 0.6, y + h * 0.4, w - 1.2, h * 0.6 - 3.4, '#4a6a5a') + P(`M${x + 0.6} ${y + h * 0.4}h${w - 1.2}l-3 4h${-w + 6}Z`, '#6b8f7b') },
};

/** A piece this pack has no tilted drawing for yet: a plain crate on its footprint, so cover is never missing. */
const PLAIN = { z: 11, up: 0, draw: (x, y, w, h) => crate(x, y, w, h, 11, BOX[1]) };
/** How a piece is drawn from the tilt: { z, up, flat, thin, fades, draw }. `fades`: it is tall enough to hide someone. */
export function tiltPiece(id) {
  const t = TILT_FURNITURE[id] ?? (FURNITURE[id]?.flat ? { ...PLAIN, z: 0, flat: true, draw: (x, y, w, h) => R(x, y, w, h, '#2b303b', op(0.7)) } : PLAIN);
  return { ...t, fades: t.fades ?? (!t.thin && !t.flat && t.z + t.up > 11) };
}
