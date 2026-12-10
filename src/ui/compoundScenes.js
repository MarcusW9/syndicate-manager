// A hall's compound from above, drawn to the bar of the rooms (owner, 2026-12-09: "Can we also redesign the compound view
// too to bring it in line"; docs/mockups/2026-12-09-hall-rooms/compoundart.mjs, Old Town, brought in here for all five
// halls). Drawn on the game's own compound geometry (data/sites.js compound(): 360 x 330) four times larger, so the
// overlay the hall page puts on its plan (the buildings to tap, Expand, the ways in) lands where it does. Each hall from
// its site: mirrored or not, an alley or a pier behind, a street or a yard in front, its sign's and gate's colours and the
// fills of its cover. Every part is drawn held; what isn't ours yet, the defences and the labels are drawn over it at run
// time (ui/compoundArt.js). scripts/bake-art.mjs bakes it. Pure strings, no DOM.

import { KIT } from './roomScenes.js';
import { HALLS } from '../data/sites.js';

const { n, R, P, C, E, seeded, defs, finish, U } = KIT;
const K = 4;
const k = (v) => v * K;
// site units in, picture units out
const r = (x, y, w, h, fill, ex) => R(k(x), k(y), k(w), k(h), fill, ex);
const c = (x, y, rad, fill, ex) => C(k(x), k(y), k(rad), fill, ex);
const e = (x, y, rx, ry, fill, ex) => E(k(x), k(y), k(rx), k(ry), fill, ex);


const pats = (id) => `
  <pattern id="${id}-asph" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#15171e"/><circle cx="7" cy="9" r="1" fill="#1d2029"/><circle cx="29" cy="23" r="1.3" fill="#1b1e26"/><circle cx="18" cy="34" r=".8" fill="#20232c"/></pattern>
  <pattern id="${id}-slab" width="${k(15)}" height="${k(15)}" patternUnits="userSpaceOnUse"><rect width="${k(15)}" height="${k(15)}" fill="#23262e"/><rect x="2" y="2" width="${k(15) - 4}" height="${k(15) - 4}" fill="#262a33"/><path d="M0 1H${k(15)}M1 0V${k(15)}" stroke="#1b1d23" stroke-width="1.6"/></pattern>
  <pattern id="${id}-cob" width="16" height="12" patternUnits="userSpaceOnUse"><rect width="16" height="12" fill="#191b22"/><rect x="1" y="1" width="6.5" height="4.5" rx="1.5" fill="#242731"/><rect x="9" y="1" width="6" height="4.5" rx="1.5" fill="#20232c"/><rect x="-3" y="7" width="7" height="4.5" rx="1.5" fill="#222530"/><rect x="5" y="7" width="7" height="4.5" rx="1.5" fill="#262a34"/><rect x="13" y="7" width="7" height="4.5" rx="1.5" fill="#20232c"/></pattern>
  <pattern id="${id}-tar" width="60" height="60" patternUnits="userSpaceOnUse"><rect width="60" height="60" fill="#25252b"/><path d="M0 20h60M0 40h60" stroke="#1e1e23" stroke-width="3"/><path d="M14 8l10 4M40 46l8 -3" stroke="#2c2c33" stroke-width="1.5"/></pattern>
  <pattern id="${id}-corr" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#3a4250"/><rect width="5" height="10" fill="#4a5363"/></pattern>
  <pattern id="${id}-tile" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="#3e2620"/><path d="M0 12h24M12 0v12M0 24h24M6 12v12M18 12v12" stroke="#2a1814" stroke-width="2"/></pattern>
  <pattern id="${id}-brick" width="16" height="8" patternUnits="userSpaceOnUse"><rect width="16" height="8" fill="#3a2622"/><path d="M0 .5h16M0 4.5h16M4 0v4M12 4v4" stroke="#24150f" stroke-width="1"/></pattern>
  <pattern id="${id}-hatch" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="14" height="14" fill="#000" fill-opacity="0"/><rect width="3" height="14" fill="#000" fill-opacity=".35"/></pattern>
  <pattern id="${id}-plank" width="40" height="${k(30)}" patternUnits="userSpaceOnUse"><rect width="40" height="${k(30)}" fill="#3a2c20"/><rect width="19" height="${k(30)}" fill="#33271c"/><path d="M19.5 0v${k(30)}M39.5 0v${k(30)}" stroke="#1a130d" stroke-width="1.5"/><circle cx="10" cy="40" r="1" fill="#1a130d"/><circle cx="30" cy="80" r="1" fill="#1a130d"/></pattern>
  <pattern id="${id}-solar" width="18" height="12" patternUnits="userSpaceOnUse"><rect width="18" height="12" fill="#1a2a4a"/><path d="M0 .5h18M.5 0v12" stroke="#4a6a9a" stroke-width="1"/></pattern>`;

