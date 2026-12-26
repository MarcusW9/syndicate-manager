// The Docks (owner, 2026-12-02: "polish that one and bring it up to the quality of glass heights in details and
// graphics"; the rounds are in docs/mockups/2026-12-02-docks-atmosphere/README.md). The 2026-10-29 Docks picture, the same
// layout, redrawn by the Glass Heights recipe (ART.md "Scenes") on 720 x 360. Red Lantern red from the right. Across
// the harbour: Iron Peak, the island's city in rows of warm haze, Glass Heights' glass towers with Veridian-Apex's V,
// the old blocks' neon, the Red Lanterns' big sign; two flying cars. The water mirrors the lights as broken streaks; a
// ferry crosses. Two ship-to-shore cranes in neon (violet and cyan), lit cabs, work lights, a box on each hook. The
// stacks in three rows, AHX 409 in front; Hang Yuen's robots moving the boxes (a straddle carrier, driverless carriers,
// a cargo drone); two sodium lamps with the rain lit in their cones; red lanterns on a line; one of yours, back to us,
// looking at the box. Seeded, pure strings, no DOM. Replaces the flat docksScene in ui/districtArt.js, which re-exports
// this one.
import { mix as mixLong } from '../../../src/ui/art.js';
import { docks } from './crowds.js';
// the shared mixer reads '#fff' as deep blue; here short colours are written out first
const long = (c) => (c.length === 4 ? `#${c[1]}${c[1]}${c[2]}${c[2]}${c[3]}${c[3]}` : c);
const mix = (a, b, t) => mixLong(long(a), long(b), t);

const W = 720; const H = 360;
const SHADOW = '#1b2340';
const RED = '#ff3d5f'; const SODIUM = '#f2b544'; const CYAN = '#3de8d8'; const VIOLET = '#b48cff'; const WHITE = '#e9f9ff';
const PINK = '#ff5fae'; const GREEN = '#5dff9b'; const WARM = '#ff8a3d'; const FLOOD = '#ffd9a0';
const HAZE = '#6a3446'; // the city's glow in the wet air, pulled towards the red
const FAR_BASE = 228; // where the island meets the water
const QUAY = 276; // the quay's edge

