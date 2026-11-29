// A great hall (owner, 2026-11-29): the picture at the top of a City or Harbour tong's page on City › Tongs.
// WORLD.md "From back rooms to great halls": the greatest tongs are institutions, and this is what one looks like
// from the street. Drawn like the district pictures (ui/districtArt.js): flat colour planes and hard light, no
// outlines, the house's own light (its seal colour) falling from the right; the tiers lit at the eaves, red
// lanterns at every corner, the house's seal turning in a hologram over the street, a train on the walkway in
// front, a crowd under umbrellas. Seeded by the tong's id, so each house's hall is its own and never changes.
// Pure strings, no DOM; decorative (the page wraps it aria-hidden and says in words what it shows).

import { mix } from './art.js';

const W = 720;
const H = 300;
const BG = '#0d1016';
const SHADOW = '#1b2340';
const RED = '#ff3d5f';
const SODIUM = '#f2b544';
const CYAN = '#3de8d8';
const VIOLET = '#b48cff';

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
const hash = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const f = (n) => n.toFixed(1);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const rect = (x, y, w, h, fill, extra = '') => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${fill}" ${extra}/>`;
const poly = (pts, fill, extra = '') => `<path d="M${pts.map(([x, y]) => `${f(x)} ${f(y)}`).join('L')}Z" fill="${fill}" ${extra}/>`;

const cache = new Map();

/**
 * The great hall of one house.
 * @param {{ id: string, letters: string, light: string }} house  `light` is the house's seal colour; `letters` its seal's two letters
 * @returns {string} an <svg> string, 720 × 300
 */
