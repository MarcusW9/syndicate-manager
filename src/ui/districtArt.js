// District pictures (DESIGN.md, 2026-10-28/29; option C of the City map session): a street
// scene per district, drawn like the portraits: flat colour planes and hard light, the district
// gang's light from the right, no outlines. Each leads its district's lore on City › Districts
// (2026-11-06; it was on the map's district card before Ops had its own tab). Pure strings, no DOM.

import { mix } from './art.js';
import { heightsScene } from './heightsArt.js';
import { basinScene } from './basinArt.js';
import { docksScene } from './docksArt.js';
import { oldTownScene } from './oldTownArt.js';

const W = 720;
const H = 300;
const BG = '#0d1016';
const SHADOW = '#1b2340';

function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const f = (n) => n.toFixed(1);
const rect = (x, y, w, h, fill, extra = '') => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${fill}" ${extra}/>`;
const poly = (pts, fill, extra = '') => `<path d="M${pts.map(([x, y]) => `${f(x)} ${f(y)}`).join('L')}Z" fill="${fill}" ${extra}/>`;

// =============================================================================================
// The other four districts (owner, 2026-10-29: "let's start the other four"). Same frame, same
// rules: 720×300, flat planes, the gang's light from the right, no outlines. Shared helpers take
// the scene's light, so each district is lit by its own gang's colour.
// =============================================================================================