/** A roof's rim: a raised parapet lit from the top left. */
const rim = (u, x, y, w, h) => r(x, y, w, h, 'none', `stroke="#4a4f5c" stroke-width="${k(2.2)}"`) + R(k(x) + 3, k(y) + 3, k(w) - 6, 3, '#8a93a6', 'opacity=".35"') + R(k(x) + 3, k(y) + 3, 3, k(h) - 6, '#8a93a6', 'opacity=".25"');
/** A building's shadow on the ground, down and to the right. */
const shadow = (id, x, y, w, h) => r(x + 3, y + 4, w, h, '#000', `opacity=".6" filter="url(#${id}-soft)"`);
const ac = (u, x, y, rot = 0) => `<g transform="rotate(${rot} ${k(x + 6)} ${k(y + 5)})">${r(x, y, 12, 10, '#9aa4b2')}${r(x, y, 12, 10, u('fold'))}${c(x + 6, y + 5, 3.6, '#3a4150')}${c(x + 6, y + 5, 3.6, 'none', 'stroke="#c9d2da" stroke-width="1.5" stroke-dasharray="3 3"')}</g>`;
const crate = (u, x, y, w, h, fill) => r(x, y, w, h, fill) + r(x, y, w, h, u('fold'), 'opacity=".6"') + P(`M${k(x)} ${k(y)}L${k(x + w)} ${k(y + h)}M${k(x + w)} ${k(y)}L${k(x)} ${k(y + h)}`, 'none', 'stroke="#000" stroke-opacity=".25" stroke-width="2"') + r(x, y, w, h, 'none', 'stroke="#000" stroke-opacity=".4" stroke-width="2"');
const bin = (u, x, y, w, h, fill) => r(x, y, w, h, fill, 'rx="4"') + r(x + 1, y + 1, w - 2, h / 2 - 1, '#fff', 'rx="3" opacity=".12"') + R(k(x + w / 2) - 1, k(y), 2, k(h), '#000', 'opacity=".3"');


/**
 * A hall's compound from above, every part drawn as held (what isn't ours yet is shaded over it at run time). `look`:
 * { top: 'alley' | 'pier', bottom: 'road' | 'yard', sign, gate, covers: [8 fills] } from the hall's site (lookOf).
 */
