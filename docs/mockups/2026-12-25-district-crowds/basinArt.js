// The Basin (owner, 2026-12-02: "bring the basin into line" with Glass Heights' atmosphere pass, ui/heightsArt.js;
// the rounds are in docs/mockups/2026-12-02-basin-atmosphere/README.md). Race night at Lantern Course, drawn on 720 x 360
// and framed on a 600 x 300 view that ends under the near rail. Floodlight amber against the cold glass of Glass Heights
// on the ridge above: the ridge, the bowl's blocks in hazy rows, neon on the nearest blocks and a neon-horse billboard,
// the floodlight masts with the rain showing in their cones, viewing pods hovering over the course (canon, WORLD.md
// Lantern Course), the Old Stand stepped and vaulted with its neon, the odds board, the LED hoarding, the wet infield
// mirroring the lights only, and the field on the near straight heading for the winning post. One of yours watches from
// the Old Stand's stair landing. Seeded, pure strings, no DOM. Replaces the flat basinScene in ui/districtArt.js, which
// re-exports this one.
import { mix as mixLong } from '../../../src/ui/art.js';
// the shared mixer reads '#fff' as deep blue; here short colours are written out first
const long = (c) => (c.length === 4 ? `#${c[1]}${c[1]}${c[2]}${c[2]}${c[3]}${c[3]}` : c);
const mix = (a, b, t) => mixLong(long(a), long(b), t);

// The galloping horse used in the Basin scene: a silhouette facing right, ground at y 0, about 50 long.
// Two stride poses (a, b) so a field of horses isn't all in step.
const HORSE = {
  a: 'M0 -22 C3 -25 9 -24 14 -23 C18 -23 21 -25 24 -26 C28 -28 31 -32 35 -35 L36 -39 L38 -36 C41 -35 44 -32 47 -28 C48 -26.5 47 -25 45.5 -25.5 C43 -26.5 40 -27 37 -26 C35 -23 33 -20 32 -16 C35 -14 39 -11 44 -8 L47 -6.5 L46 -5 L42 -6.5 C38 -8.5 34 -10.5 31 -12 C31 -9 30 -6 28 -3 L27 -2 L26 -3.5 C27 -6 28 -9 27.5 -12.5 C22 -10.5 15 -10 10 -11 C8 -10 4 -7 -2 -3.5 L-6 -2 L-7 -3.5 L-3 -5.5 C1 -8.5 3 -11 5 -13.5 C4 -10 4 -6 6 -2 L5.5 -0.5 L4 -1.5 C2 -5 1 -10 1.5 -14 C-0.5 -16 -1 -19 0 -22 Z',
  b: 'M0 -21 C3 -24 9 -24 14 -23 C18 -23 21 -25 24 -26 C28 -28 31 -31 35 -33 L36.5 -37 L38 -34 C41 -32 44 -29 46.5 -25 C47 -23.5 46 -22.5 44.5 -23 C42 -24 40 -25 37 -24.5 C35 -22 33 -19 32 -15.5 C32 -12 33 -8 36 -4 L37.5 -2 L36 -1.5 C33 -4.5 31 -8 29.5 -12 C28 -9 25 -6 21 -3.5 L20 -2.5 L19.5 -4 C23 -7 25.5 -10 26.5 -13 C21 -10.5 15 -10 10 -11 C10 -9 12 -6 15 -3 L16 -1.5 L14.5 -1.5 C11 -5 8.5 -9 6 -13 C4 -10 1 -7 -3 -5 L-6.5 -4 L-6.5 -5.5 L-3.5 -7 C-1 -9 1 -12 1.5 -14.5 C-0.5 -16 -1 -18.5 0 -21 Z',
};
const TAIL = 'M0.5 -21 C-5 -21 -9 -19 -13 -15 C-10 -18 -6 -19 -1 -18.5 Z';
// The jockey crouched over the withers: silks on a flat back, white breeches with the knee up, a boot, arms out to the reins.
const JOCKEY = {
  body: 'M16 -26 C16 -30 20 -33 25 -33 C27 -33 28.4 -31.4 27.4 -30 C24.5 -30 21.5 -28.5 19.8 -25.2 Z',
  legs: 'M17.6 -26.2 L25 -25.4 L23.8 -20.6 L22.2 -20.6 L23 -23.6 L18.4 -24 Z',
  boot: 'M23.8 -21.2 L22.4 -17.6 L20.6 -17.6 L22.2 -21.2 Z',
  arm: 'M24.4 -31.4 L30.6 -28.4',
  reins: 'M30.6 -28.4 L42.5 -26.6',
  cap: [28.2, -34.4, 2.3],
  cloth: 'M12.8 -23.4 L23 -24.4 L23.4 -16.2 L13.4 -15.6 Z',
  mane: 'M25 -26.6 C29 -29.4 32 -32.4 35 -35',
};


const W = 720; const H = 360;
// The view (owner, 2026-12-02: "closer, so we don't need to see the front crowd"): drawn on 720 x 360, framed on a
// 600 x 300 window that ends just under the near rail, so everything is a fifth bigger and the terrace is out of shot.
const VX = 60; const VY = 22; const VW = 600; const VH = 300;
const SHADOW = '#1b2340';
const RED = '#ff3d5f'; const SODIUM = '#f2b544'; const CYAN = '#3de8d8'; const VIOLET = '#b48cff'; const WHITE = '#e9f9ff';
const PINK = '#ff5fae'; const LIGHT = '#ff9a3d'; const FLOOD = '#ffe6b8'; const HAZE = '#8a4a2a';