/** Helpers for one scene lit by `light`. */
function kit(light, seed) {
  const r = seeded(seed);
  const lt = (c, t = 0.45) => mix(c, light, t);
  const dk = (c, t = 0.45) => mix(c, SHADOW, t);
  /** A vertical neon sign: dark box, neon border, Chinese characters top to bottom, a glow. */
  const sign = (x, y, text, col, w = 9, h = null, size = null) => {
    const chars = [...text];
    const hh = h ?? chars.length * w * 1.05 + 2;
    const step = (hh - 2) / chars.length;
    let o = rect(x - w / 2 - 3, y - 3, w + 6, hh + 6, col, 'opacity="0.18"') + rect(x - w / 2, y, w, hh, '#0e0f14');
    o += `<rect x="${f(x - w / 2 + 0.6)}" y="${f(y + 0.6)}" width="${f(w - 1.2)}" height="${f(hh - 1.2)}" fill="none" stroke="${col}" stroke-width="0.6" />`;
    chars.forEach((c, i) => { o += `<text x="${f(x)}" y="${f(y + 1 + step * (i + 0.8))}" class="da-neon" fill="${col}" font-size="${f(size ?? Math.min(step * 0.86, w * 0.86))}" text-anchor="middle">${c}</text>`; });
    return o;
  };
  /** A horizontal neon sign. */
  const hsign = (x, y, text, col, size = 7) => {
    const w = [...text].length * size + 6;
    return rect(x - 3, y - 3, w + 6, size + 9, col, 'opacity="0.16"') + rect(x, y, w, size + 3, '#0e0f14')
      + `<rect x="${f(x + 0.6)}" y="${f(y + 0.6)}" width="${f(w - 1.2)}" height="${f(size + 1.8)}" fill="none" stroke="${col}" stroke-width="0.6" />`
      + `<text x="${f(x + w / 2)}" y="${f(y + size + 0.6)}" class="da-neon" fill="${col}" font-size="${size}" text-anchor="middle">${text}</text>`;
  };
  /** One of yours, back to us, hood up, rifle across the back (as on the Docks). */
  const person = (x, y, coat = '#232733', scale = 1) => {
    let o = `<g transform="translate(${x} ${y}) scale(${scale})"><ellipse cx="2" cy="1" rx="15" ry="2.6" fill="#05070a" opacity="0.6" />`;
    o += poly([[-8, 0], [-6, -26], [-1, -26], [0, 0]], dk(coat, 0.5)) + poly([[1, 0], [2, -26], [7, -26], [9, 0]], dk(coat, 0.35));
    o += poly([[-12, -24], [-13, -50], [-8, -60], [8, -60], [13, -50], [12, -24]], coat);
    o += poly([[6, -60], [13, -50], [12, -24], [8, -24], [9, -50]], lt(coat, 0.5)) + poly([[-12, -24], [-13, -50], [-9, -56], [-7, -24]], dk(coat, 0.45));
    o += `<path d="M-7 -60 Q-9 -74 0 -75 Q9 -74 8 -60 Z" fill="${dk(coat, 0.15)}" /><path d="M3 -74 Q9 -72 8 -60 L5 -60 Q7 -70 3 -74 Z" fill="${lt(coat, 0.6)}" />`;
    o += `<path d="M-14 -34 L16 -66" stroke="#2b3038" stroke-width="3" stroke-linecap="round" /><path d="M-13 -35 L17 -67" stroke="${lt('#2b3038', 0.5)}" stroke-width="0.8" />`;
    return o + '</g>';
  };
  /** A crowd figure seen from behind: head and shoulders, rim-lit on the right. */
  const figure = (x, y, c, h = 26) => {
    const w = h * 0.36;
    return `<circle cx="${f(x)}" cy="${f(y - h + w * 0.55)}" r="${f(w * 0.55)}" fill="${c}" />`
      + `<path d="M${f(x - w)} ${f(y)} Q${f(x - w)} ${f(y - h * 0.62)} ${f(x)} ${f(y - h * 0.64)} Q${f(x + w)} ${f(y - h * 0.62)} ${f(x + w)} ${f(y)} Z" fill="${c}" />`
      + `<path d="M${f(x + w * 0.35)} ${f(y - h * 0.62)} Q${f(x + w)} ${f(y - h * 0.6)} ${f(x + w)} ${f(y)} L${f(x + w * 0.7)} ${f(y)} Q${f(x + w * 0.7)} ${f(y - h * 0.55)} ${f(x + w * 0.35)} ${f(y - h * 0.62)} Z" fill="${lt(c, 0.5)}" />`;
  };
  /** Rain and a band of mist. */
  const rain = (n = 120, opacity = 0.14) => {
    let d = '';
    for (let i = 0; i < n; i++) { const x = r() * (W + 40); const y = r() * H; const l = 6 + r() * 8; d += `M${f(x)} ${f(y)}l${f(-l * 0.25)} ${f(l)}`; }
    return `<path d="${d}" stroke="#c9d3e0" stroke-width="0.5" opacity="${opacity}" />`;
  };
  /** The sky: dark, with the gang's light coming in from the right. */
  const sky = (id, strength = 0.38) => `<defs>
      <linearGradient id="${id}-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#07090d" /><stop offset="1" stop-color="${mix('#161622', light, 0.08)}" /></linearGradient>
      <radialGradient id="${id}-light" cx="1.05" cy="0.55" r="0.8"><stop offset="0" stop-color="${light}" stop-opacity="${strength}" /><stop offset="0.55" stop-color="${light}" stop-opacity="0.07" /><stop offset="1" stop-color="${light}" stop-opacity="0" /></radialGradient>
      <linearGradient id="${id}-mist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9d3e0" stop-opacity="0" /><stop offset="0.5" stop-color="#c9d3e0" stop-opacity="0.08" /><stop offset="1" stop-color="#c9d3e0" stop-opacity="0" /></linearGradient>
      <radialGradient id="${id}-glow"><stop offset="0" stop-color="${light}" stop-opacity="0.5" /><stop offset="1" stop-color="${light}" stop-opacity="0" /></radialGradient>
      <radialGradient id="${id}-fire"><stop offset="0" stop-color="#ff9a3d" stop-opacity="0.55" /><stop offset="1" stop-color="#ff9a3d" stop-opacity="0" /></radialGradient>
    </defs>
    <rect width="${W}" height="${H}" fill="url(#${id}-sky)" /><rect width="${W}" height="${H}" fill="url(#${id}-light)" />`;
  /** A block of windows: lit at random in the given colours. */
  const windows = (x, y, w, h, cols, chance = 0.3, gw = 5, gh = 6, ww = 2, wh = 1.6) => {
    let o = '';
    for (let wy = y + 3; wy < y + h - 3; wy += gh) for (let wx = x + 2; wx < x + w - 3; wx += gw) if (r() < chance) o += rect(wx, wy, ww, wh, cols[Math.floor(r() * cols.length)], `opacity="${(0.45 + r() * 0.45).toFixed(2)}"`);
    return o;
  };
  /** A mahjong parlour's window: green table light, a hanging lamp, the players' heads. */
  const mahjong = (x, y, w = 56, h = 22) => {
    let o = rect(x - 2, y - 2, w + 4, h + 4, '#14171d') + rect(x, y, w, h, '#0f2a1c') + rect(x, y + h * 0.55, w, h * 0.45, '#5dff9b', 'opacity="0.35"');
    o += `<path d="M${x + w / 2} ${y} V${y + 5}" stroke="#2b3038" stroke-width="0.6" /><path d="M${x + w / 2 - 5} ${y + 8} L${x + w / 2 + 5} ${y + 8} L${x + w / 2 + 3} ${y + 5} L${x + w / 2 - 3} ${y + 5} Z" fill="#5dff9b" />`;
    o += `<path d="M${x + w / 2 - 5} ${y + 8} L${x + w / 2 - 12} ${y + h} L${x + w / 2 + 12} ${y + h} L${x + w / 2 + 5} ${y + 8} Z" fill="#5dff9b" opacity="0.12" />`;
    for (const k of [0.18, 0.4, 0.62, 0.84]) o += `<circle cx="${f(x + w * k)}" cy="${f(y + h * 0.6)}" r="2.4" fill="#0a140e" /><path d="M${f(x + w * k - 4)} ${f(y + h)} Q${f(x + w * k)} ${f(y + h * 0.66)} ${f(x + w * k + 4)} ${f(y + h)} Z" fill="#0a140e" />`;
    o += rect(x + w * 0.3, y + h - 3, w * 0.4, 3, '#1f6a40');
    o += `<path d="M${x + w / 3} ${y}V${y + h}M${x + w * 2 / 3} ${y}V${y + h}" stroke="#14171d" stroke-width="1" />`;
    return o;
  };
  return { r, lt, dk, sign, hsign, person, figure, rain, sky, windows, mahjong };
}