function drawCompound(id, look, o = {}) {
  const u = U(id);
  const cv = look.covers;
  const W = k(360), H = k(330);
  const rng = seeded(4242);
  let s = defs(id, pats(id)); let L = ''; // L: the lights, laid over the night
  s += R(0, 0, W, H, '#0c0e14');
  // ---- the back alley: wet asphalt, a gutter, puddles with the neon in them, bins and crates
  if (look.top === 'pier') {
    // a pier walkway: boards over black water, the water showing at the top, bollards
    s += r(0, 0, 360, 30, u('plank')) + r(0, 0, 360, 7, '#05080d') + r(0, 7, 360, 1.2, '#3a4150') + e(90, 3, 60, 2, look.sign, 'opacity=".25"') + e(270, 3, 50, 2, '#3de8d8', 'opacity=".2"') + r(0, 27, 360, 3, '#0d0f14');
    s += [40, 150, 230, 330].map((x) => c(x, 11, 3, '#2a2f38') + c(x, 11, 3, 'none', 'stroke="#5a6478" stroke-width="2"')).join('');
  } else s += r(0, 0, 360, 30, u('asph')) + r(0, 27, 360, 3, '#0d0f14') + r(0, 0, 360, 2, '#0a0b10');
  s += e(60, 12, 22, 5, look.sign, 'opacity=".14"') + e(250, 18, 30, 6, '#3de8d8', 'opacity=".1"') + e(60, 12, 16, 3, '#ffb0d8', 'opacity=".12"');
  s += c(320, 14, 5, '#1d2029') + c(320, 14, 5, 'none', 'stroke="#2c303a" stroke-width="2"');
  s += bin(u, 96, 15, 12, 9, cv[3]) + bin(u, 110, 15, 12, 9, cv[3]) + crate(u, 170, 15, 14, 9, cv[4]);
  // ---- the neighbours, either side: dark roofs, their clutter
  for (const [x, y, w, h] of [[0, 32, 22, 268], [338, 92, 22, 208], [356, 32, 4, 60]]) s += r(x, y, w, h, '#1a1d25') + r(x, y, w, h, u('tar'), 'opacity=".5"');
  s += ac(u, 5, 60, 90) + ac(u, 5, 150, 90) + ac(u, 342, 130, 90) + r(4, 230, 14, 14, '#2a2f38', 'rx="7"') + ac(u, 342, 240, 90);
  // ---- the yard (level 3): concrete slabs, its wall and gate on the alley, pallets, a bin, a tank
  s += r(22, 30, 244, 62, u('slab')) + r(22, 30, 244, 62, '#000', `opacity=".25" filter="url(#${id}-grime)"`);
  s += crate(u, 182, 40, 26, 8, cv[0]) + bin(u, 124, 66, 12, 12, cv[1]) + r(244, 60, 8, 26, cv[2], 'rx="4"') + r(244, 60, 8, 26, u('fold'), 'rx="4"');
  s += r(22, 28, 98, 4, u('brick')) + r(150, 28, 116, 4, u('brick')) + r(120, 28.5, 30, 3, look.gate) + P(Array.from({ length: 6 }, (_, i) => `M${k(121 + i * 5)} ${k(28.5)}l${k(2.5)} ${k(3)}`).join(''), 'none', 'stroke="#1a1a12" stroke-width="3"');
  // ---- the back kitchen (level 4): clay tiles, an extractor, a chimney
  s += shadow(id, 266, 32, 90, 58) + r(266, 32, 90, 58, u('tile')) + r(266, 32, 90, 58, u('fold'), 'opacity=".25"') + rim(u, 266, 32, 90, 58);
  s += r(316, 42, 14, 14, '#6a7686') + c(323, 49, 5, '#2a2f38') + c(323, 49, 5, 'none', 'stroke="#9aa4b2" stroke-width="2" stroke-dasharray="4 3"') + r(282, 70, 9, 9, '#4a3a32') + c(286.5, 74.5, 3, '#1a1412') + e(290, 64, 10, 5, '#c9d2da', `opacity=".18" filter="url(#${id}-soft)"`);
  // ---- the lane: wet cobbles, a steam vent, cables across with lanterns
  s += r(154, 92, 52, 118, u('cob')) + r(154, 92, 52, 118, '#000', `opacity=".2" filter="url(#${id}-grime)"`) + e(180, 170, 14, 30, '#3de8d8', 'opacity=".08"');
  s += r(172, 120, 14, 8, '#2a2f38') + P(Array.from({ length: 4 }, (_, i) => `M${k(173)} ${k(121 + i * 2)}h${k(12)}`).join(''), 'none', 'stroke="#0d0f14" stroke-width="2"') + e(179, 118, 12, 8, '#e8f0f2', `opacity=".22" filter="url(#${id}-soft)"`);
  // ---- the room (ours): tar roof, its rim, a water tank, air conditioners, a skylight lit warm, a hatch, pots, a washing line
  s += shadow(id, 26, 92, 128, 118) + r(26, 92, 128, 118, u('tar')) + r(26, 92, 128, 118, '#000', `opacity=".3" filter="url(#${id}-grime)"`) + rim(u, 26, 92, 128, 118);
  s += r(36, 100, 30, 6, '#3a3a42') + r(118, 168, 18, 10, '#2c2c33');
  s += c(132, 110, 11, '#4a5a6a') + c(132, 110, 11, u('fold')) + c(132, 110, 11, 'none', 'stroke="#7a8a9a" stroke-width="2"') + c(132, 110, 4, '#2a3440');
  s += ac(u, 36, 120) + ac(u, 50, 120) + ac(u, 36, 134);
  L += r(56, 150, 26, 18, '#ffd38a', 'opacity=".9"') + r(56, 150, 26, 18, 'none', 'stroke="#2a2f38" stroke-width="5"') + P(`M${k(69)} ${k(150)}v${k(18)}M${k(56)} ${k(159)}h${k(26)}`, 'none', 'stroke="#2a2f38" stroke-width="3"');
  s += r(56, 150, 26, 18, '#ffd38a', 'opacity=".9"') + r(56, 150, 26, 18, 'none', 'stroke="#2a2f38" stroke-width="5"') + P(`M${k(69)} ${k(150)}v${k(18)}M${k(56)} ${k(159)}h${k(26)}`, 'none', 'stroke="#2a2f38" stroke-width="3"') ;
  L += c(69, 159, 30, u('warm'), 'style="mix-blend-mode:screen"') + c(69, 159, 14, u('warmHot'), 'style="mix-blend-mode:screen" opacity=".5"');
  s += r(118, 182, 14, 14, '#3a3f4a') + r(118, 182, 14, 14, 'none', 'stroke="#6a7686" stroke-width="2"') + r(121, 185, 8, 3, '#8a96a8');
  s += [[100, 136, '#3a6a3a'], [108, 140, '#4a7a3a'], [102, 146, '#2f5a3a']].map(([x, y, cc]) => c(x, y, 4, '#6a4a3a') + c(x, y, 3.5, cc)).join('');
  s += P(`M${k(92)} ${k(196)}L${k(146)} ${k(150)}`, 'none', 'stroke="#c9d2da" stroke-opacity=".5" stroke-width="1.5"') + [[100, 189, '#c94a5a'], [112, 179, '#e8e2d0'], [124, 168, '#3a6a8a'], [134, 160, '#f2d541']].map(([x, y, cc]) => `<g transform="rotate(-40 ${k(x)} ${k(y)})">${r(x - 3, y, 6, 8, cc)}</g>`).join('');
  s += P(`M${k(42)} ${k(196)}l${k(6)} -${k(14)}l${k(6)} ${k(14)}M${k(48)} ${k(182)}v-${k(8)}`, 'none', 'stroke="#8a96a8" stroke-width="2"') + c(48, 174, 1.4, '#ff3d5f');
  // ---- the flat (level 2): corrugated roof, rust, solar panels, a pigeon loft
  s += shadow(id, 206, 92, 128, 118) + r(206, 92, 128, 118, u('corr')) + r(206, 92, 128, 118, '#000', `opacity=".35" filter="url(#${id}-grime)"`) + e(300, 180, 24, 14, '#8a4a2a', `opacity=".35" filter="url(#${id}-soft)"`) + rim(u, 206, 92, 128, 118);
  s += r(220, 104, 46, 30, u('solar')) + r(220, 104, 46, 30, u('glass')) + r(272, 104, 46, 30, u('solar')) + r(272, 104, 46, 30, u('glass'));
  s += r(226, 160, 30, 22, '#5a4632') + r(226, 160, 30, 22, u('fold')) + P(Array.from({ length: 5 }, (_, i) => `M${k(228 + i * 6)} ${k(162)}v${k(18)}`).join(''), 'none', 'stroke="#2a1e14" stroke-width="2"') + [[270, 166], [276, 172], [262, 176]].map(([x, y]) => e(x, y, 2.2, 1.6, '#c9d2da')).join('');
  // ---- the forecourt: slabs, oil, puddles, a drain, a painted hatch by the gate, the hall's own cover
  s += r(22, 210, 316, 88, u('slab')) + r(22, 210, 316, 88, '#000', `opacity=".3" filter="url(#${id}-grime)"`);
  s += e(80, 270, 20, 6, '#000', 'opacity=".3"') + e(250, 250, 18, 5, '#000', 'opacity=".25"');
  L += e(72, 232, 26, 9, look.sign, 'opacity=".22"') + e(72, 232, 18, 5, '#ff9aa8', 'opacity=".2"') + e(286, 280, 22, 6, '#3de8d8', 'opacity=".14"');
  s += r(176, 250, 8, 8, '#14161c') + P(Array.from({ length: 4 }, (_, i) => `M${k(176)} ${k(251 + i * 2)}h${k(8)}`).join(''), 'none', 'stroke="#2c303a" stroke-width="2"');
  s += P(Array.from({ length: 7 }, (_, i) => `M${k(160 + i * 6)} ${k(296)}l${k(6)} -${k(10)}`).join(''), 'none', 'stroke="#f2d541" stroke-opacity=".5" stroke-width="5"');
  s += crate(u, 120, 228, 26, 8, cv[3]) + crate(u, 214, 228, 26, 8, cv[1]);
  // the walls round it: brick tops, glass set in them; the gate, steel, yellow and black
  s += r(20, 210, 4, 90, u('brick')) + r(336, 210, 4, 90, u('brick')) + r(20, 296, 145, 5, u('brick')) + r(195, 296, 145, 5, u('brick'));
  s += Array.from({ length: 40 }, (_, i) => { const t = i / 40; const [x, y] = i < 20 ? [24 + t * 2 * 141, 297] : [196 + (t - .5) * 2 * 140, 297]; return c(x, y + rng() * 2, .6, '#bfe8f0', 'opacity=".5"'); }).join('');
  s += r(165, 296, 30, 5, look.gate) + P(Array.from({ length: 6 }, (_, i) => `M${k(166 + i * 5)} ${k(301)}l${k(3)} -${k(5)}`).join(''), 'none', 'stroke="#14140c" stroke-width="5"');
  // the sign over the forecourt from the room's front: red, its light on the ground
  const sign = r(50, 204, 44, 6, '#120a10') + r(50, 204, 44, 6, 'none', `stroke="${look.sign}" stroke-width="3"`);
  s += sign; L += sign + r(50, 204, 44, 6, look.sign, `opacity=".7" filter="url(#${id}-glowS)"`);
  L += e(72, 222, 54, 22, look.sign, `opacity=".3" filter="url(#${id}-glow)" style="mix-blend-mode:screen"`);
  // ---- the street: asphalt, its line, the noodle crates, a hawker's cart, a delivery trike; shop light along the far kerb
  if (look.bottom === 'yard') {
    // a yard or an approach: concrete, painted bays, no traffic line
    s += r(0, 301, 360, 29, u('slab')) + r(0, 301, 360, 29, '#000', `opacity=".35" filter="url(#${id}-grime)"`) + r(0, 301, 360, 1.2, '#3a3f4a');
    s += P([40, 110, 220, 290].map((x) => `M${k(x)} ${k(304)}v${k(24)}`).join(''), 'none', 'stroke="#c9b26a" stroke-opacity=".45" stroke-width="4"');
  } else s += r(0, 301, 360, 29, u('asph')) + P(`M0 ${k(316)}H${W}`, 'none', `stroke="#c9b26a" stroke-opacity=".5" stroke-width="3" stroke-dasharray="${k(8)} ${k(6)}"`) + r(0, 301, 360, 1.2, '#3a3f4a');
  s += crate(u, 124, 303, 13, 8, cv[5]) + crate(u, 137, 303, 13, 8, cv[5]);
  s += r(244, 303, 14, 8, cv[6]) + r(244, 303, 14, 3, '#c94a4a') + c(246, 311.5, 1.4, '#111') + c(256, 311.5, 1.4, '#111') ;
  L += e(251, 307, 14, 9, u('warm'), 'style="mix-blend-mode:screen"');
  s += r(300, 303, 20, 8, cv[7], 'rx="3"') + r(318, 304, 8, 6, '#c9d2da', 'rx="2"') + c(302, 311.5, 1.6, '#111') + c(323, 311.5, 1.6, '#111');
  L += [[40, '#ff5fae'], [210, '#ffd38a'], [340, '#3de8d8']].map(([x, cc]) => e(x, 330, 40, 9, cc, `opacity=".35" filter="url(#${id}-glow)"`)).join('');
  // ---- doors: lit doorways and the light out of them
  for (const [x, y, w, h, dx, dy] of [[151, 140, 4, 16, 1, 0], [80, 90, 16, 4, 0, -1], [205, 140, 4, 16, -1, 0], [264, 52, 4, 16, -1, 0]]) {
    s += r(x, y, w, h, '#ffd38a'); L += r(x, y, w, h, '#ffd38a') + e(x + w / 2 + dx * 8, y + h / 2 + dy * 8, w > h ? 16 : 10, w > h ? 10 : 16, u('warm'), 'style="mix-blend-mode:screen"');
  }
  // ---- the lane's lanterns on their cable, from the room to the flat
  s += P(`M${k(154)} ${k(104)}Q${k(180)} ${k(112)} ${k(206)} ${k(104)}M${k(154)} ${k(190)}Q${k(180)} ${k(198)} ${k(206)} ${k(190)}`, 'none', 'stroke="#0a0b10" stroke-width="2"');
  L += [[166, 107], [180, 109], [194, 107], [166, 193], [180, 195], [194, 193]].map(([x, y], i) => { const cc = ['#ff3d5f', '#f2d541', '#ff9a3d'][i % 3]; return c(x, y, 2.2, cc) + c(x, y, 6, cc, `opacity=".45" filter="url(#${id}-glowS)"`); }).join('');
  // ---- the gate's two lamps
  for (const x of [160, 200]) L += c(x, 293, 2, '#fff4d6') + c(x, 288, 22, u('warm'), 'style="mix-blend-mode:screen"');
  // the night over everything, then the lights in it
  s += R(0, 0, W, H, '#1a2040', 'opacity=".4" style="mix-blend-mode:multiply"') + L;
  s += e(180, 300, 220, 70, u('cool'), 'style="mix-blend-mode:screen"') + e(180, 150, 40, 90, u('cool'), 'style="mix-blend-mode:screen" opacity=".6"') + e(90, 150, 90, 80, u('cool'), 'style="mix-blend-mode:screen" opacity=".5"');
  s += e(180, 180, 200, 170, '#3de8d8', 'opacity=".03"');
  s += R(0, 0, W, H, u('rain'), 'opacity=".5"');
  s += finish(id, W, H);
  return s;
}

