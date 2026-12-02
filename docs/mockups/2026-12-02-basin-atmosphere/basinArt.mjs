// Mockup (2026-12-02): the Basin brought into line with Glass Heights' atmosphere pass (ui/heightsArt.js, ART.md "Scenes").
// Race night at Lantern Course, 720 x 360, floodlight amber against the cold glass of the Heights on the ridge above.
// Depth in rows: the ridge and its towers, then the bowl's cramped blocks in hazy rows rising to both edges (every
// balcony watching), neon on the nearest blocks, the Old Stand and the odds board across the course, the wet infield, then the field on the near straight
// heading for the winning post (rim-lit silhouettes, spray off the going, mirrored in the wet), and the crowd low through the
// middle and packed up both flanks, one of yours among them. Seeded, pure strings, no DOM.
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
  const MASTS = [[80, 46], [272, 30], [462, 36], [682, 50]]; // floodlight masts: x, top of the lamp bank
  const FAR = 232; // the far rail, in front of the Old Stand and the betting hall
  const INNER = 262; // the inside rail of the near straight
  const NEAR = 334; // the near rail, on our side
  const LANE = [298, 314]; // the field's two lanes on the near straight (hooves)
  let s = `<defs>
    <linearGradient id="${p}-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#07060a" /><stop offset="0.6" stop-color="#1a0f0c" /><stop offset="1" stop-color="#0a0706" /></linearGradient>
    <radialGradient id="${p}-light" cx="0.95" cy="0.15" r="0.9"><stop offset="0" stop-color="${LIGHT}" stop-opacity="0.2" /><stop offset="0.6" stop-color="${LIGHT}" stop-opacity="0.04" /><stop offset="1" stop-color="${LIGHT}" stop-opacity="0" /></radialGradient>
    <linearGradient id="${p}-fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.75" /><stop offset="1" stop-color="#fff" stop-opacity="0" /></linearGradient>
    <mask id="${p}-mi" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect x="0" y="${FAR + 2}" width="${W}" height="${INNER - FAR - 8}" fill="url(#${p}-fade)" /></mask>
    <mask id="${p}-mt" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect x="0" y="${INNER + 2}" width="${W}" height="${NEAR - INNER - 4}" fill="url(#${p}-fade)" /></mask>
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

  // --- neon on the bowl's nearest blocks: the trades round the course, in the rain ---------------------
  for (const [x, y, txt, c] of [[34, 118, '當舖', PINK], [150, 132, '馬經', CYAN], [212, 104, '茶餐廳', RED], [404, 150, '麻雀', VIOLET], [662, 112, '按摩', PINK], [700, 150, '投注', CYAN]]) {
    const n = [...txt].length; const sh = n * 10 + 6;
    s += `<ellipse cx="${x + 5}" cy="${f(y + sh / 2)}" rx="16" ry="${f(sh * 0.7)}" fill="${spill(c)}" />` + rect(x, y, 10, sh, '#0c0a0c') + `<rect x="${x + 0.5}" y="${y + 0.5}" width="9" height="${sh - 1}" fill="none" stroke="${c}" stroke-width="0.8" ${bloom} />`;
    [...txt].forEach((ch, i) => { s += neon(x + 5, y + 11 + i * 10, ch, c, 8.5); });
    s += rect(x + 10, y + 3, 4, 0.8, '#1a1416') + rect(x + 10, y + sh - 4, 4, 0.8, '#1a1416');
  }

  // --- the floodlight masts: lattice, a bank of lamps, a wide cone down through the rain -----------
  let cones = ''; let masts = '';
  for (const [fx, ft] of MASTS) {
    const reach = fx < 360 ? 1 : -1; const cx0 = fx + reach * 70;
    cones += `<path d="M${fx - 18} ${ft + 8}L${cx0 - 160} ${NEAR}L${cx0 + 160} ${NEAR}L${fx + 18} ${ft + 8}Z" fill="url(#${p}-cone)" />`;
    masts += `<path d="M${fx - 3} ${ft + 10}L${fx - 5} ${FAR - 6}M${fx + 3} ${ft + 10}L${fx + 5} ${FAR - 6}" stroke="#1d1714" stroke-width="1.3" />`;
    let lat = ''; for (let y = ft + 14; y < FAR - 10; y += 9) { const sp = 3 + (y - ft) * 0.011; lat += `M${f(fx - sp)} ${y}L${f(fx + sp)} ${y + 9}M${f(fx + sp)} ${y}L${f(fx - sp)} ${y + 9}`; }
    masts += `<path d="${lat}" stroke="#1d1714" stroke-width="0.5" />` + rect(fx - 0.4, ft + 10, 0.8, FAR - ft - 16, lt('#1d1714', 0.5), 'opacity="0.6"');
    masts += rect(fx - 17, ft - 3, 34, 13, '#14100e') + rect(fx - 17, ft - 3, 34, 1, lt('#14100e', 0.5));
    for (let row = 0; row < 2; row++) for (let k = 0; k < 5; k++) masts += rect(fx - 15.5 + k * 6.3, ft - 1.2 + row * 5.6, 5.2, 4.4, FLOOD, `opacity="0.95"`);
    masts += `<ellipse cx="${fx}" cy="${ft + 4}" rx="44" ry="26" fill="${spill(FLOOD)}" /><ellipse cx="${fx}" cy="${ft + 4}" rx="20" ry="9" fill="${FLOOD}" opacity="0.35" ${haze} />` + rect(fx - 30, ft + 3.6, 60, 0.7, FLOOD, `opacity="0.6" ${bloom}`);
  }
  s += cones + masts;

  // --- the far side: the Old Stand side-on (left), the betting hall and the odds board (right) ----------
  { // the Old Stand: an iron roof on slim columns, tiers of heads under warm lamps, pennants; its front rows behind the hoarding
    const x0 = 22; const x1 = 300; const roofY = (x) => 176 + (x - x0) * 0.02;
    s += rect(x0, 180, x1 - x0, FAR - 180, '#1a1412');
    let heads = '';
    for (let row = 0; row < 11; row++) for (let x = x0 + 2 + (row % 2) * 1.6; x < x1 - 2; x += 3.3) if (r() < 0.84) heads += `<circle cx="${f(x + r() * 0.6)}" cy="${f(186 + row * 3.6)}" r="1.25" fill="${pick(['#3a2a24', '#2a2026', '#463026', '#1f1a1c', '#33261f'])}" />`;
    s += heads + `<path d="${Array.from({ length: 11 }, (_, row) => `M${x0} ${f(187.6 + row * 3.6)}H${x1}`).join('')}" stroke="#120e0c" stroke-width="0.6" opacity="0.7" />`;
    for (let i = 0; i < 18; i++) s += `<circle cx="${f(x0 + 4 + r() * (x1 - x0 - 8))}" cy="${f(186 + Math.floor(r() * 9) * 3.6)}" r="0.6" fill="${pick([LIGHT, '#ffd9a0', CYAN])}" opacity="0.85" />`; // a phone, a programme under a lamp
    for (let x = x0 + 20; x < x1; x += 40) s += `<ellipse cx="${x}" cy="190" rx="20" ry="10" fill="${spill(SODIUM)}" /><circle cx="${x}" cy="182" r="1" fill="#ffe2b8" ${bloom} />`;
    s += poly([[x0 - 8, roofY(x0) - 6], [x1 + 8, roofY(x1) - 6], [x1 + 4, roofY(x1) + 1], [x0 - 4, roofY(x0) + 1]], '#2a221e') + poly([[x0 - 8, roofY(x0) - 6], [x1 + 8, roofY(x1) - 6], [x1 + 8, roofY(x1) - 4.6], [x0 - 8, roofY(x0) - 4.6]], lt('#2a221e', 0.55));
    for (let cx0 = x0 + 6; cx0 < x1; cx0 += 54) s += rect(cx0, roofY(cx0), 1.8, FAR - roofY(cx0), '#2a221e') + rect(cx0 + 1.2, roofY(cx0), 0.6, FAR - roofY(cx0), lt('#2a221e', 0.5));
    for (const [i, px] of [50, 120, 190, 260].entries()) { const y = roofY(px) - 6; s += `<path d="M${px} ${f(y)}V${f(y - 12)}" stroke="#4a4038" stroke-width="0.7" />` + poly([[px, y - 12], [px + 10, y - 9.5], [px, y - 7]], ['#d42a48', '#f2d541', CYAN, VIOLET][i]); }
    s += stencil((x0 + x1) / 2, roofY(160) + 1, 'THE OLD STAND · 1891', '#e9e2cf', 4.4, 'middle', 'opacity="0.6"');
  }
  { // the betting hall, low and warm, and the odds board up on its roof, well back from the course
    const hx = 330; s += rect(hx, 196, W - hx, FAR - 196, '#17110f') + rect(hx, 196, W - hx, 1, lt('#17110f', 0.5));
    for (let x = hx + 6; x < W - 6; x += 11) s += rect(x, 204, 6, 8, '#ffd9a0', `opacity="${(0.25 + r() * 0.35).toFixed(2)}"`) + rect(x, 204, 6, 1.2, '#000', 'opacity="0.4"');
    s += neon(hx + 30, 222, '投注站', LIGHT, 8) + `<ellipse cx="${hx + 30}" cy="219" rx="26" ry="8" fill="${spill(LIGHT)}" />`;
    const bx = 500; const by = 122; const bw = 140; const bh = 56;
    s += `<ellipse cx="${bx + bw / 2}" cy="${by + bh / 2}" rx="110" ry="54" fill="${spill(PINK)}" />` + rect(bx + 16, by + bh, 2.4, 196 - by - bh, '#14100e') + rect(bx + bw - 18, by + bh, 2.4, 196 - by - bh, '#14100e');
    s += rect(bx, by, bw, bh, '#0b0809') + `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="none" stroke="${PINK}" stroke-width="1.1" ${bloom} />` + `<rect x="${bx + 4}" y="${by + 4}" width="${bw - 8}" height="${bh - 8}" fill="none" stroke="${LIGHT}" stroke-width="0.7" opacity="0.8" ${glow} />`;
    s += stencil(bx + bw / 2, by + 13, 'RACE 7 · WIN', mix(PINK, '#ffffff', 0.35), 6, 'middle', glow);
    [['1', 'PEPPER', '5/2'], ['4', 'GOLD JUNK', '7/1'], ['7', 'LUCKY TAM', '9/1'], ['9', 'NIGHT FERRY', '14/1']].forEach(([n, name, odds], i) => { s += stencil(bx + 11, by + 23 + i * 8, `${n}  ${name}`, mix(LIGHT, '#ffffff', 0.3), 6, 'start', glow) + stencil(bx + bw - 11, by + 23 + i * 8, odds, mix(LIGHT, '#ffffff', 0.3), 6, 'end', glow); });
    s += neon(bx + bw / 2, by - 7, '燈籠馬場', PINK, 15);
  }
  // the hoarding and the far rail
  s += rect(0, FAR - 10, W, 10, '#120e0c') + rect(0, FAR - 10, W, 0.6, lt('#120e0c', 0.5));
  for (const [hx, txt, c] of [[90, 'LANTERN BAY RACING ASSOCIATION', '#f2e8d2'], [290, '燈籠馬場 · 1891', LIGHT], [470, 'TOTE · WIN · PLACE · QUINELLA', '#f2e8d2'], [640, 'HANG YUEN SYSTEMS', WHITE]]) s += stencil(hx, FAR - 3.4, txt, c, 4, 'middle', 'opacity="0.6"');
  s += rect(0, FAR, W, 1.2, '#f2e8d2', 'opacity="0.7"');
  const upEnd = s.length;

  // --- the infield: wet turf mirroring everything behind it ---------------------------------------------
  s += rect(0, FAR + 1, W, INNER - FAR - 1, `url(#${p}-turf)`);
  s = s.slice(0, skyStart) + `<g id="${p}-up">` + s.slice(skyStart, upEnd) + '</g>' + s.slice(upEnd);
  s += `<g mask="url(#${p}-mi)"><use href="#${p}-up" transform="translate(0 ${2 * FAR + 2}) scale(1 -1)" ${soft} opacity="0.55" /></g>`;
  for (const [fx] of MASTS) s += rect(fx - 2, FAR + 3, 4, 26, FLOOD, `opacity="0.3" mask="url(#${p}-mi)" ${soft}`);
  for (let k = 0; k < 7; k++) s += rect(0, FAR + 3 + k * 4 + r() * 2, W, 0.5 + r() * 0.6, '#0a140e', `opacity="${(0.35 + r() * 0.3).toFixed(2)}"`);

  // --- the near straight: wet and shining, lit lines along both rails, the winning post coming up ----------
  s += rect(0, INNER, W, NEAR - INNER, '#1d1814') + rect(0, INNER, W, NEAR - INNER, `url(#${p}-shade)`);
  s += `<g mask="url(#${p}-mt)"><use href="#${p}-up" transform="translate(0 ${2 * INNER + 6}) scale(1 -1)" ${soft} opacity="0.4" /><use href="#${p}-field" transform="translate(0 ${2 * LANE[1] + 2}) scale(1 -1)" ${soft} opacity="0.4" /></g>`;
  for (const [fx] of MASTS) s += rect(fx + (fx < 360 ? 40 : -60), INNER + 4, 22, NEAR - INNER - 6, FLOOD, `opacity="0.08" ${haze}`); // the masts' light pooled on the wet going
  for (let k = 0; k < 18; k++) s += rect(0, INNER + 3 + k * 4 + r() * 2, W, 0.4 + r() * 0.6, '#16120f', `opacity="${(0.3 + r() * 0.35).toFixed(2)}"`);
  // the inside rail: white, a telemetry strip under it in cyan; the outside rail on our side the same in amber
  s += rect(0, INNER - 6, W, 2, '#f2e8d2') + rect(0, INNER - 6, W, 0.6, '#ffffff', 'opacity="0.6"');
  { let posts = ''; for (let px = 4; px < W; px += 16) posts += rect(px, INNER - 6, 1.2, 7, '#d8ceb6'); s += posts; }
  s += rect(0, INNER + 0.4, W, 0.8, CYAN, `opacity="0.75" ${bloom}`) + rect(0, INNER + 2, W, 3, CYAN, `opacity="0.12" ${soft}`);
  // the winning post and its photo-finish line across the going
  { const wx = 612; s += poly([[wx, INNER - 4], [wx + 3, INNER - 4], [wx - 9, NEAR], [wx - 12, NEAR]], WHITE, `opacity="0.2" ${soft}`) + `<path d="M${wx + 1.5} ${INNER - 4}L${wx - 10.5} ${NEAR}" stroke="${PINK}" stroke-width="0.8" opacity="0.8" ${bloom} />`;
    s += rect(wx, INNER - 40, 3, 36, '#e9e2cf') + rect(wx + 2, INNER - 40, 1, 36, lt('#e9e2cf', 0.5)) + `<circle cx="${wx + 1.5}" cy="${INNER - 42}" r="6" fill="#d42a48" /><circle cx="${wx + 1.5}" cy="${INNER - 42}" r="6" fill="none" stroke="#e9e2cf" stroke-width="1" />` + rect(wx - 5, INNER - 30, 4, 4, '#14100e') + `<circle cx="${wx - 3}" cy="${INNER - 28}" r="0.8" fill="${RED}" ${bloom} />`; }

  // --- the field: eight runners on the near straight, strung out, the leader near the post ---------------
  const horse = (hx, hy, k, silk, cap, pose, coat, num) => {
    let o = `<ellipse cx="${f(hx + 20 * k)}" cy="${f(hy + 0.5)}" rx="${f(24 * k)}" ry="${f(1.8 * k)}" fill="#000" opacity="0.5" />`;
    o += `<path d="M${f(hx - 30 * k)} ${f(hy - 16 * k)}h${f(-40 * k)}M${f(hx - 26 * k)} ${f(hy - 24 * k)}h${f(-30 * k)}" stroke="${FLOOD}" stroke-width="${f(0.5 * k)}" opacity="0.18" />`; // speed
    o += `<g transform="translate(${f(hx)} ${f(hy)}) scale(${k})"><path d="${TAIL}" fill="${coat}" /><path d="${HORSE[pose]}" fill="${lt(coat, 0.45)}" /><path d="${HORSE[pose]}" fill="${coat}" transform="translate(-0.7 0.6)" />`;
    o += `<path d="${JOCKEY.mane}" stroke="${dk(coat, 0.5)}" stroke-width="1.5" fill="none" stroke-linecap="round" />`;
    o += `<path d="${JOCKEY.cloth}" fill="#ece4d2" /><path d="${JOCKEY.cloth}" fill="#000" opacity="0.25" transform="translate(-0.6 0.6)" /><text x="18.3" y="-17.6" fill="#14100e" text-anchor="middle" font-size="5.4" style="font-family: Rajdhani, 'Arial Narrow', sans-serif; font-weight: 700">${num}</text>`;
    o += `<path d="${JOCKEY.legs}" fill="#e9e2cf" /><path d="${JOCKEY.boot}" fill="#0c0a0a" /><path d="${JOCKEY.body}" fill="${silk}" /><path d="M20 -30.6C22.5 -32.4 25 -33 27 -32.6" stroke="${mix(silk, '#ffffff', 0.45)}" stroke-width="0.8" fill="none" />`;
    o += `<path d="${JOCKEY.reins}" stroke="#d8cbb0" stroke-width="0.45" opacity="0.8" /><path d="${JOCKEY.arm}" stroke="${silk}" stroke-width="1.7" stroke-linecap="round" /><circle cx="30.6" cy="-28.4" r="0.8" fill="#e9e2cf" />`;
    o += `<circle cx="${JOCKEY.cap[0]}" cy="${JOCKEY.cap[1]}" r="${JOCKEY.cap[2]}" fill="${cap}" /><circle cx="${JOCKEY.cap[0] + 0.8}" cy="${JOCKEY.cap[1] - 0.8}" r="${JOCKEY.cap[2] * 0.45}" fill="#ffffff" opacity="0.4" />${rect(29, -34.6, 1.8, 0.9, '#0c0a0a')}`;
    o += '</g>';
    // spray off the wet going: a fan of droplets behind the hooves
    for (let d = 0; d < 9; d++) { const dx = hx - (2 + r() * 18) * k; const dy = hy - r() * 7 * k; o += `<circle cx="${f(dx)}" cy="${f(dy)}" r="${f((0.3 + r() * 0.5) * k)}" fill="#f0e6d2" opacity="${(0.3 + r() * 0.4).toFixed(2)}" />`; }
    o += `<path d="M${f(hx + 2 * k)} ${f(hy)}q${f(-12 * k)} ${f(-6 * k)} ${f(-26 * k)} ${f(-2 * k)}" stroke="#e8dcc4" stroke-width="${f(2.4 * k)}" fill="none" opacity="0.14" ${soft} />`;
    return o;
  };
  const fieldStart = s.length;
  const field = [[540, 0, '#d42a48', '#f2e8d2', 1], [492, 1, '#f2d541', '#1a1a1a', 4], [438, 0, CYAN, '#f2e8d2', 7], [392, 1, VIOLET, VIOLET, 9], [330, 0, '#ffffff', RED, 2], [288, 1, '#3b7a46', '#f2d541', 5], [220, 0, '#ff8a3d', '#1a1a1a', 3], [170, 1, '#2a5fd4', '#f2e8d2', 8]];
  field.sort((a, b) => a[1] - b[1]);
  field.forEach(([hx, lane, silk, cap, num], i) => { s += horse(hx, LANE[lane], 1.08 + lane * 0.16, silk, cap, i % 2 ? 'a' : 'b', pick(['#3a2418', '#22160f', '#4f3320', '#1a1210', '#5a3a24']), num); });
  const fieldEnd = s.length;
  s = s.slice(0, fieldStart) + `<g id="${p}-field">` + s.slice(fieldStart, fieldEnd) + '</g>' + s.slice(fieldEnd);
  // camera drones pacing the leaders, each lens on the field in a faint cone, a red recording light
  const camDrone = (dx, dy, ax, sc = 1) => `<path d="M${f(dx)} ${f(dy + 2)}L${f(ax - 16)} ${LANE[1]}L${f(ax + 16)} ${LANE[1]}Z" fill="${FLOOD}" opacity="0.05" /><g transform="translate(${f(dx)} ${f(dy)}) scale(${sc})"><ellipse cx="-7" cy="-2" rx="5" ry="1" fill="#e8d8c0" opacity="0.2" /><ellipse cx="7" cy="-2" rx="5" ry="1" fill="#e8d8c0" opacity="0.2" />${rect(-7, -1, 14, 1.2, '#1d1714')}<path d="M-3.5 -1.5H3.5L4.4 1.8H-4.4Z" fill="#14100e" /><circle cx="-2.4" cy="0" r="0.7" fill="${RED}" ${bloom} /><circle cx="0" cy="2.6" r="1" fill="#0a0809" /><circle cx="0.3" cy="2.6" r="0.4" fill="${CYAN}" /></g>`;
  s += camDrone(580, 240, 560, 1.5) + camDrone(470, 230, 470, 1.3) + camDrone(350, 244, 340, 1.2);
  // the near rail, on our side: white, an amber strip glowing on the wet
  s += rect(0, NEAR - 2, W, 2.2, '#f2e8d2') + rect(0, NEAR - 2, W, 0.6, '#ffffff', 'opacity="0.6"') + rect(0, NEAR + 0.4, W, 0.8, LIGHT, `opacity="0.8" ${bloom}`);
  { let posts = ''; for (let px = 6; px < W; px += 20) posts += rect(px, NEAR - 2, 1.4, 10, '#d8ceb6'); s += posts; }

  // --- the crowd: low in the middle so the race shows, packed up both flanks, tickets in the air ----------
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
  { const crowd = [];
    // height of the crowd along the frame: low through the middle, rising up both edges like the inspiration's flanks
    const big = (x) => { const e = x < 150 ? (150 - x) / 150 : x > 610 ? (x - 610) / 110 : 0; return e; };
    for (let x = -8; x < W + 8; x += 5.5 + r() * 4) { const e = big(x); crowd.push([x + r() * 2, H + 2 + r() * 3 - e * 4, 0.27 + e * 0.5 + r() * 0.04]); }
    for (let x = -8; x < 150; x += 12 + r() * 6) { const e = big(x); crowd.push([x, H - 10 - e * 26, 0.3 + e * 0.28]); } // the terrace steps rising behind, left
    for (let x = 618; x < W + 8; x += 12 + r() * 6) { const e = big(x); crowd.push([x, H - 10 - e * 26, 0.3 + e * 0.28]); } // and right
    crowd.sort((m, n) => m[1] - n[1]);
    for (const [x, y, k] of crowd) { const q = r(); s += fig(x, y, k, q < 0.2 ? 1 : q < 0.28 ? 2 : 0, pick(['#0a0809', '#0c0a0a', '#08080b']), LIGHT, 0.7); } }
  // one of yours on the right-hand terrace, hood up, facing us: the only one not watching the race
  s += `<g transform="translate(646 ${H - 2}) scale(0.62)">${poly([[-12, 0], [-13, -50], [-8, -60], [8, -60], [13, -50], [12, 0]], '#2a2622')}${poly([[6, -60], [13, -50], [12, 0], [8, 0], [9, -50]], lt('#2a2622', 0.5))}<path d="M-7 -60Q-9 -74 0 -75Q9 -74 8 -60Z" fill="${dk('#2a2622', 0.15)}" /><path d="M3 -74Q9 -72 8 -60L5 -60Q7 -70 3 -74Z" fill="${lt('#2a2622', 0.6)}" /><path d="M-4 -66Q0 -64 4 -66" stroke="${CYAN}" stroke-width="0.9" opacity="0.85" ${glow} /><path d="M-14 -34L16 -66" stroke="#2b3038" stroke-width="3" stroke-linecap="round" /></g>`;
  // paper slips drifting through the light
  for (let i = 0; i < 40; i++) { const tx = r() * W; const ty = 140 + r() * 220; const k = ty > NEAR ? 1.5 : 0.8; s += `<rect x="${f(tx)}" y="${f(ty)}" width="${f(3 * k)}" height="${f(2 * k)}" fill="#f2e8d2" opacity="${(0.3 + r() * 0.45).toFixed(2)}" transform="rotate(${Math.round(r() * 90 - 45)} ${f(tx)} ${f(ty)})" />`; }

  // --- rain through the floodlights, the grade, grain and a vignette ------------------------------------
  let far = ''; let near = ''; let lit = '';
  for (let i = 0; i < 160; i++) { const x = r() * (W + 30) - 20; const y = r() * H; const l = 4 + r() * 5; far += `M${f(x)} ${f(y)}l${f(l * 0.2)} ${f(l)}`; }
  for (let i = 0; i < 110; i++) { const x = r() * (W + 30) - 20; const y = r() * H; const l = 9 + r() * 8; near += `M${f(x)} ${f(y)}l${f(l * 0.2)} ${f(l)}`; }
  for (const [fx, ft] of MASTS) for (let i = 0; i < 40; i++) { const d = r(); const y = ft + 16 + d * 150; const x = fx + (r() - 0.5) * (30 + d * 200) + (fx < 360 ? 1 : -1) * d * 50; lit += `M${f(x)} ${f(y)}l1.4 7`; } // the rain shows where the light is
  s += `<path d="${far}" stroke="#e8d0b0" stroke-width="0.4" opacity="0.1" /><path d="${near}" stroke="#f0dcc0" stroke-width="0.6" opacity="0.2" /><path d="${lit}" stroke="${FLOOD}" stroke-width="0.6" opacity="0.4" />`;
  s += poly([[0, 0], [12, 0], [16, H], [0, H]], '#040304') + poly([[W, 0], [W - 10, 0], [W - 14, H], [W, H]], '#040304');
  s += rect(0, 0, W, H, LIGHT, 'opacity="0.08" style="mix-blend-mode:soft-light"');
  s += rect(0, 0, W, H, '#000', `filter="url(#${p}-grain)" opacity="0.09" style="mix-blend-mode:overlay"`) + rect(0, 0, W, H, `url(#${p}-vig)`);
  cache = `<svg viewBox="0 0 ${W} ${H}" class="scene" role="img" aria-label="The Basin on race night: Lantern Course under amber floodlights in the rain, the field on the wet near straight heading for the post, the Old Stand and the odds board across the course, Glass Heights on the ridge above, the bowl's blocks lit all round, the crowd at the rail, one of them yours" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
  return cache;
}
