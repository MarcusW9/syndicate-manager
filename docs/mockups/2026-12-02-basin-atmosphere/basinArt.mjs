// Mockup (2026-12-02): the Basin brought into line with Glass Heights' atmosphere pass (ui/heightsArt.js, ART.md "Scenes").
// Race night at Lantern Course, 720 x 360, floodlight amber against the cold glass of the Heights on the ridge above.
// Depth in rows: the ridge and its towers, then the bowl's cramped blocks in hazy rows rising to both edges (every
// balcony watching), then the Old Stand (left) and the Glass Galleries (right) framing the course, the field on the far
// straight as small rim-lit silhouettes, the wet infield mirroring the lights, and track level: terraces, stalls, the
// crowd, paper slips, one of yours at the rail. Seeded, pure strings, no DOM.
import { mix } from '../../../src/ui/art.js';
import { HORSE, TAIL, JOCKEY } from './horse.mjs';

const W = 720; const H = 360;
const SHADOW = '#1b2340';
const RED = '#ff3d5f'; const SODIUM = '#f2b544'; const CYAN = '#3de8d8'; const VIOLET = '#b48cff'; const WHITE = '#e9f9ff';
const PINK = '#ff5fae'; const LIGHT = '#ff9a3d'; const FLOOD = '#ffe6b8'; const HAZE = '#8a4a2a';

