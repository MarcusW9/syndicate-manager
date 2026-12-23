// The furniture pack's drawings (2026-11-23, owner: "better variation of the items and furniture ... make them
// cyberpunky ... an asset sort of pack for you to randomly place"). Top-down pieces for inside maps and
// alleys, drawn like the rest of the plan (ui/siteart.js, ui/siteprops.js): flat planes, the city light
// from the right, a hard navy shadow left and down, and only tech and neon glow (ART.md rule 6).
//
// The pieces themselves (size, rooms, cover, where they stand) and the room kits are data in
// data/furniture.js; core/furnish.js `furnishRoom` places them (split out 2026-12-09 so core and data
// never import a ui file). Here: how each piece is drawn at a given box. Pure strings, no DOM, no game
// state. Previewed by `node scripts/preview-furniture.mjs <out>` (the catalogue and sample rooms).
import { FURNITURE } from '../data/furniture.js';

const NAVY = '#1b2340';
const LIGHT = '#f2b544';
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => '#' + rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');
const n = (v) => Math.round(v * 10) / 10;

// ---- drawing helpers (map units) ----
const shade = (x, y, w, h, len = 3) => { const d = len * 0.6; return `<polygon points="${n(x + w)},${n(y)} ${n(x + w)},${n(y + h)} ${n(x + w - len)},${n(y + h + d)} ${n(x - len)},${n(y + h + d)} ${n(x - len)},${n(y + d)} ${n(x)},${n(y)}" fill="${NAVY}" opacity="0.8"/>`; };
const box = (x, y, w, h, fill, extra = '') => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}"${extra}/>`;
const lit = (x, y, w, h, c = LIGHT, s = 1.2) => box(x + w - s, y, s, h, c, ' opacity="0.35"');
const halo = (x, y, w, h, c, op = 0.16, pad = 2) => box(x - pad, y - pad, w + pad * 2, h + pad * 2, c, ` opacity="${op}"`);
const dot = (x, y, c, r = 0.5) => `<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${c}"/>`;
const pool = (x, y, rx, ry, c, op = 0.14) => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${c}" opacity="${op}"/>`;
/** A stable 0..1 from a few numbers (a piece looks the same every time it's drawn at the same place). */
const h01 = (...v) => { const s = Math.sin(v.reduce((a, b, i) => a + b * (12.9898 + i * 7.13), 0)) * 43758.5453; return s - Math.floor(s); };
const pickC = (list, ...v) => list[Math.floor(h01(...v) * list.length)];
const NEON = ['#ff3d5f', '#3de8d8', '#f2d541', '#b48cff', '#ff5fae', '#5fe0a5'];
const CRATE = ['#3a4254', '#4a3644', '#34483f', '#4d4430', '#3d3a52'];
/** Little lights in a row (a rack's LEDs, a panel). */
const leds = (x, y, len, step, c, axis = 'x', seed = 0) => {
  const out = [];
  for (let i = 0; i * step < len; i++) out.push(dot(axis === 'x' ? x + i * step : x, axis === 'x' ? y : y + i * step, h01(seed, i) < 0.25 ? '#ff3d5f' : c, 0.45));
  return out.join('');
};

/** The rooms a piece can be in. Inside maps name their rooms with these. */
export const ROOMS = ['kitchen', 'dining', 'parlour', 'bar', 'office', 'store', 'bedroom', 'lab', 'clinic', 'server', 'garage', 'workshop', 'bathroom', 'hall', 'shrine', 'alley'];