function seeded(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const f = (n) => n.toFixed(1);
const rect = (x, y, w, h, fill, extra = '') => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${fill}" ${extra}/>`;
const poly = (pts, fill, extra = '') => `<path d="M${pts.map(([x, y]) => `${f(x)} ${f(y)}`).join('L')}Z" fill="${fill}" ${extra}/>`;

const cache = {};
/** The Docks at night (720 x 360), the same every time. */
export function docksScene() {
  if (cache.svg) return cache.svg;
  const r = seeded(409);
  const pick = (a) => a[Math.floor(r() * a.length)];
  const lt = (c, t = 0.45) => mix(c, RED, t); // lit by the red from the right
  const dk = (c, t = 0.45) => mix(c, SHADOW, t);
  const p = 'dka';
  let s = `<defs>
    <linearGradient id="${p}-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#05060a" /><stop offset="0.6" stop-color="#110d16" /><stop offset="1" stop-color="#1a1220" /></linearGradient>
    <radialGradient id="${p}-red" cx="1.05" cy="0.55" r="0.8"><stop offset="0" stop-color="${RED}" stop-opacity="0.3" /><stop offset="0.55" stop-color="${RED}" stop-opacity="0.06" /><stop offset="1" stop-color="${RED}" stop-opacity="0" /></radialGradient>
    <linearGradient id="${p}-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#140e16" /><stop offset="0.4" stop-color="#080a10" /><stop offset="1" stop-color="#05070b" /></linearGradient>
    <linearGradient id="${p}-quay" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#191a22" /><stop offset="1" stop-color="#0b0c11" /></linearGradient>
    <linearGradient id="${p}-fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.9" /><stop offset="1" stop-color="#fff" stop-opacity="0" /></linearGradient>
    <mask id="${p}-mw" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect x="0" y="${FAR_BASE}" width="${W}" height="${QUAY - FAR_BASE}" fill="url(#${p}-fade)" /></mask>
    <mask id="${p}-mq" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect x="0" y="${QUAY + 30}" width="${W}" height="${H - QUAY - 30}" fill="url(#${p}-fade)" /></mask>
    <linearGradient id="${p}-cone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${SODIUM}" stop-opacity="0.34" /><stop offset="0.75" stop-color="${SODIUM}" stop-opacity="0.07" /><stop offset="1" stop-color="${SODIUM}" stop-opacity="0" /></linearGradient>
    <linearGradient id="${p}-beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${FLOOD}" stop-opacity="0.2" /><stop offset="1" stop-color="${FLOOD}" stop-opacity="0" /></linearGradient>
    <linearGradient id="${p}-trail" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${RED}" stop-opacity="0.5" /><stop offset="1" stop-color="${RED}" stop-opacity="0" /></linearGradient>
    <linearGradient id="${p}-side" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity="0.45" /><stop offset="0.5" stop-color="#000" stop-opacity="0.08" /><stop offset="1" stop-color="#000" stop-opacity="0" /></linearGradient>
    <linearGradient id="${p}-rim" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${CYAN}" stop-opacity="0" /><stop offset="1" stop-color="${CYAN}" stop-opacity="0.35" /></linearGradient>
    <linearGradient id="${p}-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${CYAN}" stop-opacity="0.12" /><stop offset="0.5" stop-color="${CYAN}" stop-opacity="0" /><stop offset="0.8" stop-color="${CYAN}" stop-opacity="0.07" /></linearGradient>
    <linearGradient id="${p}-boxshade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd9a0" stop-opacity="0.1" /><stop offset="0.4" stop-color="#000" stop-opacity="0" /><stop offset="1" stop-color="#000" stop-opacity="0.35" /></linearGradient>
    ${[['c', CYAN], ['r', RED], ['s', SODIUM], ['v', VIOLET], ['w', WHITE], ['p', PINK], ['g', GREEN], ['f', FLOOD]].map(([k, c]) => `<radialGradient id="${p}-sp${k}"><stop offset="0" stop-color="${c}" stop-opacity="0.32" /><stop offset="0.45" stop-color="${c}" stop-opacity="0.09" /><stop offset="1" stop-color="${c}" stop-opacity="0" /></radialGradient>`).join('')}
    <filter id="${p}-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.4" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
    <filter id="${p}-bloom" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur in="SourceGraphic" stdDeviation="1.1" result="a" /><feGaussianBlur in="SourceGraphic" stdDeviation="4.5" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="b" /><feMergeNode in="a" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
    <filter id="${p}-haze"><feGaussianBlur stdDeviation="8" /></filter>
    <filter id="${p}-soft"><feGaussianBlur stdDeviation="1.2" /></filter>
    <filter id="${p}-grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.3" numOctaves="2" seed="409" /><feColorMatrix type="saturate" values="0" /></filter>
    <radialGradient id="${p}-vig" cx="0.5" cy="0.5" r="0.75"><stop offset="0.5" stop-color="#000" stop-opacity="0" /><stop offset="1" stop-color="#000" stop-opacity="0.7" /></radialGradient>
  </defs>`;
  const glow = `filter="url(#${p}-glow)"`; const bloom = `filter="url(#${p}-bloom)"`; const haze = `filter="url(#${p}-haze)"`; const soft = `filter="url(#${p}-soft)"`;
  const spill = (c) => `url(#${p}-sp${{ [CYAN]: 'c', [RED]: 'r', [SODIUM]: 's', [VIOLET]: 'v', [PINK]: 'p', [GREEN]: 'g', [FLOOD]: 'f' }[c] ?? 'w'})`;
  const stencil = (x, y, text, c, size, anchor = 'middle', extra = '') => `<text x="${f(x)}" y="${f(y)}" fill="${c}" text-anchor="${anchor}" font-size="${size}" letter-spacing="0.6" style="font-family: Rajdhani, 'Arial Narrow', sans-serif; font-weight: 700" ${extra}>${text}</text>`;
  const fogBand = (y, h, op, x0 = 0, w = W) => `<rect x="${x0}" y="${y}" width="${w}" height="${h}" fill="#a0505a" opacity="${op}" ${haze} /><rect x="${x0 + w * 0.2}" y="${y + h * 0.25}" width="${w * 0.6}" height="${h * 0.5}" fill="#ff8a6a" opacity="${op * 0.5}" ${haze} />`;
  const flare = (x, y, c, k = 1) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(9 * k)}" fill="${spill(c)}" /><circle cx="${f(x)}" cy="${f(y)}" r="${f(1.2 * k)}" fill="#fff" /><circle cx="${f(x)}" cy="${f(y)}" r="${f(1.7 * k)}" fill="${c}" opacity="0.85" ${bloom} />`;
  const farLights = []; // [x, colour, width, strength] for the water to mirror
  const quayLights = []; // [x, colour, width, strength] for the wet quay to mirror

  // --- the sky: low cloud lit from below by the city, red from the right -----------------------------------
  s += rect(0, 0, W, H, `url(#${p}-sky)`);
  for (const [cx0, cy0, rx, ry, c] of [[110, 22, 230, 24, WARM], [410, 10, 260, 22, WARM], [640, 34, 210, 26, RED], [290, 54, 180, 14, WARM], [560, 84, 160, 12, RED]]) s += `<ellipse cx="${cx0}" cy="${cy0}" rx="${rx}" ry="${ry}" fill="#15101a" opacity="0.9" ${haze} /><ellipse cx="${cx0 + 10}" cy="${cy0 + ry * 0.75}" rx="${rx * 0.8}" ry="${ry * 0.35}" fill="${c}" opacity="0.15" ${haze} />`;
  s += `<ellipse cx="380" cy="230" rx="420" ry="90" fill="${WARM}" opacity="0.14" ${haze} /><ellipse cx="520" cy="170" rx="160" ry="70" fill="${CYAN}" opacity="0.07" ${haze} />`;
  s += rect(0, 0, W, H, `url(#${p}-red)`);
  // a searchlight from Glass Heights sweeping the cloud
  s += `<path d="M470 200L404 0L436 0Z" fill="${WHITE}" opacity="0.06" ${haze} />`;

  // --- the flying cars: one crossing high behind the cranes, one far off over the island -------------------
  const flyer = (x, y, k) => {
    const hull = '#232733'; let o = `<path d="M${f(x + 38 * k)} ${f(y + 5 * k)}h${f(110 * k)}" stroke="url(#${p}-trail)" stroke-width="${f(1.2 * k)}" opacity="0.5" />`;
    o += `<g transform="translate(${x} ${y}) scale(${k})">`;
    o += poly([[0, 6], [7, 2], [16, 0.5], [28, 0.5], [35, 3], [38, 6], [35, 9], [4, 9.5]], hull) + poly([[28, 0.5], [35, 3], [38, 6], [35, 9], [33, 9], [35, 6], [32, 3], [26, 1.4]], lt(hull, 0.5));
    o += poly([[8, 2.4], [15, 1.2], [24, 1.2], [24, 4], [7, 4]], mix(hull, CYAN, 0.4)) + rect(9, 2.4, 6, 0.6, '#ffffff', 'opacity="0.6"') + rect(4, 6.4, 30, 0.7, CYAN, `opacity="0.9" ${glow}`);
    for (const tx of [6, 26]) o += rect(tx, 9.4, 7, 2.2, '#14171d') + `<ellipse cx="${tx + 3.5}" cy="13" rx="6" ry="3" fill="${CYAN}" opacity="0.25" ${soft} /><ellipse cx="${tx + 3.5}" cy="12" rx="2.4" ry="1.1" fill="${CYAN}" opacity="0.9" ${glow} />`;
    o += `<circle cx="37.4" cy="5.8" r="1.1" fill="${RED}" ${bloom} />` + `<path d="M0 6L-40 1L-40 12Z" fill="#f7efc8" opacity="0.07" /><circle cx="0.6" cy="6" r="0.9" fill="#fff8e6" ${bloom} />`;
    return o + '</g>';
  };

  // --- across the harbour: Iron Peak, rows of the island's city in haze, Glass Heights, the old blocks' neon --------
  { const hill = mix('#0b0a10', HAZE, 0.3);
    s += poly([[150, FAR_BASE], [250, 170], [300, 144], [330, 136], [362, 144], [420, 172], [480, 200], [540, FAR_BASE]], hill);
    s += poly([[330, 136], [362, 144], [420, 172], [480, 200], [540, FAR_BASE], [480, FAR_BASE], [400, 176], [346, 146]], mix(hill, RED, 0.12));
    s += `<path d="M330 136L362 144L420 172L480 200" stroke="${mix(hill, RED, 0.4)}" stroke-width="0.8" fill="none" opacity="0.6" />`;
    s += rect(326, 120, 5, 17, hill) + rect(330, 120, 1, 17, mix(hill, RED, 0.4)) + flare(328.5, 119, RED, 0.4);
    let vil = ''; for (let i = 0; i < 16; i++) { const x = 250 + r() * 200; const y = 148 + (Math.abs(x - 330) / 160) * 54 + r() * 16; vil += `M${f(x)} ${f(y)}h1.4v1h-1.4Z`; }
    s += `<path d="${vil}" fill="#ffd9a0" opacity="0.6" />`;
    s += fogBand(150, 60, 0.22);
  }
  // A row of the island's city: blocks with one window grid each, crowns, a lit edge from the right.
  const cityRow = (base, depth, hmin, hmax, wmin, wmax, from = -8, to = W + 8, skip = null) => {
    const col = mix('#0a0a10', HAZE, 0.38 - depth * 0.12); let o = ''; let x = from;
    while (x < to) {
      const w = wmin + r() * (wmax - wmin); const h = hmin + r() * (hmax - hmin); const y = base - h;
      if (skip && x + w / 2 > skip[0] && x + w / 2 < skip[1]) { x += w; continue; }
      o += rect(x, y, w, base - y + 2, col) + rect(x, y, w * 0.33, base - y + 2, mix(col, '#05060a', 0.25)) + rect(x + w - 1, y, 1, base - y + 2, lt(col, 0.3));
      const crown = r();
      if (crown < 0.2) o += rect(x + w * 0.2, y - 4, 5, 4, col);
      else if (crown < 0.32) o += rect(x + w * 0.6, y - 12, 0.7, 12, col) + (r() < 0.6 ? `<circle cx="${f(x + w * 0.6 + 0.35)}" cy="${f(y - 12.3)}" r="0.6" fill="${RED}" opacity="0.8" />` : '');
      else if (crown < 0.4) o += rect(x + w * 0.1, y - 5, w * 0.8, 5, col);
      const px = depth < 1 ? 2.4 : 3; const py = px * 1.3; const z = px * 0.45; const cols = Math.floor((w - 2) / px); const x0 = x + (w - cols * px) / 2 + (px - z) / 2;
      let warm = ''; let blue = '';
      for (let wy = y + 3; wy < base - 2; wy += py) {
        const run = r() < 0.08 ? [Math.floor(r() * cols), 2 + Math.floor(r() * 3)] : null;
        for (let c = 0; c < cols; c++) { const on = run ? c >= run[0] && c < run[0] + run[1] : r() < 0.1; if (on) { const q = `M${f(x0 + c * px)} ${f(wy)}h${f(z)}v${f(z)}h-${f(z)}Z`; if (r() < 0.82) warm += q; else blue += q; } }
      }
      o += `<path d="${warm}" fill="#ffd9a0" opacity="${(0.35 + depth * 0.15).toFixed(2)}" /><path d="${blue}" fill="#8fd4ff" opacity="${(0.3 + depth * 0.15).toFixed(2)}" />`;
      if (depth >= 1 && r() < 0.1) o += rect(x + 1, y + 6 + r() * h * 0.4, w - 2, 0.7, pick([PINK, CYAN, VIOLET]), `opacity="0.55" ${glow}`);
      x += w + 0.4 + r() * 2.5;
    }
    return o;
  };
  s += cityRow(FAR_BASE - 6, 0, 22, 50, 10, 20, -8, W + 8, [420, 600]);
  s += fogBand(180, 40, 0.24);
  // Glass Heights on the ridge: tall glass towers in cold cyan, Veridian-Apex's tower with its mark
  { const base = FAR_BASE; let x = 418;
    const tower = (x, w, top, kind) => {
      const col = mix('#0a1418', HAZE, 0.14); let o = '';
      const shape = kind === 'slant' ? poly([[x, base], [x, top + 10], [x + w, top], [x + w, base]], col) : kind === 'taper' ? poly([[x, base], [x + w * 0.14, top], [x + w * 0.86, top], [x + w, base]], col) : rect(x, top, w, base - top, col);
      o += shape + rect(x, top + 10, w * 0.35, base - top - 10, `url(#${p}-side)`) + rect(x + w * 0.6, top + 10, w * 0.4, base - top - 10, `url(#${p}-rim)`) + rect(x + w - 1, top + 10, 1, base - top - 10, mix(col, CYAN, 0.6));
      o += rect(x + 1, top + 10, w - 2, base - top - 10, `url(#${p}-glass)`);
      let g = ''; for (let gy = top + 12; gy < base; gy += 4) g += `M${f(x + 1)} ${f(gy)}h${f(w - 2)}`; o += `<path d="${g}" stroke="${CYAN}" stroke-width="0.25" opacity="0.14" />`;
      let win = ''; for (let wy = top + 12; wy < base - 2; wy += 4) { const run = r() < 0.12; for (let wx = x + 2; wx < x + w - 2.4; wx += 3.2) if (run ? r() < 0.8 : r() < 0.14) win += `M${f(wx)} ${f(wy)}h1.4v1.4h-1.4Z`; }
      o += `<path d="${win}" fill="${pick([CYAN, WHITE, CYAN])}" opacity="0.55" />`;
      for (let k = 1; k < 4; k++) o += rect(x, top + (base - top) * k / 4, w, 1, '#05090c', 'opacity="0.5"'); // mechanical floors
      return o;
    };
    while (x < 606) { const w = 12 + r() * 12; const h = 44 + r() * 50; const kind = pick(['block', 'block', 'slant', 'taper']); const tt = base - h; s += tower(x, w, tt, kind); if (kind === 'block' && r() < 0.5) s += rect(x + w / 2 - 0.4, tt - 8, 0.8, 8, '#0a1418') + flare(x + w / 2, tt - 8.5, RED, 0.35); x += w + 1 + r() * 4; }
    // Veridian-Apex Central, the tallest, its V lit on the crown and a light pillar into the cloud
    const vx = 462; const vt = 112; s += tower(vx, 24, vt, 'block') + poly([[vx, vt], [vx + 6, vt - 8], [vx + 18, vt - 8], [vx + 24, vt]], mix('#0a1418', HAZE, 0.14));
    s += `<ellipse cx="${vx + 12}" cy="${vt + 10}" rx="20" ry="10" fill="${spill(CYAN)}" /><path d="M${vx + 6} ${vt + 3}L${vx + 12} ${vt + 11}L${vx + 18} ${vt + 3}" stroke="${mix(CYAN, '#fff', 0.3)}" stroke-width="1.2" fill="none" stroke-linejoin="round" ${bloom} />`;
    s += `<rect x="${vx + 6}" y="0" width="12" height="${vt - 8}" fill="${WHITE}" opacity="0.18" ${haze} /><rect x="${vx + 11.5}" y="0" width="1" height="${vt - 8}" fill="${WHITE}" opacity="0.5" />`;
    s += `<ellipse cx="500" cy="190" rx="110" ry="50" fill="${CYAN}" opacity="0.08" ${haze} />`;
    farLights.push([500, CYAN, 70, 0.14], [474, CYAN, 4, 0.5]);
  }
  s += fogBand(200, 34, 0.2);
  s += flyer(598, 148, 0.42);
  // the old blocks along the island's waterfront, each with a neon sign jutting off its corner
  s += cityRow(FAR_BASE, 1, 12, 36, 10, 24);
  const SIGNS = [[34, 168, '押', RED, 10, 12], [58, 160, '麻雀', GREEN, 9, 22], [86, 172, '酒家', PINK, 9, 22], [116, 166, '藥房', CYAN, 9, 22], [214, 174, '金行', SODIUM, 9, 22], [262, 182, '茶餐廳', VIOLET, 9, 30], [352, 186, '押', RED, 9, 11], [666, 160, '夜總會', PINK, 9, 30], [706, 176, '麻雀', CYAN, 9, 22]];
  { let blocks = ''; let signs = '';
    for (const [x, y, , , w] of SIGNS) { const bx = x - w / 2 - 22; const top = y - 10; const c = mix('#0a0a10', HAZE, 0.3);
      blocks += rect(bx, top, 24, FAR_BASE - top, c) + rect(bx, top, 8, FAR_BASE - top, mix(c, '#05060a', 0.3)) + rect(bx + 23, top, 1, FAR_BASE - top, lt(c, 0.35)) + rect(bx + 2, top - 3, 6, 3, c);
      let win = ''; for (let wy = top + 4; wy < FAR_BASE - 3; wy += 3.6) for (let wx = bx + 2.4; wx < bx + 21; wx += 3) if (r() < 0.16) win += `M${f(wx)} ${f(wy)}h1.3v1.3h-1.3Z`;
      blocks += `<path d="${win}" fill="#ffd9a0" opacity="0.55" />`; }
    for (const [x, y, text, c, w, h] of SIGNS) {
      const chars = [...text]; const step = (h - 2) / chars.length;
      signs += `<ellipse cx="${x}" cy="${f(y + h / 2)}" rx="${f(w + 8)}" ry="${f(h * 0.9)}" fill="${spill(c)}" />` + rect(x - w / 2, y, w, h, '#0c0b10') + `<rect x="${f(x - w / 2 + 0.6)}" y="${f(y + 0.6)}" width="${f(w - 1.2)}" height="${f(h - 1.2)}" fill="none" stroke="${c}" stroke-width="0.6" ${bloom} />`;
      chars.forEach((ch, i) => { signs += `<text x="${f(x)}" y="${f(y + 1 + step * (i + 0.78))}" class="da-neon" fill="${mix(c, '#ffffff', 0.35)}" font-size="${f(Math.min(step * 0.86, w * 0.86))}" text-anchor="middle" ${glow}>${ch}</text>`; });
      signs += rect(x - 0.4, y + h, 0.8, 4, '#2b3038') + rect(x + w / 2, y + 2, 4, 0.8, '#2b3038') + rect(x + w / 2, y + h - 3, 4, 0.8, '#2b3038');
      farLights.push([x, c, w * 0.9, 0.6]);
    }
    s += blocks + signs; }
  // the Red Lanterns' big sign on the waterfront, the strongest light over the water
  s += `<ellipse cx="615" cy="190" rx="50" ry="40" fill="${spill(RED)}" /><ellipse cx="615" cy="190" rx="22" ry="22" fill="${RED}" opacity="0.18" ${haze} />` + rect(612, 190, 7, 30, '#120e14') + rect(605, 170, 20, 38, '#140c10') + `<rect x="607" y="172" width="16" height="34" fill="${RED}" opacity="0.85" ${bloom} />` + rect(609, 174, 12, 30, mix(RED, '#ffd0d8', 0.2));
  s += `<path d="M611 179h8M615 177v8M612 189h6l-1 4h-4zM611 198h8M613 195v8M617 195v8" stroke="#5a0c1c" stroke-width="1.3" fill="none" />`;
  farLights.push([615, RED, 14, 0.9]);
  // the island's waterline: pier lights and a warm seam of haze
  { let pl = ''; for (let lx = 4; lx < W; lx += 7 + r() * 9) { pl += `M${f(lx)} ${FAR_BASE - 1.4}h1.2v1h-1.2Z`; if (r() < 0.3) farLights.push([lx, SODIUM, 2, 0.35]); } s += `<path d="${pl}" fill="#ffd9a0" opacity="0.8" ${glow} />`; }
  s += `<rect x="0" y="${FAR_BASE - 10}" width="${W}" height="14" fill="${WARM}" opacity="0.1" ${haze} />`;
  s += flyer(250, 70, 1);

  // --- the water: dark, the far lights mirrored as long broken streaks, ripples -----------------------------
  // A container side-on: corrugated face, the top rail catching the light, the door end on the right lit red, a fade
  // down the face. hz pulls it into the fog.
  function box(x, y, w, h, colour, label = '', hz = 0) {
    const c = mix(colour, '#2a2030', hz); const face = dk(c, 0.2);
    let o = rect(x, y, w, h, face);
    let ribs = ''; for (let rx = x + 3; rx < x + w - 6; rx += 3) ribs += `M${f(rx)} ${f(y + 1.5)}V${f(y + h - 1.5)}`;
    o += `<path d="${ribs}" stroke="${dk(c, 0.5)}" stroke-width="0.8" /><path d="${ribs}" stroke="${mix(c, '#ffd9a0', 0.15)}" stroke-width="0.3" opacity="0.5" transform="translate(0.8 0)" />`;
    o += rect(x, y, w, h, `url(#${p}-boxshade)`) + rect(x, y, w, 1.2, mix(face, '#ffd9a0', 0.18)) + rect(x + w - 5, y, 5, h, lt(c, 0.5));
    o += `<path d="M${f(x + w - 3.4)} ${f(y + 2)}V${f(y + h - 2)}M${f(x + w - 1.6)} ${f(y + 2)}V${f(y + h - 2)}" stroke="${lt(c, 0.25)}" stroke-width="0.5" />` + rect(x + w - 4, y + h * 0.45, 3, 0.8, '#0c0d12');
    o += rect(x, y + h - 1.2, w, 1.2, dk(c, 0.65)) + rect(x + 1, y + 1.4, 2, 1.6, dk(c, 0.6)) + rect(x + 1, y + h - 3, 2, 1.6, dk(c, 0.6));
    if (label) o += stencil(x + 6, y + h - 5, label, '#e9e2cf', h * 0.32, 'start', 'opacity="0.9"');
    else if (!hz && w > 30 && r() < 0.35) o += stencil(x + 5, y + h * 0.4, `${pick(['AHLU', 'HYSU', 'MOKU', 'LBCU', 'AHXU'])} ${100 + Math.floor(r() * 900)}`, mix(c, '#ffffff', 0.35), h * 0.22, 'start', 'opacity="0.5"');
    return o;
  }
  s += rect(0, FAR_BASE, W, QUAY - FAR_BASE, `url(#${p}-water)`) + rect(0, FAR_BASE, W, 1.4, lt('#140e16', 0.25));
  const waterAt = s.length; // the far lights' streaks go in here once the cranes have added theirs
  // the ferry crossing: a low hull, a lit cabin, its wake and its lights in the water
  { const fx = 90; const fy = 252;
    s += `<path d="M${fx} ${fy + 7}Q${fx - 30} ${fy + 10} ${fx - 80} ${fy + 9}" stroke="#d8c8c0" stroke-width="0.8" fill="none" opacity="0.2" /><path d="M${fx + 4} ${fy + 8}Q${fx - 20} ${fy + 13} ${fx - 60} ${fy + 14}" stroke="#d8c8c0" stroke-width="0.5" fill="none" opacity="0.12" />`;
    s += poly([[fx, fy], [fx + 56, fy], [fx + 50, fy + 7], [fx + 6, fy + 7]], '#15161c') + rect(fx, fy, 56, 0.8, lt('#2b3038', 0.4));
    s += rect(fx + 12, fy - 8, 30, 8, '#262a33') + rect(fx + 38, fy - 8, 4, 8, lt('#262a33', 0.45)) + rect(fx + 10, fy - 9, 34, 1.4, '#30343e');
    let win = ''; for (let i = 0; i < 6; i++) win += `M${fx + 14 + i * 4.4} ${fy - 6}h2.6v2.6h-2.6Z`; s += `<path d="${win}" fill="#ffd9a0" opacity="0.9" ${glow} />`;
    s += rect(fx + 26, fy - 14, 0.8, 6, '#30343e') + `<circle cx="${fx + 26.4}" cy="${fy - 14.4}" r="0.8" fill="${GREEN}" ${glow} /><circle cx="${fx + 52}" cy="${fy - 1}" r="0.9" fill="${RED}" ${glow} />`;
    s += `<ellipse cx="${fx + 28}" cy="${fy - 4}" rx="30" ry="10" fill="${spill(SODIUM)}" />`;
    for (let i = 0; i < 6; i++) s += rect(fx + 10 + r() * 30, fy + 9 + i * 2.2, 8 + r() * 10, 0.7, SODIUM, `opacity="${(0.4 - i * 0.05).toFixed(2)}"`); }
  s += fogBand(236, 30, 0.14);

  // --- the cranes: ship-to-shore, A-frame legs on the quay, the boom out over the water, dressed in neon -----------
  // (owner, 2026-10-29: neon strips along the boom and up the front leg, a sign on the machinery house)
  const crane = (x, top, reach, nc, signAt, liftAt, liftCol) => {
    const steel = '#363b48'; const sh = dk(steel, 0.35); const li = lt(steel, 0.55); let o = '';
    const base = QUAY + 18; const legH = base - top;
    // back legs (further away, darker), then front legs, each with a lit edge and rivet bands
    for (const [lx, c] of [[x + 6, dk(steel, 0.6)], [x + 44, sh]]) { o += rect(lx, top, 5, legH, c) + rect(lx + 3.6, top, 1.4, legH, lt(c, 0.45)); let bands = ''; for (let y = top + 12; y < base; y += 16) bands += `M${lx} ${y}h5`; o += `<path d="${bands}" stroke="#0c0d12" stroke-width="0.6" opacity="0.6" />`; }
    let brace = ''; for (let y = top + 18; y < QUAY; y += 34) brace += `M${x + 9} ${y}L${x + 46} ${y + 30}M${x + 46} ${y}L${x + 9} ${y + 30}`;
    o += `<path d="${brace}" stroke="${sh}" stroke-width="1.6" /><path d="${brace}" stroke="${li}" stroke-width="0.4" opacity="0.4" transform="translate(0.6 -0.4)" />`;
    o += rect(x + 2, top + 64, 52, 4, sh) + rect(x + 2, top + 64, 52, 1.2, li);
    // the boom: a truss girder out over the water, a short back reach, its top edge lit
    const by = top - 6; const tip = x - reach; const back = x + 80;
    o += rect(tip, by, back - tip, 7, sh) + rect(tip, by, back - tip, 1.2, li) + rect(back - 2, by, 2, 7, li);
    let truss = ''; for (let tx = tip; tx < back - 8; tx += 8) truss += `M${tx} ${by + 7}L${tx + 4} ${by + 1.2}L${tx + 8} ${by + 7}`;
    o += `<path d="${truss}" stroke="${dk(steel, 0.7)}" stroke-width="0.8" fill="none" /><path d="M${tip} ${by + 6.4}H${back}" stroke="#0c0d12" stroke-width="0.8" />`;
    // the machinery house on the back reach
    o += rect(x + 46, by - 12, 30, 12, sh) + rect(x + 46, by - 12, 30, 1, li) + rect(x + 73, by - 12, 3, 12, li) + rect(x + 50, by - 9, 8, 3, SODIUM, `opacity="0.7" ${glow}`);
    // the A-frame apex and its stays
    o += `<path d="M${x + 8} ${top}L${x + 30} ${top - 44}L${x + 50} ${top}" stroke="${sh}" stroke-width="3" fill="none" stroke-linejoin="round" /><path d="M${x + 31} ${top - 43}L${x + 49} ${top}" stroke="${li}" stroke-width="1" />`;
    o += `<path d="M${x + 30} ${top - 44}L${tip + 6} ${by + 1}M${x + 30} ${top - 44}L${(tip + x) / 2} ${by + 1}M${x + 30} ${top - 44}L${back - 2} ${by + 1}" stroke="#5a606c" stroke-width="0.6" opacity="0.8" />`;
    o += flare(x + 30, top - 46, RED, 0.8) + flare(tip + 2, by + 3, RED, 0.5);
    // work lights under the boom, cones down through the rain onto the water
    for (const wx of [tip + reach * 0.25, tip + reach * 0.7]) { o += `<path d="M${f(wx - 2)} ${by + 7}L${f(wx - 22)} ${QUAY}L${f(wx + 22)} ${QUAY}L${f(wx + 2)} ${by + 7}Z" fill="url(#${p}-beam)" />` + rect(wx - 2.4, by + 7, 4.8, 1.4, FLOOD, bloom); farLights.push([wx, FLOOD, 8, 0.3]); }
    // the trolley and its cab, lit, a driver's shape in the window; cables to the spreader and a box on the hook
    const tx = liftAt;
    o += rect(tx, by + 7, 18, 9, steel) + rect(tx + 14, by + 7, 4, 9, li) + rect(tx + 2, by + 9, 10, 4.4, '#ffd9a0', `opacity="0.85" ${glow}`) + `<circle cx="${tx + 6}" cy="${by + 10.6}" r="1.1" fill="#2a2024" />` + `<ellipse cx="${tx + 8}" cy="${by + 12}" rx="16" ry="9" fill="${spill(SODIUM)}" />`;
    o += `<path d="M${tx + 4} ${by + 16}V${by + 67}M${tx + 14} ${by + 16}V${by + 67}" stroke="#8a8f9c" stroke-width="0.6" opacity="0.8" />` + rect(tx - 14, by + 67, 46, 3, '#22252e') + rect(tx - 14, by + 67, 46, 0.6, li) + `<circle cx="${tx + 30}" cy="${by + 68.5}" r="0.7" fill="${SODIUM}" ${glow} />`;
    o += box(tx - 12, by + 70, 42, 16, liftCol);
    // the neon: under the boom, up the front leg, along the portal; glow as a wide faint stroke under a thin bright one
    const tube = `M${tip + 4} ${by + 7.8}H${back - 6}M${x + 48.4} ${top + 2}V${QUAY - 2}M${x + 6} ${top - 2.2}H${x + 50}`;
    o += `<path d="${tube}" stroke="${nc}" stroke-width="4" opacity="0.14" fill="none" /><path d="${tube}" stroke="${nc}" stroke-width="1.8" opacity="0.3" fill="none" /><path d="${tube}" stroke="${mix(nc, '#ffffff', 0.45)}" stroke-width="0.7" fill="none" />`;
    const sx = x + signAt;
    o += `<ellipse cx="${sx + 11}" cy="${by + 14}" rx="22" ry="12" fill="${spill(nc)}" />` + rect(sx, by + 8, 22, 12, '#12141b') + `<rect x="${sx + 1}" y="${by + 9}" width="20" height="10" fill="none" stroke="${nc}" stroke-width="0.7" ${bloom} />`;
    o += `<text x="${sx + 11}" y="${by + 16.6}" class="da-neon" fill="${mix(nc, '#ffffff', 0.35)}" font-size="6.5" text-anchor="middle" ${glow}>${nc === CYAN ? '安達' : '海港'}</text>`;
    quayLights.push([x + 48.8, nc, 3, 0.6]); farLights.push([x + 48.8, nc, 3, 0.5]);
    return o;
  };
  s += crane(520, 110, 230, CYAN, 54, 520 - 230 * 0.55, '#2f5d5a');
  s += crane(140, 132, 120, VIOLET, -30, 140 - 120 * 0.55, '#7a3b2a');
  { let o = '';
    for (const [x, c, w, str] of farLights) {
      const len = 20 + w * 1.2 + r() * 20;
      for (let dy = 2; dy < len && FAR_BASE + dy < QUAY - 2; dy += 1.8 + r() * 2.6) { const ww = w * (0.5 + r() * 0.9) * (1 + dy / 50); o += rect(x - ww / 2 + (r() - 0.5) * 3, FAR_BASE + dy, ww, 0.6 + r() * 0.6, c, `opacity="${Math.min(0.9, str * 1.4 * (1 - dy / len)).toFixed(2)}"`); }
    }
    let rip = ''; for (let i = 0; i < 80; i++) { const y = FAR_BASE + 3 + r() * (QUAY - FAR_BASE - 5); rip += `M${f(r() * W)} ${f(y)}h${f(4 + r() * 24 * (y - FAR_BASE) / 48)}`; }
    s = s.slice(0, waterAt) + `<g mask="url(#${p}-mw)">${o}</g><path d="${rip}" stroke="#c8a0b0" stroke-width="0.45" opacity="0.13" />` + s.slice(waterAt); }

  // --- the quay: wet concrete, its lip catching the red, the stacks, the lamps ------------------------------
  s += rect(0, QUAY, W, H - QUAY, `url(#${p}-quay)`) + rect(0, QUAY, W, 3, lt('#191a22', 0.35)) + rect(0, QUAY + 3, W, 3, '#08090d');
  // crane bogies on the quay under each leg
  for (const lx of [146, 184, 526, 564]) s += rect(lx - 2, QUAY + 13, 13, 5, '#1c1f27') + rect(lx - 2, QUAY + 13, 13, 0.8, lt('#363b48', 0.5)) + `<circle cx="${lx + 1}" cy="${QUAY + 16}" r="1.3" fill="#0c0d12" /><circle cx="${lx + 8}" cy="${QUAY + 16}" r="1.3" fill="#0c0d12" />`;
  // the sodium lamps on the quay: a cone down through the rain, the head blooming
  const LAMPS = [196, 372];
  for (const x of LAMPS) {
    s += poly([[x - 4, 144], [x + 12, 144], [x + 56, QUAY + 44], [x - 48, QUAY + 44]], `url(#${p}-cone)`);
    s += rect(x, 144, 3, QUAY + 30 - 144, '#262a33') + rect(x + 2, 144, 1, QUAY + 30 - 144, lt('#262a33', 0.5)) + rect(x - 1, QUAY + 26, 5, 4, '#1c1f27');
    s += rect(x - 6, 140, 16, 4, '#363b48') + rect(x - 6, 140, 16, 0.8, lt('#363b48', 0.4)) + rect(x - 4, 144, 12, 2, '#ffe2a0', bloom) + `<ellipse cx="${x + 2}" cy="146" rx="26" ry="18" fill="${spill(SODIUM)}" />`;
    quayLights.push([x + 2, SODIUM, 8, 0.35]);
  }
  // the stacks: a hazy back row, then two rows on the quay; AHX 409 at the foot of the front row
  const COLS = ['#7a3b2a', '#2f5d5a', '#4a4f5a', '#8a5a2a', '#2a4a6a', '#6a2a33'];
  const row = (base, w, h, from, to, hz, front) => { let o = ''; let x = from;
    while (x < to) { if (front && x + 62 > 584 && x < 664) { x = 668; continue; } const n = 1 + Math.floor(r() * 3);
      for (let k = 0; k < n; k++) { const is409 = front && k === 0 && x > 400 && x < 470; o += box(x, base - (k + 1) * h, w, h, is409 ? '#8a5a2a' : pick(COLS), is409 ? 'AHX 409' : '', hz); }
      o += rect(x - 1, base, w + 2, 2.4, '#000', 'opacity="0.5"');
      if (front) quayLights.push([x + w - 2.5, RED, 4, 0.22]);
      x += w + (r() < 0.35 ? 18 : 3); }
    return o; };
  s += row(QUAY - 4, 30, 10, 250, 700, 0.55, false);
  s += row(QUAY + 8, 44, 15, 230, 700, 0.3, false);
  s += fogBand(QUAY - 20, 30, 0.12, 220, 500);
  s += row(QUAY + 28, 62, 21, 230, 720, 0, true);
  for (const x of LAMPS) s += `<ellipse cx="${x + 4}" cy="${QUAY - 6}" rx="40" ry="16" fill="${SODIUM}" opacity="0.1" ${haze} />`;
  // bollards on the quay's edge, a line out to the water
  for (const x of [30, 170]) s += rect(x, QUAY - 7, 8, 9, '#262a33') + rect(x + 6, QUAY - 7, 2, 9, lt('#262a33', 0.5)) + rect(x - 1, QUAY - 9, 10, 2.5, '#363b48') + rect(x - 1, QUAY - 9, 10, 0.6, lt('#363b48', 0.4));
  s += `<path d="M38 ${QUAY - 4}Q60 ${QUAY + 6} 92 ${QUAY + 3}" stroke="#4a4038" stroke-width="0.9" fill="none" />`;

  // --- red lanterns on a wire from the crane's leg to a post: Red Lantern turf, plainly ---------------------
  { const x0 = 470; const y0 = 190; const x1 = 712; const y1 = 176; const sag = 26;
    s += `<path d="M${x0} ${y0}Q${(x0 + x1) / 2} ${y0 + sag} ${x1} ${y1}" stroke="#262a33" stroke-width="0.8" fill="none" />` + rect(x1, y1, 2.4, QUAY + 30 - y1, '#262a33') + rect(x1 + 1.6, y1, 0.8, QUAY + 30 - y1, lt('#262a33', 0.5));
    for (let i = 1; i < 9; i++) {
      const t = i / 9; const x = x0 + (x1 - x0) * t; const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + sag) + t * t * y1;
      s += `<ellipse cx="${f(x)}" cy="${f(y + 8)}" rx="13" ry="12" fill="${spill(RED)}" />` + rect(x - 0.4, y, 0.8, 3, '#262a33');
      s += `<rect x="${f(x - 4)}" y="${f(y + 3)}" width="8" height="10" rx="3.5" fill="#e02a4c" ${glow} /><rect x="${f(x - 2.4)}" y="${f(y + 4)}" width="4" height="8" rx="2" fill="#ff7088" opacity="0.8" /><rect x="${f(x + 1)}" y="${f(y + 4)}" width="2" height="8" rx="1" fill="#ffd0d8" opacity="0.7" />`;
      s += rect(x - 2.2, y + 2.4, 4.4, 1.2, '#1a1e26') + rect(x - 2.2, y + 12.6, 4.4, 1.2, '#1a1e26') + `<path d="M${f(x - 0.5)} ${f(y + 13.8)}v3.4M${f(x + 0.5)} ${f(y + 13.8)}v3" stroke="${SODIUM}" stroke-width="0.4" />`;
      quayLights.push([x, RED, 6, 0.5]);
    } }


  // --- the yard's robots moving the boxes: Hang Yuen's fleet (WORLD.md: automated cranes, gantries, trucks) ----------
  // Straddle carriers walk over the stacks lifting a box between their legs; driverless carriers run boxes along the
  // quay, low and flat, sensor strips lit, an amber beacon turning. Scale: a box in the front row is 21 px tall.
  const beacon = (x, y) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="10" ry="7" fill="${spill(SODIUM)}" /><circle cx="${f(x)}" cy="${f(y)}" r="1.1" fill="#ffd27a" ${bloom} />`;
  const straddle = (x, base, w, h, lift, liftCol) => {
    const frame = '#3a3f4c'; let o = rect(x - 2, base - 1, w + 4, 2.4, '#000', 'opacity="0.5"');
    for (const lx of [x, x + w - 4]) o += rect(lx, base - h, 4, h - 4, frame) + rect(lx + 3, base - h, 1, h - 4, lt(frame, 0.5)) + rect(lx - 2, base - 5, 8, 5, '#1a1c22') + `<circle cx="${lx + 2}" cy="${base - 2}" r="1.8" fill="#0c0d12" />`;
    o += rect(x - 2, base - h - 6, w + 4, 7, '#2a2e38') + rect(x - 2, base - h - 6, w + 4, 1.2, lt('#2a2e38', 0.6)) + `<path d="M${x + 4} ${base - h + 1}L${x + 14} ${base - h - 6}M${x + w - 4} ${base - h + 1}L${x + w - 14} ${base - h - 6}" stroke="${frame}" stroke-width="1.6" />` + rect(x + w - 14, base - h - 12, 12, 7, '#1e2129') + rect(x + w - 12, base - h - 10, 7, 3, CYAN, `opacity="0.55" ${glow}`);
    o += stencil(x + w / 2 - 6, base - h - 1.2, 'HANG YUEN', mix(VIOLET, '#fff', 0.4), 3.4, 'middle', 'opacity="0.75"');
    o += `<path d="M${x + 4} ${base - h + 1}H${x + w - 4}" stroke="${CYAN}" stroke-width="2.4" opacity="0.15" /><path d="M${x + 4} ${base - h + 1}H${x + w - 4}" stroke="${mix(CYAN, '#fff', 0.4)}" stroke-width="0.5" />`;
    o += `<path d="M${x + 10} ${base - h}V${base - h + lift}M${x + w - 10} ${base - h}V${base - h + lift}" stroke="#8a8f9c" stroke-width="0.5" />` + box(x + 5, base - h + lift, w - 10, 18, liftCol);
    o += beacon(x + 4, base - h - 8) + `<circle cx="${x + w - 2}" cy="${base - 8}" r="0.8" fill="${RED}" ${glow} /><circle cx="${x + 2}" cy="${base - 8}" r="0.8" fill="#fff4dc" ${glow} />`;
    quayLights.push([x + 4, SODIUM, 4, 0.35]);
    return o;
  };
  const carrier = (x, base, len, boxCol, label = '') => {
    let o = rect(x - 2, base - 0.6, len + 4, 2.4, '#000', 'opacity="0.55"') + rect(x, base - 7, len, 6, '#1e2129') + rect(x, base - 7, len, 0.8, lt('#1e2129', 0.5));
    for (let wx = x + 5; wx < x + len - 2; wx += (len - 10) / 3) o += `<circle cx="${f(wx)}" cy="${base - 1}" r="2" fill="#0c0d12" />`;
    o += `<path d="M${x + 2} ${base - 4}H${x + len - 2}" stroke="${CYAN}" stroke-width="2" opacity="0.18" /><path d="M${x + 2} ${base - 4}H${x + len - 2}" stroke="${mix(CYAN, '#fff', 0.4)}" stroke-width="0.5" />`;
    o += rect(x + len - 1, base - 6, 1.4, 2, '#fff4dc', glow) + rect(x - 0.4, base - 6, 1.4, 2, RED, glow) + beacon(x + len - 6, base - 8.4);
    if (boxCol) o += box(x + 1, base - 7 - 19, len - 2, 19, boxCol, label);
    quayLights.push([x + len - 1, '#fff4dc', 3, 0.4], [x + 2, CYAN, len * 0.6, 0.12]);
    return o;
  };
  s += straddle(590, QUAY + 28, 70, 74, 36, '#2a4a6a');
  s += carrier(30, QUAY + 40, 60, '#7a3b2a') + carrier(124, QUAY + 52, 40, '#4a4f5a') + carrier(520, QUAY + 46, 60, '#3a5a3a');
  // a small cargo drone carrying a 20-footer between the stacks, rotors in the rain
  { const dx = 0; const dy = 0; s += `<g transform="translate(292 118) scale(1.3)">` + box(dx - 13, dy + 9, 26, 11, '#6a2a33') + `<path d="M${dx - 9} ${dy + 3}V${dy + 9}M${dx + 9} ${dy + 3}V${dy + 9}" stroke="#8a8f9c" stroke-width="0.5" />` + rect(dx - 10, dy, 20, 4, '#1e2129') + `<path d="M${dx - 10} ${dy + 1}L${dx - 18} ${dy - 2}M${dx + 10} ${dy + 1}L${dx + 18} ${dy - 2}" stroke="#1e2129" stroke-width="1.2" />` + `<ellipse cx="${dx - 18}" cy="${dy - 2.6}" rx="7" ry="1.2" fill="#d8dce6" opacity="0.2" /><ellipse cx="${dx + 18}" cy="${dy - 2.6}" rx="7" ry="1.2" fill="#d8dce6" opacity="0.2" />` + `<circle cx="${dx + 7}" cy="${dy + 2}" r="0.7" fill="${RED}" ${bloom} /><circle cx="${dx - 7}" cy="${dy + 2}" r="0.7" fill="${GREEN}" ${bloom} /></g>`; }

  // --- the wet quay mirrors the lights: lamps, lanterns, the crane legs' neon, the boxes' lit ends -------------
  { let o = ''; for (const [x, c, w, str] of quayLights) o += rect(x - w / 2, QUAY + 30, w, H - QUAY - 30, c, `opacity="${(str * 0.35).toFixed(2)}"`) + rect(x - w * 0.12, QUAY + 30, w * 0.24 + 0.6, H - QUAY - 30, c, `opacity="${(str * 0.75).toFixed(2)}"`);
    s += `<g mask="url(#${p}-mq)">${o}</g>`; }
  for (let k = 0; k < 14; k++) s += rect(r() * W, QUAY + 34 + r() * 50, 30 + r() * 90, 0.6, '#2a2c38', `opacity="${(0.3 + r() * 0.4).toFixed(2)}"`);
  { let lanes = ''; for (let x = 6; x < W; x += 70) lanes += `M${x} 326H${x + 34}L${x + 30} 330H${x - 4}Z`; s += `<path d="${lanes}" fill="${SODIUM}" opacity="0.22" />`; }

  s += docks(mix, QUAY);
  // --- one of yours: back to us, hood up, the rifle across the back, looking at 409; red rim on the right ------
  // (owner, 2026-12-26: they looked huge beside the dockers) the same scale as everyone else on the quay, a step nearer to us
  { const x = 440; const y = QUAY + 66; const coat = '#46506e'; const skin = '#8a5a3c'; const at = s.length;
    s += `<ellipse cx="${x + 2}" cy="${y + 1}" rx="16" ry="2.6" fill="#05070a" opacity="0.7" />`;
    s += rect(x - 9, y + 2, 20, 20, coat, `opacity="0.18" ${soft}`); // its reflection in the wet
    s += poly([[x - 8, y], [x - 6, y - 26], [x - 1, y - 26], [x, y]], dk(coat, 0.5)) + poly([[x + 1, y], [x + 2, y - 26], [x + 7, y - 26], [x + 9, y]], dk(coat, 0.35)) + poly([[x + 6, y], [x + 7, y - 26], [x + 7.6, y - 26], [x + 9, y]], lt(coat, 0.4));
    s += rect(x - 9, y - 2, 8, 2.4, '#101217') + rect(x + 1, y - 2, 9, 2.4, '#101217');
    s += poly([[x - 12, y - 24], [x - 13, y - 50], [x - 8, y - 60], [x + 8, y - 60], [x + 13, y - 50], [x + 12, y - 24]], coat);
    s += poly([[x + 6, y - 60], [x + 13, y - 50], [x + 12, y - 24], [x + 8, y - 24], [x + 9, y - 50]], lt(coat, 0.5)) + `<path d="M${x + 11.4} ${y - 50}L${x + 11.2} ${y - 25}" stroke="${mix(RED, '#ffd0d8', 0.3)}" stroke-width="0.6" opacity="0.8" />`;
    s += poly([[x - 12, y - 24], [x - 13, y - 50], [x - 9, y - 56], [x - 7, y - 24]], mix(coat, SODIUM, 0.12)) + rect(x - 12, y - 30, 24, 1.4, '#181a20') + `<path d="M${x - 2} ${y - 58}V${y - 26}" stroke="#181a20" stroke-width="0.6" />`;
    s += `<path d="M${x - 7} ${y - 60}Q${x - 9} ${y - 74} ${x} ${y - 75}Q${x + 9} ${y - 74} ${x + 8} ${y - 60}Z" fill="${dk(coat, 0.15)}" /><path d="M${x + 3} ${y - 74}Q${x + 9} ${y - 72} ${x + 8} ${y - 60}L${x + 5} ${y - 60}Q${x + 7} ${y - 70} ${x + 3} ${y - 74}Z" fill="${lt(coat, 0.6)}" />`;
    s += poly([[x + 12, y - 44], [x + 15, y - 30], [x + 13, y - 29], [x + 10, y - 42]], lt(skin, 0.4));
    s += `<path d="M${x - 12} ${y - 48}Q${x} ${y - 52} ${x + 12} ${y - 48}" stroke="#181a20" stroke-width="1.4" fill="none" />`; // the sling
    s += `<path d="M${x - 14} ${y - 34}L${x + 16} ${y - 66}" stroke="#2b3038" stroke-width="3" stroke-linecap="round" /><path d="M${x - 13} ${y - 35}L${x + 17} ${y - 67}" stroke="${lt('#2b3038', 0.5)}" stroke-width="0.8" />` + `<circle cx="${x + 15}" cy="${y - 64}" r="0.6" fill="${RED}" ${glow} />`;
    s = s.slice(0, at) + `<radialGradient id="${p}-pool"><stop offset="0" stop-color="${SODIUM}" stop-opacity="0.3" /><stop offset="1" stop-color="${SODIUM}" stop-opacity="0" /></radialGradient><ellipse cx="${x}" cy="${y - 6}" rx="46" ry="20" fill="url(#${p}-pool)" /><g transform="translate(${x} ${y}) scale(0.38) translate(${-x} ${-y})">` + s.slice(at) + '</g>';
  }

  // --- rain: far and near, and bright where the lamps catch it; the grade, grain and a vignette ----------------
  let far = ''; let near = ''; let lit = '';
  for (let i = 0; i < 170; i++) { const x = r() * (W + 40); const y = r() * H; const l = 4 + r() * 5; far += `M${f(x)} ${f(y)}l${f(-l * 0.25)} ${f(l)}`; }
  for (let i = 0; i < 110; i++) { const x = r() * (W + 40); const y = r() * H; const l = 9 + r() * 8; near += `M${f(x)} ${f(y)}l${f(-l * 0.25)} ${f(l)}`; }
  for (const x of LAMPS) for (let i = 0; i < 45; i++) { const d = r(); const y = 150 + d * 160; const xx = x + 2 + (r() - 0.5) * (14 + d * 96); lit += `M${f(xx)} ${f(y)}l-1.6 7`; }
  s += `<path d="${far}" stroke="#c9d3e0" stroke-width="0.4" opacity="0.12" /><path d="${near}" stroke="#d9e0ea" stroke-width="0.6" opacity="0.18" /><path d="${lit}" stroke="#ffe2a0" stroke-width="0.6" opacity="0.45" />`;
  s += rect(0, 0, W, H, `url(#${p}-red)`, 'opacity="0.2"') + rect(0, 0, W, H, '#05060a', 'opacity="0.16"') + rect(0, 0, W, H, RED, 'opacity="0.06" style="mix-blend-mode:soft-light"');
  s += rect(0, 0, W, H, '#000', `filter="url(#${p}-grain)" opacity="0.09" style="mix-blend-mode:overlay"`) + rect(0, 0, W, H, `url(#${p}-vig)`);
  cache.svg = `<svg viewBox="0 0 ${W} ${H}" class="scene" role="img" aria-label="The Docks at night: cranes over the harbour, container stacks, red lanterns, one of your crew looking at container 409" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
  return cache.svg;
}