function seeded(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const f = (n) => n.toFixed(1);
const rect = (x, y, w, h, fill, extra = '') => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${fill}" ${extra}/>`;
const poly = (pts, fill, extra = '') => `<path d="M${pts.map(([x, y]) => `${f(x)} ${f(y)}`).join('L')}Z" fill="${fill}" ${extra}/>`;

const cache = {};
/** The Basin on race night (720 x 360 drawn, a 600 x 300 view), the same every time. */
export function basinScene() {
  if (cache.svg) return cache.svg;
  const r = seeded(1891);
  const pick = (a) => a[Math.floor(r() * a.length)];
  const lt = (c, t = 0.4, l = LIGHT) => mix(c, l, t);
  const dk = (c, t = 0.42) => mix(c, SHADOW, t);
  const p = 'gba';
  const MASTS = [[80, 46], [272, 30], [462, 36], [682, 50]]; // floodlight masts: x, top of the lamp bank
  const FAR = 236; // the far rail, in front of the Old Stand
  const INNER = 268; // the inside rail of the near straight
  const NEAR = 318; // the near rail, on our side
  const LANE = [294, 305]; // the field's two lanes on the near straight (hooves)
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
    <filter id="${p}-grain" filterUnits="userSpaceOnUse" x="${VX}" y="${VY}" width="${VW}" height="${VH}"><feTurbulence type="fractalNoise" baseFrequency="1.3" numOctaves="2" seed="18" /><feColorMatrix type="saturate" values="0" /></filter>
    <radialGradient id="${p}-vig" cx="0.5" cy="0.5" r="0.75"><stop offset="0.5" stop-color="#000" stop-opacity="0" /><stop offset="1" stop-color="#000" stop-opacity="0.7" /></radialGradient>
  </defs>`;
  let extraDefs = ''; // defs made while drawing, put in at the end so the slices below keep their places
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
  { // a restaurant's horizontal sign over the stand's roof, and a rooftop billboard: a horse drawn in one pink tube
    s += `<ellipse cx="104" cy="100" rx="44" ry="14" fill="${spill(RED)}" />` + rect(72, 92, 64, 15, '#0c0a0c') + `<rect x="72.5" y="92.5" width="63" height="14" fill="none" stroke="${SODIUM}" stroke-width="0.7" ${bloom} />` + neon(104, 103.5, '金龍酒家', RED, 10);
    const bx = 548; const by = 84;
    s += `<path d="M${bx + 10} ${by + 40}V${by + 52}M${bx + 60} ${by + 40}V${by + 52}M${bx + 10} ${by + 46}L${bx + 60} ${by + 52}" stroke="#1d1714" stroke-width="1" />`;
    s += `<ellipse cx="${bx + 35}" cy="${by + 20}" rx="60" ry="30" fill="${spill(PINK)}" />` + rect(bx, by, 70, 40, '#0b080c') + `<rect x="${bx + 0.5}" y="${by + 0.5}" width="69" height="39" fill="none" stroke="${CYAN}" stroke-width="0.6" opacity="0.8" ${glow} />`;
    s += `<g transform="translate(${bx + 8} ${by + 32}) scale(0.74)"><path d="${HORSE.a}" fill="none" stroke="${PINK}" stroke-width="2.4" opacity="0.35" /><path d="${HORSE.a}" fill="none" stroke="${mix(PINK, '#ffffff', 0.4)}" stroke-width="0.9" ${glow} /></g>`;
    s += stencil(bx + 56, by + 15, 'RACE', CYAN, 6.4, 'middle', glow) + stencil(bx + 56, by + 23, 'NIGHT', CYAN, 6.4, 'middle', glow) + neon(bx + 56, by + 34, '好運', LIGHT, 7);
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

  // --- the far side: the Old Stand (left, the biggest thing on the course) and the odds board (right) ----------
  // Scale: a punter over there is about 9 px tall (a head about 1.1 px across); a horse on the near straight about 17 px
  // to the withers. The stand's shape (owner, 2026-12-02, "not as flat and boxy", picked from three): three tiers
  // stepping back, each under a ribbed barrel vault, domed towers where the middle tier ends, the clock on top.
  const x0 = 6; const x1 = 392; const mx = 200; const SPAN = x1 - x0;
  // the tiers' edges: the low ends stop at the towers' faces (22, 378), the middle tier runs 38-104 and 296-362, the top 104-296
  const STAND = { top: (x) => (x > 104 && x < 296 ? 130 : x > 30 && x < 370 ? 162 : 192), deck: () => 196 };
  const curve = (fn, a = x0, b = x1, dy = 0) => { let d = ''; for (let x = a; x <= b + 0.01; x += 2) d += `${d ? 'L' : 'M'}${f(x)} ${f(fn(x) + dy)}`; return d; };
  // the tiers' outline with square corners (sampling the roofline every 2 px slanted them and left gaps in the neon)
  const body = `M${x0} 192H30V162H104V130H296V162H370V192H${x1}V${FAR}H${x0}Z`; const lower = `${curve(STAND.deck, x0, x1, 2)}L${x1} ${FAR}L${x0} ${FAR}Z`;
  extraDefs += `<clipPath id="${p}-sb"><path d="${body}" /></clipPath><clipPath id="${p}-sl"><path d="${lower}" /></clipPath>`;
  { const tile = (id, w, h, rows, across, dy, cols, bodies) => { let t = ''; for (let row = 0; row < rows; row++) for (let k = 0; k < across; k++) { if (r() < 0.12) continue; const cx = (k + 0.5) * (w / across) + (row % 2) * (w / across / 2) + (r() - 0.5) * 0.6; const cy = 1.4 + row * dy; t += `<circle cx="${f(cx % w)}" cy="${f(cy)}" r="1.15" fill="${pick(cols)}" />`; if (bodies) t += rect((cx % w) - 0.8, cy + 1, 1.6, 3.2, pick(bodies)); } return `<pattern id="${p}-${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse">${t}</pattern>`; };
    // Heads as repeating tiles (the cheap rows, two kinds of box), not a shape per head (the cost pass).
    // the racing crowd: heads and shoulders in colour, arms up, slips waved, handsets lit
    const SK = ['#d9a27a', '#c08a68', '#a06a48', '#8a5a3c', '#6a4430']; const TOP = ['#c84a5a', '#3a7ab0', '#d8a03a', '#4a9a80', '#8a5ab8', '#d8d0c0', '#5a4a6a', '#3a3a4a', '#a8603a'];
    const punters = (id, w, h, rows, across, dy, z) => { let t = ''; for (let row = 0; row < rows; row++) for (let k = 0; k < across; k++) { if (r() < 0.1) continue; const cx = Math.min(w - 1.8, Math.max(1.8, (k + 0.5) * (w / across) + (row % 2 ? 0.7 : -0.7) + (r() - 0.5) * 0.7)); const cy = 2.6 + row * dy + (r() - 0.5) * 0.5; const sk = mix(pick(SK), '#1a1210', 0.22); const c = mix(pick(TOP), '#1a1210', 0.5); const up = r();
      t += `<path d="M${f(cx - 1.7 * z)} ${f(cy + dy + 1)}V${f(cy + 1.9 * z)}Q${f(cx)} ${f(cy + 0.5 * z)} ${f(cx + 1.7 * z)} ${f(cy + 1.9 * z)}V${f(cy + dy + 1)}Z" fill="${c}" /><circle cx="${f(cx)}" cy="${f(cy)}" r="${1.1 * z}" fill="${sk}" /><path d="M${f(cx - 1.1 * z)} ${f(cy)}a${1.1 * z} ${1.1 * z} 0 0 1 ${2.2 * z} 0l-.6 -.3h-1z" fill="${pick(['#17131a', '#2a1a14', '#8a8690', '#7a2a3a'])}" />`;
      if (up < 0.24) t += `<path d="M${f(cx + 1.5 * z)} ${f(cy + 2.2 * z)}L${f(cx + 2.1 * z)} ${f(cy - 1.4 * z)}" stroke="${sk}" stroke-width="${0.6 * z}" /><path d="M${f(cx + 1.7 * z)} ${f(cy - 2.4 * z)}h.9v1h-.9z" fill="${up < 0.1 ? '#8affff' : '#fff4dc'}" />`; }
      return `<pattern id="${p}-${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse">${t}</pattern>`; };
    extraDefs += punters('terr', 66, 19.2, 4, 17, 4.8, 1) + ['a', 'b', 'c', 'd', 'e', 'f', 'g'].map((v) => punters(`box${v}`, 12.8, 21, 3, 3, 7, 1.15)).join(''); }
  { let o = `<path d="${body}" fill="#1a1412" />`;
    // the boxes: one column every 15 px from under the roof down to the deck, each with its lamp; some dark, some full
    for (let bx = x0 + 3; bx < x1 - 14; bx += 15) {
      const t = STAND.top(bx + 7) + 8; const b = STAND.deck(bx + 7) - 2; if (b - t < 10) continue; const on = r() < 0.75;
      o += rect(bx, t, 14, b - t, on ? '#2a1d16' : '#140f0d') + rect(bx + 14, t, 1, b - t, '#0e0a09');
      if (t < 150) o += rect(bx, 160, 14, 2.4, '#2e2420'); // the gallery floor across the tall boxes
      if (on) { o += `<ellipse cx="${bx + 7}" cy="${f(t + 6)}" rx="9" ry="7" fill="${spill(SODIUM)}" /><circle cx="${bx + 7}" cy="${f(t + 3)}" r="0.7" fill="#ffe2b8" ${bloom} />`;
        o += `<g transform="translate(${f(bx + 0.6)} ${f(b - 21.4)})">` + rect(0, 0, 12.8, 21, `url(#${p}-box${pick([...'abcdefg'])})`, `opacity="${r() < 0.3 ? 0.55 : 1}"`) + '</g>';
        if (t < 150) o += `<g transform="translate(${f(bx + 0.6)} 140)">` + rect(0, 0, 12.8, 19.6, `url(#${p}-box${pick([...'abcdefg'])})`, 'opacity="0.8"') + '</g>';
        if (r() < 0.3) o += `<circle cx="${f(bx + 4 + r() * 6)}" cy="${f(b - 14 + r() * 10)}" r="0.55" fill="${pick([CYAN, '#ffd9a0'])}" opacity="0.9" />`; }
      o += rect(bx + 6, b - 3, 3, 2, '#c9a24a', 'opacity="0.55"'); // brass box numbers
    }
    // the deck rail and the cheap rows below it, following the deck's line
    o += `<path d="${curve(STAND.deck)}" stroke="#2e2420" stroke-width="3" fill="none" /><path d="${curve(STAND.deck, x0, x1, -1.2)}" stroke="${lt('#2e2420', 0.55)}" stroke-width="0.7" fill="none" />`;
    o += `<g clip-path="url(#${p}-sl)">${rect(x0, 180, SPAN, FAR - 180, '#120d0c')}${rect(x0, 180, SPAN, FAR - 180, `url(#${p}-terr)`)}`;
    for (let i = 0; i < 22; i++) o += `<circle cx="${f(x0 + 4 + r() * (SPAN - 8))}" cy="${f(198 + Math.floor(r() * 9) * 3.6)}" r="0.55" fill="${pick([LIGHT, '#ffd9a0', CYAN])}" opacity="0.85" />`;
    for (let x = x0 + 26; x < x1; x += 52) o += `<ellipse cx="${x}" cy="${f(STAND.deck(x) + 12)}" rx="22" ry="9" fill="${spill(SODIUM)}" /><circle cx="${x}" cy="${f(STAND.deck(x) + 5)}" r="0.9" fill="#ffe2b8" ${bloom} />`;
    o += '</g>';
    // cast-iron columns from the roof to the ground
    for (let cx0 = x0 + 34; cx0 < x1; cx0 += 60) { const t = STAND.top(cx0); o += rect(cx0, t + 4, 1.8, FAR - t - 4, '#2e2420') + rect(cx0 + 1.2, t + 4, 0.6, FAR - t - 4, lt('#2e2420', 0.5)); }
    s += `<g clip-path="url(#${p}-sb)">${o}</g>`; }
  // --- the roof, by shape ---
  const IRON = '#2a221e'; const EDGE = lt(IRON, 0.6); const flag = (px, py, i) => `<path d="M${f(px)} ${f(py)}V${f(py - 12)}" stroke="#4a4038" stroke-width="0.7" />` + poly([[px, py - 12], [px + 9, py - 9.6], [px, py - 7.2]], ['#d42a48', '#f2d541', CYAN, VIOLET][i % 4]);
  const clock = (cx, cy, rr = 5) => `<circle cx="${cx}" cy="${cy}" r="${rr + 2}" fill="${spill(SODIUM)}" /><circle cx="${cx}" cy="${cy}" r="${rr}" fill="#e9dfc6" /><path d="M${cx} ${cy}V${cy - rr * 0.7}M${cx} ${cy}L${cx + rr * 0.5} ${cy + rr * 0.2}" stroke="#14100e" stroke-width="0.6" /><circle cx="${cx}" cy="${cy}" r="${rr + 0.6}" fill="none" stroke="${LIGHT}" stroke-width="0.6" ${glow} />`;
  let neonRoof = '';
  {
    // three tiers, each roofed with a ribbed barrel vault; domed towers where the middle tier ends; the clock up top
    const vault = (a, b, y, h) => { let o = `<path d="M${a} ${y}Q${(a + b) / 2} ${y - h * 2} ${b} ${y}Z" fill="${IRON}" /><path d="M${a} ${y}Q${(a + b) / 2} ${y - h * 2} ${b} ${y}" stroke="${EDGE}" stroke-width="0.9" fill="none" />`; let rib = ''; for (let x = a + 10; x < b; x += 10) { const t = (x - a) / (b - a); const yy = y - h * 4 * t * (1 - t); rib += `M${x} ${f(y)}V${f(yy + 0.6)}`; } return o + `<path d="${rib}" stroke="#14100e" stroke-width="0.6" opacity="0.6" />` + rect(a - 2, y - 1, b - a + 4, 3, EDGE, 'opacity="0.5"'); };
    const VAULTS = [[x0 - 4, 22, 192, 6], [378, x1 + 2, 192, 6], [38, 104, 162, 10], [296, 362, 162, 10], [104, 296, 130, 14]];
    s += VAULTS.map(([a, b, y, h]) => vault(a, b, y, h)).join('');
    // the amber tube traces each vault and starts and ends exactly on the pink tube's corners, so the two meet without a gap
    neonRoof += VAULTS.map(([a, b, y, h]) => `M${a} ${y}Q${(a + b) / 2} ${y - h * 2} ${b} ${y}`).join('');
    for (const tx of [30, 370]) s += rect(tx - 8, 140, 16, 52, '#2a201b') + rect(tx + 5, 140, 3, 52, lt('#2a201b', 0.35)) + `<path d="M${tx - 9} 140Q${tx - 9} 126 ${tx} 123Q${tx + 9} 126 ${tx + 9} 140Z" fill="${IRON}" /><path d="M${tx + 2} 123.6Q${tx + 9} 126 ${tx + 9} 140H${tx + 6}Q${tx + 6} 128 ${tx + 2} 123.6Z" fill="${EDGE}" opacity="0.6" />` + rect(tx - 3, 150, 6, 9, '#ffd9a0', 'opacity="0.45"') + flag(tx, 123, tx);
    s += clock(mx, 112, 6) + flag(150, 120, 1) + flag(250, 120, 3);
    s += stencil(mx, 135.4, 'THE OLD STAND · 1891', '#e9e2cf', 4.4, 'middle', 'opacity="0.75"');
  }
  // the stand's neon, added in the 2040s and never taken down: amber along the roof's line, pink under the eaves, cyan on the boxes' rail
  const join = 'stroke-linejoin="round" stroke-linecap="round"';
  s += `<path d="M${x0 - 4} 192H22M38 162H104V130H296V162H362M378 192H${x1}" stroke="${PINK}" stroke-width="0.9" fill="none" opacity="0.85" ${join} ${bloom} />`;
  s += `<path d="${neonRoof}" stroke="${LIGHT}" stroke-width="0.8" fill="none" ${join} ${bloom} />`;
  s += `<path d="${curve(STAND.deck, x0, x1, -0.6)}" stroke="${CYAN}" stroke-width="0.7" fill="none" opacity="0.8" ${bloom} />`;
  { const roof = 136; // the stair tower at the open end, its sign, and one of yours on the landing
    s += rect(x1, roof - 2, 16, FAR - roof + 2, '#221a16') + rect(x1 + 14.6, roof - 2, 1.4, FAR - roof + 2, lt('#221a16', 0.5)); for (let y = roof + 8; y < FAR - 6; y += 12) s += rect(x1 + 5, y, 6, 5, '#ffd9a0', 'opacity="0.35"');
    s += `<ellipse cx="${x1 + 8}" cy="${roof + 30}" rx="14" ry="26" fill="${spill(CYAN)}" />` + rect(x1 + 3, roof + 10, 10, 38, '#0c0a0c') + `<rect x="${x1 + 3.5}" y="${roof + 10.5}" width="9" height="37" fill="none" stroke="${CYAN}" stroke-width="0.7" ${bloom} />` + neon(x1 + 8, roof + 23, '馬', CYAN, 8.5) + neon(x1 + 8, roof + 35, '場', CYAN, 8.5);
    s += rect(x1 + 1, FAR - 15, 15, 1.2, '#3a2e28') + `<ellipse cx="${x1 + 8}" cy="${FAR - 23}" rx="7" ry="5" fill="${spill(CYAN)}" />`;
    s += `<g transform="translate(${x1 + 8} ${FAR - 15}) scale(0.15)">${poly([[-12, 0], [-13, -50], [-8, -60], [8, -60], [13, -50], [12, 0]], '#2a2622')}${poly([[6, -60], [13, -50], [12, 0], [8, 0], [9, -50]], lt('#2a2622', 0.5))}<path d="M-7 -60Q-9 -74 0 -75Q9 -74 8 -60Z" fill="${dk('#2a2622', 0.15)}" /><path d="M3 -74Q9 -72 8 -60L5 -60Q7 -70 3 -74Z" fill="${lt('#2a2622', 0.6)}" /><path d="M-5 -66Q0 -63 5 -66" stroke="${CYAN}" stroke-width="3" ${glow} /><path d="M-14 -34L16 -66" stroke="#2b3038" stroke-width="4" stroke-linecap="round" /></g>`; }
  { // the odds board on its own lattice frame, back across the course
    const bx = 530; const by = 150; const bw = 104; const bh = 44;
    s += `<ellipse cx="${bx + bw / 2}" cy="${by + bh / 2}" rx="80" ry="40" fill="${spill(PINK)}" />`;
    let lat = ''; for (const lx of [bx + 14, bx + bw - 18]) { lat += `M${lx} ${by + bh}V${FAR - 9}M${lx + 4} ${by + bh}V${FAR - 9}`; for (let y = by + bh; y < FAR - 12; y += 6) lat += `M${lx} ${y}L${lx + 4} ${y + 6}`; }
    s += `<path d="${lat}" stroke="#1d1714" stroke-width="0.8" />`;
    s += rect(bx, by, bw, bh, '#0b0809') + `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="none" stroke="${PINK}" stroke-width="0.9" ${bloom} />` + `<rect x="${bx + 3}" y="${by + 3}" width="${bw - 6}" height="${bh - 6}" fill="none" stroke="${LIGHT}" stroke-width="0.5" opacity="0.8" ${glow} />`;
    let lines = stencil(bx + bw / 2, by + 10, 'RACE 7 · WIN', mix(PINK, '#ffffff', 0.35), 4.6, 'middle'); // one glow for the whole board
    [['1', 'PEPPER', '5/2'], ['4', 'GOLD JUNK', '7/1'], ['7', 'LUCKY TAM', '9/1'], ['9', 'NIGHT FERRY', '14/1']].forEach(([n, name, odds], i) => { lines += stencil(bx + 8, by + 18 + i * 6.4, `${n}  ${name}`, mix(LIGHT, '#ffffff', 0.3), 4.5, 'start') + stencil(bx + bw - 8, by + 18 + i * 6.4, odds, mix(LIGHT, '#ffffff', 0.3), 4.5, 'end'); });
    s += `<g ${glow}>${lines}</g>`;
    s += neon(bx + bw / 2, by - 5, '燈籠馬場', PINK, 11);
  }
  // the hoarding and the far rail
  // --- viewing pods: hired glass cabins hovering over the course on two ring rotors, light beams down -----------
  // (owner's reference, 2026-12-02.) Each holds a few people at the glass; the rings glow, a strip under the cabin.
  const pod = (x, y, k, ring, beamTo) => {
    let o = '';
    // beams straight down from the cabin's underside, faint, fading
    // (no filter: a filter on a perfectly vertical line has no area to draw in, so the glow is a wide faint stroke)
    for (const bx of [-9, -3, 3, 9]) { const c = bx % 2 ? VIOLET : CYAN; o += `<path d="M${f(x + bx * k)} ${f(y + 8 * k)}V${beamTo}" stroke="${c}" stroke-width="${f(2.4 * k)}" opacity="0.12" /><path d="M${f(x + bx * k)} ${f(y + 8 * k)}V${beamTo}" stroke="${mix(c, '#ffffff', 0.3)}" stroke-width="${f(0.5 * k)}" opacity="0.6" />`; }
    o += `<ellipse cx="${f(x)}" cy="${f(y + 2 * k)}" rx="${f(46 * k)}" ry="${f(16 * k)}" fill="${spill(ring)}" />`;
    o += `<g transform="translate(${f(x)} ${f(y)}) scale(${k})">`;
    // arms out to the rotors, the two rings seen a little from below
    o += `<path d="M-12 -2L-26 -6M12 -2L26 -6" stroke="#14121a" stroke-width="2.4" />`;
    for (const rx of [-30, 30]) o += `<ellipse cx="${rx}" cy="-6" rx="14" ry="3.4" fill="${ring}" opacity="0.12" /><ellipse cx="${rx}" cy="-6" rx="14" ry="3.4" fill="none" stroke="${mix(ring, '#ffffff', 0.3)}" stroke-width="1.1" ${bloom} /><circle cx="${rx}" cy="-6" r="1.6" fill="#ffffff" opacity="0.9" ${glow} />`;
    // the cabin: a dark rounded shell, the glass front lit cold from inside, people at the window, a strip underneath
    o += `<path d="M-14 6Q-16 -8 -6 -10H8Q16 -10 15 4Q14 8 8 8H-8Q-14 8 -14 6Z" fill="#141219" />`;
    o += `<path d="M-11 4Q-12 -6 -4 -7H6Q11 -7 11 2Q11 5 7 5H-7Q-11 5 -11 4Z" fill="#3a8a9a" opacity="0.55" /><path d="M-11 4Q-12 -6 -4 -7H6Q11 -7 11 2" fill="none" stroke="${CYAN}" stroke-width="0.4" opacity="0.8" />`;
    for (const hx of [-6, -1.5, 4]) o += `<circle cx="${hx}" cy="-1.6" r="1.4" fill="#0b1418" />` + rect(hx - 1.3, -0.4, 2.6, 5, '#0b1418');
    o += `<path d="M-6 -9H8" stroke="#ffffff" stroke-width="0.4" opacity="0.4" />` + rect(-10, 7, 20, 0.8, ring, `${bloom}`) + `<circle cx="13" cy="-4" r="0.6" fill="${RED}" ${glow} />`;
    return o + '</g>';
  };
  s += pod(492, 118, 1, PINK, FAR - 10) + pod(140, 78, 0.55, VIOLET, 140) + pod(630, 64, 0.42, PINK, 150);
  // the hoarding: a run of lit LED panels, each its own colour, bright text, a hot line along the top
  s += rect(0, FAR - 10, W, 10, '#0c0a0b'); let words = '';
  for (const [hx, hw, txt, c] of [[0, 180, 'LANTERN BAY RACING ASSOCIATION', LIGHT], [182, 120, '燈籠馬場 · 1891', PINK], [304, 150, 'TOTE · WIN · PLACE · QUINELLA', CYAN], [456, 130, '金龍酒家 · 夜宵', RED], [588, 132, 'HANG YUEN SYSTEMS', VIOLET]]) {
    s += rect(hx, FAR - 9.4, hw, 8.8, c, 'opacity="0.2"') + rect(hx, FAR - 9.6, hw, 0.6, c, 'opacity="0.9"'); words += stencil(hx + hw / 2, FAR - 3.2, txt, mix(c, '#ffffff', 0.45), 4.4, 'middle');
  }
  s += `<g ${glow}>${words}</g>` + rect(0, FAR - 9.6, W, 0.6, '#ffffff', `opacity="0.25" ${bloom}`);
  s += rect(0, FAR, W, 1.2, '#f2e8d2', 'opacity="0.7"');
  const upEnd = s.length;

  // --- the infield: wet turf mirroring everything behind it ---------------------------------------------
  s += rect(0, FAR + 1, W, INNER - FAR - 1, `url(#${p}-turf)`);
  s = s.slice(0, skyStart) + `<g id="${p}-up">` + s.slice(skyStart, upEnd) + '</g>' + s.slice(upEnd);
  // The wet infield mirrors the lights only: the hoarding's panels, the stand's lamps and its pink tube, the board,
  // the masts, as strips fading down (one mask, no blur). Mirroring the whole scene doubled the picture's cost.
  { let o = '';
    for (const [hx, hw, c] of [[0, 180, LIGHT], [182, 120, PINK], [304, 150, CYAN], [456, 130, RED], [588, 132, VIOLET]]) o += rect(hx, FAR + 1, hw, 14, c, 'opacity="0.16"') + rect(hx, FAR + 1, hw, 1.2, c, 'opacity="0.4"');
    o += rect(6, FAR + 8, 386, 18, SODIUM, 'opacity="0.07"') + rect(6, FAR + 22, 386, 0.8, PINK, 'opacity="0.35"');
    for (let x = 32; x < 392; x += 52) o += rect(x - 3, FAR + 3, 6, 22, SODIUM, 'opacity="0.14"') + rect(x - 0.6, FAR + 3, 1.2, 22, '#ffe2b8', 'opacity="0.3"');
    o += rect(530, FAR + 4, 104, 20, PINK, 'opacity="0.1"') + rect(534, FAR + 6, 1, 18, PINK, 'opacity="0.45"') + rect(629, FAR + 6, 1, 18, PINK, 'opacity="0.45"');
    for (const [sx, c] of [[400, CYAN], [583, PINK], [104, RED]]) o += rect(sx - 2.5, FAR + 3, 5, 24, c, 'opacity="0.2"');
    s += `<g mask="url(#${p}-mi)">${o}</g>`; }
  for (const [fx] of MASTS) s += rect(fx - 2, FAR + 3, 4, 26, FLOOD, `opacity="0.3" mask="url(#${p}-mi)" ${soft}`);
  for (let k = 0; k < 7; k++) s += rect(0, FAR + 3 + k * 4 + r() * 2, W, 0.5 + r() * 0.6, '#0a140e', `opacity="${(0.35 + r() * 0.3).toFixed(2)}"`);

  // --- the near straight: wet and shining, lit lines along both rails, the winning post coming up ----------
  s += rect(0, INNER, W, NEAR - INNER, '#1d1814') + rect(0, INNER, W, NEAR - INNER, `url(#${p}-shade)`);
  s += `<g mask="url(#${p}-mt)"><use href="#${p}-field" transform="translate(0 ${2 * LANE[1] + 2}) scale(1 -1)" opacity="0.28" /></g>`;
  for (const [fx] of MASTS) s += rect(fx + (fx < 360 ? 40 : -60), INNER + 4, 22, NEAR - INNER - 6, FLOOD, `opacity="0.08" ${haze}`); // the masts' light pooled on the wet going
  for (let k = 0; k < 18; k++) s += rect(0, INNER + 3 + k * 4 + r() * 2, W, 0.4 + r() * 0.6, '#16120f', `opacity="${(0.3 + r() * 0.35).toFixed(2)}"`);
  // the inside rail: white, a telemetry strip under it in cyan; the outside rail on our side the same in amber
  s += rect(0, INNER - 6, W, 2, '#f2e8d2') + rect(0, INNER - 6, W, 0.6, '#ffffff', 'opacity="0.6"');
  { let posts = ''; for (let px = 4; px < W; px += 16) posts += rect(px, INNER - 6, 1.2, 7, '#d8ceb6'); s += posts; }
  s += rect(0, INNER + 0.4, W, 0.8, CYAN, `opacity="0.75" ${bloom}`) + rect(0, INNER + 2, W, 3, CYAN, `opacity="0.12" ${soft}`);
  for (const [y, c, o] of [[281, CYAN, 0.5], [299.5, VIOLET, 0.3], [313, PINK, 0.55]]) s += rect(0, y, W, 0.6, c, `opacity="${o}" ${bloom}`);
  for (const [sx, c] of [[96, LIGHT], [200, PINK], [404, CYAN], [582, PINK], [660, VIOLET], [300, SODIUM]]) s += rect(sx - 5, INNER + 3, 10, NEAR - INNER - 6, c, `opacity="0.2" ${haze}`) + rect(sx - 0.8, INNER + 4, 1.6, NEAR - INNER - 10, c, `opacity="0.32" ${soft}`);
  for (const [dx, d] of [[124, '400'], [306, '300'], [470, '200']]) s += rect(dx - 6, INNER - 15, 12, 6, '#0b0a0c') + `<rect x="${dx - 6}" y="${INNER - 15}" width="12" height="6" fill="none" stroke="${CYAN}" stroke-width="0.5" ${glow} />` + stencil(dx, INNER - 10.6, d, mix(CYAN, '#ffffff', 0.4), 4, 'middle', glow) + rect(dx - 0.4, INNER - 9, 0.8, 4, '#d8ceb6');
  s += `<text x="566" y="316" fill="${mix(PINK, '#ffffff', 0.3)}" font-size="9" text-anchor="middle" letter-spacing="1" style="font-family: Rajdhani, 'Arial Narrow', sans-serif; font-weight: 700" transform="skewX(-28) translate(160 0)" opacity="0.75" ${glow}>FINISH 終點</text>`;
  // the winning post and its photo-finish line across the going
  { const wx = 586; s += poly([[wx, INNER - 4], [wx + 3, INNER - 4], [wx - 9, NEAR], [wx - 12, NEAR]], WHITE, `opacity="0.2" ${soft}`) + `<path d="M${wx + 1.5} ${INNER - 4}L${wx - 10.5} ${NEAR}" stroke="${PINK}" stroke-width="0.8" opacity="0.8" ${bloom} />`;
    s += rect(wx, INNER - 26, 2, 22, '#e9e2cf') + rect(wx + 1.4, INNER - 26, 0.6, 22, lt('#e9e2cf', 0.5)) + `<circle cx="${wx + 1}" cy="${INNER - 28}" r="3.8" fill="#d42a48" /><circle cx="${wx + 1}" cy="${INNER - 28}" r="3.8" fill="none" stroke="#e9e2cf" stroke-width="0.7" />` + rect(wx - 3.4, INNER - 20, 2.8, 2.8, '#14100e') + `<circle cx="${wx - 2}" cy="${INNER - 18.6}" r="0.6" fill="${RED}" ${bloom} />`; }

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
  const field = [[520, 0, '#d42a48', '#f2e8d2', 1], [494, 1, '#f2d541', '#1a1a1a', 4], [452, 0, CYAN, '#f2e8d2', 7], [420, 1, VIOLET, VIOLET, 9], [384, 0, '#ffffff', RED, 2], [356, 1, '#3b7a46', '#f2d541', 5], [306, 0, '#ff8a3d', '#1a1a1a', 3], [270, 1, '#2a5fd4', '#f2e8d2', 8]];
  field.sort((a, b) => a[1] - b[1]);
  field.forEach(([hx, lane, silk, cap, num], i) => { s += horse(hx, LANE[lane], 0.62 + lane * 0.06, silk, cap, i % 2 ? 'a' : 'b', pick(['#3a2418', '#22160f', '#4f3320', '#1a1210', '#5a3a24']), num); });
  const fieldEnd = s.length;
  s = s.slice(0, fieldStart) + `<g id="${p}-field">` + s.slice(fieldStart, fieldEnd) + '</g>' + s.slice(fieldEnd);
  // camera drones pacing the leaders, each lens on the field in a faint cone, a red recording light
  const camDrone = (dx, dy, ax, sc = 1) => `<path d="M${f(dx)} ${f(dy + 2)}L${f(ax - 16)} ${LANE[1]}L${f(ax + 16)} ${LANE[1]}Z" fill="${FLOOD}" opacity="0.05" /><g transform="translate(${f(dx)} ${f(dy)}) scale(${sc})"><ellipse cx="-7" cy="-2" rx="5" ry="1" fill="#e8d8c0" opacity="0.2" /><ellipse cx="7" cy="-2" rx="5" ry="1" fill="#e8d8c0" opacity="0.2" />${rect(-7, -1, 14, 1.2, '#1d1714')}<path d="M-3.5 -1.5H3.5L4.4 1.8H-4.4Z" fill="#14100e" /><circle cx="-2.4" cy="0" r="0.7" fill="${RED}" ${bloom} /><circle cx="0" cy="2.6" r="1" fill="#0a0809" /><circle cx="0.3" cy="2.6" r="0.4" fill="${CYAN}" /></g>`;
  s += camDrone(556, 252, 540, 0.9) + camDrone(470, 246, 470, 0.85) + camDrone(380, 256, 376, 0.8);
  // the near rail, on our side: white, an amber strip glowing on the wet
  s += rect(0, NEAR - 2, W, 2.2, '#f2e8d2') + rect(0, NEAR - 2, W, 0.6, '#ffffff', 'opacity="0.6"') + rect(0, NEAR + 0.4, W, 0.8, LIGHT, `opacity="0.8" ${bloom}`);
  { let posts = ''; for (let px = 6; px < W; px += 20) posts += rect(px, NEAR - 2, 1.4, 10, '#d8ceb6'); s += posts; }

  // paper slips drifting through the light
  for (let i = 0; i < 40; i++) { const tx = r() * W; const ty = 140 + r() * 220; const k = ty > NEAR ? 1.2 : 0.6; s += `<rect x="${f(tx)}" y="${f(ty)}" width="${f(3 * k)}" height="${f(2 * k)}" fill="#f2e8d2" opacity="${(0.3 + r() * 0.45).toFixed(2)}" transform="rotate(${Math.round(r() * 90 - 45)} ${f(tx)} ${f(ty)})" />`; }

  // --- rain through the floodlights, the grade, grain and a vignette ------------------------------------
  let far = ''; let near = ''; let lit = '';
  for (let i = 0; i < 160; i++) { const x = r() * (W + 30) - 20; const y = r() * H; const l = 4 + r() * 5; far += `M${f(x)} ${f(y)}l${f(l * 0.2)} ${f(l)}`; }
  for (let i = 0; i < 110; i++) { const x = r() * (W + 30) - 20; const y = r() * H; const l = 9 + r() * 8; near += `M${f(x)} ${f(y)}l${f(l * 0.2)} ${f(l)}`; }
  for (const [fx, ft] of MASTS) for (let i = 0; i < 40; i++) { const d = r(); const y = ft + 16 + d * 150; const x = fx + (r() - 0.5) * (30 + d * 200) + (fx < 360 ? 1 : -1) * d * 50; lit += `M${f(x)} ${f(y)}l1.4 7`; } // the rain shows where the light is
  s += `<path d="${far}" stroke="#e8d0b0" stroke-width="0.4" opacity="0.1" /><path d="${near}" stroke="#f0dcc0" stroke-width="0.6" opacity="0.2" /><path d="${lit}" stroke="${FLOOD}" stroke-width="0.6" opacity="0.4" />`;
  s += rect(VX, VY, VW, VH, LIGHT, 'opacity="0.08" style="mix-blend-mode:soft-light"');
  s += rect(VX, VY, VW, VH, '#000', `filter="url(#${p}-grain)" opacity="0.09" style="mix-blend-mode:overlay"`) + rect(VX, VY, VW, VH, `url(#${p}-vig)`);
  s = s.replace('</defs>', `${extraDefs}</defs>`);
  cache.svg = `<svg viewBox="${VX} ${VY} ${VW} ${VH}" class="scene" role="img" aria-label="The Basin on race night: Lantern Course under amber floodlights in the rain, the field on the wet near straight heading for the post, the Old Stand and the odds board across the course, Glass Heights on the ridge above, the bowl's blocks lit all round, one of your runners on the Old Stand's stair landing" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
  return cache.svg;
}