/** The width and height of a compound picture, in its own units (the site's 360 x 330, four times). */
export const COMPOUND_W = k(360);
export const COMPOUND_H = k(330);
/** The halls that have a compound picture. */
export const COMPOUND_KEYS = Object.freeze(Object.keys(HALLS).filter((d) => HALLS[d].parts));

/** What a hall's picture takes from its site: which way round, the strips behind and in front, the colours. */
export function lookOf(site) {
  const sh = site.shapes;
  const of = (cls) => sh.find((s) => s.cls === cls);
  const covers = sh.filter((s) => s.cls === 'sp-cover').map((s) => s.fill);
  return {
    mirror: of('sp-sign').x !== 50,
    top: sh[0].cls === 'sp-pier' ? 'pier' : 'alley',
    bottom: sh.some((s) => s.cls === 'sp-road') ? 'road' : 'yard',
    sign: of('sp-sign').fill,
    gate: sh.find((s) => s.cls === 'sp-gate' && s.y > 200)?.fill ?? '#f2d541',
    // the order compound() lays them: the yard's three, the top strip's two, the forecourt's two (repeats), the bottom's three
    covers: [covers[0], covers[1], covers[2], covers[3], covers[4], covers[7], covers[8], covers[9] ?? '#2f3442'],
  };
}

/** A hall's compound picture as an SVG string (viewBox in picture units), or '' for a district with none. */
export function compoundScene(district) {
  const site = HALLS[district];
  if (!site?.parts) return '';
  const look = lookOf(site);
  const id = `cp-${district}`;
  const art = drawCompound(id, look);
  const flip = look.mirror ? `<g transform="translate(${COMPOUND_W} 0) scale(-1 1)">${art}</g>` : art;
  return `<svg viewBox="0 0 ${COMPOUND_W} ${COMPOUND_H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${compoundAlt(district)}">${flip}</svg>`;
}

/** The picture's description: the hall's own plan's words (data/sites.js aria). */
export const compoundAlt = (district) => String(HALLS[district]?.aria ?? '').replace(/^Plan of/, 'From above,').replace(/"/g, '');