function seeded(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const f = (n) => n.toFixed(1);
const rect = (x, y, w, h, fill, extra = '') => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${fill}" ${extra}/>`;
const poly = (pts, fill, extra = '') => `<path d="M${pts.map(([x, y]) => `${f(x)} ${f(y)}`).join('L')}Z" fill="${fill}" ${extra}/>`;

let cache = null;
export function basinScene() {
  if (cache) return cache;
  const r = seeded(1891);
  const pick = (a) => a[Math.floor(r() * a.length)];
  const lt = (c, t = 0.4, l = LIGHT) => mix(c, l, t);
  const dk = (c, t = 0.42) => mix(c, SHADOW, t);
  const p = 'gba';
  const MASTS = [[96, 46], [300, 30], [486, 36], [664, 52]]; // floodlight masts: x, top of the lamp bank
  const FAR = 236; // the far straight's running line (the horses' hooves)
  const NEAR = 292; // the near rail; track level in front of it
  let s = `<defs>
    <linearGradient id="${p}-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#07060a" /><stop offset="0.6" stop-color="#1a0f0c" /><stop offset="1" stop-color="#0a0706" /></linearGradient>
    <radialGradient id="${p}-light" cx="0.95" cy="0.15" r="0.9"><stop offset="0" stop-color="${LIGHT}" stop-opacity="0.2" /><stop offset="0.6" stop-color="${LIGHT}" stop-opacity="0.04" /><stop offset="1" stop-color="${LIGHT}" stop-opacity="0" /></radialGradient>
    <linearGradient id="${p}-fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.75" /><stop offset="1" stop-color="#fff" stop-opacity="0" /></linearGradient>
    <mask id="${p}-mi" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect x="0" y="${FAR + 4}" width="${W}" height="${NEAR - FAR - 10}" fill="url(#${p}-fade)" /></mask>
    <mask id="${p}-mg" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect x="0" y="${NEAR + 14}" width="${W}" height="${H - NEAR - 14}" fill="url(#${p}-fade)" /></mask>
    <linearGradient id="${p}-cone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${FLOOD}" stop-opacity="0.26" /><stop offset="0.7" stop-color="${FLOOD}" stop-opacity="0.07" /><stop offset="1" stop-color="${FLOOD}" stop-opacity="0" /></linearGradient>
    <linearGradient id="${p}-side" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity="0.45" /><stop offset="0.45" stop-color="#000" stop-opacity="0.08" /><stop offset="1" stop-color="#000" stop-opacity="0" /></linearGradient>
    <linearGradient id="${p}-shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${LIGHT}" stop-opacity="0.08" /><stop offset="0.5" stop-color="#000" stop-opacity="0" /><stop offset="1" stop-color="#000" stop-opacity="0.4" /></linearGradient>
    <linearGradient id="${p}-turf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c3322" /><stop offset="1" stop-color="#0a140e" /></linearGradient>
    <linearGradient id="${p}-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${CYAN}" stop-opacity="0.35" /><stop offset="0.5" stop-color="${CYAN}" stop-opacity="0.12" /><stop offset="1" stop-color="${CYAN}" stop-opacity="0.25" /></linearGradient>
    ${[['c', CYAN], ['r', RED], ['s', SODIUM], ['v', VIOLET], ['w', WHITE], ['a', LIGHT], ['f', FLOOD], ['p', PINK]].map(([k, c]) => `<radialGradient id="${p}-sp${k}"><stop offset="0" stop-color="${c}" stop-opacity="0.32" /><stop offset="0.45" stop-color="${c}" stop-opacity="0.09" /><stop offset="1" stop-color="${c}" stop-opacity="0" /></radialGradient>`).join('')}
    <filter id="${p}-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.4" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
    <filter id="${p}-bloom" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur in="SourceGraphic" stdDeviation="1.1" result="a" /><feGaussianBlur in="SourceGraphic" stdDeviation="4.5" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="b" /><feMergeNode in="a" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
    <filter id="${p}-haze"><feGaussianBlur stdDeviation="8" /></filter>
    <filter id="${p}-soft"><feGaussianBlur stdDeviation="1.2" /></filter>
    <filter id="${p}-grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.3" numOctaves="2" seed="18" /><feColorMatrix type="saturate" values="0" /></filter>
    <radialGradient id="${p}-vig" cx="0.5" cy="0.5" r="0.75"><stop offset="0.5" stop-color="#000" stop-opacity="0" /><stop offset="1" stop-color="#000" stop-opacity="0.7" /></radialGradient>
  </defs>`;
  const glow = `filter="url(#${p}-glow)"`; const bloom = `filter="url(#${p}-bloom)"`; const haze = `filter="url(#${p}-haze)"`; const soft = `filter="url(#${p}-soft)"`;
  const spill = (c) => `url(#${p}-sp${{ [CYAN]: 'c', [RED]: 'r', [SODIUM]: 's', [VIOLET]: 'v', [LIGHT]: 'a', [FLOOD]: 'f', [PINK]: 'p' }[c] ?? 'w'})`;
  const neon = (x, y, text, c, size, extra = '') => `<text x="${f(x)}" y="${f(y)}" class="da-neon" fill="${mix(c, '#ffffff', 0.3)}" font-size="${size}" text-anchor="middle" ${glow} ${extra}>${text}</text>`;
  const stencil = (x, y, text, c, size, anchor = 'middle', extra = '') => `<text x="${f(x)}" y="${f(y)}" fill="${c}" text-anchor="${anchor}" font-size="${size}" letter-spacing="0.6" style="font-family: Rajdhani, 'Arial Narrow', sans-serif; font-weight: 700" ${extra}>${text}</text>`;

  // --- the sky: low cloud lit amber from below by the course, the bowl's own warm glow ----------------
  const skyStart = s.length;
  s += rect(0, 0, W, H, `url(#${p}-sky)`) + rect(0, 0, W, H, `url(#${p}-light)`);
  for (const [cx0, cy0, rx, ry] of [[110, 14, 220, 22], [400, 6, 260, 20], [640, 24, 190, 20], [280, 36, 160, 12]]) s += `<ellipse cx="${cx0}" cy="${cy0}" rx="${rx}" ry="${ry}" fill="#1c1210" opacity="0.9" ${haze} /><ellipse cx="${cx0 + 10}" cy="${cy0 + ry * 0.75}" rx="${rx * 0.8}" ry="${ry * 0.35}" fill="${LIGHT}" opacity="0.2" ${haze} />`;
  s += `<ellipse cx="360" cy="200" rx="440" ry="130" fill="${LIGHT}" opacity="0.3" ${haze} /><ellipse cx="380" cy="160" rx="260" ry="70" fill="#ffcf8a" opacity="0.12" ${haze} />`;

  // --- the ridge above: Glass Heights in cold cyan, far and pale, Veridian-Apex's mark ---------------
  { let o = ''; let x = 330;
    while (x < 700) { const w = 8 + r() * 16; const h = 50 + r() * 70 * (1 - Math.abs(x - 520) / 260); const y = 128 - h; const col = mix('#0c1418', HAZE, 0.3);
      o += rect(x, y, w, 140 - y, col) + rect(x + w - 0.8, y, 0.8, 140 - y, mix(col, CYAN, 0.35));
      if (r() < 0.3) o += poly([[x, y], [x + w, y], [x + w, y - w * 0.6]], col);
      for (let wy = y + 3; wy < 130; wy += 3.4) for (let wx = x + 1.5; wx < x + w - 1.5; wx += 2.6) if (r() < 0.08) o += rect(wx, wy, 1, 1, CYAN, 'opacity="0.4"');
      x += w + r() * 3; }
    s += o;
    const vx = 512; s += rect(vx, 34, 22, 110, mix('#0a1317', HAZE, 0.22)) + poly([[vx, 34], [vx + 5, 28], [vx + 17, 28], [vx + 22, 34]], mix('#0a1317', HAZE, 0.22)) + `<path d="M${vx + 6} 42L${vx + 11} 49L${vx + 16} 42" stroke="${CYAN}" stroke-width="1" fill="none" ${glow} />` + rect(vx + 10.6, 16, 0.8, 12, '#0a1317') + `<circle cx="${vx + 11}" cy="16" r="0.9" fill="${RED}" ${bloom} />`;
    s += `<ellipse cx="520" cy="80" rx="170" ry="50" fill="${CYAN}" opacity="0.06" ${haze} />`; }
  const fogBand = (y, h, op) => `<rect x="0" y="${y}" width="${W}" height="${h}" fill="#c0683a" opacity="${op}" ${haze} /><rect x="100" y="${y + h * 0.2}" width="520" height="${h * 0.6}" fill="#ffa25a" opacity="${op * 0.6}" ${haze} />`;
  s += fogBand(110, 50, 0.32);

  // --- the bowl: cramped residential blocks in rows, taller towards both edges, every balcony lit -------
  const bowl = (base, depth, hmin, span, wmin, wmax) => {
    const col = mix('#0b0a0c', HAZE, 0.36 - depth * 0.1); let o = ''; let x = -8;
    while (x < W) {
      const w = wmin + r() * (wmax - wmin); const edge = Math.min(1, Math.abs(x + w / 2 - 380) / 330); const h = hmin + Math.pow(edge, 1.4) * span * (0.75 + r() * 0.4);
      const y = base - h;
      o += rect(x, y, w, H - y, col) + rect(x, y, w * 0.33, H - y, mix(col, '#050405', 0.3)) + rect(x + w - 1, y, 1, H - y, mix(col, LIGHT, 0.3));
      const crown = r(); // water tanks, a lattice mast, a rooftop sign frame, a stepped top
      if (crown < 0.25) o += rect(x + w * 0.2, y - 4, 5, 4, col) + rect(x + w * 0.2 + 1, y - 5, 3, 1, col);
      else if (crown < 0.4) o += rect(x + w * 0.6, y - 14, 0.7, 14, col) + (r() < 0.6 ? `<circle cx="${f(x + w * 0.6 + 0.35)}" cy="${f(y - 14.3)}" r="0.6" fill="${RED}" opacity="0.7" />` : '');
      else if (crown < 0.5) o += rect(x + w * 0.1, y - 6, w * 0.8, 6, col);
      // windows on one grid per block: warm homes, the blue of a set with the race on, the odd strip-lit balcony
      const px = depth < 2 ? 2.6 : 3.4; const py = px * 1.25; const z = px * 0.5; const cols = Math.floor((w - 2) / px); const x0 = x + (w - cols * px) / 2 + (px - z) / 2;
      let warm = ''; let blue = ''; let balc = '';
      for (let wy = y + 3; wy < base + 30; wy += py) {
        if (r() < 0.07) balc += `M${f(x + 1)} ${f(wy + z + 0.4)}h${f(w - 2)}`;
        for (let c = 0; c < cols; c++) { const q = r(); if (q < 0.13) warm += `M${f(x0 + c * px)} ${f(wy)}h${f(z)}v${f(z)}h-${f(z)}Z`; else if (q < 0.165) blue += `M${f(x0 + c * px)} ${f(wy)}h${f(z)}v${f(z)}h-${f(z)}Z`; }
      }
      o += `<path d="${warm}" fill="#ffd9a0" opacity="${(0.3 + depth * 0.1).toFixed(2)}" /><path d="${blue}" fill="#8fd4ff" opacity="${(0.3 + depth * 0.1).toFixed(2)}" /><path d="${balc}" stroke="${pick([CYAN, PINK, '#ffd9a0'])}" stroke-width="0.5" opacity="0.4" />`;
      if (depth >= 1 && r() < 0.18) { // a vertical sign hung off the block
        const sc = pick([PINK, RED, CYAN, LIGHT, VIOLET]); const sy = y + 8 + r() * h * 0.3; const sx = x + (r() < 0.5 ? 1 : w - 5);
        o += `<ellipse cx="${f(sx + 2)}" cy="${f(sy + 10)}" rx="10" ry="16" fill="${spill(sc)}" />` + rect(sx, sy, 4, 20, '#0c0a0c') + rect(sx, sy, 4, 20, sc, `opacity="0.55" ${bloom}`) + rect(sx + 1.2, sy + 3, 1.6, 14, '#0c0a0c', 'opacity="0.55"');
      }
      x += w + 0.4 + r() * 2.5;
    }
    return o;
  };
  s += bowl(170, 0, 22, 120, 10, 22);
  s += fogBand(140, 60, 0.26);
  s += bowl(196, 1, 16, 140, 14, 26);
  s += fogBand(170, 50, 0.2);
  s += bowl(214, 2, 8, 140, 16, 32);
  s += fogBand(190, 40, 0.16);

  // --- the floodlight masts: lattice, a bank of lamps, a wide cone down through the rain -----------
  let cones = ''; let masts = '';
  for (const [fx, ft] of MASTS) {
    const reach = fx < 360 ? 1 : -1; const cx0 = fx + reach * 70;
    cones += `<path d="M${fx - 18} ${ft + 8}L${cx0 - 150} ${NEAR + 10}L${cx0 + 150} ${NEAR + 10}L${fx + 18} ${ft + 8}Z" fill="url(#${p}-cone)" />`;
    masts += `<path d="M${fx - 3} ${ft + 10}L${fx - 5} ${FAR - 6}M${fx + 3} ${ft + 10}L${fx + 5} ${FAR - 6}" stroke="#1d1714" stroke-width="1.3" />`;
    let lat = ''; for (let y = ft + 14; y < FAR - 10; y += 9) { const sp = 3 + (y - ft) * 0.011; lat += `M${f(fx - sp)} ${y}L${f(fx + sp)} ${y + 9}M${f(fx + sp)} ${y}L${f(fx - sp)} ${y + 9}`; }
    masts += `<path d="${lat}" stroke="#1d1714" stroke-width="0.5" />` + rect(fx - 0.4, ft + 10, 0.8, FAR - ft - 16, lt('#1d1714', 0.5), 'opacity="0.6"');
    masts += rect(fx - 17, ft - 3, 34, 13, '#14100e') + rect(fx - 17, ft - 3, 34, 1, lt('#14100e', 0.5));
    for (let row = 0; row < 2; row++) for (let k = 0; k < 5; k++) masts += rect(fx - 15.5 + k * 6.3, ft - 1.2 + row * 5.6, 5.2, 4.4, FLOOD, `opacity="0.95"`);
    masts += `<ellipse cx="${fx}" cy="${ft + 4}" rx="44" ry="26" fill="${spill(FLOOD)}" /><ellipse cx="${fx}" cy="${ft + 4}" rx="20" ry="9" fill="${FLOOD}" opacity="0.35" ${haze} />` + rect(fx - 30, ft + 3.6, 60, 0.7, FLOOD, `opacity="0.6" ${bloom}`);
  }
  s += cones + masts;

  // --- the far straight: the far rail, the field strung out under the lights, spray off the wet turf --
  s += rect(0, FAR - 18, W, 26, '#16241a') + rect(0, FAR - 18, W, 26, `url(#${p}-shade)`);
  s += rect(0, FAR - 17, W, 0.9, '#f2e8d2', 'opacity="0.55"');
  s += `<ellipse cx="380" cy="${FAR - 4}" rx="230" ry="9" fill="${FLOOD}" opacity="0.16" ${haze} />`; // the masts' light pooled on the far straight
  { let posts = ''; for (let px = 3; px < W; px += 11) posts += `M${px} ${FAR - 17}v4`; s += `<path d="${posts}" stroke="#f2e8d2" stroke-width="0.5" opacity="0.4" />`; }
  // A hoarding along the far side, the Association's name and a sponsor's, lit from the masts.
  s += rect(0, FAR - 13, W, 5, '#120e0c') + rect(0, FAR - 13, W, 0.6, lt('#120e0c', 0.5));
  for (const [hx, txt, c] of [[60, 'LANTERN BAY RACING ASSOCIATION', '#f2e8d2'], [250, '燈籠馬場 · 1891', LIGHT], [430, 'TOTE · WIN · PLACE · QUINELLA', '#f2e8d2'], [610, 'HANG YUEN SYSTEMS', WHITE]]) s += stencil(hx, FAR - 9.2, txt, c, 3.6, 'middle', 'opacity="0.55"');
  // the field: eight runners bunched round the leaders, small against the city, each with an amber rim and its silks
  const horse = (hx, hy, k, silk, cap, pose, coat) => {
    let o = `<ellipse cx="${f(hx + 18 * k)}" cy="${f(hy + 0.5)}" rx="${f(24 * k)}" ry="${f(1.6 * k)}" fill="#000" opacity="0.45" />`;
    o += `<path d="M${f(hx - 4 * k)} ${f(hy)}q${f(-10 * k)} ${f(-3 * k)} ${f(-22 * k)} ${f(-1 * k)}" stroke="#d8cbb0" stroke-width="${f(3 * k)}" fill="none" opacity="0.12" ${soft} />`; // spray off the hooves
    o += `<g transform="translate(${f(hx)} ${f(hy)}) scale(${k})"><path d="${TAIL}" fill="${coat}" /><path d="${HORSE[pose]}" fill="${lt(coat, 0.55)}" /><path d="${HORSE[pose]}" fill="${coat}" transform="translate(-0.9 0.7)" />`;
    o += `<path d="${JOCKEY.body}" fill="${silk}" /><path d="${JOCKEY.body}" fill="${LIGHT}" opacity="0.25" /><circle cx="${JOCKEY.cap[0]}" cy="${JOCKEY.cap[1]}" r="${JOCKEY.cap[2]}" fill="${cap}" /><path d="M24 -25L26.5 -19" stroke="${dk(silk, 0.5)}" stroke-width="1.6" stroke-linecap="round" /></g>`;
    return o;
  };
  // the rim light falls on the top and front of each horse: clip the stroke to the upper-right half of a unit box
  // two lanes: the outside lane a touch higher and smaller, drawn first
  const field = [[468, 0, '#d42a48', '#f2e8d2'], [440, 1, '#f2d541', '#1a1a1a'], [404, 0, CYAN, '#f2e8d2'], [380, 1, VIOLET, VIOLET], [340, 0, '#ffffff', RED], [318, 1, '#3b7a46', '#f2d541'], [276, 0, '#ff8a3d', '#1a1a1a'], [246, 1, '#2a5fd4', '#f2e8d2']];
  field.sort((a, b) => b[1] - a[1]);
  field.forEach(([hx, lane, silk, cap], i) => { s += horse(hx, FAR - 1 - lane * 4, 0.8 - lane * 0.06, silk, cap, i % 2 ? 'a' : 'b', pick(['#3a2418', '#22160f', '#4f3320', '#1a1210'])); });
  // camera drones pacing the leaders, each lens on the field in a faint cone, a red recording light
  const camDrone = (dx, dy, ax, sc = 1) => `<path d="M${f(dx)} ${f(dy + 2)}L${f(ax - 12)} ${FAR}L${f(ax + 12)} ${FAR}Z" fill="${FLOOD}" opacity="0.06" /><g transform="translate(${f(dx)} ${f(dy)}) scale(${sc})"><ellipse cx="-7" cy="-2" rx="5" ry="1" fill="#e8d8c0" opacity="0.18" /><ellipse cx="7" cy="-2" rx="5" ry="1" fill="#e8d8c0" opacity="0.18" />${rect(-7, -1, 14, 1.2, '#1d1714')}<path d="M-3.5 -1.5H3.5L4.4 1.8H-4.4Z" fill="#14100e" /><circle cx="-2.4" cy="0" r="0.7" fill="${RED}" ${bloom} /></g>`;
  s += camDrone(500, 196, 492, 1.1) + camDrone(420, 204, 424, 1) + camDrone(300, 200, 312, 0.9);

  // --- the infield: wet turf mirroring the masts and the board, the tote board on its legs --------------
  const infieldStart = s.length;
  s += rect(0, FAR + 2, W, NEAR - FAR - 2, `url(#${p}-turf)`);
  // the odds board in neon on the infield, the course's name over it, its legs in the wet
  const bx = 392; const by = 150; const bw = 150; const bh = 60;
  { let o = `<ellipse cx="${bx + bw / 2}" cy="${by + bh / 2}" rx="120" ry="60" fill="${spill(PINK)}" />` + rect(bx + 20, by + bh, 3, FAR - by - bh + 10, '#14100e') + rect(bx + bw - 23, by + bh, 3, FAR - by - bh + 10, '#14100e');
    o += rect(bx, by, bw, bh, '#0b0809') + `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="none" stroke="${PINK}" stroke-width="1.1" ${bloom} />` + `<rect x="${bx + 4}" y="${by + 4}" width="${bw - 8}" height="${bh - 8}" fill="none" stroke="${LIGHT}" stroke-width="0.7" opacity="0.8" ${glow} />`;
    o += stencil(bx + bw / 2, by + 14, 'RACE 7 · WIN', mix(PINK, '#ffffff', 0.35), 6.5, 'middle', glow);
    [['1', 'PEPPER', '5/2'], ['4', 'GOLD JUNK', '7/1'], ['7', 'LUCKY TAM', '9/1'], ['9', 'NIGHT FERRY', '14/1']].forEach(([n, name, odds], i) => { o += stencil(bx + 12, by + 25 + i * 8.6, `${n}  ${name}`, mix(LIGHT, '#ffffff', 0.3), 6.4, 'start', glow) + stencil(bx + bw - 12, by + 25 + i * 8.6, odds, mix(LIGHT, '#ffffff', 0.3), 6.4, 'end', glow); });
    o += neon(bx + bw / 2, by - 8, '燈籠馬場', PINK, 16);
    s += o; }
  const infieldEnd = s.length;
  // the reflection: the sky, ridge, bowl, masts, field and the board mirrored in the wet infield, blurred and fading
  s = s.slice(0, skyStart) + `<g id="${p}-up">` + s.slice(skyStart, infieldStart) + '</g>' + `<g id="${p}-board">` + s.slice(infieldStart, infieldEnd) + '</g>' + s.slice(infieldEnd);
  s += `<g mask="url(#${p}-mi)"><use href="#${p}-up" transform="translate(0 ${2 * FAR + 4}) scale(1 -1)" ${soft} opacity="0.5" /><use href="#${p}-board" transform="translate(0 ${2 * (FAR + 10)}) scale(1 -1)" ${soft} opacity="0.35" /></g>`;
  for (const [fx] of MASTS) s += rect(fx - 2, FAR + 6, 4, 40, FLOOD, `opacity="0.25" mask="url(#${p}-mi)" ${soft}`);
  for (let k = 0; k < 12; k++) s += rect(0, FAR + 6 + k * 4.4 + r() * 2, W, 0.5 + r() * 0.6, '#0a140e', `opacity="${(0.35 + r() * 0.3).toFixed(2)}"`);
  // the near straight and the white near rail
  s += rect(0, NEAR - 14, W, 14, '#1a2a1e') + rect(0, NEAR - 14, W, 14, `url(#${p}-shade)`) + rect(0, NEAR - 4, W, 2.2, '#f2e8d2') + rect(0, NEAR - 4, W, 0.6, '#ffffff', 'opacity="0.6"');
  { let posts = ''; for (let px = 4; px < W; px += 18) posts += rect(px, NEAR - 4, 1.4, 10, '#d8ceb6'); s += posts; }

  // --- the Old Stand (left): 1891 concrete and iron, families in their boxes, pennants on the roof -----
  { const P = (pts, c, e = '') => poly(pts, c, e);
    // it recedes from the near left corner towards the middle: a roof line falling, tiers of seats beneath
    const roof = [[-6, 120], [232, 196]]; const front = [[-6, 300], [232, 238]];
    const ty = (x, a, b) => a[1] + (b[1] - a[1]) * ((x - a[0]) / (b[0] - a[0]));
    s += P([[-6, 128], [232, 200], [232, 240], [-6, 304]], '#1a1412');
    // rows of seated heads in perspective, a warm lamp under the roof every bay
    let heads = ''; let lit = '';
    for (let row = 0; row < 9; row++) {
      const t = row / 9;
      for (let x = -4; x < 228; x += 3.2 + (x / 230) * -1.4 + 0.6) {
        const y0 = ty(x, [-6, 140], [232, 204]); const y1 = ty(x, [-6, 296], [232, 236]); const y = y0 + (y1 - y0) * t + 3; const k = 1.6 - x / 300;
        if (r() < 0.86) heads += `<circle cx="${f(x + (row % 2) * 1.4)}" cy="${f(y)}" r="${f(k)}" fill="${pick(['#3a2a24', '#2a2026', '#463026', '#1f1a1c'])}" />`;
        if (r() < 0.012) lit += `<circle cx="${f(x)}" cy="${f(y - k * 0.6)}" r="${f(k * 0.55)}" fill="${pick([LIGHT, '#ffd9a0', CYAN])}" opacity="0.8" />`; // a phone, a programme under a lamp
      }
      s += `<path d="M-6 ${f(140 + (296 - 140) * t + 1)}L232 ${f(204 + (236 - 204) * t + 1)}" stroke="#2a201c" stroke-width="0.8" opacity="0.8" />`;
    }
    s += heads + lit;
    // the lamps under the roof, warm pools over the boxes
    for (let x = 18; x < 230; x += 38) { const y = ty(x, roof[0], roof[1]) + 10; s += `<ellipse cx="${x}" cy="${f(y + 10)}" rx="${f(22 - x / 20)}" ry="${f(14 - x / 30)}" fill="${spill(SODIUM)}" />` + `<circle cx="${x}" cy="${f(y)}" r="1.2" fill="#ffe2b8" ${bloom} />`; }
    // the iron roof, its edge catching the masts, slim columns, pennants above
    s += P([[-6, 100], [236, 186], [236, 194], [-6, 116]], '#2a221e') + P([[-6, 100], [236, 186], [236, 188.5], [-6, 104]], lt('#2a221e', 0.55));
    for (const cx0 of [30, 92, 150, 202]) { const y = ty(cx0, [-6, 112], [236, 193]); const yb = ty(cx0, [-6, 300], [236, 240]); s += rect(cx0, y, 2.6 - cx0 / 150, yb - y, '#2a221e') + rect(cx0 + 1.4 - cx0 / 300, y, 0.7, yb - y, lt('#2a221e', 0.5)); }
    for (const [i, px] of [40, 96, 152, 204].entries()) { const y = ty(px, [-6, 100], [236, 186]); const k = 1.3 - px / 400; s += `<path d="M${px} ${f(y)}V${f(y - 14 * k)}" stroke="#4a4038" stroke-width="0.7" />` + poly([[px, y - 14 * k], [px + 11 * k, y - 11 * k], [px, y - 8 * k]], ['#d42a48', '#f2d541', CYAN, VIOLET][i]); }
    s += stencil(70, 147, 'THE OLD STAND · 1891', '#e9e2cf', 6, 'middle', 'opacity="0.55" transform="rotate(18 70 147)"');
    // the stand's front wall and the gap to the course
    s += P([[-6, 300], [232, 238], [232, 244], [-6, 308]], '#120e0c') + P([[-6, 300], [232, 238], [232, 239], [-6, 301.5]], lt('#120e0c', 0.5)); }

  // --- the Glass Galleries (right): corporate boxes in cold glass, the private bridge up to the Heights ---
  { const gx = 540; const top = 150; const bot = 232;
    s += `<ellipse cx="630" cy="190" rx="110" ry="50" fill="${spill(CYAN)}" />`;
    s += poly([[gx, top + 18], [W + 6, top - 12], [W + 6, bot + 40], [gx, bot]], '#0d1418'); // the block's dark face
    for (const [tier, h] of [[0, 20], [1, 22], [2, 24]]) { // three glazed tiers, each a strip of lit glass with people at the window
      const y0 = top + 22 + tier * 24; const k0 = (x) => (x - gx) / (W - gx);
      const a = [gx + 4, y0]; const b = [W + 6, y0 - 30 + tier * 8]; const hb = h + 10;
      s += poly([a, b, [b[0], b[1] + hb], [a[0], a[1] + h]], `url(#${p}-glass)`) + poly([a, b, [b[0], b[1] + 1], [a[0], a[1] + 0.6]], CYAN, `opacity="0.7" ${bloom}`);
      for (let x = gx + 8; x < W; x += 5 + k0(x) * 4) { if (r() < 0.55) { const t = (x - a[0]) / (b[0] - a[0]); const y = a[1] + (b[1] - a[1]) * t + (h + (hb - h) * t) * 0.62; const k = 0.06 + t * 0.06; s += `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})" fill="#071014"><circle cx="0" cy="-46" r="6" /><path d="M-8 -38H8L9 -6H-9Z" /></g>`; if (r() < 0.2) s += rect(x + 0.6, y - 3.2 - t * 2, 0.5, 1.6, '#ffe2b8', 'opacity="0.8"'); } }
      for (let x = gx + 12; x < W; x += 14) { const t = (x - a[0]) / (b[0] - a[0]); s += `<path d="M${f(x)} ${f(a[1] + (b[1] - a[1]) * t)}v${f(h + (hb - h) * t)}" stroke="#0d1418" stroke-width="0.6" opacity="0.7" />`; }
    }
    s += stencil(612, 160, 'GLASS GALLERIES', WHITE, 5.5, 'middle', `opacity="0.75" transform="rotate(-10 612 160)" ${glow}`);
    // the private elevated entrance: a lit tube climbing out of frame towards the ridge
    s += poly([[600, 146], [W + 6, 92], [W + 6, 102], [600, 154]], '#13202a') + poly([[600, 146], [W + 6, 92], [W + 6, 102], [600, 154]], CYAN, 'opacity="0.16"') + `<path d="M600 154L${W + 6} 102" stroke="${CYAN}" stroke-width="0.9" ${bloom} />`;
    for (const [tx, ty0] of [[640, 133], [676, 116]]) s += `<circle cx="${tx}" cy="${ty0}" r="1" fill="#071014" />` + rect(tx - 0.8, ty0 + 0.8, 1.6, 3.6, '#071014');
    s += rect(gx, bot - 2, W - gx + 6, 4, '#0a0f12') + rect(gx, bot - 2, W - gx + 6, 0.6, CYAN, 'opacity="0.5"'); }

  // --- track level: the crowd at the rail, a stall's steam, paper everywhere, one of yours --------------
  const GROUND = NEAR + 14;
  // A person seen from behind, backlit by the masts: a lit copy, then the dark body nudged down-left, so the light
  // stays on the crown and the right shoulder. pose: 0 standing, 1 an arm up with a ticket, 2 under an umbrella.
  const fig = (x, y, k, pose = 0, body = '#070607', rim = LIGHT, ro = 0.75) => {
    let sh = '<circle cx="0" cy="-49" r="6.6" /><path d="M-11 -36Q-11 -41 -5 -41H5Q11 -41 11 -36L13 0H-13Z" />';
    if (pose === 1) sh += '<path d="M7 -39L15 -66Q17 -70 20 -67L13 -37Z" />';
    let o = `<g transform="translate(${f(x)} ${f(y)}) scale(${f(k)})"><g fill="${rim}" opacity="${ro}">${sh}</g><g fill="${body}" transform="translate(-1.8 1.6)">${sh}</g>`;
    if (pose === 1) o += '<rect x="14" y="-76" width="9" height="6" fill="#f2e8d2" transform="rotate(-18 18 -73)" />';
    if (pose === 2) { const u = pick([CYAN, PINK, '#f2e8d2', VIOLET]); o += `<path d="M2 -42V-66" stroke="${body}" stroke-width="2" /><path d="M-26 -64Q2 -92 30 -64Z" fill="#0d0b0d" /><path d="M-26 -64Q2 -92 30 -64" fill="none" stroke="${u}" stroke-width="2" opacity="0.85" ${glow} />`; }
    return o + '</g>';
  };
  const railStart = s.length;
  // the row at the rail: packed, leaning on it, some arms up; heads against the lit course
  { const row = []; for (let x = -6; x < W + 6; x += 6 + r() * 5) row.push([x + r() * 2, NEAR + 20 + r() * 3, 0.25 + r() * 0.04]);
    row.sort((m, n) => m[1] - n[1]);
    for (const [x, y, k] of row) { const q = r(); s += fig(x, y, k, q < 0.16 ? 1 : q < 0.24 ? 2 : 0, pick(['#0a0809', '#0c0a0a', '#08080b'])); } }
  const railEnd = s.length;
  // the wet apron: the lights and the rail crowd mirrored, streaks under the masts
  s += rect(0, GROUND + 8, W, H - GROUND - 8, '#0b090a');
  s = s.slice(0, railStart) + `<g id="${p}-rail">` + s.slice(railStart, railEnd) + '</g>' + s.slice(railEnd);
  s += `<g mask="url(#${p}-mg)"><use href="#${p}-rail" transform="translate(0 ${2 * (GROUND + 8)}) scale(1 -1)" ${soft} opacity="0.45" /></g>`;
  for (const [fx] of MASTS) s += rect(fx - 3, GROUND + 9, 6, 44, FLOOD, `opacity="0.18" mask="url(#${p}-mg)" ${soft}`);
  for (let k = 0; k < 12; k++) s += rect(0, GROUND + 10 + k * 3.6 + r(), W, 0.4 + r() * 0.6, '#0b090a', `opacity="${(0.3 + r() * 0.3).toFixed(2)}"`);
  // a dai pai dong at the left edge: a red-striped awning, a lamp, steam into the light, punters on stools with the form
  { const x = 16; const y = H - 18;
    s += `<ellipse cx="${x + 46}" cy="${y - 18}" rx="70" ry="30" fill="${spill(SODIUM)}" />`;
    s += poly([[x - 4, y - 46], [x + 96, y - 52], [x + 100, y - 42], [x - 4, y - 36]], '#2e1814');
    for (let k = 0; k < 6; k++) s += poly([[x - 4 + k * 17, y - 46 - k * 1], [x + 4 + k * 17, y - 46.5 - k * 1], [x + 6 + k * 17, y - 36.5 - k], [x - 2 + k * 17, y - 36 - k]], RED, 'opacity="0.45"');
    s += neon(x + 46, y - 54, '大排檔', RED, 8);
    s += rect(x + 2, y - 36, 1.2, 36, '#1d1512') + rect(x + 90, y - 41, 1.2, 41, '#1d1512') + rect(x + 6, y - 14, 80, 4, '#2a1e18') + rect(x + 6, y - 14, 80, 0.8, lt('#2a1e18', 0.6, SODIUM));
    for (const lx of [x + 30, x + 64]) s += rect(lx, y - 38, 0.6, 6, '#1d1512') + `<circle cx="${lx + 0.3}" cy="${y - 31}" r="1.8" fill="#ffe2b8" ${bloom} />`;
    s += rect(x + 50, y - 20, 12, 6, '#3a3430') + `<path d="M${x + 56} ${y - 20}Q${x + 50} ${y - 34} ${x + 60} ${y - 48}Q${x + 68} ${y - 62} ${x + 58} ${y - 78}" stroke="#f0e0c8" stroke-width="8" fill="none" opacity="0.09" ${soft} />`;
    for (const [px, k] of [[x + 14, 0.3], [x + 36, 0.32], [x + 76, 0.3]]) s += fig(px, y - 4, k, 0, '#060506', SODIUM, 0.55);
    s += rect(x + 18, y - 19, 7, 1.6, '#f2e8d2', 'opacity="0.75" transform="rotate(-8 21 ' + (y - 18) + ')"'); }
  // paper slips: drifting through the light, and lying on the wet concrete
  for (let i = 0; i < 46; i++) { const tx = r() * W; const ty = 150 + r() * 200; const k = ty > GROUND ? 1.5 : 0.8; s += `<rect x="${f(tx)}" y="${f(ty)}" width="${f(3 * k)}" height="${f(2 * k)}" fill="#f2e8d2" opacity="${(0.3 + r() * 0.45).toFixed(2)}" transform="rotate(${Math.round(r() * 90 - 45)} ${f(tx)} ${f(ty)})" />`; }
  // a cleaning drone already at work on the slips
  s += `<ellipse cx="200" cy="${H - 22}" rx="22" ry="3.4" fill="#5dff9b" opacity="0.1" ${soft} /><g transform="translate(200 ${H - 24})"><ellipse cx="0" cy="3" rx="11" ry="2" fill="#000" opacity="0.5" /><path d="M-9 2Q-9 -5 0 -5Q9 -5 9 2Z" fill="#1d1714" /><path d="M2 -5Q9 -5 9 2H5Q5 -3 2 -5Z" fill="${lt('#1d1714', 0.5)}" /><circle cx="-4" cy="-1" r="0.8" fill="#5dff9b" ${bloom} /></g>`;
  // the front row: a few big shapes close to us, gaps between them showing the wet ground
  for (const [x, k, pose] of [[150, 0.62, 0], [262, 0.7, 1], [318, 0.6, 2], [404, 0.66, 0], [626, 0.68, 1], [690, 0.62, 0]]) s += fig(x, H + 2, k, pose, '#040304', LIGHT, 0.65);
  // one of yours, hood up, rifle across the back, the only one facing away from the race
  s += `<g transform="translate(520 ${H - 4}) scale(0.62)"><ellipse cx="2" cy="1" rx="15" ry="2.6" fill="#000" opacity="0.6" />${poly([[-8, 0], [-6, -26], [-1, -26], [0, 0]], dk('#2a2622', 0.5))}${poly([[1, 0], [2, -26], [7, -26], [9, 0]], dk('#2a2622', 0.35))}${poly([[-12, -24], [-13, -50], [-8, -60], [8, -60], [13, -50], [12, -24]], '#2a2622')}${poly([[6, -60], [13, -50], [12, -24], [8, -24], [9, -50]], lt('#2a2622', 0.5))}<path d="M-7 -60Q-9 -74 0 -75Q9 -74 8 -60Z" fill="${dk('#2a2622', 0.15)}" /><path d="M3 -74Q9 -72 8 -60L5 -60Q7 -70 3 -74Z" fill="${lt('#2a2622', 0.6)}" /><path d="M-14 -34L16 -66" stroke="#2b3038" stroke-width="3" stroke-linecap="round" /><path d="M-4 -66Q0 -64 4 -66" stroke="${CYAN}" stroke-width="0.8" opacity="0.8" /></g>`;

  // --- rain through the floodlights, the grade, grain and a vignette ------------------------------------
  let far = ''; let near = ''; let lit = '';
  for (let i = 0; i < 160; i++) { const x = r() * (W + 30) - 20; const y = r() * H; const l = 4 + r() * 5; far += `M${f(x)} ${f(y)}l${f(l * 0.2)} ${f(l)}`; }
  for (let i = 0; i < 110; i++) { const x = r() * (W + 30) - 20; const y = r() * H; const l = 9 + r() * 8; near += `M${f(x)} ${f(y)}l${f(l * 0.2)} ${f(l)}`; }
  for (const [fx, ft] of MASTS) for (let i = 0; i < 40; i++) { const d = r(); const y = ft + 16 + d * 150; const x = fx + (r() - 0.5) * (30 + d * 200) + (fx < 360 ? 1 : -1) * d * 50; lit += `M${f(x)} ${f(y)}l1.4 7`; } // the rain shows where the light is
  s += `<path d="${far}" stroke="#e8d0b0" stroke-width="0.4" opacity="0.1" /><path d="${near}" stroke="#f0dcc0" stroke-width="0.6" opacity="0.2" /><path d="${lit}" stroke="${FLOOD}" stroke-width="0.6" opacity="0.4" />`;
  s += poly([[0, 0], [12, 0], [16, H], [0, H]], '#040304') + poly([[W, 0], [W - 10, 0], [W - 14, H], [W, H]], '#040304');
  s += rect(0, 0, W, H, LIGHT, 'opacity="0.08" style="mix-blend-mode:soft-light"');
  s += rect(0, 0, W, H, '#000', `filter="url(#${p}-grain)" opacity="0.09" style="mix-blend-mode:overlay"`) + rect(0, 0, W, H, `url(#${p}-vig)`);
  cache = `<svg viewBox="0 0 ${W} ${H}" class="scene" role="img" aria-label="The Basin on race night: Lantern Course under amber floodlights in the rain, the field on the far straight, the Old Stand packed on the left, the Glass Galleries in cold glass on the right with Glass Heights on the ridge above, the bowl's blocks lit all round, the crowd at the rail, one of them yours" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
  return cache;
}