export function greatHallScene({ id, letters, light }) {
  const key = `${id}|${letters}|${light}`;
  if (cache.has(key)) return cache.get(key);
  const r = seeded(hash(id));
  const pick = (a) => a[Math.floor(r() * a.length)];
  const lt = (c, t = 0.4, l = light) => mix(c, l, t);
  const dk = (c, t = 0.42) => mix(c, SHADOW, t);
  const p = `gh${hash(key).toString(36)}`; // ids unique per house, so two halls on one page never share a gradient
  let s = '';

  // --- sky, the house's light from the right, cloud ----------------------------------------
  s += `<defs>
    <linearGradient id="${p}-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#151a2b" /><stop offset="0.7" stop-color="${BG}" /><stop offset="1" stop-color="#08090d" /></linearGradient>
    <radialGradient id="${p}-light" cx="1.05" cy="0.45" r="0.8"><stop offset="0" stop-color="${light}" stop-opacity="0.34" /><stop offset="0.55" stop-color="${light}" stop-opacity="0.07" /><stop offset="1" stop-color="${light}" stop-opacity="0" /></radialGradient>
    <linearGradient id="${p}-fog" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2f4a" stop-opacity="0" /><stop offset="0.6" stop-color="#2a2f4a" stop-opacity="0.5" /><stop offset="1" stop-color="#2a2f4a" stop-opacity="0" /></linearGradient>
    <linearGradient id="${p}-beam" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${light}" stop-opacity="0.35" /><stop offset="1" stop-color="${light}" stop-opacity="0" /></linearGradient>
    <linearGradient id="${p}-fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.9" /><stop offset="1" stop-color="#fff" stop-opacity="0" /></linearGradient>
    <mask id="${p}-refl"><rect x="0" y="276" width="${W}" height="24" fill="url(#${p}-fade)" /></mask>
    <radialGradient id="${p}-holo"><stop offset="0" stop-color="${light}" stop-opacity="0.28" /><stop offset="0.55" stop-color="${light}" stop-opacity="0.09" /><stop offset="1" stop-color="${light}" stop-opacity="0" /></radialGradient>
    <radialGradient id="${p}-lant"><stop offset="0" stop-color="${RED}" stop-opacity="0.55" /><stop offset="1" stop-color="${RED}" stop-opacity="0" /></radialGradient>
    <pattern id="${p}-scan" width="3" height="2" patternUnits="userSpaceOnUse"><rect width="3" height="0.6" fill="#fff" opacity="0.1" /></pattern>
    <filter id="${p}-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.4" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
    <filter id="${p}-haze"><feGaussianBlur stdDeviation="8" /></filter>
  </defs>`;
  const glow = `filter="url(#${p}-glow)"`;
  s += rect(0, 0, W, H, `url(#${p}-sky)`) + rect(0, 0, W, H, `url(#${p}-light)`);
  s += `<ellipse cx="${f(200 + r() * 300)}" cy="40" rx="380" ry="16" fill="${VIOLET}" opacity="0.14" filter="url(#${p}-haze)" />`;

  // --- the city behind: two rows of towers, fog between, flying cars ---------------------
  const towers = (base, col, hmin, hmax, dens, gap) => {
    let o = ''; let x = -10;
    while (x < W) {
      const w = 22 + r() * 34; let h = hmin + r() * (hmax - hmin);
      if (gap && x + w / 2 > gap[0] && x + w / 2 < gap[1]) h *= 0.6;
      const y = base - h;
      o += rect(x, y, w, H - y, col) + rect(x, y, w * 0.35, H - y, dk(col, 0.25)) + rect(x + w - 1.4, y, 1.4, H - y, lt(col, 0.28, VIOLET));
      if (r() < 0.4) o += rect(x + w * 0.6, y - 9, 0.8, 9, col) + `<circle cx="${f(x + w * 0.6 + 0.4)}" cy="${f(y - 9.5)}" r="0.8" fill="${RED}" opacity="0.8" />`;
      if (r() < 0.3) o += rect(x + w * (0.3 + r() * 0.4), y + 8, 0.8, h * 0.6, pick([CYAN, VIOLET, RED]), 'opacity="0.4"');
      for (let wy = y + 5; wy < base + 60; wy += 5) for (let wx = x + 3; wx < x + w - 3; wx += 4) if (r() < dens) o += rect(wx, wy, 1.4, 2, pick([SODIUM, SODIUM, CYAN, VIOLET]), `opacity="${(0.2 + r() * 0.3).toFixed(2)}"`);
      x += w + 2 + r() * 6;
    }
    return o;
  };
  s += towers(180, '#1c2136', 90, 170, 0.06);
  s += rect(0, 90, W, 130, `url(#${p}-fog)`);
  s += towers(220, '#151a2b', 70, 150, 0.09, [200, 440]);
  s += rect(0, 150, W, 110, `url(#${p}-fog)`, 'opacity="0.7"');
  const car = (x, y, k, c) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-12 0L-7 -3.5L6 -3.5L12 -0.4L8 3L-9 3Z" fill="#1e2335" /><path d="M-7 -3.5L6 -3.5L9 -1.2L-5 -1.2Z" fill="${lt('#1e2335', 0.3, VIOLET)}" />${rect(-11, 2.4, 4, 0.8, RED, glow)}${rect(9.5, -0.8, 3, 0.8, c, glow)}</g>`;
  s += car(90, 52, 1, CYAN) + car(560, 30, 0.7, SODIUM) + car(250, 92, 0.5, CYAN);

  // --- flanking blocks with adverts (a clinic, the noodle stall), and a hanging sign --------
  const flank = (x0, x1, top, side) => {
    const col = '#10131f';
    let o = rect(x0, top, x1 - x0, H - top, col);
    o += side === 'L' ? rect(x1 - 2, top, 2, H - top, lt(col, 0.35, VIOLET)) : rect(x0, top, 2, H - top, dk(col, 0.3));
    for (let fy = top + 12; fy < 260; fy += 18) {
      o += rect(x0, fy, x1 - x0, 1.2, dk(col, 0.4));
      for (let wx = x0 + 4; wx < x1 - 6; wx += 7) if (r() < 0.25) o += rect(wx, fy + 5, 4, 7, pick([SODIUM, CYAN]), 'opacity="0.35"');
    }
    for (let k = 0; k < 3; k++) { const ax = x0 + 3 + r() * (x1 - x0 - 16); const ay = top + 20 + r() * 180; o += rect(ax, ay, 10, 6, '#1a1e2c') + rect(ax + 9, ay, 1, 6, lt('#1a1e2c', 0.3, VIOLET)) + `<circle cx="${f(ax + 3.5)}" cy="${f(ay + 3)}" r="1.8" fill="#0e1018" />`; }
    return o;
  };
  s += flank(-4, 66, 60, 'L') + flank(650, 724, 40, 'R');
  const frame = (x, y, w, h, c) => {
    let o = rect(x - 2, y - 2, w + 4, h + 4, '#0b0d14', 'opacity="0.85"');
    for (const [bx, by] of [[x - 2, y - 2], [x + w, y - 2], [x - 2, y + h], [x + w, y + h]]) o += rect(bx, by, 2, 2, '#2a3048');
    o += `<path d="M${f(x)} ${f(y)}H${f(x + w - 5)}L${f(x + w)} ${f(y + 5)}V${f(y + h)}H${f(x)}Z" fill="${c}" opacity="0.2" ${glow} />`;
    return o;
  };
  const edge = (x, y, w, h, c) => `<path d="M${f(x)} ${f(y)}H${f(x + w - 5)}L${f(x + w)} ${f(y + 5)}V${f(y + h)}H${f(x)}Z" fill="url(#${p}-scan)" /><path d="M${f(x)} ${f(y)}H${f(x + w - 5)}L${f(x + w)} ${f(y + 5)}V${f(y + h)}H${f(x)}Z" fill="none" stroke="${c}" stroke-width="1" ${glow} />`;
  const neonText = (x, y, text, c, size) => `<text x="${f(x)}" y="${f(y)}" class="da-neon" fill="${c}" font-size="${size}" text-anchor="middle" ${glow}>${text}</text>`;
  // The chrome clinic: a head in profile with a cyber-eye, and a cross.
  {
    const x = 8; const y = 104; const w = 48; const h = 72; const c = VIOLET;
    s += frame(x, y, w, h, c);
    const hx = x + 21; const hy = y + 24; const k = 12;
    s += `<path d="M${f(hx - k * 0.9)} ${f(hy + k * 1.5)}L${f(hx - k * 0.9)} ${f(hy - k * 0.2)}Q${f(hx - k * 0.9)} ${f(hy - k * 1.2)} ${f(hx + k * 0.1)} ${f(hy - k * 1.2)}Q${f(hx + k * 1.05)} ${f(hy - k * 1.1)} ${f(hx + k)} ${f(hy - k * 0.1)}L${f(hx + k * 1.3)} ${f(hy + k * 0.35)}L${f(hx + k * 0.95)} ${f(hy + k * 0.5)}L${f(hx + k * 0.9)} ${f(hy + k * 0.95)}L${f(hx + k * 0.2)} ${f(hy + k * 1.05)}L${f(hx + k * 0.2)} ${f(hy + k * 1.5)}Z" fill="${c}" opacity="0.55" />`;
    s += `<circle cx="${f(hx + k * 0.5)}" cy="${f(hy - k * 0.15)}" r="3.2" fill="none" stroke="${CYAN}" stroke-width="1" ${glow} /><circle cx="${f(hx + k * 0.5)}" cy="${f(hy - k * 0.15)}" r="1.1" fill="${CYAN}" />`;
    s += rect(x + w / 2 - 6, y + 52, 12, 4, c, glow) + rect(x + w / 2 - 2, y + 48, 4, 12, c, glow);
    s += edge(x, y, w, h, c);
  }
  s += neonText(36, 98, '診所', VIOLET, 9);
  // A tall pawnshop sign down the left block.
  s += rect(18, 186, 16, 46, '#0e0f14') + `<rect x="18.5" y="186.5" width="15" height="45" fill="none" stroke="${SODIUM}" stroke-width="0.8" ${glow} />` + neonText(26, 204, '押', SODIUM, 13) + neonText(26, 224, '店', SODIUM, 13);
  // The noodle stall: a steaming bowl and chopsticks, on bracket arms off the right block.
  {
    const x = 592; const y = 60; const w = 74; const h = 46; const c = RED;
    s += rect(650, y + 12, 10, 2, '#1a1e2c') + rect(650, y + 32, 10, 2, '#1a1e2c');
    s += frame(x, y, w, h, c);
    const bx = x + 24; const by = y + 28; const k = 11;
    s += `<path d="M${f(bx - k)} ${f(by)}H${f(bx + k)}Q${f(bx + k)} ${f(by + k * 0.95)} ${f(bx)} ${f(by + k * 0.95)}Q${f(bx - k)} ${f(by + k * 0.95)} ${f(bx - k)} ${f(by)}Z" fill="${c}" ${glow} />` + rect(bx - k * 1.1, by - 1.4, k * 2.2, 1.6, SODIUM);
    for (const d of [-5, 0, 5]) s += `<path d="M${f(bx + d)} ${f(by - 3)}q-2.5 -4 0 -7q2.5 -3 0 -6.5" fill="none" stroke="${c}" stroke-width="0.9" opacity="0.8" />`;
    s += `<path d="M${f(bx + 2)} ${f(by + 1)}L${f(bx + 16)} ${f(by - 15)}M${f(bx + 4.5)} ${f(by + 1)}L${f(bx + 18.5)} ${f(by - 14)}" stroke="${SODIUM}" stroke-width="1.1" />`;
    s += neonText(x + 56, y + 22, '麵', c, 15) + neonText(x + 56, y + 38, '檔', c, 11);
    s += edge(x, y, w, h, c);
  }
  // Herbal tea down the right block.
  s += rect(676, 132, 16, 46, '#0e0f14') + `<rect x="676.5" y="132.5" width="15" height="45" fill="none" stroke="${CYAN}" stroke-width="0.8" ${glow} />` + neonText(684, 150, '涼', CYAN, 13) + neonText(684, 170, '茶', CYAN, 13);

  // --- the hall ------------------------------------------------------------------------------
  const cx = 300;
  const WALL = '#171b2a'; const ROOF = '#2c3150'; const PILLAR = '#4a1822';
  s += `<ellipse cx="${cx}" cy="150" rx="140" ry="120" fill="${light}" opacity="0.05" filter="url(#${p}-haze)" />`;
  const TIERS = [[210, 210, 26, 292], [172, 172, 24, 242], [137, 140, 22, 200], [105, 112, 20, 162], [78, 72, 15, 112]];
  const roofPath = (y, rw, rh, tw) => {
    const L = cx - rw / 2; const R = cx + rw / 2; const top = y - rh; const tl = cx - tw / 2; const tr = cx + tw / 2;
    return `M${f(tl)} ${f(top)}L${f(tr)} ${f(top)}Q${f(tr + (R - tr) * 0.55)} ${f(y - rh * 0.08)} ${f(R - 8)} ${f(y - 1.5)}Q${f(R + 1)} ${f(y - 3)} ${f(R + 7)} ${f(y - 14)}`
      + `L${f(R + 3.5)} ${f(y + 2.5)}L${f(L - 3.5)} ${f(y + 2.5)}L${f(L - 7)} ${f(y - 14)}Q${f(L - 1)} ${f(y - 3)} ${f(L + 8)} ${f(y - 1.5)}Q${f(tl - (tl - L) * 0.55)} ${f(y - rh * 0.08)} ${f(tl)} ${f(top)}Z`;
  };
  const lantern = (x, y) => `<circle cx="${f(x)}" cy="${f(y + 9)}" r="10" fill="url(#${p}-lant)" />` + rect(x - 0.3, y - 6, 0.6, 9, '#3a2a30') + rect(x - 2.4, y + 3, 4.8, 1.2, SODIUM)
    + `<ellipse cx="${f(x)}" cy="${f(y + 9)}" rx="4" ry="5" fill="${RED}" /><ellipse cx="${f(x - 1.4)}" cy="${f(y + 9)}" rx="2.2" ry="5" fill="${dk(RED, 0.35)}" />` + rect(x - 2.4, y + 13.8, 4.8, 1.2, SODIUM) + rect(x - 0.4, y + 15, 0.8, 4, SODIUM, 'opacity="0.8"');
  const tier = (i, rh, tw) => {
    const [y, bw, bh, rw] = TIERS[i]; const top = i === TIERS.length - 1; const x0 = cx - bw / 2; const x1 = cx + bw / 2;
    let o = rect(x0, y, bw, bh, WALL) + rect(x0, y, bw * 0.38, bh, dk(WALL));
    const n = Math.max(2, Math.floor(bw / 26)); const step = bw / n;
    if (!top) {
      for (let k = 0; k < n; k++) {
        const wx = x0 + k * step + 4; const ww = step - 8; const wy = y + bh * 0.2; const wh = bh * 0.56;
        const left = wx + ww / 2 < cx - bw * 0.12;
        o += rect(wx, wy, ww, wh, pick([SODIUM, SODIUM, SODIUM, light, RED]), `opacity="${left ? 0.38 : 0.72}"`);
        for (let j = 1; j < 4; j++) o += rect(wx + (j * ww) / 4 - 0.35, wy, 0.7, wh, WALL, 'opacity="0.85"');
        o += rect(wx, wy + wh / 2 - 0.35, ww, 0.7, WALL, 'opacity="0.85"');
        if (r() < 0.35) { const fx = wx + (0.25 + r() * 0.5) * ww; o += `<circle cx="${f(fx)}" cy="${f(wy + wh * 0.35)}" r="${f(wh * 0.1)}" fill="${WALL}" />` + rect(fx - wh * 0.12, wy + wh * 0.46, wh * 0.24, wh * 0.54, WALL); }
      }
    }
    for (let k = 0; k <= n; k++) { const px = x0 + k * step - 2; o += rect(px, y, 4, bh, px < cx - bw * 0.12 ? dk(PILLAR) : px > cx + bw * 0.3 ? lt(PILLAR, 0.45) : PILLAR); }
    o += rect(x1 - 3, y, 3, bh, lt(WALL, 0.45));
    if (i < 3) { // a balcony rail on the lower floors
      const by = y + bh - 6;
      o += rect(x0 - 5, by, bw + 10, 1.6, dk(ROOF, 0.2)) + rect(cx + bw * 0.2, by, bw * 0.3 + 5, 1.6, lt(ROOF, 0.3));
      for (let bx = x0 - 4; bx < x1 + 5; bx += 4) o += rect(bx, by + 1.6, 0.8, 4.4, bx < cx ? dk(ROOF, 0.3) : lt(ROOF, 0.2));
    }
    for (let bx = x0 - 7; bx < x1 + 7; bx += 7) { const c = bx < cx - bw * 0.12 ? dk(ROOF, 0.3) : bx > cx + bw * 0.25 ? lt(ROOF, 0.32) : ROOF; o += rect(bx, y + 0.5, 5, 3.2, c) + rect(bx + 1.5, y + 3.7, 2, 1.8, c); }
    const d = roofPath(y, rw, rh, tw); const cid = `${p}-r${i}`;
    o += `<clipPath id="${cid}"><path d="${d}" /></clipPath><path d="${d}" fill="${ROOF}" /><g clip-path="url(#${cid})">`;
    o += poly([[0, y - rh - 1], [cx - tw * 0.2, y - rh - 1], [cx - rw * 0.22, y + 4], [0, y + 4]], dk(ROOF));
    o += poly([[cx + tw * 0.32, y - rh - 1], [W, y - rh - 1], [W, y + 4], [cx + rw * 0.3, y + 4]], lt(ROOF, 0.38));
    for (let k = -8; k <= 8; k++) { const t = k / 8; o += `<path d="M${f(cx + (t * tw) / 2)} ${f(y - rh)}L${f(cx + ((t * rw) / 2) * 0.96)} ${f(y + 2)}" stroke="${BG}" stroke-width="0.55" opacity="0.35" />`; }
    o += rect(0, y - 0.5, W, 3, BG, 'opacity="0.45"') + '</g>';
    o += rect(cx - tw / 2 - 2, y - rh - 2.5, tw + 4, 3, dk(ROOF, 0.2)) + rect(cx + tw * 0.2, y - rh - 2.5, tw * 0.3 + 2, 3, lt(ROOF, 0.4));
    const L = cx - rw / 2; const R = cx + rw / 2;
    o += `<path d="M${f(L - 7)} ${f(y - 14)}Q${f(L - 1)} ${f(y - 3)} ${f(L + 8)} ${f(y + 0.5)}L${f(R - 8)} ${f(y + 0.5)}Q${f(R + 1)} ${f(y - 3)} ${f(R + 7)} ${f(y - 14)}" fill="none" stroke="${light}" stroke-width="1.2" ${glow} />`;
    o += `<circle cx="${f(L - 7)}" cy="${f(y - 14.5)}" r="1.2" fill="${light}" ${glow} /><circle cx="${f(R + 7)}" cy="${f(y - 14.5)}" r="1.2" fill="${light}" ${glow} />`;
    o += lantern(L - 4, y + 1) + lantern(R + 4, y + 1);
    return o;
  };
  // Drawn from the top down, so each roof sits over the floor above it; a roof stops under that floor's rail.
  for (let i = TIERS.length - 1; i >= 0; i--) {
    const up = TIERS[i + 1];
    const rh = up ? TIERS[i][0] - (up[0] + up[2]) + 2 : 14;
    s += tier(i, rh, up ? up[1] * 1.02 : TIERS[i][1] * 0.55);
  }
  // The spire and its beacon.
  const st = TIERS[4][0] - 14;
  s += poly([[cx - 4, st], [cx + 4, st], [cx + 1.4, st - 34], [cx - 1.4, st - 34]], ROOF) + poly([[cx + 1, st], [cx + 4, st], [cx + 1.4, st - 34]], lt(ROOF, 0.45));
  for (let k = 0; k < 3; k++) { const w = 9 - k * 1.8; const sy = st - 7 - k * 8; s += rect(cx - w, sy, 2 * w, 1.8, dk(ROOF, 0.2)) + rect(cx, sy, w, 1.8, lt(ROOF, 0.45)); }
  s += rect(cx - 0.5, st - 46, 1, 12, lt(ROOF, 0.3)) + `<circle cx="${cx}" cy="${st - 47}" r="6" fill="url(#${p}-lant)" /><circle cx="${cx}" cy="${st - 47}" r="1.6" fill="${RED}" ${glow} />`;
  // Banners down the front of the third floor, in the house's light and red.
  for (const [bx, c, t] of [[cx - 82, light, '忠義'], [cx + 70, RED, '堂']]) {
    const hh = [...t].length * 14 + 4;
    s += rect(bx, 142, 12, hh, '#0f121c') + `<rect x="${bx + 0.5}" y="142.5" width="11" height="${hh - 1}" fill="none" stroke="${c}" stroke-width="0.8" ${glow} />`;
    [...t].forEach((ch, k) => { s += neonText(bx + 6, 155 + k * 14, ch, c, 10); });
  }

  // --- the house's seal, turning in a hologram over the street -----------------------------
  const hx = cx + 118; const hy = 92; const hr = 38;
  const ex = cx + 98; const ey = TIERS[1][0];
  s += `<path d="M${ex - 2} ${ey}L${ex + 2} ${ey}L${f(hx + hr * 0.8)} ${hy + 14}L${f(hx - hr * 0.8)} ${hy + 14}Z" fill="url(#${p}-beam)" opacity="0.7" />`;
  s += rect(ex - 4, ey - 1, 8, 4, '#1a1e2c') + rect(ex - 1.5, ey - 2.4, 3, 1.4, light, glow);
  s += `<circle cx="${hx}" cy="${hy}" r="${hr * 1.45}" fill="url(#${p}-holo)" /><circle cx="${hx}" cy="${hy}" r="${hr - 5}" fill="${light}" opacity="0.08" />`;
  s += `<g fill="none" stroke="${light}" ${glow}><circle cx="${hx}" cy="${hy}" r="${hr}" stroke-width="1.5" /><circle cx="${hx}" cy="${hy}" r="${hr + 5}" stroke-width="0.6" stroke-dasharray="4 2.5" opacity="0.7" /><circle cx="${hx}" cy="${hy}" r="${hr - 5}" stroke-width="0.6" opacity="0.55" />`;
  const arc = (rad, a0, a1, sw, op) => { const P = (a) => [hx + rad * Math.cos((a * Math.PI) / 180), hy + rad * Math.sin((a * Math.PI) / 180)]; const [x0, y0] = P(a0); const [x1, y1] = P(a1); return `<path d="M${f(x0)} ${f(y0)}A${rad} ${rad} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${f(x1)} ${f(y1)}" stroke-width="${sw}" opacity="${op}" />`; };
  s += arc(hr + 10, -60, 30, 1.4, 0.85) + arc(hr + 10, 150, 200, 1.4, 0.6) + arc(hr - 9, 200, 320, 1, 0.6) + '</g>';
  let ticks = '';
  for (let i = 0; i < 72; i++) { const a = (i * 5 * Math.PI) / 180; const r0 = hr + 1.6; const r1 = hr + (i % 6 ? 3 : 4.2); ticks += `M${f(hx + r0 * Math.cos(a))} ${f(hy + r0 * Math.sin(a))}L${f(hx + r1 * Math.cos(a))} ${f(hy + r1 * Math.sin(a))}`; }
  s += `<path d="${ticks}" stroke="${light}" stroke-width="0.5" opacity="0.6" />`;
  s += `<clipPath id="${p}-hc"><circle cx="${hx}" cy="${hy}" r="${hr - 5}" /></clipPath><g clip-path="url(#${p}-hc)">${rect(hx - hr, hy - hr, hr * 2, hr * 2, `url(#${p}-scan)`)}</g>`;
  const t = 13; // the seal: a cut-corner tile with the house's two letters, as on its card
  s += `<path d="M${hx - t} ${hy - t}H${hx + t - 4}L${hx + t} ${hy - t + 4}V${hy + t}H${hx - t + 4}L${hx - t} ${hy + t - 4}Z" fill="${light}" fill-opacity="0.14" stroke="${light}" stroke-width="1.2" ${glow} />`;
  s += `<text x="${hx}" y="${hy + 5.4}" fill="${light}" font-size="15" font-weight="700" text-anchor="middle" letter-spacing="0.5" style="font-family: Rajdhani, 'Barlow Condensed', 'Arial Narrow', sans-serif" ${glow}>${esc(letters)}</text>`;
  s += `<g opacity="0.75" ${glow}>${rect(hx + hr + 12, hy - 12, 18, 1.2, light)}${rect(hx + hr + 12, hy - 8.5, 11, 1.2, light)}${rect(hx + hr + 12, hy - 5, 15, 1.2, light)}<path d="M${hx + hr + 1} ${hy - 11.4}H${hx + hr + 11}" stroke="${light}" stroke-width="0.5" /></g>`;

  // --- the walkway and the train in front of the hall's foot --------------------------------
  const deck = (x) => 240 - (x / W) * 16;
  s += poly([[0, 240], [W, 224], [W, 237], [0, 253]], '#121522') + poly([[0, 253], [W, 237], [W, 241], [0, 257]], dk('#121522'));
  let posts = '';
  for (let x = 0; x <= W; x += 10) posts += `M${x} ${f(deck(x) - 9)}v9`;
  s += `<path d="${posts}" stroke="#2a3048" stroke-width="0.8" />`;
  s += `<path d="M0 231L${W} 215" stroke="${VIOLET}" stroke-width="1.1" ${glow} /><path d="M0 256L${W} 240" stroke="${RED}" stroke-width="1" opacity="0.9" ${glow} />`;
  for (const [x0, cw, nose] of [[372, 104, true], [480, 104, false], [588, 140, false]]) {
    const yb = deck(x0); const ye = deck(x0 + cw); const tb = yb - 19; const te = ye - 19;
    s += poly([[x0, yb], [x0 + cw, ye], [x0 + cw, te + 2.5], [x0 + cw - 3, te], [x0 + (nose ? 6 : 0), tb], [x0, tb + (nose ? 7 : 0)]], '#1c2133');
    s += poly([[x0, tb + (nose ? 7 : 0)], [x0 + (nose ? 6 : 0), tb], [x0 + cw - 3, te], [x0 + cw, te + 2.5], [x0 + cw, te + 4], [x0, tb + (nose ? 9 : 1.6)]], lt('#1c2133', 0.35, VIOLET));
    for (let wx = x0 + 8; wx < x0 + cw - 10; wx += 12) {
      const wy = deck(wx) - 14;
      s += poly([[wx, wy], [wx + 8, wy - 0.2], [wx + 8, wy + 6.6], [wx, wy + 7]], SODIUM, 'opacity="0.75"');
      if (r() < 0.6) s += `<circle cx="${f(wx + 4)}" cy="${f(wy + 3)}" r="1.3" fill="#1c2133" />` + rect(wx + 2.2, wy + 4.3, 3.6, 2.7, '#1c2133');
    }
    s += poly([[x0, yb - 3.4], [x0 + cw, ye - 3.4], [x0 + cw, ye - 2.2], [x0, yb - 2.2]], light, `opacity="0.7" ${glow}`);
  }
  s += rect(371, deck(372) - 10, 3, 2, '#ffffff', glow) + poly([[372, deck(372) - 10], [290, deck(290) - 18], [290, deck(290) + 2]], light, 'opacity="0.06"');
  for (const px of [40, 230, 450, 640]) { const yb = deck(px) + 17; s += rect(px, yb, 9, 276 - yb, '#0e111b') + rect(px + 7, yb, 2, 276 - yb, lt('#0e111b', 0.35, VIOLET)); }

  // --- the street: shop light, a crowd, wet road ---------------------------------------------
  s += rect(0, 257, W, 43, '#0b0d15');
  const shops = [];
  for (let x = -6; x < W;) { const w = 50 + r() * 30; shops.push([x, w, pick([SODIUM, RED, VIOLET, CYAN, SODIUM])]); x += w + 4; }
  for (const [x, w, c] of shops) s += rect(x, 262, w, 14, c, 'opacity="0.22"') + rect(x - 2, 261, w + 4, 1.2, c, `opacity="0.8" ${glow}`);
  s += rect(0, 276, W, 24, '#07090e');
  for (const [x, w, c] of shops) for (let k = 0; k < 2; k++) s += rect(x + (0.15 + r() * 0.7) * w, 277, 1.5 + r() * 3, 12 + r() * 14, c, `opacity="${(0.12 + r() * 0.12).toFixed(2)}" mask="url(#${p}-refl)"`);
  s += rect(cx - 70, 277, 140, 22, light, `opacity="0.07" mask="url(#${p}-refl)"`);
  const crowd = [];
  for (const [c, n] of [[40, 3], [150, 5], [260, 2], [350, 6], [520, 4], [660, 3]]) for (let k = 0; k < n; k++) crowd.push([c + (r() + r() + r() - 1.5) * 26, 276 + r() * 1.5, 0.36 + r() * 0.06, '#0a0c13']);
  for (const [c, n] of [[90, 3], [210, 2], [420, 4], [600, 3]]) for (let k = 0; k < n; k++) crowd.push([c + (r() + r() + r() - 1.5) * 20, 285 + r() * 6, 0.46 + r() * 0.08, '#040509']);
  crowd.sort((a, b) => a[1] - b[1]);
  for (const [x, y, k, body] of crowd) {
    const w = 0.85 + r() * 0.35;
    let g = `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k * w)} ${f(k)})" fill="${body}"><circle cx="0" cy="-46" r="6" />`;
    g += r() < 0.5 ? '<path d="M-9 -38H9L11 -12L7 0H2L0 -10L-2 0H-7L-11 -12Z" />' : '<path d="M-8 -38H8L12 -6L9 0H-9L-12 -6Z" />';
    if (r() < 0.3) g += '<rect x="8" y="-30" width="7" height="12" />';
    if (r() < 0.4) { const u = pick([CYAN, RED, VIOLET, SODIUM, light]); g += `<path d="M4 -36V-62" stroke="${body}" stroke-width="1.6" /><path d="M-20 -60Q4 -84 28 -60Z" fill="#141826" /><path d="M4 -80Q20 -76 28 -60H4Z" fill="${lt('#141826', 0.35, u)}" /><path d="M-20 -60Q4 -84 28 -60" fill="none" stroke="${u}" stroke-width="1.8" opacity="0.9" />`; }
    s += `${g}</g>`;
    if (body === '#040509') s += rect(x + 4.6 * k, y - 21 * k, 0.7, 17 * k, VIOLET, 'opacity="0.45"');
  }

  // --- rain over everything ------------------------------------------------------------------
  let far = ''; let near = '';
  for (let i = 0; i < 220; i++) { const x = r() * (W + 30) - 20; const y = r() * H; const l = 4 + r() * 5; far += `M${f(x)} ${f(y)}l${f(l * 0.2)} ${f(l)}`; }
  for (let i = 0; i < 70; i++) { const x = r() * (W + 30) - 20; const y = r() * H; const l = 9 + r() * 8; near += `M${f(x)} ${f(y)}l${f(l * 0.2)} ${f(l)}`; }
  s += `<path d="${far}" stroke="#b9c4e6" stroke-width="0.4" opacity="0.12" /><path d="${near}" stroke="#b9c4e6" stroke-width="0.6" opacity="0.2" />`;

  const svg = `<svg viewBox="0 0 ${W} ${H}" class="scene" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
  cache.set(key, svg);
  return svg;
}