// --- The Night Market · Silver Fan violet ------------------------------------------------------
// Glow street: signs crowding over the lane, holo-ads flickering, the Neon Dragon dai pai dong's
// wok fire and steam, Madam Rao's Silk & Credit Emporium with saris hung in the light, the
// third-floor mahjong parlour, a crowd under umbrellas, everything doubled in the wet street.
let nightMarketCache = null;
export function nightMarketScene() {
  if (nightMarketCache) return nightMarketCache;
  const LIGHT = '#b48cff';
  const { r, lt, dk, sign, hsign, person, figure, rain, sky, windows, mahjong } = kit(LIGHT, 7);
  const STREET = 236;
  let s = sky('nm', 0.42);
  // Towers behind, and the street's own buildings close in.
  let x = -6;
  while (x < W) { const w = 26 + r() * 30; const h = 120 + r() * 90; const c = dk('#262a35', 0.35); s += rect(x, STREET - h, w, h, c) + rect(x + w - 1.6, STREET - h, 1.6, h, lt(c, 0.3)) + windows(x, STREET - h, w, h - 60, ['#b48cff', '#ff5fae', '#3de8d8'], 0.18); x += w + 2; }
  // Holo-ads: big translucent panels hanging in the air, flickering.
  for (const [hx, hy, hw, hh, col, txt] of [[60, 30, 90, 46, '#3de8d8', '新'], [470, 22, 110, 56, '#ff5fae', '夢'], [300, 60, 60, 34, '#5dff9b', '福']]) {
    s += `<rect x="${hx}" y="${hy}" width="${hw}" height="${hh}" fill="${col}" opacity="0.12" /><rect x="${hx}" y="${hy}" width="${hw}" height="${hh}" fill="none" stroke="${col}" stroke-width="0.6" opacity="0.5" />`;
    for (let ly = hy + 3; ly < hy + hh; ly += 3) s += rect(hx, ly, hw, 0.5, col, 'opacity="0.12"');
    s += `<text x="${hx + hw / 2}" y="${hy + hh * 0.78}" class="da-neon" fill="${col}" font-size="${hh * 0.72}" text-anchor="middle" opacity="0.55">${txt}</text>`;
  }
  // Signs crowding the lane from both sides, some horizontal over the street.
  for (const [sx2, sy, t, col] of [[30, 96, '當', '#ff3d5f'], [54, 84, '夜光街', '#b48cff'], [176, 100, '醫館', '#3de8d8'], [224, 88, '找換', '#f2d541'], [404, 98, '按金', '#ff5fae'], [612, 86, '大牌檔', '#5dff9b'], [690, 100, '銀扇', '#b48cff']]) s += sign(sx2, sy, t, col);
  s += hsign(250, 118, '絲綢信貸', '#f2d541', 7);
  // Cables strung across, sagging.
  for (const [y0, y1] of [[90, 104], [128, 120], [70, 84]]) s += `<path d="M0 ${y0} Q360 ${y0 + 26} 720 ${y1}" stroke="#14171d" stroke-width="0.8" fill="none" />`;
  // The Neon Dragon: a dragon drawn in green neon over the dai pai dong.
  s += `<path d="M520 118 Q540 98 560 112 Q580 126 600 110 Q616 98 630 108 L640 102 L636 112 L646 114 L634 118" stroke="#5dff9b" stroke-width="5" fill="none" opacity="0.22" stroke-linejoin="round" />`;
  s += `<path d="M520 118 Q540 98 560 112 Q580 126 600 110 Q616 98 630 108 L640 102 L636 112 L646 114 L634 118" stroke="#5dff9b" stroke-width="1.6" fill="none" stroke-linejoin="round" /><circle cx="636" cy="108" r="1.2" fill="#ff3d5f" />`;
  // The dai pai dong under it: canopy, the cook's wok fire and steam, folding tables.
  s += poly([[500, 140], [690, 140], [680, 152], [510, 152]], '#2a4a6a') + poly([[650, 140], [690, 140], [680, 152], [646, 152]], lt('#2a4a6a', 0.5));
  s += rect(520, 152, 160, STREET - 152, '#191b22') + rect(530, 160, 70, 40, mix('#ff9a3d', '#3a1a0a', 0.5), 'opacity="0.6"');
  s += `<circle cx="566" cy="196" r="26" fill="url(#nm-fire)" /><path d="M550 198 Q556 178 562 190 Q566 172 572 188 Q578 180 580 198 Z" fill="#ff9a3d" /><path d="M556 198 Q562 186 566 192 Q570 182 575 198 Z" fill="#ffe2a8" />`;
  s += `<ellipse cx="566" cy="200" rx="16" ry="3" fill="#2b2f36" /><path d="M566 176 Q556 150 572 132 Q584 116 570 96" stroke="#c9d3e0" stroke-width="8" fill="none" opacity="0.07" stroke-linecap="round" />`;
  for (const tx of [612, 648]) s += rect(tx, 206, 26, 3, '#7a1f22') + rect(tx + 2, 209, 2, STREET - 209, '#3a3f4a') + rect(tx + 22, 209, 2, STREET - 209, '#3a3f4a');
  // Madam Rao's Silk & Credit Emporium: a warm shop, saris hung from a rail in folds, a counter.
  s += rect(250, 140, 120, STREET - 140, '#1d1520') + rect(256, 146, 108, STREET - 146, mix('#f2d541', '#3a1a2a', 0.65));
  s += `<path d="M256 152 H364" stroke="#c9a46a" stroke-width="1.2" />`;
  [['#ff9a3d', 40], ['#d42a48', 56], ['#3de8d8', 34], ['#f2d541', 50], ['#b48cff', 44], ['#ff5fae', 58]].forEach(([c, len], i) => {
    const x0 = 262 + i * 16;
    s += `<path d="M${x0} 152 Q${x0 - 2} ${152 + len * 0.5} ${x0 + 1} ${152 + len} L${x0 + 12} ${152 + len - 3} Q${x0 + 13} ${152 + len * 0.5} ${x0 + 11} 152 Z" fill="${dk(c, 0.15)}" />`;
    s += `<path d="M${x0 + 4} 152 Q${x0 + 3} ${152 + len * 0.5} ${x0 + 5} ${152 + len - 1} L${x0 + 7} ${152 + len - 1} Q${x0 + 6} ${152 + len * 0.5} ${x0 + 7} 152 Z" fill="${dk(c, 0.45)}" />`;
    s += `<path d="M${x0 + 9} 152 Q${x0 + 11} ${152 + len * 0.5} ${x0 + 10} ${152 + len - 2} L${x0 + 12} ${152 + len - 3} Q${x0 + 13} ${152 + len * 0.5} ${x0 + 11} 152 Z" fill="${lt(c, 0.45)}" />`;
    s += rect(x0, 152 + len - 3, 12, 1.4, '#f2d541', 'opacity="0.7"'); // the gold border
  });
  s += rect(262, STREET - 16, 96, 16, '#3a2420') + rect(354, STREET - 16, 4, 16, lt('#3a2420', 0.4));
  // A row of stalls under string lights along the street.
  s += `<path d="M0 176 Q120 188 250 178 M370 180 Q440 192 500 182" stroke="#14171d" stroke-width="0.6" fill="none" />`;
  for (let bx = 6; bx < 250; bx += 12) s += `<circle cx="${bx}" cy="${178 + Math.sin(bx / 40) * 4}" r="1.3" fill="${['#f2d541', '#ff5fae', '#3de8d8'][bx % 3]}" />`;
  for (let bx = 374; bx < 500; bx += 12) s += `<circle cx="${bx}" cy="${184 + Math.sin(bx / 40) * 3}" r="1.3" fill="${['#f2d541', '#ff5fae', '#3de8d8'][bx % 3]}" />`;
  for (const [sx4, sw, col] of [[0, 70, '#7a2a3a'], [74, 80, '#2a4a6a'], [158, 86, '#5a3a7a'], [376, 118, '#2a5a4a']]) {
    s += poly([[sx4, 192], [sx4 + sw, 192], [sx4 + sw - 6, 202], [sx4 + 6, 202]], col) + poly([[sx4 + sw - 14, 192], [sx4 + sw, 192], [sx4 + sw - 6, 202], [sx4 + sw - 16, 202]], lt(col, 0.5));
    s += rect(sx4 + 6, 202, sw - 12, STREET - 202, '#1b1a22') + rect(sx4 + 10, 206, sw - 20, 14, mix('#f2d541', '#2a1a2a', 0.6), 'opacity="0.8"');
    for (let gx = sx4 + 12; gx < sx4 + sw - 14; gx += 7) s += rect(gx, 210, 5, 6, ['#3de8d8', '#ff5fae', '#f2d541', '#b48cff'][Math.floor(r() * 4)], 'opacity="0.7"'); // goods: cheap chrome, phone shells, charms
  }
  // The third-floor mahjong parlour: green light, the elders' silhouettes.
  s += mahjong(150, 150) + hsign(152, 136, '三樓雀館', '#5dff9b', 6);
  // The street: wet, every sign doubled in it.
  s += rect(0, STREET, W, H - STREET, '#100f16');
  for (const [rx, col, w] of [[30, '#ff3d5f', 12], [54, '#b48cff', 12], [176, '#3de8d8', 12], [224, '#f2d541', 12], [404, '#ff5fae', 12], [612, '#5dff9b', 14], [566, '#ff9a3d', 34], [310, '#f2d541', 60], [690, '#b48cff', 12]]) for (let k = 0; k < 5; k++) s += rect(rx - w / 2 + (r() - 0.5) * 4, STREET + 8 + k * 8, w * (1 - k * 0.15), 1, col, `opacity="${(0.4 - k * 0.07).toFixed(2)}"`);
  // The crowd, some under umbrellas with lit rims; one of yours among them.
  for (let i = 0; i < 24; i++) {
    const fx = r() * W; const fy = STREET + 18 + r() * 40; const c = dk(['#3a2e2a', '#2a2f38', '#3a3240', '#2e2a36'][i % 4], 0.25);
    s += figure(fx, fy, c, 30 + r() * 10);
    if (r() < 0.3) s += `<path d="M${f(fx - 14)} ${f(fy - 34)} Q${f(fx)} ${f(fy - 48)} ${f(fx + 14)} ${f(fy - 34)} Z" fill="#1b1d22" /><path d="M${f(fx - 14)} ${f(fy - 34)} Q${f(fx)} ${f(fy - 48)} ${f(fx + 14)} ${f(fy - 34)}" stroke="${['#3de8d8', '#ff5fae', '#b48cff'][i % 3]}" stroke-width="0.8" fill="none" />`;
  }
  s += person(452, STREET + 56);
  s += `<rect x="0" y="130" width="${W}" height="90" fill="url(#nm-mist)" />` + rain(130, 0.13);
  nightMarketCache = `<svg viewBox="0 0 ${W} ${H}" class="scene" role="img" aria-label="The Night Market: neon signs over a crowded lane, holo-ads, the Neon Dragon dai pai dong, saris in Madam Rao's shopfront, one of your crew in the crowd">${s}</svg>`;
  return nightMarketCache;
}

// --- Glass Heights · Veridian-Apex cyan: its own module since the atmosphere pass (2026-11-29) ------------------
export { heightsScene } from './heightsArt.js';

// --- Old Town · Brass Anchor sodium: its own module since the atmosphere pass (2026-12-02) -----------------------
export { oldTownScene } from './oldTownArt.js';

// --- The Docks · Red Lantern red: its own module since the atmosphere pass (2026-12-02) ---------------------------
export { docksScene } from './docksArt.js';

// --- The Basin · Racing Association floodlight orange: its own module since the atmosphere pass (2026-12-02) -------
export { basinScene } from './basinArt.js';

/** The picture for a district, or null if it hasn't been drawn yet. */
const SCENES = { docks: docksScene, oldTown: oldTownScene, nightMarket: nightMarketScene, heights: heightsScene, basin: basinScene };
export const districtArt = (key) => SCENES[key]?.() ?? null;
