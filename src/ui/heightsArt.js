// Glass Heights (owner, 2026-11-29: the atmosphere pass, then "make it look more like an actual building"): the ridge
// at 3am in Veridian-Apex cyan, 720 x 360. Built like the great halls (ui/greatHallArt.js): flat planes under a warm
// haze (the city's own glow) against cold glass; four rows of distant city fading into it, each building with one
// window size on one grid; a middle row and a front row of shaped towers (shard, curve, cylinder, taper, cantilever,
// twin shafts) lit by a soft rim, not outlined; Veridian-Apex Central Tower with circuit veins up its face; Morrow &
// Venn and Hang Yuen Systems lit on towers in the back; light pillars from real crowns; traffic in the distance; dim
// lobbies, Venn House and a few tiny people on a wet plaza that mirrors the city. A business district: no shopfronts.
// Seeded, pure strings, no DOM. Replaces the flat heightsScene in ui/districtArt.js, which re-exports this one.
import { mix } from './art.js';

const W = 720; const H = 360;
const BG = '#0d1016'; const SHADOW = '#1b2340';
const RED = '#ff3d5f'; const SODIUM = '#f2b544'; const CYAN = '#3de8d8'; const VIOLET = '#b48cff'; const WHITE = '#e9f9ff';
const LIGHT = CYAN; const PINK = '#ff5fae'; const WARM = '#ff8a3d';