/** The pack's drawings: id → { draw(x, y, w, h) }, one per piece in data/furniture.js FURNITURE. */
export const FURNITURE_ART = {
  // ---- seating and tables ----
  mahjong: { draw: (x, y, w, h) => `${shade(x + 5, y + 5, w - 10, h - 10, 2)}
      ${[[x + w / 2 - 4, y, 8, 4], [x + w / 2 - 4, y + h - 4, 8, 4], [x, y + h / 2 - 4, 4, 8], [x + w - 4, y + h / 2 - 4, 4, 8]].map(([a, b, c, d]) => box(a, b, c, d, '#5a4a6a')).join('')}
      ${box(x + 5, y + 5, w - 10, h - 10, '#244a3a')}${box(x + 7, y + 7, w - 14, h - 14, '#2f5a46')}
      ${box(x + w / 2 - 3, y + h / 2 - 3, 6, 6, '#141922')}${halo(x + w / 2 - 2, y + h / 2 - 2, 4, 4, '#3de8d8', 0.35, 0.6)}
      ${[0, 1, 2, 3].map((i) => box(x + 8 + i * 3, y + 8, 2, 1.4, '#e8e0c8') + box(x + 8 + i * 3, y + h - 9.4, 2, 1.4, '#e8e0c8')).join('')}
      ${lit(x + 5, y + 5, w - 10, h - 10)}` },
  booth: { draw: (x, y, w, h) => `${shade(x, y, w, h, 2)}${box(x, y, w, 5, '#6a3040')}${box(x, y + h - 5, w, 5, '#6a3040')}
      ${box(x + 1, y + 1, w - 2, 1.2, '#8a4052')}${box(x + 4, y + 7, w - 8, h - 14, '#c9c3b0')}${box(x + 4, y + 7, w - 8, 1, '#e8e2d0')}
      ${dot(x + 9, y + h / 2, '#6b7f8f', 1.3)}${dot(x + w - 11, y + h / 2, '#8a6a4a', 1.1)}${lit(x, y, w, h)}` },
  roundTable: { draw: (x, y, w, h) => `<circle cx="${x + w / 2 - 1.5}" cy="${y + h / 2 + 1.2}" r="${w / 4}" fill="${NAVY}" opacity="0.8"/>
      ${[[0, -1], [0, 1], [-1, 0], [1, 0]].map(([a, b]) => `<circle cx="${x + w / 2 + a * w / 2.6}" cy="${y + h / 2 + b * h / 2.6}" r="2.4" fill="#5a4a3a"/>`).join('')}
      <circle cx="${x + w / 2}" cy="${y + h / 2}" r="${w / 4}" fill="#c9c3b0"/><circle cx="${x + w / 2 + 1}" cy="${y + h / 2}" r="1.6" fill="#f7efc8"/>` },
  barCounter: { draw: (x, y, w, h) => `${shade(x, y, w, h, 3)}${box(x, y, w, h, '#2a2230')}${box(x, y, w, 3, '#4a3a2c')}
      ${box(x, y + h - 1, w, 1, '#ff5fae')}${halo(x, y + h - 1, w, 1, '#ff5fae', 0.22, 1.5)}
      ${[0.15, 0.3, 0.45, 0.6, 0.75].map((t) => dot(x + w * t, y + 1.5, pickC(['#3de8d8', '#f2d541', '#ff3d5f'], x, t), 0.8)).join('')}${lit(x, y, w, h)}` },
  stools: { draw: (x, y, w) => Array.from({ length: Math.max(2, Math.floor(w / 9)) }, (_, i) => `<circle cx="${x + 3 + i * 9 - 1}" cy="${y + 3 + 0.8}" r="2.6" fill="${NAVY}" opacity="0.7"/><circle cx="${x + 3 + i * 9}" cy="${y + 3}" r="2.6" fill="#6a3040"/><circle cx="${x + 3.6 + i * 9}" cy="${y + 2.6}" r="1" fill="#8a4052"/>`).join('') },
  sofa: { draw: (x, y, w, h) => `${shade(x, y, w, h, 2.5)}${box(x, y, w, h, '#3d3a52')}${box(x, y, w, 4, '#2f2c42')}${box(x, y, 4, h, '#2f2c42')}${box(x + w - 4, y, 4, h, '#2f2c42')}
      ${box(x + 6, y + 6, 7, 5, '#f2d541', ' opacity="0.55"')}${box(x + w / 2, y + 5, 1, 6, '#2f2c42')}${lit(x, y, w, h)}` },
  desk: { draw: (x, y, w, h) => `${shade(x, y, w, h - 6, 2)}${box(x, y, w, h - 6, '#4a3a2c')}${box(x + 3, y + 2, 9, 5, '#141922')}${box(x + 4, y + 3, 7, 3, '#3de8d8', ' opacity="0.6"')}
      ${box(x + 15, y + 3, 6, 4, '#c9c3b0')}<circle cx="${x + w / 2}" cy="${y + h - 2.5}" r="3" fill="#2a303b"/>${lit(x, y, w, h - 6)}` },

  // ---- sleeping ----
  bunk: { draw: (x, y, w, h) => `${shade(x, y, w, h, 4)}${box(x, y, w, h, '#2f3442')}${box(x + 1.5, y + 1.5, w - 3, h - 3, '#4a4f62')}
      ${box(x + 3, y + 3, w - 6, 6, '#c9c3b0')}${box(x + 1.5, y + h * 0.55, w - 3, h * 0.45 - 1.5, '#5a3a4a')}
      ${box(x, y, 1.2, h, '#6a7389')}${box(x + w - 1.2, y, 1.2, h, '#6a7389')}${lit(x, y, w, h)}` },
  capsule: { draw: (x, y, w, h) => `${shade(x, y, w, h, 4)}${box(x, y, w, h, '#d8dde6')}${box(x + 2, y + 6, w - 4, h - 8, '#1a1f29')}
      ${box(x + 3, y + 7, w - 6, 5, '#c9c3b0')}${box(x + 3, y + 14, w - 6, h - 17, '#2a3a5a')}
      ${box(x + 2, y + 2, w - 4, 2, '#3de8d8')}${halo(x + 2, y + 2, w - 4, 2, '#3de8d8', 0.25, 1.5)}${leds(x + 4, y + 4.8, w - 8, 2.5, '#5fe0a5', 'x', x + y)}${lit(x, y, w, h, LIGHT, 1.5)}` },
  mattress: { draw: (x, y, w, h) => `${box(x, y, w, h, '#4a4f62')}${box(x + 2, y + 2, w - 5, 6, '#c9c3b0')}${box(x + 1, y + h * 0.45, w - 2, h * 0.5, '#3a5a4a')}${box(x + w * 0.6, y + h * 0.4, w * 0.4, 3, '#3a5a4a')}` },

  // ---- tech ----
  serverRack: { draw: (x, y, w, h) => `${shade(x, y, w, h, 6)}${box(x, y, w, h, '#141922')}${box(x + 1, y + 1, w - 2, h - 2, '#1d2430')}
      ${Array.from({ length: Math.floor((h - 2) / 3) }, (_, i) => box(x + 1.5, y + 1.8 + i * 3, w - 3, 2, '#262e3c') + leds(x + 2.5, y + 2.8 + i * 3, w - 6, 1.6, '#5fe0a5', 'x', x * 7 + i)).join('')}
      ${halo(x, y, w, h, '#3de8d8', 0.06, 1.5)}${lit(x, y, w, h, '#3de8d8', 1)}` },
  terminal: { draw: (x, y, w, h) => `${shade(x, y + 4, w, h - 4, 2)}${box(x, y + 4, w, h - 4, '#262c38')}${box(x + 6, y + 8, w - 12, 3, '#1a1f29')}${leds(x + 8, y + 9.5, w - 16, 1.8, '#c9d3e0', 'x', x)}
      ${[0, 1, 2].map((i) => box(x + 2 + i * (w - 4) / 3, y - 2, (w - 4) / 3 - 1.5, 5, '#3de8d8', ' opacity="0.18"') + box(x + 2 + i * (w - 4) / 3, y - 2, (w - 4) / 3 - 1.5, 0.6, '#3de8d8', ' opacity="0.7"')).join('')}
      ${pool(x + w / 2, y + 1, w / 2, 5, '#3de8d8', 0.1)}${lit(x, y + 4, w, h - 4)}` },
  deckBench: { draw: (x, y, w, h) => `${shade(x, y, w, h, 2)}${box(x, y, w, h, '#3a3226')}${box(x + 3, y + 3, 11, 7, '#1a1f29')}${box(x + 4, y + 4, 9, 2, '#b48cff', ' opacity="0.7"')}
      ${leds(x + 4, y + 8, 8, 1.4, '#f2d541', 'x', x + 3)}<path d="M${x + 14} ${y + 6} C ${x + 20} ${y + 2}, ${x + 22} ${y + 12}, ${x + 28} ${y + 7}" stroke="#3de8d8" stroke-width="0.5" fill="none"/>
      ${box(x + 24, y + 3, 6, 3, '#5a6272')}${box(x + 18, y + 9, 3, 3, '#c9c3b0')}${dot(x + 31, y + 10, '#ff3d5f', 0.6)}${lit(x, y, w, h)}` },
  arcade: { draw: (x, y, w, h) => { const c = pickC(NEON, x, y); return `${shade(x, y, w, h, 4)}${box(x, y, w, h, '#1a1f29')}${box(x + 1, y + h - 5, w - 2, 4, c, ' opacity="0.55"')}${halo(x, y + h - 1, w, 1, c, 0.25, 2)}${dot(x + w / 2 - 2, y + 3.5, '#ff3d5f', 0.9)}${dot(x + w / 2 + 2, y + 3.5, '#f2d541', 0.9)}${lit(x, y, w, h, c, 1)}`; } },
  pachinko: { draw: (x, y, w, h) => `${shade(x, y, w, h, 4)}${Array.from({ length: Math.floor(w / 8) }, (_, i) => box(x + i * 8, y, 7, h, '#20242e') + box(x + i * 8 + 1, y + 1, 5, h - 2, pickC(NEON, x, i), ' opacity="0.45"') + dot(x + i * 8 + 3.5, y + h / 2, '#f7efc8', 0.7)).join('')}
      ${halo(x, y + h, w, 1, '#f2d541', 0.12, 2)}${lit(x, y, w, h)}` },
  droneDock: { draw: (x, y, w, h) => `${box(x, y, w, h, '#1d222c')}<circle cx="${x + w / 2}" cy="${y + h / 2}" r="${w / 2 - 2}" fill="none" stroke="#3de8d8" stroke-width="0.7" stroke-dasharray="2 1.5"/>
      <circle cx="${x + w / 2 - 2}" cy="${y + h / 2 + 1.4}" r="3" fill="${NAVY}" opacity="0.7"/><circle cx="${x + w / 2}" cy="${y + h / 2}" r="3" fill="#4a5266"/><circle cx="${x + w / 2 + 0.8}" cy="${y + h / 2 + 0.6}" r="0.9" fill="#3de8d8"/>` },
  tvStack: { draw: (x, y, w, h) => `${shade(x, y, w, h, 3)}${box(x, y, w / 2, h / 2, '#2a303b')}${box(x + w / 2, y, w / 2, h / 2, '#262c37')}${box(x, y + h / 2, w / 2, h / 2, '#262c37')}${box(x + w / 2, y + h / 2, w / 2, h / 2, '#2a303b')}
      ${box(x + 1, y + 1, w / 2 - 2, h / 2 - 2, '#3de8d8', ' opacity="0.35"')}${box(x + w / 2 + 1, y + h / 2 + 1, w / 2 - 2, h / 2 - 2, '#ff5fae', ' opacity="0.3"')}${box(x + 1, y + h / 2 + 1, w / 2 - 2, h / 2 - 2, '#0a0c10')}${lit(x, y, w, h)}` },
  generator: { draw: (x, y, w, h) => `${shade(x, y, w, h, 3)}${box(x, y, w, h, '#4d4430')}${box(x + 2, y + 2, w - 9, h - 4, '#2a2618')}
      ${Array.from({ length: 4 }, (_, i) => box(x + 3, y + 3 + i * 2.2, w - 11, 0.8, '#5a5038')).join('')}${box(x + w - 6, y + 3, 4, 4, '#f2d541')}${dot(x + w - 4, y + h - 3, '#5fe0a5', 0.7)}${lit(x, y, w, h)}` },
  robotArm: { draw: (x, y, w, h) => `<circle cx="${x + 5}" cy="${y + h - 5}" r="4.5" fill="#2a303b"/><circle cx="${x + 5}" cy="${y + h - 5}" r="2" fill="#f2d541"/>
      <path d="M${x + 5} ${y + h - 5} L${x + 11} ${y + 7} L${x + w - 2} ${y + 4}" stroke="#d8dde6" stroke-width="2.4" stroke-linecap="round" fill="none"/>
      <path d="M${x + 4} ${y + h - 3} L${x + 10} ${y + 9}" stroke="${NAVY}" stroke-width="2" opacity="0.6" fill="none"/>
      <circle cx="${x + 11}" cy="${y + 7}" r="1.4" fill="#f2d541"/>${dot(x + w - 2, y + 4, '#ff3d5f', 0.9)}` },
  holoTable: { draw: (x, y, w, h) => `${shade(x, y, w, h, 2)}${box(x, y, w, h, '#1d222c')}${box(x + 2, y + 2, w - 4, h - 4, '#141922')}
      <polygon points="${x + w / 2},${y + 3} ${x + w - 5},${y + h / 2} ${x + w / 2},${y + h - 3} ${x + 5},${y + h / 2}" fill="none" stroke="#3de8d8" stroke-width="0.6" opacity="0.8"/>
      <circle cx="${x + w / 2}" cy="${y + h / 2}" r="2.5" fill="#3de8d8" opacity="0.5"/>${halo(x + 2, y + 2, w - 4, h - 4, '#3de8d8', 0.1, 3)}${lit(x, y, w, h)}` },

  // ---- kitchen ----
  wok: { draw: (x, y, w, h) => `${shade(x, y, w, h, 3)}${box(x, y, w, h, '#5a6272')}${box(x, y, w, 2, '#6a7389')}
      ${[0, 1, 2].map((i) => `<circle cx="${x + 6 + i * 11}" cy="${y + h / 2 + 0.5}" r="3.6" fill="#141922"/><circle cx="${x + 6 + i * 11}" cy="${y + h / 2 + 0.5}" r="3.6" fill="none" stroke="#ff8a3c" stroke-width="0.7" opacity="${i === 1 ? 0.9 : 0.35}"/>`).join('')}
      ${pool(x + 17, y + h / 2, 5, 4, '#ff8a3c', 0.18)}${lit(x, y, w, h)}` },
  fridge: { draw: (x, y, w, h) => `${shade(x, y, w, h, 5)}${box(x, y, w, h, '#d8dde6')}${box(x, y + h * 0.4, w, 0.6, '#9aa3b2')}${box(x + w - 2.5, y + 2, 1, 3, '#5a6272')}${dot(x + 2, y + h - 2, '#3de8d8', 0.6)}${lit(x, y, w, h)}` },
  noodleVats: { draw: (x, y, w, h) => `${shade(x, y, w, h, 2)}${box(x, y, w, h, '#5a6272')}${[0, 1].map((i) => `<circle cx="${x + 6 + i * 12}" cy="${y + h / 2}" r="3.8" fill="#c9b37a"/><circle cx="${x + 6 + i * 12}" cy="${y + h / 2}" r="3.8" fill="none" stroke="#3a4152" stroke-width="0.8"/>`).join('')}
      <polygon points="${x + 4},${y} ${x + 10},${y} ${x + 6},${y - 6} ${x},${y - 5}" fill="#c9d3e0" opacity="0.1"/>${lit(x, y, w, h)}` },
  sink: { draw: (x, y, w, h) => `${shade(x, y, w, h, 2)}${box(x, y, w, h, '#9aa3b2')}${box(x + 2, y + 2, w - 4, h - 4, '#3a4a5a')}${dot(x + w / 2, y + 1.2, '#d8dde6', 0.8)}${lit(x, y, w, h)}` },
  riceSacks: { draw: (x, y, w, h) => `${shade(x, y, w, h, 2)}${[[0, 0], [w / 2, 0], [w / 4, h / 2.4]].map(([a, b], i) => `<rect x="${x + a}" y="${y + b}" width="${w / 2 - 0.5}" height="${h / 1.7}" rx="2" fill="${i === 2 ? '#d8cfa8' : '#c9bf96'}"/><rect x="${x + a + 2}" y="${y + b + 2}" width="${w / 4}" height="1.5" fill="#ff3d5f" opacity="0.6"/>`).join('')}` },

  // ---- storage ----
  crate: { draw: (x, y, w, h) => { const c = pickC(CRATE, x, y); return `${shade(x, y, w, h, 3)}${box(x, y, w, h, c)}${box(x, y + h / 2 - 0.4, w, 0.8, mix(c, '#000000', 0.35))}${box(x + w / 2 - 0.4, y, 0.8, h, mix(c, '#000000', 0.35))}${lit(x, y, w, h)}`; } },
  hazardCrate: { draw: (x, y, w, h) => `${shade(x, y, w, h, 3)}${box(x, y, w, h, '#3a4254')}${Array.from({ length: Math.floor(w / 4) }, (_, i) => `<polygon points="${x + i * 4},${y} ${x + i * 4 + 2},${y} ${x + i * 4},${y + 3}" fill="#f2d541"/>`).join('')}
      ${box(x, y, w, 3, 'none', ' stroke="#f2d541" stroke-width="0.4"')}<circle cx="${x + w / 2}" cy="${y + h / 2 + 1.5}" r="2.4" fill="none" stroke="#f2d541" stroke-width="0.7"/>${lit(x, y, w, h)}` },
  pallet: { draw: (x, y, w, h) => `${shade(x, y, w, h, 3)}${box(x, y, w, h, '#6a5a3a')}${[[1, 1], [w / 2, 1], [1, h / 2], [w / 2, h / 2]].map(([a, b], i) => box(x + a, y + b, w / 2 - 1.5, h / 2 - 1.5, i % 3 ? '#a08a5a' : '#8a7448')).join('')}
      ${box(x + 3, y + 3, 5, 1.2, '#ff3d5f', ' opacity="0.7"')}<path d="M${x} ${y} L${x + w} ${y + h}" stroke="#d8dde6" stroke-width="0.25" opacity="0.4"/>${lit(x, y, w, h)}` },
  shelving: { draw: (x, y, w, h) => { const across = w >= h; const len = across ? w : h; const k = Math.max(2, Math.floor(len / 9)); return `${shade(x, y, w, h, 5)}${box(x, y, w, h, '#2a303b')}
      ${Array.from({ length: k }, (_, i) => { const t = 1 + i * (len - 2) / k; const s = (len - 2) / k - 1.2; return across ? box(x + t, y + 1.2, s, h - 2.4, pickC(CRATE, x, i)) : box(x + 1.2, y + t, w - 2.4, s, pickC(CRATE, y, i)); }).join('')}${lit(x, y, w, h)}`; } },
  barrels: { draw: (x, y, w, h) => Array.from({ length: Math.max(1, Math.floor(w / 9)) }, (_, i) => `<circle cx="${x + 4.5 + i * 9 - 2}" cy="${y + h / 2 + 1.2}" r="4.2" fill="${NAVY}" opacity="0.8"/><circle cx="${x + 4.5 + i * 9}" cy="${y + h / 2}" r="4.2" fill="${pickC(['#7a3030', '#2f4a5a', '#4d4430'], x, i)}"/><circle cx="${x + 4.5 + i * 9}" cy="${y + h / 2}" r="2.6" fill="none" stroke="#000" stroke-width="0.4" opacity="0.4"/><circle cx="${x + 6 + i * 9}" cy="${y + h / 2 - 1.5}" r="0.6" fill="#c9c3b0"/>`).join('') },
  gunLocker: { draw: (x, y, w, h) => `${shade(x, y, w, h, 5)}${box(x, y, w, h, '#262c37')}${box(x + w / 2 - 0.3, y, 0.6, h, '#141922')}${box(x + 1.5, y + h - 2, w - 3, 0.8, '#ff3d5f')}${halo(x, y + h - 1, w, 1, '#ff3d5f', 0.2, 1.5)}${dot(x + w / 2 + 1.4, y + 3, '#5fe0a5', 0.5)}${lit(x, y, w, h)}` },
  // The vault door (2026-12-20): a steel frame along the wall and the round door bulging from it, its wheel and bolts; a green lock light.
  vaultDoor: { draw: (x, y, w, h) => { const across = w >= h; const len = across ? w : h; const r = Math.min(len * 0.3, Math.min(w, h) / 2 + 2); /* the door stands a little proud of its frame */ const cx = x + w / 2; const cy = y + h / 2;
    return `${shade(x, y, w, h, 4)}${box(x, y, w, h, '#2f3542')}${box(x + 1, y + 1, w - 2, h - 2, '#3a4152')}
      <circle cx="${n(cx - 1.4)}" cy="${n(cy + 1.4)}" r="${n(r)}" fill="${NAVY}" opacity="0.7"/><circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="#4a5264"/>
      <circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r * 0.78)}" fill="#3a4152" stroke="#9aa3b2" stroke-width="0.5"/>
      ${[0, 60, 120].map((a) => { const t = (a * Math.PI) / 180; const dx = Math.cos(t) * r * 0.6; const dy = Math.sin(t) * r * 0.6; return `<line x1="${n(cx - dx)}" y1="${n(cy - dy)}" x2="${n(cx + dx)}" y2="${n(cy + dy)}" stroke="#c9c3b0" stroke-width="0.8"/>`; }).join('')}
      <circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r * 0.18)}" fill="#c9c3b0"/>
      ${[0, 90, 180, 270].map((a) => { const t = (a * Math.PI) / 180; return dot(cx + Math.cos(t) * r * 0.9, cy + Math.sin(t) * r * 0.9, '#9aa3b2', 0.6); }).join('')}
      ${across ? box(x + w - 4, y + 1.5, 1.6, 1.2, '#5fe0a5') : box(x + 1.5, y + h - 4, 1.2, 1.6, '#5fe0a5')}${lit(x, y, w, h)}`; } },
  safe: { draw: (x, y, w, h) => `${shade(x, y, w, h, 3)}${box(x, y, w, h, '#3a4152')}${box(x + 1, y + 1, w - 2, h - 2, '#2a303b')}<circle cx="${x + w / 2}" cy="${y + h / 2}" r="2" fill="none" stroke="#9aa3b2" stroke-width="0.6"/>${box(x + w - 3, y + 2, 1.4, 1, '#3de8d8')}${lit(x, y, w, h)}` },

  // ---- the body shop ----
  ripperChair: { draw: (x, y, w, h) => `${shade(x, y, w, h, 2)}${box(x + 2, y + 2, w - 4, h - 4, '#c9c3b0')}${box(x + 4, y + 4, w - 8, 6, '#9aa3b2')}
      ${box(x, y + 12, 2.4, 7, '#5a6272')}${box(x + w - 2.4, y + 12, 2.4, 7, '#5a6272')}${pool(x + w / 2, y + h / 2, w * 0.9, h * 0.55, '#f7efc8', 0.12)}
      <circle cx="${x + w / 2}" cy="${y + 7}" r="3" fill="#f7efc8" opacity="0.6"/>${dot(x + w - 1, y + 3, '#3de8d8', 0.7)}` },
  vat: { draw: (x, y, w, h) => `<circle cx="${x + w / 2 - 2}" cy="${y + h / 2 + 1.5}" r="${w / 2}" fill="${NAVY}" opacity="0.8"/><circle cx="${x + w / 2}" cy="${y + h / 2}" r="${w / 2}" fill="#2a3a3a"/>
      <circle cx="${x + w / 2}" cy="${y + h / 2}" r="${w / 2 - 1.6}" fill="#5fe0a5" opacity="0.55"/><circle cx="${x + w / 2}" cy="${y + h / 2}" r="${w / 2 + 2}" fill="#5fe0a5" opacity="0.12"/>
      ${dot(x + w / 2 - 1.5, y + h / 2 - 1, '#d8ffe8', 0.6)}${dot(x + w / 2 + 2, y + h / 2 + 1.5, '#d8ffe8', 0.4)}` },
  limbRack: { draw: (x, y, w, h) => `${shade(x, y, w, h, 3)}${box(x, y, w, h, '#262c37')}${Array.from({ length: Math.floor(w / 6) }, (_, i) => `<rect x="${x + 1.5 + i * 6}" y="${y + 1}" width="3" height="${h - 2}" rx="1.4" fill="${i % 2 ? '#d8dde6' : '#9aa3b2'}"/>${dot(x + 3 + i * 6, y + 2, '#3de8d8', 0.4)}`).join('')}${lit(x, y, w, h)}` },
  ivStand: { draw: (x, y, w, h) => `<circle cx="${x + w / 2}" cy="${y + h / 2}" r="${w / 2 - 0.5}" fill="#3a4152"/><rect x="${x + 1}" y="${y + 1}" width="${w - 2}" height="${h / 2 - 1}" fill="#141922"/>
      <path d="M${x + 1.5} ${y + h / 4 + 0.5} l1.2 0 l0.8 -1.5 l0.8 2.5 l0.8 -1 l1 0" stroke="#5fe0a5" stroke-width="0.4" fill="none"/>` },

  // ---- the home and the shrine ----
  shrine: { draw: (x, y, w, h) => `${shade(x, y, w, h, 2)}${box(x, y, w, h, '#7a2030')}${box(x + 1, y + 1, w - 2, 2, '#c9a04a')}${dot(x + 3.5, y + 5.5, '#f2d541', 0.9)}${dot(x + w - 3.5, y + 5.5, '#f2d541', 0.9)}${box(x + w / 2 - 1, y + 4, 2, 3, '#e8e0c8')}
      ${pool(x + w / 2, y + h + 1.5, w * 0.5, 2.5, '#ff8a3c', 0.14)}${box(x + 1, y + h - 1.2, w - 2, 0.8, '#ff3d5f')}` },
  aquarium: { draw: (x, y, w, h) => `${shade(x, y, w, h, 3)}${box(x, y, w, h, '#1a2a3a')}${box(x + 1, y + 1, w - 2, h - 2, '#2a7aa0', ' opacity="0.55"')}${halo(x, y, w, h, '#3de8d8', 0.12, 2.5)}
      ${dot(x + w * 0.3, y + h / 2, '#ff8a3c', 0.9)}${dot(x + w * 0.65, y + h / 2 + 1, '#f2d541', 0.7)}${dot(x + w * 0.8, y + h / 2 - 1, '#ff8a3c', 0.6)}` },
  plant: { draw: (x, y, w, h) => `<circle cx="${x + w / 2 - 1.5}" cy="${y + h / 2 + 1.2}" r="${w / 2}" fill="${NAVY}" opacity="0.7"/><circle cx="${x + w / 2}" cy="${y + h / 2}" r="${w / 3}" fill="#6a4a3a"/>
      ${[0, 1, 2, 3, 4].map((i) => `<ellipse cx="${x + w / 2 + Math.cos(i * 1.26) * 2.6}" cy="${y + h / 2 + Math.sin(i * 1.26) * 2.6}" rx="2.6" ry="1.4" transform="rotate(${i * 72} ${x + w / 2 + Math.cos(i * 1.26) * 2.6} ${y + h / 2 + Math.sin(i * 1.26) * 2.6})" fill="${i % 2 ? '#2f6a4a' : '#3a7a52'}"/>`).join('')}` },
  // The scroll painting (2026-12-20): a long hanging scroll flat to the wall, dark rods at each end, a pale silk with a few strokes and a red seal.
  scrollPainting: { draw: (x, y, w, h) => { const across = w >= h;
    return across
      ? `${box(x, y + 0.6, w, h - 1.2, '#e8e0c8')}${box(x, y, 1.4, h, '#2a2230')}${box(x + w - 1.4, y, 1.4, h, '#2a2230')}${box(x + w * 0.3, y + h / 2 - 0.3, w * 0.35, 0.6, '#3a3a4a')}${dot(x + w * 0.78, y + h / 2, '#c0303a', 0.6)}`
      : `${box(x + 0.6, y, w - 1.2, h, '#e8e0c8')}${box(x, y, w, 1.4, '#2a2230')}${box(x, y + h - 1.4, w, 1.4, '#2a2230')}${box(x + w / 2 - 0.3, y + h * 0.3, 0.6, h * 0.35, '#3a3a4a')}${dot(x + w / 2, y + h * 0.78, '#c0303a', 0.6)}`; } },
  // The dining table (2026-12-20, the penthouse): a long dark table, its chairs down both sides, a runner and a low light over it.
  diningTable: { draw: (x, y, w, h) => { const across = w >= h; const len = across ? w : h; const k = Math.max(2, Math.floor((len - 8) / 9));
    const chairs = Array.from({ length: k }, (_, i) => { const t = 6 + i * ((len - 12) / Math.max(1, k - 1)); return across ? box(x + t - 2.5, y, 5, 3, '#5a4a3a') + box(x + t - 2.5, y + h - 3, 5, 3, '#5a4a3a') : box(x, y + t - 2.5, 3, 5, '#5a4a3a') + box(x + w - 3, y + t - 2.5, 3, 5, '#5a4a3a'); }).join('');
    return `${chairs}${shade(x + 3, y + 3, w - 6, h - 6, 2.5)}${box(x + 3, y + 3, w - 6, h - 6, '#3a2a22')}${across ? box(x + 6, y + h / 2 - 1, w - 12, 2, '#8a4052', ' opacity="0.7"') : box(x + w / 2 - 1, y + 6, 2, h - 12, '#8a4052', ' opacity="0.7"')}
      ${pool(x + w / 2, y + h / 2, w * 0.4, h * 0.4, '#f7efc8', 0.1)}${lit(x + 3, y + 3, w - 6, h - 6)}`; } },
  // The double bed (2026-12-20, the penthouse): a headboard against the wall, two pillows, a folded-back cover.
  bed: { draw: (x, y, w, h) => `${shade(x, y, w, h, 3)}${box(x, y, w, h, '#2f2c42')}${box(x, y, w, 3, '#1f1c2e')}${box(x + 1.5, y + 3, w - 3, h - 4.5, '#d8d2c0')}
      ${box(x + 3, y + 4.5, w / 2 - 4, 5, '#f2ede0')}${box(x + w / 2 + 1, y + 4.5, w / 2 - 4, 5, '#f2ede0')}${box(x + 1.5, y + h * 0.45, w - 3, h * 0.55 - 1.5, '#3d3a52')}${box(x + 1.5, y + h * 0.45, w - 3, 1.4, '#5a5672')}${lit(x, y, w, h)}` },
  rug: { draw: (x, y, w, h) => { const c = pickC(['#4a2a3a', '#2a3a4a', '#3a3a2a'], x, y); return `${box(x, y, w, h, c, ' opacity="0.7"')}${box(x + 2, y + 2, w - 4, h - 4, 'none', ` stroke="${mix(c, '#f2d541', 0.4)}" stroke-width="0.5" opacity="0.6"`)}<polygon points="${x + w / 2},${y + 4} ${x + w - 6},${y + h / 2} ${x + w / 2},${y + h - 4} ${x + 6},${y + h / 2}" fill="none" stroke="${mix(c, '#ff5fae', 0.4)}" stroke-width="0.5" opacity="0.6"/>`; } },
  washer: { draw: (x, y, w, h) => `${shade(x, y, w, h, 3)}${Array.from({ length: Math.max(1, Math.floor(w / 12)) }, (_, i) => box(x + i * 12, y, 11.4, h, '#d8dde6') + `<circle cx="${x + i * 12 + 5.7}" cy="${y + h / 2 + 0.5}" r="3.2" fill="#3a4a5a"/><circle cx="${x + i * 12 + 5.7}" cy="${y + h / 2 + 0.5}" r="1.8" fill="#5a8ab0" opacity="0.6"/>` + dot(x + i * 12 + 9.5, y + 1.6, '#5fe0a5', 0.45)).join('')}${lit(x, y, w, h)}` },
  toilet: { draw: (x, y, w, h) => `${box(x, y, w, 3.5, '#c9c3b0')}<ellipse cx="${x + w / 2}" cy="${y + 7}" rx="${w / 2 - 0.5}" ry="3.6" fill="#d8dde6"/><ellipse cx="${x + w / 2}" cy="${y + 7}" rx="${w / 2 - 2}" ry="2.2" fill="#9aa3b2"/>` },
  karaoke: { draw: (x, y, w, h) => `${box(x, y, w, h, '#141922')}${box(x + 1, y + 1, w - 2, h - 2, '#b48cff', ' opacity="0.5"')}${box(x + 3, y + h / 2 - 0.4, w * 0.55, 0.8, '#f7efc8', ' opacity="0.9"')}${pool(x + w / 2, y + h + 6, w / 2, 7, '#b48cff', 0.12)}` },

  // ---- the street and alleys ----
  dumpster: { draw: (x, y, w, h) => `${shade(x, y, w, h, 3)}${box(x, y, w, h, '#2f4a3f')}${box(x, y, w / 2, h, '#34503f')}${box(x + 2, y + h - 2, w - 4, 1, '#f2d541', ' opacity="0.6"')}${box(x + w / 2 - 0.3, y, 0.6, h, '#1d2a24')}${lit(x, y, w, h)}` },
  trashBags: { draw: (x, y, w, h) => [[3, 4, 3.6], [8, 3, 3.2], [12, 6, 3], [6, 7.5, 2.8]].map(([a, b, r]) => `<circle cx="${x + a - 1}" cy="${y + b + 0.8}" r="${r}" fill="${NAVY}" opacity="0.6"/><circle cx="${x + a}" cy="${y + b}" r="${r}" fill="#1a1d22"/><circle cx="${x + a + r * 0.4}" cy="${y + b - r * 0.4}" r="${r * 0.3}" fill="#3a4152"/>`).join('') },
  acUnit: { draw: (x, y, w, h) => `${shade(x, y, w, h, 2)}${box(x, y, w, h, '#9aa3b2')}<circle cx="${x + w / 2 - 1}" cy="${y + h / 2}" r="3.4" fill="#3a4152"/><path d="M${x + w / 2 - 4} ${y + h / 2}h6M${x + w / 2 - 1} ${y + h / 2 - 3}v6" stroke="#9aa3b2" stroke-width="0.5"/>
      <polygon points="${x},${y + 2} ${x},${y + h - 2} ${x - 5},${y + h} ${x - 6},${y}" fill="#c9d3e0" opacity="0.07"/>${dot(x + w - 1.5, y + 1.5, '#5fe0a5', 0.4)}` },
  noodleCart: { draw: (x, y, w, h) => `${shade(x, y, w, h, 3)}${box(x, y, w, h, '#7a2030')}${box(x + 2, y + 2, w - 9, h - 4, '#5a6272')}<circle cx="${x + 7}" cy="${y + h / 2}" r="2.6" fill="#c9b37a"/>
      ${box(x + w - 6, y, 6, h, '#2a303b')}${box(x - 1, y - 2, w + 2, 2, '#f2d541')}${halo(x - 1, y - 2, w + 2, 2, '#f2d541', 0.2, 2)}${dot(x + w - 3, y + h / 2, '#ff3d5f', 0.8)}` },
  scooter: { draw: (x, y, w, h) => `<rect x="${x - 1.5}" y="${y + 1.5}" width="${w}" height="${h - 1}" rx="2.5" fill="${NAVY}" opacity="0.6"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2.5" fill="${pickC(['#ff5fae', '#3de8d8', '#f2d541'], x, y)}" opacity="0.85"/>
      ${box(x + 5, y + 1.2, 6, h - 2.4, '#141922')}${box(x + w - 3, y - 1, 1, h + 2, '#9aa3b2')}${dot(x + w - 0.5, y + h / 2, '#f7efc8', 0.6)}` },
  fusebox: { draw: (x, y, w, h) => `${shade(x, y, w, h, 1.5)}${box(x, y, w, h, '#262c37')}${box(x + w - 2, y, 2, h, '#323a48')}${leds(x + 1.5, y + 1.6, w - 4, 1.6, '#5fe0a5', 'x', x)}${leds(x + 1.5, y + 3.8, w - 4, 1.6, '#f2b544', 'x', y)}
      <path d="M${x + w / 2} ${y + h} q 2 4 -1 8" stroke="#141922" stroke-width="0.8" fill="none"/>` },
  neonSign: { draw: (x, y, w, h) => { const c = pickC(NEON, x, y); return `${halo(x, y, w, h, c, 0.22, 2.5)}${box(x, y, w, h, '#141922')}${Array.from({ length: Math.floor((w - 2) / 3) }, (_, i) => box(x + 1 + i * 3, y + 1, 2, h - 2, c, h01(x, i) < 0.15 ? ' opacity="0.25"' : '')).join('')}${pool(x + w / 2, y + h + 5, w / 1.6, 6, c, 0.1)}`; } },
};

/** One placed piece as SVG. */
export const furnitureSvg = ({ id, x, y, w, h }) => FURNITURE_ART[id]?.draw(x, y, w ?? FURNITURE[id].w, h ?? FURNITURE[id].h) ?? '';

/** Placed pieces as one layer. */
export const furnitureLayer = (pieces) => (pieces.length ? `<g class="sp-furniture">${pieces.map(furnitureSvg).join('')}</g>` : '');