function seeded(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const f = (n) => n.toFixed(1);
const rect = (x, y, w, h, fill, extra = '') => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${fill}" ${extra}/>`;
const poly = (pts, fill, extra = '') => `<path d="M${pts.map(([x, y]) => `${f(x)} ${f(y)}`).join('L')}Z" fill="${fill}" ${extra}/>`;

let cache = null;
/** Glass Heights at 3am (720 × 360), the same every time. */
export function heightsScene() {
  if (cache) return cache;
  const r = seeded(11);
  const pick = (a) => a[Math.floor(r() * a.length)];
  const lt = (c, t = 0.4, l = LIGHT) => mix(c, l, t);
  const dk = (c, t = 0.42) => mix(c, SHADOW, t);
  const p = 'ght';
  const FOG = mix('#2f6b6e', LIGHT, 0.25);
  let s = `<defs>
    <linearGradient id="${p}-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#05090c" /><stop offset="0.7" stop-color="#0b1418" /><stop offset="1" stop-color="#05090b" /></linearGradient>
    <radialGradient id="${p}-light" cx="1.05" cy="0.4" r="0.85"><stop offset="0" stop-color="${LIGHT}" stop-opacity="0.22" /><stop offset="0.55" stop-color="${LIGHT}" stop-opacity="0.05" /><stop offset="1" stop-color="${LIGHT}" stop-opacity="0" /></radialGradient>
    <linearGradient id="${p}-fog" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${FOG}" stop-opacity="0" /><stop offset="0.6" stop-color="${FOG}" stop-opacity="0.45" /><stop offset="1" stop-color="${FOG}" stop-opacity="0" /></linearGradient>
    <linearGradient id="${p}-fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.8" /><stop offset="1" stop-color="#fff" stop-opacity="0" /></linearGradient>
    <mask id="${p}-mm" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect x="0" y="306" width="${W}" height="54" fill="url(#${p}-fade)" /></mask>
    <linearGradient id="${p}-cone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${LIGHT}" stop-opacity="0.22" /><stop offset="1" stop-color="${LIGHT}" stop-opacity="0" /></linearGradient>
    <linearGradient id="${p}-side" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity="0.42" /><stop offset="0.45" stop-color="#000" stop-opacity="0.08" /><stop offset="1" stop-color="#000" stop-opacity="0" /></linearGradient>
    <linearGradient id="${p}-rim" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${LIGHT}" stop-opacity="0" /><stop offset="1" stop-color="${LIGHT}" stop-opacity="0.32" /></linearGradient>
    <linearGradient id="${p}-cyl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity="0.45" /><stop offset="0.55" stop-color="#9fd8e0" stop-opacity="0.06" /><stop offset="0.85" stop-color="#9fd8e0" stop-opacity="0.12" /><stop offset="1" stop-color="#000" stop-opacity="0.3" /></linearGradient>
    <linearGradient id="${p}-shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fd8e0" stop-opacity="0.07" /><stop offset="0.5" stop-color="#000" stop-opacity="0" /><stop offset="1" stop-color="#000" stop-opacity="0.35" /></linearGradient>
    <linearGradient id="${p}-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${LIGHT}" stop-opacity="0.10" /><stop offset="0.5" stop-color="${LIGHT}" stop-opacity="0" /><stop offset="0.8" stop-color="${LIGHT}" stop-opacity="0.07" /></linearGradient>
    <radialGradient id="${p}-lant"><stop offset="0" stop-color="${RED}" stop-opacity="0.55" /><stop offset="1" stop-color="${RED}" stop-opacity="0" /></radialGradient>
    ${[['c', CYAN], ['r', RED], ['s', SODIUM], ['v', VIOLET], ['w', WHITE]].map(([k, c]) => `<radialGradient id="${p}-sp${k}"><stop offset="0" stop-color="${c}" stop-opacity="0.3" /><stop offset="0.45" stop-color="${c}" stop-opacity="0.09" /><stop offset="1" stop-color="${c}" stop-opacity="0" /></radialGradient>`).join('')}
    <pattern id="${p}-scan" width="3" height="2" patternUnits="userSpaceOnUse"><rect width="3" height="0.6" fill="#fff" opacity="0.1" /></pattern>
    <filter id="${p}-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.4" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
    <filter id="${p}-bloom" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur in="SourceGraphic" stdDeviation="1.1" result="a" /><feGaussianBlur in="SourceGraphic" stdDeviation="4.5" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="b" /><feMergeNode in="a" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
    <filter id="${p}-haze"><feGaussianBlur stdDeviation="8" /></filter>
    <filter id="${p}-soft"><feGaussianBlur stdDeviation="1.2" /></filter>
    <filter id="${p}-grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.3" numOctaves="2" seed="11" /><feColorMatrix type="saturate" values="0" /></filter>
    <radialGradient id="${p}-vig" cx="0.5" cy="0.5" r="0.75"><stop offset="0.5" stop-color="#000" stop-opacity="0" /><stop offset="1" stop-color="#000" stop-opacity="0.7" /></radialGradient>
  </defs>`;
  const cityStart = s.length;
  const glow = `filter="url(#${p}-glow)"`; const bloom = `filter="url(#${p}-bloom)"`;
  const spill = (c) => `url(#${p}-sp${{ [CYAN]: 'c', [RED]: 'r', [SODIUM]: 's', [VIOLET]: 'v' }[c] ?? 'w'})`;
  const flare = (x, y, c, k = 1) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(9 * k)}" fill="${spill(c)}" />${rect(x - 12 * k, y - 0.3, 24 * k, 0.6, c, `opacity="0.55" ${bloom}`)}<circle cx="${f(x)}" cy="${f(y)}" r="${f(1.1 * k)}" fill="#fff" /><circle cx="${f(x)}" cy="${f(y)}" r="${f(1.6 * k)}" fill="${c}" opacity="0.8" ${bloom} />`;
  const neonText = (x, y, text, c, size, extra = '') => `<text x="${f(x)}" y="${f(y)}" class="da-neon" fill="${c}" font-size="${size}" text-anchor="middle" ${glow} ${extra}>${text}</text>`;

  s += rect(0, 0, W, H, `url(#${p}-sky)`) + rect(0, 0, W, H, `url(#${p}-light)`);
  for (const [cx0, cy0, rx, ry] of [[120, 18, 220, 26], [420, 8, 260, 24], [640, 30, 200, 22], [300, 44, 180, 14]]) s += `<ellipse cx="${cx0}" cy="${cy0}" rx="${rx}" ry="${ry}" fill="#111b22" opacity="0.85" filter="url(#${p}-haze)" /><ellipse cx="${cx0 + 10}" cy="${cy0 + ry * 0.7}" rx="${rx * 0.8}" ry="${ry * 0.35}" fill="${pick(['#ff8a3d', LIGHT, '#ff8a3d'])}" opacity="0.16" filter="url(#${p}-haze)" />`;
  s += `<ellipse cx="430" cy="215" rx="420" ry="150" fill="#ff8a3d" opacity="0.32" filter="url(#${p}-haze)" /><ellipse cx="560" cy="170" rx="200" ry="90" fill="#ff3d5f" opacity="0.12" filter="url(#${p}-haze)" /><ellipse cx="150" cy="190" rx="200" ry="80" fill="${CYAN}" opacity="0.10" filter="url(#${p}-haze)" />`;
  s += `<ellipse cx="380" cy="40" rx="400" ry="18" fill="${FOG}" opacity="0.2" filter="url(#${p}-haze)" />`;

  // --- traffic lanes in the sky, and the cars on them -----------------------------------------
  for (const [y0, y1, c, o] of [[34, 58, '#f7efc8', 0.22], [52, 44, RED, 0.18], [78, 92, CYAN, 0.18]]) s += `<path d="M0 ${y0} Q360 ${(y0 + y1) / 2 - 18} 720 ${y1}" stroke="${c}" stroke-width="0.8" fill="none" opacity="${o}" ${bloom} />`;
  const car = (x, y, k, c) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-12 0L-7 -3.5L6 -3.5L12 -0.4L8 3L-9 3Z" fill="#1e2a33" /><path d="M-7 -3.5L6 -3.5L9 -1.2L-5 -1.2Z" fill="${lt('#1e2a33', 0.35)}" />${rect(-11, 2.4, 4, 0.8, RED, glow)}${rect(9.5, -0.8, 3, 0.8, c, glow)}</g>`;
  s += car(120, 46, 0.9, WHITE) + car(520, 36, 0.7, WHITE) + car(300, 72, 0.6, CYAN) + car(650, 84, 0.5, WHITE);

  // --- the high-rise skyline: two rows, varied crowns, glass grids, light strips ----------------
  const towers = (base, col, hmin, hmax, dens, gap, wmin, wmax) => {
    let o = ''; let x = -10;
    while (x < W) {
      const w = wmin + r() * (wmax - wmin); let h = hmin + r() * (hmax - hmin);
      if (gap && x + w / 2 > gap[0] && x + w / 2 < gap[1]) h *= 0.6;
      const y = base - h; const edge = lt(col, 0.35);
      o += rect(x, y, w, H - y, col) + rect(x, y, w * 0.35, H - y, dk(col, 0.25)) + rect(x + w - 1.4, y, 1.4, H - y, edge);
      const crown = r();
      if (crown < 0.22) o += rect(x + w * 0.15, y - 8, w * 0.7, 8, col) + rect(x + w * 0.3, y - 15, w * 0.4, 7, col) + rect(x + w * 0.7 - 1, y - 15, 1, 15, edge);
      else if (crown < 0.4) o += poly([[x, y], [x + w, y], [x + w, y - w * 0.45]], col) + `<path d="M${f(x)} ${f(y)}L${f(x + w)} ${f(y - w * 0.45)}" stroke="${LIGHT}" stroke-width="0.7" opacity="0.6" />`;
      else if (crown < 0.52) o += poly([[x + w / 2 - 2.5, y], [x + w / 2 + 2.5, y], [x + w / 2 + 0.4, y - 26], [x + w / 2 - 0.4, y - 26]], col) + flare(x + w / 2, y - 27, RED, 0.45);
      else if (crown < 0.7) o += rect(x + w * 0.1, y - 5, w * 0.3, 5, col) + rect(x + w * 0.55, y - 3, w * 0.3, 3, col) + rect(x + w * 0.7, y - 14, 0.8, 11, col) + `<circle cx="${f(x + w * 0.7 + 0.4)}" cy="${f(y - 14.5)}" r="0.8" fill="${RED}" opacity="0.8" />`;
      // glass: a faint curtain-wall grid and a cold sheen
      if (r() < 0.6) { let g = ''; for (let gy = y + 4; gy < base + 60; gy += 5) g += `M${f(x)} ${f(gy)}h${f(w)}`; for (let gx = x + 5; gx < x + w; gx += 6) g += `M${f(gx)} ${f(y)}V${base + 60}`; o += `<path d="${g}" stroke="${LIGHT}" stroke-width="0.3" opacity="0.12" />` + rect(x, y, w, base + 60 - y, `url(#${p}-glass)`); }
      const strips = r();
      if (strips < 0.3) o += rect(x + w * (0.3 + r() * 0.4), y + 6, 0.9, h * (0.4 + r() * 0.4), pick([CYAN, WHITE, VIOLET]), 'opacity="0.45"');
      else if (strips < 0.45) for (let k = 0; k < 3; k++) o += rect(x + 2, y + 10 + k * 22, w - 4, 0.8, pick([CYAN, WHITE]), 'opacity="0.3"');
      for (let wy = y + 5; wy < base + 70; wy += 5) for (let wx = x + 3; wx < x + w - 3; wx += 4) if (r() < dens) o += rect(wx, wy, 1.6, 1.6, pick([WHITE, CYAN, CYAN, SODIUM]), `opacity="${(0.2 + r() * 0.35).toFixed(2)}"`);
      x += w + 1 + r() * 7;
    }
    return o;
  };
  const HAZE = '#7a4a34'; // the city's own glow in the wet air: warm, low
  const layer = (base, depth, hmin, hmax, wmin, wmax, gap) => {
    // depth 0 = farthest: paler, closer to the haze, lower contrast; windows are single dots
    const col = mix('#070c10', HAZE, 0.34 - depth * 0.1);
    let o = ''; let x = -10;
    while (x < W) {
      const w = wmin + r() * (wmax - wmin); let h = hmin + r() * (hmax - hmin);
      if (gap && x + w / 2 > gap[0] && x + w / 2 < gap[1]) h *= 0.62;
      const y = base - h;
      o += rect(x, y, w, H - y, col) + rect(x, y, w * 0.33, H - y, mix(col, '#05090c', 0.25)) + rect(x + w - 1, y, 1, H - y, mix(col, LIGHT, 0.25));
      const crown = r();
      if (crown < 0.12) o += rect(x + w * 0.15, y - 7, w * 0.7, 7, col) + rect(x + w * 0.32, y - 13, w * 0.36, 6, col);
      else if (crown < 0.2) o += `<path d="M${f(x)} ${f(y)}A${f(w / 2)} ${f(w * 0.45)} 0 0 1 ${f(x + w)} ${f(y)}Z" fill="${col}" />`; // a dome
      else if (crown < 0.26) o += `<path d="M${f(x)} ${f(y)}Q${f(x + w / 2)} ${f(y - w * 0.9)} ${f(x + w)} ${f(y)}Z" fill="${col}" />`; // a pointed arch
      else if (crown < 0.3) o += poly([[x, y], [x + w * 0.2, y - w * 1.4], [x + w, y]], col); // a shard
      else if (crown < 0.36) o += poly([[x, y], [x + w, y], [x + w, y - w * 0.4]], col);
      else if (crown < 0.48) o += poly([[x + w / 2 - 2, y], [x + w / 2 + 2, y], [x + w / 2 + 0.3, y - 24], [x + w / 2 - 0.3, y - 24]], col) + (r() < 0.5 ? `<circle cx="${f(x + w / 2)}" cy="${f(y - 24.5)}" r="0.6" fill="${RED}" opacity="0.7" />` : '');
      else if (crown < 0.62) o += rect(x + w * 0.65, y - 12, 0.7, 12, col) ;
      // micro-windows: lots of tiny lights, a few whole floors lit, a few lit columns
      { // one grid per building: a pitch, a window size, a colour; whole runs of a floor lit, the odd lone light
        const px = pick(depth < 2 ? [2.4, 2.8] : [3, 3.4, 3.8]); const py = px * 1.3; const z = px * 0.42;
        const cols = Math.floor((w - 3) / px); const x0 = x + (w - cols * px) / 2 + (px - z) / 2;
        let lit = ''; let bright = '';
        for (let wy = y + 4; wy < base + 40; wy += py) {
          if (r() < 0.1) { // a short lit stretch of this floor
            const a0 = Math.floor(r() * cols); const len = 2 + Math.floor(r() * 3);
            for (let c = a0; c < Math.min(cols, a0 + len); c++) if (r() < 0.85) lit += `M${f(x0 + c * px)} ${f(wy)}h${f(z)}v${f(z)}h-${f(z)}Z`;
          } else for (let c = 0; c < cols; c++) if (r() < 0.07) lit += `M${f(x0 + c * px)} ${f(wy)}h${f(z)}v${f(z)}h-${f(z)}Z`;
          if (r() < 0.04) { const c = Math.floor(r() * cols); bright += `M${f(x0 + c * px)} ${f(wy)}h${f(z)}v${f(z)}h-${f(z)}Z`; }
        }
        const lc = pick(['#ffe2b8', '#e9f9ff', '#ffe2b8']);
        o += `<path d="${lit}" fill="${lc}" opacity="${(0.34 + depth * 0.08).toFixed(2)}" /><path d="${bright}" fill="#ffffff" opacity="0.75" />`;
      }
      if (r() < 0.12) o += rect(x + w * (0.2 + r() * 0.6), y + 4, 1, h * 0.7, pick([LIGHT, PINK, RED, WARM]), `opacity="0.5" ${bloom}`);
      if (r() < 0.08) { const bw = Math.min(w - 4, 14); const by = y + 10 + r() * h * 0.4; const bc = pick([PINK, WARM, LIGHT, RED]); o += rect(x + (w - bw) / 2, by, bw, 7, bc, `opacity="0.75" ${bloom}`) + rect(x + (w - bw) / 2 + 1, by + 2.5, bw * 0.5, 1.4, '#05090c', 'opacity="0.5"'); }
      x += w + 0.5 + r() * 4;
    }
    return o;
  };
  const fogBand = (y, h, op) => `<rect x="0" y="${y}" width="${W}" height="${h}" fill="#c06a3e" opacity="${op}" filter="url(#${p}-haze)" /><rect x="120" y="${y + h * 0.2}" width="440" height="${h * 0.6}" fill="#ff9a5a" opacity="${op * 0.6}" filter="url(#${p}-haze)" />`;
  s += layer(205, 0, 120, 180, 10, 24);
  s += fogBand(140, 80, 0.34);
  s += layer(222, 1, 130, 200, 14, 30);
  // Two corporate towers in the back rows: Morrow & Venn's brass-lit crown, Hang Yuen Systems' white mark.
  const backTower = (x, w, top, col) => rect(x, top, w, H - top, col) + rect(x, top, w * 0.33, H - top, mix(col, '#05090c', 0.25)) + rect(x + w - 1, top, 1, H - top, mix(col, LIGHT, 0.25)) + rect(x + w * 0.2, top - 6, w * 0.6, 6, col);
  { const x = 586; const w = 36; const top = 30; const col = mix('#070c10', HAZE, 0.22);
    s += backTower(x, w, top, col) + `<ellipse cx="${x + w / 2}" cy="${top + 9}" rx="28" ry="10" fill="${spill(WHITE)}" />` + `<path d="M${x + 5} ${top + 7}l2.6 -1.5l2.6 1.5v3l-2.6 1.5l-2.6 -1.5Z" fill="none" stroke="${WHITE}" stroke-width="0.7" ${glow} />`;
    s += `<text x="${x + w / 2 + 4}" y="${top + 10.6}" fill="${WHITE}" text-anchor="middle" font-size="4.6" letter-spacing="0.6" style="font-family: Rajdhani, 'Arial Narrow', sans-serif; font-weight: 700" ${glow}>HANG YUEN</text>`; }
  // Light pillars from two real crowns, straight up into the cloud.
  for (const [bx, top, c] of [[604, 24, '#e9f9ff'], [188, 52, '#ffd28a']]) s += `<rect x="${bx - 6}" y="0" width="12" height="${top}" fill="${c}" opacity="0.3" filter="url(#${p}-haze)" /><rect x="${bx - 0.5}" y="0" width="1" height="${top}" fill="${c}" opacity="0.75" ${bloom} /><ellipse cx="${bx}" cy="8" rx="26" ry="7" fill="${c}" opacity="0.16" filter="url(#${p}-haze)" /><circle cx="${bx}" cy="${top}" r="4" fill="${c}" opacity="0.35" filter="url(#${p}-soft)" />`;
  // Traffic in the distance: small cars on the lanes, tail-light streaks behind them.
  for (let k = 0; k < 16; k++) { const cx0 = r() * W; const cy0 = 26 + r() * 150; const dir = r() < 0.5 ? -1 : 1; const k2 = 0.25 + r() * 0.3; const c = pick([WHITE, WHITE, CYAN, SODIUM]);
    s += `<path d="M${f(cx0)} ${f(cy0)}h${f(-dir * (10 + r() * 22))}" stroke="${RED}" stroke-width="${f(0.5 * k2 + 0.2)}" opacity="0.35" />` + rect(cx0 - 3 * k2, cy0 - 0.8 * k2, 6 * k2, 1.6 * k2, '#1e2a33') + `<circle cx="${f(cx0 + dir * 3 * k2)}" cy="${f(cy0)}" r="${f(0.6 * k2 + 0.3)}" fill="${c}" ${glow} />`; }
  s += fogBand(165, 70, 0.26);
  s += layer(244, 2, 110, 200, 20, 44, [290, 450]);
  s += fogBand(200, 60, 0.18);
  { const x = 168; const w = 40; const top = 58; const col = mix('#070c10', HAZE, 0.22);
    s += backTower(x, w, top, col) + `<ellipse cx="${x + w / 2}" cy="${top + 10}" rx="30" ry="12" fill="${spill(SODIUM)}" />` + rect(x + 6, top + 4, w - 12, 12, '#0b0d10') + `<rect x="${x + 6.5}" y="${top + 4.5}" width="${w - 13}" height="11" fill="none" stroke="#e9c27a" stroke-width="0.5" ${glow} />`;
    s += `<text x="${x + w / 2}" y="${top + 12.4}" fill="#f3e6c8" text-anchor="middle" font-size="7" style="font-family: Georgia, 'Times New Roman', serif; font-weight: 700" ${glow}>M&amp;V</text>`; }
  s += layer(272, 3, 90, 180, 26, 60, [270, 470]);
  s += fogBand(240, 50, 0.12);
  // searchlights sweeping the cloud
  for (const [sx, a] of [[210, -14], [520, 18]]) s += `<path d="M${sx} 250L${sx + Math.tan(a * Math.PI / 180) * 250 - 14} 0L${sx + Math.tan(a * Math.PI / 180) * 250 + 14} 0Z" fill="#e9f9ff" opacity="0.09" filter="url(#${p}-haze)" />`;

  // --- the near towers: glass curtain walls, a cold lit edge ------------------------------------
  const GROUND = 300;
  // A tower of a given shape: block, setback, chamfer, slant, twin or round. Everything inside is clipped to the outline.
  let tid = 0;
  const outline = (x, w, top, shape) => {
    const G = GROUND; const P = (pts) => `M${pts.map(([a, b]) => `${f(a)} ${f(b)}`).join('L')}Z`;
    if (shape === 'setback') return P([[x, G], [x, top + 40], [x + w * 0.12, top + 40], [x + w * 0.12, top + 18], [x + w * 0.26, top + 18], [x + w * 0.26, top], [x + w * 0.74, top], [x + w * 0.74, top + 18], [x + w * 0.88, top + 18], [x + w * 0.88, top + 40], [x + w, top + 40], [x + w, G]]);
    if (shape === 'chamfer') return P([[x, G], [x, top], [x + w - 20, top], [x + w, top + 20], [x + w, G]]);
    if (shape === 'slant') return P([[x, G], [x, top + 30], [x + w, top], [x + w, G]]);
    if (shape === 'twin') { const sw = w * 0.42; return P([[x, G], [x, top + 16], [x + sw, top + 16], [x + sw, G]]) + P([[x + w - sw, G], [x + w - sw, top], [x + w, top], [x + w, G]]) + P([[x + sw, top + 60], [x + w - sw, top + 60], [x + w - sw, top + 68], [x + sw, top + 68]]) + P([[x + sw, top + 130], [x + w - sw, top + 130], [x + w - sw, top + 138], [x + sw, top + 138]]); }
    if (shape === 'shard') return P([[x, G], [x, top + 70], [x + w * 0.72, top], [x + w, top + 36], [x + w, G]]);
    if (shape === 'curve') return `M${x} ${G}V${f(top + 30)}Q${f(x + w * 0.1)} ${top} ${f(x + w * 0.62)} ${top}Q${f(x + w * 1.02)} ${f(top + 26)} ${f(x + w)} ${f(top + 90)}V${G}Z`;
    if (shape === 'taper') return P([[x, G], [x + w * 0.16, top], [x + w * 0.84, top], [x + w, G]]);
    if (shape === 'cantilever') return P([[x + w * 0.18, G], [x + w * 0.18, top + 46], [x, top + 46], [x, top], [x + w, top], [x + w, top + 46], [x + w * 0.82, top + 46], [x + w * 0.82, G]]);
    if (shape === 'cylinder') return `M${x} ${G}V${f(top + 8)}A${f(w / 2)} 8 0 0 1 ${f(x + w)} ${f(top + 8)}V${G}Z`;
    if (shape === 'round') return `M${x} ${G}V${f(top + 22)}Q${f(x)} ${top} ${f(x + 22)} ${top}H${f(x + w - 22)}Q${f(x + w)} ${top} ${f(x + w)} ${f(top + 22)}V${G}Z`;
    return P([[x, G], [x, top], [x + w, top], [x + w, G]]);
  };
  const tower = (x, w, top, c = '#0b1418', shape = 'block', { windows = true, dimmer = 1, roof = true } = {}) => {
    const d = outline(x, w, top, shape); const id = `${p}-t${tid++}`; const H0 = GROUND - top + 20;
    let o = `<clipPath id="${id}"><path d="${d}" /></clipPath><path d="${d}" fill="${c}" /><g clip-path="url(#${id})">`;
    o += rect(x, top - 20, w, H0, `url(#${p}-side)`); // the shadow side, fading across the face
    // floor slabs (dark), a mechanical floor every so often (a solid band with a faint lit strip), fine mullions
    let slabs = ''; let mech = ''; let mull = '';
    for (let gy = top + 6, n = 0; gy < GROUND; gy += 6, n++) { slabs += `M${x} ${f(gy)}h${w}`; if (n % 9 === 8) mech += rect(x, gy - 1, w, 4, mix(c, '#000', 0.35)) + rect(x, gy + 1.2, w, 0.5, LIGHT, `opacity="${0.25 * dimmer}"`); }
    for (let gx = x + 8; gx < x + w; gx += 8) mull += `M${gx} ${top - 20}V${GROUND}`;
    o += `<path d="${mull}" stroke="#000" stroke-width="0.5" opacity="0.18" /><path d="${slabs}" stroke="#000" stroke-width="0.7" opacity="0.26" />` + mech;
    if (windows) {
      const cells = []; for (let gy = top + 6; gy < GROUND - 6; gy += 6) for (let gx = x; gx < x + w - 8; gx += 8) cells.push([gx, gy]);
      const centres = Array.from({ length: 3 + Math.floor(r() * 3) }, () => [x + r() * w, top + r() * (GROUND - top)]);
      let on = ''; let dim = '';
      for (const [gx, gy] of cells) {
        const near = centres.some(([cx0, cy0]) => Math.abs(cx0 - gx) < w * 0.22 && Math.abs(cy0 - gy) < 26);
        if (r() < (near ? 0.45 : 0.04)) { const cell = `M${f(gx + 1.4)} ${f(gy + 1.2)}h5.2v3.6h-5.2Z`; if (r() < 0.6) on += cell; else dim += cell; }
      }
      o += `<path d="${dim}" fill="${LIGHT}" opacity="${0.24 * dimmer}" /><path d="${on}" fill="${LIGHT}" opacity="${0.58 * dimmer}" />`;
      for (let wy = top + 7; wy < GROUND - 4; wy += 6) if (r() < 0.03) { const wx = x + Math.floor(r() * (w / 8)) * 8; o += rect(wx + 1.4, wy + 0.2, 5.2, 3.6, SODIUM, `opacity="${0.75 * dimmer}"`); }
    }
    // glass: the sky's reflection at the top fading to a dark base, and one diagonal sheen across the face
    if (['curve', 'cylinder', 'round'].includes(shape)) o += rect(x, top - 20, w, H0, `url(#${p}-cyl)`);
    o += rect(x, top - 20, w, H0, `url(#${p}-shade)`) + `<path d="M${f(x + w * 0.55)} ${top - 20}L${f(x + w * 0.85)} ${top - 20}L${f(x + w * 0.35)} ${GROUND}L${f(x + w * 0.05)} ${GROUND}Z" fill="${LIGHT}" opacity="${0.035 * dimmer}" />`;
    // the top caught by the light: a thin line along the roofline only
    const topLine = { shard: `M${x} ${top + 70}L${x + w * 0.72} ${top}L${x + w} ${top + 36}`, curve: `M${x} ${top + 30}Q${x + w * 0.1} ${top} ${x + w * 0.62} ${top}Q${x + w * 1.02} ${top + 26} ${x + w} ${top + 90}`, taper: `M${x + w * 0.16} ${top}H${x + w * 0.84}`, cantilever: `M${x} ${top}H${x + w}M${x} ${top + 46}H${x + w * 0.18}M${x + w * 0.82} ${top + 46}H${x + w}`, cylinder: `M${x} ${top + 8}A${w / 2} 8 0 0 1 ${x + w} ${top + 8}`, setback: `M${x + w * 0.26} ${top}H${x + w * 0.74}M${x + w * 0.74} ${top + 18}H${x + w * 0.88}M${x + w * 0.88} ${top + 40}H${x + w}`, chamfer: `M${x} ${top}H${x + w - 20}L${x + w} ${top + 20}`, slant: `M${x} ${top + 30}L${x + w} ${top}`, twin: `M${x} ${top + 16}H${x + w * 0.42}M${x + w * 0.58} ${top}H${x + w}`, round: `M${x} ${top + 22}Q${x} ${top} ${x + 22} ${top}H${x + w - 22}Q${x + w} ${top} ${x + w} ${top + 22}` }[shape] ?? `M${x} ${top}H${x + w}`;
    o += rect(x + w - 12, top - 20, 12, H0, `url(#${p}-rim)`, `opacity="${dimmer}"`);
    o += `<path d="${topLine}" stroke="${LIGHT}" stroke-width="7" fill="none" opacity="${0.1 * dimmer}" filter="url(#${p}-soft)" /><path d="${topLine}" stroke="${lt(c, 0.6)}" stroke-width="0.5" fill="none" opacity="${0.35 * dimmer}" />` + '</g>';

    if (roof && ['block', 'setback', 'twin', 'cantilever', 'taper'].includes(shape)) { // rooftop plant: boxes, a mast with a dim warning light
      const rt = shape === 'setback' ? top : shape === 'twin' ? top : top; const rx = shape === 'setback' ? x + w * 0.3 : shape === 'twin' ? x + w * 0.62 : x + w * 0.12;
      o += rect(rx, rt - 4, 9, 4, c) + rect(rx + 8, rt - 4, 1, 4, lt(c, 0.4)) + rect(rx + 13, rt - 2.5, 6, 2.5, c) + rect(rx + 24, rt - 13, 0.7, 13, c) + `<circle cx="${rx + 24.35}" cy="${rt - 13.4}" r="0.6" fill="${RED}" opacity="0.6" />`;
    }
    return o;
  };

  // A middle row between the hazy city and the near towers: shaped, dimmer, softened by haze.
  for (const [x, w, top, shape] of [[206, 56, 140, 'cylinder'], [410, 54, 112, 'shard'], [556, 50, 100, 'curve'], [672, 48, 136, 'cantilever']]) s += tower(x, w, top, mix('#0f1c22', HAZE, 0.12), shape, { dimmer: 0.5 });
  s += `<rect x="0" y="100" width="${W}" height="200" fill="url(#${p}-fog)" opacity="0.55" />`;
  s += tower(24, 92, 78, '#0b1418', 'shard') + tower(150, 66, 116, '#0c1519', 'curve');
  // Veridian-Apex Central Tower: the tallest, a stepped crown, the logo glowing; its face carries circuit veins, no windows.
  const vx = 300; const vw = 128; const vt = 58;
  s += tower(vx, vw, vt, '#0a1317', 'block', { windows: false, roof: false });
  const vclip = `${p}-t${tid - 1}`;
  s += poly([[vx, vt], [vx + 28, vt - 18], [vx + vw - 28, vt - 18], [vx + vw, vt]], '#0a1317') + poly([[vx + vw - 28, vt - 18], [vx + vw, vt], [vx + vw - 6, vt], [vx + vw - 32, vt - 16]], lt('#0a1317', 0.6));
  s += rect(vx + vw / 2 - 0.6, vt - 36, 1.2, 18, '#0a1317') + flare(vx + vw / 2, vt - 37, RED, 0.6);
  s += `<path d="M${vx + 28} ${vt - 18}H${vx + vw - 28}" stroke="${LIGHT}" stroke-width="1" ${bloom} />`;
  const lx = vx + vw / 2; const ly = vt + 26;
  s += `<circle cx="${lx}" cy="${ly}" r="22" fill="${spill(CYAN)}" /><path d="M${lx - 13} ${ly - 8}L${lx} ${ly + 12}L${lx + 13} ${ly - 8}M${lx - 7} ${ly - 8}L${lx} ${ly + 4}L${lx + 7} ${ly - 8}" stroke="${LIGHT}" stroke-width="2" fill="none" ${bloom} />`;
  s += `<text x="${lx}" y="${ly + 26}" fill="${LIGHT}" text-anchor="middle" font-size="7" letter-spacing="1" style="font-family: Rajdhani, 'Arial Narrow', sans-serif; font-weight: 700" ${glow}>VERIDIAN-APEX</text>`;
  { let d = ''; let dots = ''; let pulse = '';
    for (let k = 0; k < 10; k++) {
      let px = vx + 6 + r() * (vw - 12); let py = GROUND - 4; d += `M${f(px)} ${f(py)}`;
      while (py > vt + 66) {
        const up = 8 + r() * 26; py -= up; d += `V${f(py)}`;
        if (r() < 0.25) { const bx = Math.min(vx + vw - 5, Math.max(vx + 5, px + (r() < 0.5 ? -1 : 1) * (5 + r() * 8))); const by = py - Math.abs(bx - px); d += `M${f(px)} ${f(py)}L${f(bx)} ${f(by)}M${f(px)} ${f(py)}`; dots += `<circle cx="${f(bx)}" cy="${f(by)}" r="1" fill="${LIGHT}" />`; }
        const side = (r() < 0.5 ? -1 : 1) * (4 + r() * 12); const nx = Math.min(vx + vw - 5, Math.max(vx + 5, px + side)); py -= Math.abs(nx - px); px = nx; d += `L${f(px)} ${f(py)}`;
        if (r() < 0.06) pulse += `<circle cx="${f(px)}" cy="${f(py)}" r="1.1" fill="#e9f9ff" opacity="0.8" ${glow} />`;
      }
      dots += `<circle cx="${f(px)}" cy="${f(py)}" r="1.3" fill="${LIGHT}" />`;
    }
    s += `<g clip-path="url(#${vclip})"><g opacity="0.42" ${glow}><path d="${d}" stroke="${LIGHT}" stroke-width="0.7" fill="none" />${dots}</g>${pulse}</g>`; }
  s += tower(470, 104, 62, '#0b1418', 'taper') + tower(598, 100, 96, '#0c1519', 'twin');
  // The Glass-Bridge Promenade: a lit glass tube between two towers, people walking it.
  s += `<ellipse cx="449" cy="130" rx="40" ry="16" fill="${spill(CYAN)}" />` + rect(428, 124, 42, 11, '#1a2a33') + rect(428, 124, 42, 11, LIGHT, 'opacity="0.2"') + rect(428, 134, 42, 1.2, LIGHT, `opacity="0.85" ${bloom}`) + rect(428, 124, 42, 0.8, LIGHT, 'opacity="0.5"');
  for (const px of [435, 446, 461]) s += `<circle cx="${px + 1}" cy="127.5" r="1.1" fill="#081014" />` + rect(px, 128.5, 2, 5, '#081014');
  s += rect(116, 170, 34, 8, '#1a2a33') + rect(116, 170, 34, 8, LIGHT, 'opacity="0.16"') + rect(116, 177, 34, 1, LIGHT, `opacity="0.7" ${bloom}`);
  // Venn House: an old stone front in the base of the right-hand tower, deep windows, brass plates, a warm clock.
  s += `<g transform="translate(640 ${GROUND}) scale(0.62) translate(-640 -${GROUND})">`;
  { const x = 612; const w = 56; const top = 280; const stone = '#3a3530';
    s += rect(x, top, w, GROUND - top, stone) + rect(x, top, w * 0.3, GROUND - top, dk(stone, 0.4)) + rect(x + w - 2, top, 2, GROUND - top, lt(stone, 0.4)) + rect(x - 1.5, top - 2.5, w + 3, 2.5, '#4a443c') + rect(x + w * 0.6, top - 2.5, w * 0.4 + 1.5, 2.5, lt('#4a443c', 0.35));
    for (const wx of [x + 5, x + 16, x + 36, x + 47]) s += rect(wx, top + 5, 5, 9, '#1b1510') + rect(wx + 1, top + 6, 3, 7, SODIUM, 'opacity="0.55"');
    s += rect(x + 24, top + 7, 8, 13, '#1b1510') + rect(x + 25, top + 8, 6, 12, SODIUM, 'opacity="0.35"') + `<circle cx="${x + 28}" cy="${top + 3.5}" r="2" fill="#e9e2cf" opacity="0.85" />`;
    s += rect(x + 19, top + 12, 3, 4, '#b8893a') + rect(x + 34, top + 12, 3, 4, '#b8893a'); }
  s += '</g>';
  // Air-filter vents on the towers' flanks, breathing.
  for (const [ax, ay] of [[110, 150], [228, 190], [576, 150]]) { s += rect(ax, ay, 14, 10, '#1a2129') + rect(ax + 12, ay, 2, 10, lt('#1a2129', 0.4)); for (let k = 0; k < 3; k++) s += rect(ax + 2, ay + 2 + k * 3, 10, 1.2, '#0b1016'); s += `<path d="M${ax + 7} ${ay} Q${ax + 2} ${ay - 12} ${ax + 9} ${ay - 22}" stroke="#c9d3e0" stroke-width="4" fill="none" opacity="0.06" />`; }
  // Holo signs on the towers: the clinic, a finance house's ticker.
  s += `<ellipse cx="520" cy="190" rx="50" ry="22" fill="${spill(CYAN)}" />` + rect(478, 182, 84, 14, '#0b1418') + `<rect x="478.5" y="182.5" width="83" height="13" fill="none" stroke="${LIGHT}" stroke-width="0.8" ${bloom} />` + `<text x="520" y="192" fill="${LIGHT}" text-anchor="middle" font-size="7" letter-spacing="0.8" style="font-family: Rajdhani, 'Arial Narrow', sans-serif; font-weight: 700" ${glow}>NEURAL CLINIC 1</text>`;


  // --- security drones over the plaza, one scanning a cone down onto the stone -----------------
  const drone = (dx, dy, scan) => `${scan ? `<path d="M${dx - 3} ${dy + 3}L${dx - 40} ${GROUND + 56}L${dx + 40} ${GROUND + 56}L${dx + 3} ${dy + 3}Z" fill="url(#${p}-cone)" />` : ''}<ellipse cx="${dx}" cy="${dy}" rx="8" ry="2.6" fill="#1d2a34" />${rect(dx - 13, dy - 2, 26, 1.2, '#2b3640')}<circle cx="${dx - 13}" cy="${dy - 1.4}" r="2.4" fill="${LIGHT}" opacity="0.3" /><circle cx="${dx + 13}" cy="${dy - 1.4}" r="2.4" fill="${LIGHT}" opacity="0.3" /><circle cx="${dx}" cy="${dy + 2}" r="1.2" fill="${RED}" ${bloom} />`;
  s += drone(262, 168, true) + drone(560, 120, false) + drone(140, 104, false);

  // --- the lobbies at the towers' feet: dim glass, a guard at the desk, turnstiles, a lift's light ------
  s += rect(0, GROUND, W, H - GROUND, '#081015');
  let front = '';
  for (const [x, w] of [[30, 80], [156, 52], [312, 104], [478, 90], [604, 0]]) {
    if (!w) continue;
    const top = GROUND - 15;
    front += rect(x, top, w, 15, '#0a1419') + rect(x, top, w, 15, LIGHT, 'opacity="0.08"') + rect(x, top, w, 0.8, LIGHT, `opacity="0.6" ${bloom}`);
    for (let gx = x + 7; gx < x + w; gx += 8) front += rect(gx, top, 0.6, 15, '#0e1a20');
    front += rect(x + w * 0.15, GROUND - 5, w * 0.22, 3.4, '#16232a') + rect(x + w * 0.15, GROUND - 5, w * 0.22, 0.6, lt('#16232a', 0.5)); // the desk
    front += `<circle cx="${f(x + w * 0.26)}" cy="${GROUND - 7.4}" r="1" fill="#05090b" />` + rect(x + w * 0.26 - 1.5, GROUND - 6.5, 3, 1.6, '#05090b'); // a guard behind it
    for (let k = 0; k < 3; k++) front += rect(x + w * 0.55 + k * 3.6, GROUND - 4.6, 0.8, 4.6, '#1c2a32') + rect(x + w * 0.55 + k * 3.6, GROUND - 4.6, 2.4, 0.5, '#5dff9b', 'opacity="0.6"'); // turnstiles
    front += rect(x + w - 9, top + 3, 5, 12, WHITE, 'opacity="0.12"') + rect(x + w - 9, top + 3, 5, 0.6, WHITE, 'opacity="0.5"'); // a lift standing open
    front += `<ellipse cx="${f(x + w / 2)}" cy="${GROUND}" rx="${f(w * 0.6)}" ry="7" fill="${spill(LIGHT)}" />`;
  }
  front = `<g transform="translate(0 ${GROUND}) scale(1 0.62) translate(0 -${GROUND})">${front}</g>`;
  s += front;
  // The Service Steps: a sheltered stair between two loading entrances, 
  { const x = 222; s += rect(x, 288, 30, 12, '#0e171c'); for (let k = 0; k < 5; k++) s += rect(x + k * 4, 288 + k * 2.4, 30 - k * 4, 1, lt('#0e171c', 0.3));
 }

  const cityEnd = s.length;
  s = s.slice(0, cityStart) + `<g id="${p}-city">` + s.slice(cityStart, cityEnd) + '</g>';
  // --- the plaza: clean stone, wet, the city mirrored in it; planters, one of yours -----------
  s += rect(0, 300, W, 6, '#121c22') + rect(0, 300, W, 0.8, lt('#121c22', 0.4)) + rect(0, 306, W, H - 306, '#071014');
  s += `<g mask="url(#${p}-mm)"><use href="#${p}-city" transform="translate(0 606) scale(1 -1)" filter="url(#${p}-soft)" opacity="0.85" /></g>`;
  for (const lx of [100, 290, 420, 560, 360]) s += rect(lx - 1.5, 307, 3, 40, lx === 360 ? LIGHT : '#ffd28a', `opacity="0.35" mask="url(#${p}-mm)" filter="url(#${p}-soft)"`);
  for (let k = 0; k < 18; k++) s += rect(0, 308 + k * 2.9 + r(), W, 0.4 + r() * 0.6, '#071014', `opacity="${(0.3 + r() * 0.3).toFixed(2)}"`);
  for (let gx = 0; gx < W + 80; gx += 40) s += `<path d="M${gx} 306L${gx - 60} ${H}" stroke="${LIGHT}" stroke-width="0.4" opacity="0.1" />`;
  for (const px of [40, 470]) s += rect(px, 320, 24, 3.5, '#1d2a34') + rect(px + 31, 320, 3, 5, lt('#1d2a34', 0.4)) + `<path d="M${px + 1} 320Q${px + 8} 311 ${px + 16} 319Q${px + 24} 310 ${px + 33} 320Z" fill="#1f4a3a" />`;
  // People, few at 3am: a suit waiting on a car, shift workers, a cleaner with a cart, and one of yours in the drone's light.
  const crowd = [];
  for (const [c, n] of [[60, 2], [120, 3], [230, 2], [372, 4], [470, 2], [540, 3], [620, 2], [690, 2]]) for (let k = 0; k < n; k++) crowd.push([c + (r() + r() + r() - 1.5) * 18, 303 + r() * 1.5, 0.11 + r() * 0.015, '#0a0c13']);
  for (const [c, n] of [[90, 2], [170, 3], [300, 2], [440, 3], [520, 2], [610, 3], [680, 1]]) for (let k = 0; k < n; k++) crowd.push([c + (r() + r() + r() - 1.5) * 14, 310 + r() * 10, 0.15 + r() * 0.025, '#040509']);
  crowd.sort((a, b) => a[1] - b[1]);
  for (const [x, y, k, body] of crowd) {
    const w = 0.85 + r() * 0.3;
    let g = `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k * w)} ${f(k)})" fill="${body}"><circle cx="0" cy="-46" r="6" />`;
    g += r() < 0.6 ? '<path d="M-8 -38H8L10 -14L6 0H2L0 -12L-2 0H-6L-10 -14Z" />' : '<path d="M-8 -38H8L12 -6L9 0H-9L-12 -6Z" />';
    if (r() < 0.35) g += '<rect x="7" y="-28" width="9" height="11" />'; // a briefcase or a takeaway bag
    if (r() < 0.25) { const u = pick([CYAN, WHITE, VIOLET]); g += `<path d="M4 -36V-62" stroke="${body}" stroke-width="1.6" /><path d="M-20 -60Q4 -84 28 -60Z" fill="#141c22" /><path d="M4 -80Q20 -76 28 -60H4Z" fill="${lt('#141c22', 0.35, u)}" /><path d="M-20 -60Q4 -84 28 -60" fill="none" stroke="${u}" stroke-width="1.8" opacity="0.9" />`; }
    s += `${g}</g>`;
    if (body === '#040509') s += rect(x + 4.4 * k, y - 21 * k, 0.7, 17 * k, LIGHT, 'opacity="0.45"') + `<ellipse cx="${f(x)}" cy="${f(y + 1)}" rx="${f(6 * k)}" ry="1.2" fill="#000" opacity="0.5" />`;
  }
  // A cleaner pushing a cart past the planters.
  s += `<g transform="translate(330 314) scale(0.16)" fill="#040509"><circle cx="0" cy="-46" r="6" /><path d="M-8 -38H8L10 -14L6 0H-6L-10 -14Z" /><rect x="12" y="-26" width="22" height="20" /><rect x="12" y="-28" width="22" height="2" fill="${lt('#040509', 0.5)}" /><circle cx="15" cy="-3" r="3" /><circle cx="31" cy="-3" r="3" /></g>`;
  // One of yours, hood up, rifle across the back, standing in the scanning drone's cone.
  s += `<g transform="translate(262 318) scale(0.19)"><ellipse cx="2" cy="1" rx="15" ry="2.6" fill="#05070a" opacity="0.6" />${poly([[-8, 0], [-6, -26], [-1, -26], [0, 0]], dk('#2a2622', 0.5))}${poly([[1, 0], [2, -26], [7, -26], [9, 0]], dk('#2a2622', 0.35))}${poly([[-12, -24], [-13, -50], [-8, -60], [8, -60], [13, -50], [12, -24]], '#2a2622')}${poly([[6, -60], [13, -50], [12, -24], [8, -24], [9, -50]], lt('#2a2622', 0.5))}<path d="M-7 -60Q-9 -74 0 -75Q9 -74 8 -60Z" fill="${dk('#2a2622', 0.15)}" /><path d="M3 -74Q9 -72 8 -60L5 -60Q7 -70 3 -74Z" fill="${lt('#2a2622', 0.6)}" /><path d="M-14 -34L16 -66" stroke="#2b3038" stroke-width="3" stroke-linecap="round" /></g>`;

  for (const lx of [100, 290, 420, 560]) s += `<ellipse cx="${lx}" cy="${304}" rx="34" ry="8" fill="#f2b544" opacity="0.18" filter="url(#${p}-soft)" />` + rect(lx - 0.3, 290, 0.6, 12, '#0a1014') + `<circle cx="${lx}" cy="290" r="0.9" fill="#ffe2b8" ${bloom} />`;
  s += poly([[0, 0], [16, 0], [22, H], [0, H]], '#030507') + poly([[W, 0], [W - 12, 0], [W - 16, H], [W, H]], '#030507');
  for (let k = 0; k < 9; k++) s += rect(4 + r() * 10, 20 + r() * 300, 2, 1.4, pick(['#ffe2b8', LIGHT, RED]), 'opacity="0.6"');
  // --- a light rain, the grade, grain and a vignette ---------------------------------------------
  let far = ''; let near = '';
  for (let i = 0; i < 160; i++) { const x = r() * (W + 30) - 20; const y = r() * H; const l = 4 + r() * 5; far += `M${f(x)} ${f(y)}l${f(l * 0.2)} ${f(l)}`; }
  for (let i = 0; i < 120; i++) { const x = r() * (W + 30) - 20; const y = r() * H; const l = 9 + r() * 8; near += `M${f(x)} ${f(y)}l${f(l * 0.2)} ${f(l)}`; }
  s += `<path d="${far}" stroke="#b9c4e6" stroke-width="0.4" opacity="0.1" /><path d="${near}" stroke="#c9d6f0" stroke-width="0.6" opacity="0.24" />`;
  s += rect(0, 0, W, H, '#ff8a3d', 'opacity="0.08" style="mix-blend-mode:soft-light"');
  s += rect(0, 0, W, H, '#000', `filter="url(#${p}-grain)" opacity="0.09" style="mix-blend-mode:overlay"`) + rect(0, 0, W, H, `url(#${p}-vig)`);
  cache = `<svg viewBox="0 0 ${W} ${H}" class="scene" role="img" aria-label="Glass Heights at 3am: glass towers of every shape under a warm haze, Veridian-Apex Central Tower with circuit veins up its face, Morrow &amp; Venn and Hang Yuen Systems lit on towers behind, a drone's light on the wet plaza, a few people far below, one of your runners among them" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
  return cache;
}
