// The Night Market (owner, 2026-12-02: "now do the night market the same way", eight rounds; they are in
// docs/mockups/2026-12-02-nightmarket-atmosphere/README.md). Glow street (夜光街) at 3am, Silver Fan violet, seen from a
// rooftop across the lane like Old Town (ui/oldTownArt.js, whose module this grew from), drawn in 720 x 360 coordinates
// and framed on 1000 x 500 from (-150, -170). The Hei Lok, Hei Lok Leisure's casino airship (canon), huge overhead with
// only its lower half in frame, its hull in neon and its gold-lit gambling deck slung below, moored to its mast; neon
// tubes on every block, a gold block wrapped in lit panels, big bold signs, the holo-ads 新 夢 福; an upper shopping
// tier along the lane under eaved Chinese roofs; the third-floor mahjong parlour; on the lane, Madam Rao's Silk & Credit
// Emporium, a counterfeit implant clinic, the Neon Dragon dai pai dong with its cook at the wok, stalls under string
// lights and tin roofs, a thick crowd; our roof along the bottom, one of yours at the parapet. Seeded, pure strings, no
// DOM. Shown as a baked image when there is one (scripts/bake-art.mjs). Replaces the flat nightMarketScene in
// ui/districtArt.js, which re-exports this one.
import { mix as mixLong } from '../../../src/ui/art.js';
/** `mix`, with short colours read right: art.js reads #fff as deep blue, which is why every white-hot tube here came out blue. */
const long = (c) => (c.length === 4 ? `#${[...c.slice(1)].map((k) => k + k).join('')}` : c);
const mix = (a, b, t) => mixLong(long(a), long(b), t);

const W = 720; const H = 360;
const SHADOW = '#1b2340';
const LIGHT = '#b48cff'; // Silver Fan violet
const RED = '#ff3d5f'; const CYAN = '#3de8d8'; const PINK = '#ff5fae'; const GREEN = '#5dff9b'; const VIOLET = '#b48cff';
const FIRE = '#ff9a3d'; const WARM = '#ffd9a0'; const HAZE = '#4a3458';
const STREET = 272;
// The view (owner, 2026-12-02: "zoom a bit out so we don't need to see the people as closely"): the scene is drawn in
// the old 720 x 360 coordinates and framed on a wider 900 x 450 window (still 2:1), so everything is a fifth smaller.
// Round 10 ("a more multilayered view and less street level"): a higher view from a rooftop across the lane, framed on
// 1000 x 500 from (-150, -170): the blocks rise out of the top, a monorail and footbridges cross in layers, and our
// own roof's parapet runs along the bottom, so the lane is a strip far below.
const X0 = -150; const Y0 = -170; const VW = 1000; const VH = 500; const X1 = X0 + VW; const Y1 = Y0 + VH;

function seeded(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const f = (n) => n.toFixed(1);
const rect = (x, y, w, h, fill, extra = '') => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${fill}" ${extra}/>`;
const poly = (pts, fill, extra = '') => `<path d="M${pts.map(([x, y]) => `${f(x)} ${f(y)}`).join('L')}Z" fill="${fill}" ${extra}/>`;

const cache = {};
/** The Night Market at 3am, the same every time. */
export function nightMarketScene() {
  if (cache.svg) return cache.svg;
  const r = seeded(7);
  const pick = (a) => a[Math.floor(r() * a.length)];
  const lt = (c, t = 0.45) => mix(c, LIGHT, t);
  const dk = (c, t = 0.45) => mix(c, SHADOW, t);
  const p = 'nma';
  let s = `<defs>
    <linearGradient id="${p}-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#060514" /><stop offset="0.5" stop-color="#1c0e2c" /><stop offset="0.8" stop-color="#4a1a44" /><stop offset="1" stop-color="#5a2438" /></linearGradient>
    <radialGradient id="${p}-light" cx="1.05" cy="0.5" r="0.8"><stop offset="0" stop-color="${LIGHT}" stop-opacity="0.22" /><stop offset="0.55" stop-color="${LIGHT}" stop-opacity="0.05" /><stop offset="1" stop-color="${LIGHT}" stop-opacity="0" /></radialGradient>
    <linearGradient id="${p}-street" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#241826" /><stop offset="1" stop-color="#0c0912" /></linearGradient>
    <linearGradient id="${p}-fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.9" /><stop offset="1" stop-color="#fff" stop-opacity="0" /></linearGradient>
    <mask id="${p}-ms" maskUnits="userSpaceOnUse" x="${X0}" y="${Y0}" width="${VW}" height="${VH}"><rect x="${X0}" y="${STREET + 2}" width="${VW}" height="${Y1 - STREET - 2}" fill="url(#${p}-fade)" /></mask>
    <linearGradient id="${p}-side" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity="0.45" /><stop offset="0.45" stop-color="#000" stop-opacity="0.08" /><stop offset="1" stop-color="#000" stop-opacity="0" /></linearGradient>
    <linearGradient id="${p}-shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${LIGHT}" stop-opacity="0.06" /><stop offset="0.5" stop-color="#000" stop-opacity="0" /><stop offset="1" stop-color="#000" stop-opacity="0.4" /></linearGradient>
    <linearGradient id="${p}-door" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${WARM}" stop-opacity="0.3" /><stop offset="1" stop-color="${WARM}" stop-opacity="0" /></linearGradient>
    ${[['y', LIGHT], ['r', RED], ['c', CYAN], ['p', PINK], ['g', GREEN], ['f', FIRE], ['w', WARM], ['v', VIOLET]].map(([k, c]) => `<radialGradient id="${p}-sp${k}"><stop offset="0" stop-color="${c}" stop-opacity="0.5" /><stop offset="0.45" stop-color="${c}" stop-opacity="0.15" /><stop offset="1" stop-color="${c}" stop-opacity="0" /></radialGradient>`).join('')}
    <linearGradient id="${p}-railglow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${PINK}" stop-opacity="0.16" /><stop offset="1" stop-color="${PINK}" stop-opacity="0" /></linearGradient>
    <pattern id="${p}-scan" width="4" height="2" patternUnits="userSpaceOnUse"><rect width="4" height="0.7" fill="#bff" opacity="0.18" /></pattern>
    <filter id="${p}-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.4" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
    <filter id="${p}-bloom" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur in="SourceGraphic" stdDeviation="1.1" result="a" /><feGaussianBlur in="SourceGraphic" stdDeviation="4.5" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="b" /><feMergeNode in="a" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
    <filter id="${p}-haze"><feGaussianBlur stdDeviation="8" /></filter>
    <filter id="${p}-soft"><feGaussianBlur stdDeviation="1.2" /></filter>
    <filter id="${p}-smoke"><feGaussianBlur stdDeviation="3" /></filter>
    <radialGradient id="${p}-room" cx="0.5" cy="0.05" r="1"><stop offset="0" stop-color="#fff6dc" stop-opacity="0.9" /><stop offset="0.45" stop-color="#ffd890" stop-opacity="0.35" /><stop offset="1" stop-color="#1a0818" stop-opacity="0.45" /></radialGradient>
    <linearGradient id="${p}-up" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#08061a" stop-opacity="0.62" /><stop offset="0.5" stop-color="#1a0a2a" stop-opacity="0.2" /><stop offset="0.8" stop-color="#ff4f9a" stop-opacity="0.1" /><stop offset="1" stop-color="#ff8a4a" stop-opacity="0.3" /></linearGradient>
    <filter id="${p}-grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.3" numOctaves="2" seed="4" /><feColorMatrix type="saturate" values="0" /></filter>
    <radialGradient id="${p}-vig" cx="0.5" cy="0.5" r="0.75"><stop offset="0.5" stop-color="#000" stop-opacity="0" /><stop offset="1" stop-color="#04020a" stop-opacity="0.6" /></radialGradient>
  </defs>`;
  const glow = `filter="url(#${p}-glow)"`; const bloom = `filter="url(#${p}-bloom)"`; const haze = `filter="url(#${p}-haze)"`; const soft = `filter="url(#${p}-soft)"`;
  const spill = (c) => `url(#${p}-sp${{ [LIGHT]: 'y', [RED]: 'r', [CYAN]: 'c', [PINK]: 'p', [GREEN]: 'g', [FIRE]: 'f', [WARM]: 'w', [VIOLET]: 'v' }[c] ?? 'w'})`;

  // A person at one scale: 36 px tall at the shopfronts (k scales it). Facing us: a head with a lit cheek and hair, a
  // neck, sloped shoulders, arms with hands, a coat with its lit edge on the right, legs. Built to read at small sizes.
  let seen = 0;
  const human = ({ x, y, k = 1, coat = '#2a2a30', skin = '#b07a58', hair = '#141214', bun = false, apron = null, arms = 'down', legs = true, light = LIGHT }) => {
    const L = (c, t) => mix(c, seen % 2 ? '#ff9ac8' : light, Math.min(1, t * 1.35)); let o = `<g transform="translate(${f(x)} ${f(y)}) scale(${k})">`;
    if (legs) o += `<ellipse cx="0" cy="0.4" rx="6" ry="1.2" fill="#000" opacity="0.45" />` + rect(-3.2, -15, 2.8, 15, dk(coat, 0.45)) + rect(0.4, -15, 2.8, 15, dk(coat, 0.3)) + rect(2.4, -15, 0.8, 15, L(coat, 0.3)) + rect(-3.6, -1.2, 3.4, 1.4, '#0c0c0e') + rect(0.2, -1.2, 3.6, 1.4, '#0c0c0e');
    o += `<path d="M-5 -14L-5.6 -23.6Q-5.2 -26.4 -2.4 -27H2.4Q5.2 -26.4 5.6 -23.6L5 -14Z" fill="${coat}" /><path d="M2.4 -27Q5.2 -26.4 5.6 -23.6L5 -14H3.4L3.8 -23.4Q3.6 -26 2.4 -27Z" fill="${L(coat, 0.45)}" />`;
    if (apron) o += `<path d="M-3.4 -22H3.4L3.8 -13H-3.8Z" fill="${apron}" /><path d="M-3.4 -22L-2 -26M3.4 -22L2 -26" stroke="${apron}" stroke-width="0.5" />`;
    if (arms === 'down') o += `<path d="M-5.2 -24.6Q-6.6 -20 -6.4 -15.4" stroke="${dk(coat, 0.2)}" stroke-width="2" stroke-linecap="round" fill="none" /><path d="M5.2 -24.6Q6.6 -20 6.4 -15.4" stroke="${L(coat, 0.35)}" stroke-width="2" stroke-linecap="round" fill="none" /><circle cx="-6.4" cy="-14.6" r="1" fill="${dk(skin, 0.2)}" /><circle cx="6.4" cy="-14.6" r="1" fill="${L(skin, 0.3)}" />`;
    else o += `<path d="M-5.2 -24.6Q-6.4 -20 -4 -17.4L1 -17" stroke="${dk(coat, 0.2)}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none" /><path d="M5.2 -24.6Q6.4 -20 4 -17.4L-1 -17" stroke="${L(coat, 0.35)}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none" /><circle cx="1.6" cy="-17" r="1" fill="${L(skin, 0.3)}" /><circle cx="-1.6" cy="-17" r="1" fill="${dk(skin, 0.15)}" />`; // arms folded or on a counter
    o += rect(-1, -29, 2, 2.4, dk(skin, 0.25)) + `<ellipse cx="0" cy="-31.6" rx="2.6" ry="3" fill="${dk(skin, 0.15)}" /><path d="M0.4 -34.5A2.6 3 0 0 1 0.4 -28.7Q2 -31.6 0.4 -34.5Z" fill="${L(skin, 0.4)}" />`;
    if (++seen % 4 === 0 && k > 0.6) o += `<circle cx="0" cy="-31.8" r="6" fill="${spill(seen % 8 ? CYAN : PINK)}" /><rect x="-2.5" y="-32.5" width="5" height="1.3" rx="0.6" fill="${seen % 8 ? '#c8fffa' : '#ffd0ea'}" />`; // chrome eyes
    o += `<path d="M-2.8 -31Q-3 -35.4 0 -35.2Q3 -35.4 2.8 -31.6Q2 -33.6 0 -33.6Q-1.8 -33.6 -2.8 -31Z" fill="${hair}" />` + (bun ? `<circle cx="0" cy="-35.6" r="1.4" fill="${hair}" /><circle cx="0.5" cy="-36" r="0.5" fill="${L(hair, 0.5)}" />` : '');
    return o + '</g>';
  };
  const fogBand = (y, h, op) => `<rect x="${X0}" y="${y}" width="${VW}" height="${h}" fill="#7a3a7a" opacity="${op * 0.8}" ${haze} /><rect x="140" y="${y + h * 0.25}" width="440" height="${h * 0.5}" fill="#ffc070" opacity="${op * 0.5}" ${haze} />`;
  const street = []; // [x, colour, width, strength] for the wet street to mirror

  // --- the sky: low cloud with the city's warm light under it, sodium from the right ---------------------------
  s += rect(X0, Y0, VW, VH, `url(#${p}-sky)`);
  for (const [cx0, cy0, rx, ry] of [[110, 24, 230, 24], [420, 12, 260, 22], [650, 36, 200, 24], [300, 60, 180, 14]]) s += `<ellipse cx="${cx0}" cy="${cy0}" rx="${rx}" ry="${ry}" fill="#141214" opacity="0.9" ${haze} /><ellipse cx="${cx0 + 10}" cy="${cy0 + ry * 0.75}" rx="${rx * 0.8}" ry="${ry * 0.35}" fill="${FIRE}" opacity="0.13" ${haze} />`;
  s += `<ellipse cx="380" cy="160" rx="400" ry="90" fill="${FIRE}" opacity="0.14" ${haze} />` + rect(X0, Y0, VW, VH, `url(#${p}-light)`);

  // --- the hill behind, the tenements climbing it in rows of haze ------------------------------------------------
  s += poly([[X0, 70], [0, 62], [120, 44], [260, 56], [420, 30], [560, 50], [720, 38], [X1, 50], [X1, 240], [X0, 240]], mix('#0b0b0e', HAZE, 0.3));
  let lights = ''; for (let i = 0; i < 30; i++) lights += `M${f(X0 + r() * VW)} ${f(56 + r() * 40)}h1.2v1h-1.2Z`; s += `<path d="${lights}" fill="${WARM}" opacity="0.5" />`;
  const hillRow = (base, depth, hmin) => {
    const col = mix('#0c0c0f', HAZE, 0.42 - depth * 0.12); let o = ''; let x = X0 - 8;
    while (x < X1) {
      const w = 20 + r() * 24; const h = hmin + r() * 30; const y = base - h;
      o += rect(x, y, w, h + 50, col) + rect(x, y, w * 0.3, h + 50, mix(col, '#050506', 0.25)) + rect(x + w - 1, y, 1, h + 50, lt(col, 0.3));
      const crown = r();
      if (crown < 0.3) o += rect(x + w * 0.2, y - 5, 6, 5, col) + rect(x + w * 0.2 + 1, y - 6, 4, 1, col); // a water tank
      else if (crown < 0.45) o += rect(x + w * 0.7, y - 12, 0.7, 12, col) + `<circle cx="${f(x + w * 0.7 + 0.35)}" cy="${f(y - 12.3)}" r="0.6" fill="${RED}" opacity="0.7" />`;
      const px = depth < 2 ? 3 : 3.6; const py = px * 1.25; const z = px * 0.5; const cols = Math.floor((w - 2) / px); const x0 = x + (w - cols * px) / 2 + (px - z) / 2;
      let warm = ''; let blue = '';
      for (let wy = y + 3; wy < base + 34; wy += py) for (let c = 0; c < cols; c++) { const q = r(); const sq = `M${f(x0 + c * px)} ${f(wy)}h${f(z)}v${f(z)}h-${f(z)}Z`; if (q < 0.16) warm += sq; else if (q < 0.19) blue += sq; }
      o += `<path d="${warm}" fill="${WARM}" opacity="${(0.3 + depth * 0.12).toFixed(2)}" /><path d="${blue}" fill="#8fd4ff" opacity="${(0.25 + depth * 0.1).toFixed(2)}" />`;
      if (depth >= 1 && r() < 0.12) { const c = pick([PINK, RED, CYAN, LIGHT, GREEN]); const sy = y + 6; const sx = x + w - 5; o += `<ellipse cx="${f(sx + 2)}" cy="${f(sy + 7)}" rx="8" ry="11" fill="${spill(c)}" />` + rect(sx, sy, 4, 14, '#0c0b0c') + rect(sx, sy, 4, 14, c, `opacity="0.5" ${bloom}`) + rect(sx + 1.2, sy + 2, 1.6, 10, '#0c0b0c', 'opacity="0.5"'); }
      x += w + 1 + r() * 2;
    }
    return o;
  };
  s += hillRow(112, 0, 34) + fogBand(84, 50, 0.2) + hillRow(138, 1, 40) + fogBand(112, 50, 0.16) + hillRow(166, 2, 48) + fogBand(150, 50, 0.14);

  // --- the street row: six tenements, Block 9 and its iron stairwell on the right ---------------------------------
  const blocks = [[0, 96], [118, 120], [230, 88], [336, 132], [478, 104], [586, 136], [-98, 96], [724, 92], [-196, 96], [818, 96]];
  const tops = [];
  for (let i = 0; i < blocks.length; i++) {
    const [x, w] = blocks[i]; const top = [-260, -60, -230, -30, -6, -80, -140, -190, -110, -220][i] + r() * 10; tops.push(top);
    const c = dk(['#2e2638', '#262a3e', '#33243a', '#282a40', '#2c3036', '#30263a', '#2a2438', '#282c40', '#302638', '#262a3c'][i], 0.3);
    s += rect(x, top, w, STREET - top, c) + rect(x, top, w, STREET - top, `url(#${p}-shade)`) + rect(x, top, w * 0.3, STREET - top, `url(#${p}-side)`);
    s += rect(x + w - 3, top, 3, STREET - top, lt(c, 0.45)) + rect(x, top, w, 2, lt(c, 0.3)) + rect(x - 1, top - 2, w + 2, 2, dk(c, 0.3));
    // the roof: water tanks, an aerial, a rooftop shed
    s += rect(x + 8, top - 10, 12, 8, dk(c, 0.2)) + rect(x + 9, top - 12, 10, 2, dk(c, 0.1)) + rect(x + 18, top - 10, 2, 8, lt(c, 0.3));
    if (i % 2) s += rect(x + w * 0.6, top - 26, 0.8, 24, '#2a2a2e') + `<path d="M${f(x + w * 0.6 - 6)} ${f(top - 20)}h12M${f(x + w * 0.6 - 4)} ${f(top - 16)}h8" stroke="#2a2a2e" stroke-width="0.6" /><circle cx="${f(x + w * 0.6 + 0.4)}" cy="${f(top - 26.5)}" r="0.8" fill="${RED}" ${bloom} />`;
    // floor slabs: a faint band every storey
    let slab = ''; for (let y = top + 8; y < STREET - 40; y += 20) slab += `M${x} ${y}h${w}`; s += `<path d="${slab}" stroke="#000" stroke-width="1.2" opacity="0.2" />`;
    // a drainpipe down the face
    s += rect(x + w - 8, top + 4, 1.6, STREET - top - 4, dk(c, 0.3)) + rect(x + w - 6.8, top + 4, 0.4, STREET - top - 4, lt(c, 0.3));
    // window bays on one grid: caged balconies, curtains, the blue of a television, air-con boxes dripping, laundry
    // (batched: one path per kind of thing per block, the cost pass)
    const sq = (x1, y1, w1, h1) => `M${f(x1)} ${f(y1)}h${f(w1)}v${f(h1)}h${f(-w1)}Z`;
    const B = { frame: '', dark: '', tv: '', lit: ['', '', ''], curtain: '', door: '', bulb: '', cage: '', bars: '', pot: '', leaf: '', ac: '', acRim: '', fan: '', drip: '', line: '', wash: ['', '', '', '', ''] };
    for (let wy = top + 10; wy < STREET - 44; wy += 20) {
      if (wy < Y0 - 14) continue;
      for (let wx = x + 6; wx < x + w - 18; wx += 20) {
        const q = r(); const on = q < 0.42; const tv = !on && q < 0.5;
        B.frame += sq(wx - 1, wy - 1, 15, 13);
        if (on) { B.lit[Math.floor(r() * 3)] += sq(wx, wy, 13, 11); B.door += sq(wx, wy, 13, 11); B.curtain += sq(wx, wy, r() < 0.5 ? 4 : 13, 11); if (r() < 0.3) B.bulb += `M${f(wx + 6.2)} ${f(wy + 2)}h1.6v1.6h-1.6Z`; } else if (tv) B.tv += sq(wx, wy, 13, 11); else B.dark += sq(wx, wy, 13, 11);
        if (r() < 0.35) { B.ac += sq(wx + 14, wy + 6, 6, 5); B.acRim += sq(wx + 19, wy + 6, 1, 5); B.fan += sq(wx + 15.6, wy + 7.2, 2.8, 2.6); if (r() < 0.5) B.drip += sq(wx + 16.6, wy + 11, 0.5, 4 + r() * 6); }
      }
    }
    s += `<path d="${B.frame}" fill="${dk(c, 0.5)}" /><path d="${B.dark}" fill="#0d0f13" /><path d="${B.tv}" fill="#5a9ac8" opacity="0.55" />`;
    B.lit.forEach((d, k) => { s += `<path d="${d}" fill="${['#ffcf8a', '#e58a5a', '#a878d8'][k]}" opacity="${[0.92, 0.62, 0.34][k]}" />`; });
    s += `<path d="${B.door}" fill="url(#${p}-door)" /><path d="${B.curtain}" fill="#8a4a2a" opacity="0.3" /><path d="${B.bulb}" fill="#fff4dc" ${glow} />`;
    s += `<path d="${B.cage}" fill="none" stroke="${mix('#5a606c', LIGHT, 0.1)}" stroke-width="0.7" /><path d="${B.bars}" stroke="#4a4f5a" stroke-width="0.45" />`;
    s += `<path d="${B.pot}" fill="#2f5a2a" /><path d="${B.leaf}" fill="#2a4a24" /><path d="${B.ac}" fill="#454a55" /><path d="${B.acRim}" fill="${lt('#454a55', 0.5)}" /><path d="${B.fan}" fill="#2a2e36" /><path d="${B.drip}" fill="#9ab8d0" opacity="0.35" />`;
    s += `<path d="${B.line}" stroke="#5a606c" stroke-width="0.6" />`; ['#8a3a3a', '#3a5a7a', '#c9c2b0', '#5a7a4a', '#7a5a8a'].forEach((col, k) => { s += `<path d="${B.wash[k]}" fill="${col}" opacity="0.85" />`; });
    s += rect(x, top, w, STREET - top, `url(#${p}-up)`); // dark at the crown, the market's light climbing from the lane
    // the shopfront level: a dark band, a shutter or a lit window
    s += rect(x, STREET - 40, w, 3, mix(c, '#08080a', 0.3)) + rect(x, STREET - 37, w, 37, mix(c, '#08080a', 0.6));
    if (i === 0 || i === 4 || i === 2) { const sx0 = i === 2 ? x + 54 : x + 8; const sw = i === 2 ? 28 : w - 16; s += rect(sx0, STREET - 30, sw, 30, '#1c1e22'); let sh = ''; for (let y = STREET - 29; y < STREET; y += 2) sh += `M${sx0} ${y}h${sw}`; s += `<path d="${sh}" stroke="#2a2d33" stroke-width="0.7" />` + rect(sx0, STREET - 30, sw, 1, lt('#2a2d33', 0.4)); }
    if (false) { s += rect(x + 8, STREET - 30, w - 16, 30, '#1c1e22'); let sh = ''; for (let y = STREET - 29; y < STREET; y += 2) sh += `M${x + 8} ${y}h${w - 16}`; s += `<path d="${sh}" stroke="#2a2d33" stroke-width="0.7" />` + rect(x + 8, STREET - 30, w - 16, 1, lt('#2a2d33', 0.4)); }
  }
  // cables strung across the alley between the blocks, sagging, a bare bulb on one
  { let cab = ''; for (const [a, b, y, sag] of [[-90, 118, 160, 12], [0, 230, 150, 14], [96, 336, 176, 10], [230, 478, 140, 16], [336, 586, 168, 12], [478, 720, 150, 14], [0, 720, 120, 22], [704, 810, 140, 10]]) cab += `M${a} ${y}Q${(a + b) / 2} ${y + sag * 2} ${b} ${y - 4}`;
    s += `<path d="${cab}" stroke="#16171b" stroke-width="0.8" fill="none" opacity="0.9" />`;
    for (const [bx, by] of [[160, 162], [404, 156], [536, 170]]) s += `<ellipse cx="${bx}" cy="${by + 4}" rx="12" ry="9" fill="${spill(WARM)}" />` + rect(bx - 0.3, by, 0.6, 3, '#16171b') + `<circle cx="${bx}" cy="${by + 4}" r="1.4" fill="#fff0c8" ${bloom} />`; }


  // --- more neon: LED strips along balcony rails, a holo-ad off the mahjong block, a tube under the tea shop's awning ---
  { let strips = { [PINK]: '', [CYAN]: '', [VIOLET]: '' };
    for (let i = 0; i < blocks.length; i++) { const [x, w] = blocks[i]; for (let y = Math.max(tops[i], 0) + 30; y < STREET - 50; y += 20) if (r() < 0.16) { const c = pick([PINK, CYAN, VIOLET]); const a = x + 6 + Math.floor(r() * 3) * 20; strips[c] += `M${a - 1} ${y + 11.4}h${f(Math.min(w - 12, 20 + r() * 40))}`; } }
    for (const [c, d] of Object.entries(strips)) s += `<path d="${d}" stroke="${c}" stroke-width="3" opacity="0.18" /><path d="${d}" stroke="${mix(c, '#fff', 0.4)}" stroke-width="0.6" />`; }
  // the three holo-ads hanging in the air over the market (新, 夢, 福), scanlines, flickering, each on its projector beam
  for (const [hx, hy, hw, hh, c, t] of [[-120, -110, 90, 50, CYAN, '新'], [560, -150, 120, 64, PINK, '夢'], [318, 70, 60, 40, GREEN, '福']]) {
    s += `<ellipse cx="${hx + hw / 2}" cy="${hy + hh / 2}" rx="${hw * 0.8}" ry="${hh * 0.9}" fill="${spill(c)}" />` + rect(hx, hy, hw, hh, c, 'opacity="0.09"') + rect(hx, hy, hw, hh, `url(#${p}-scan)`) + `<rect x="${hx}" y="${hy}" width="${hw}" height="${hh}" fill="none" stroke="${c}" stroke-width="0.6" opacity="0.6" />`;
    s += `<text x="${hx + hw / 2}" y="${hy + hh * 0.8}" class="da-neon" fill="${mix(c, '#fff', 0.25)}" font-size="${hh * 0.74}" text-anchor="middle" opacity="0.3" stroke="${c}" stroke-width="5">${t}</text><text x="${hx + hw / 2}" y="${hy + hh * 0.8}" class="da-neon" fill="${mix(c, '#fff', 0.45)}" font-size="${hh * 0.74}" text-anchor="middle" opacity="0.92">${t}</text>` + rect(hx, hy, hw, hh, `url(#${p}-scan)`) + `<path d="M${hx + hw / 2} ${hy + hh}L${hx + hw / 2 + 8} ${hy + hh + 50}" stroke="${c}" stroke-width="5" opacity="0.07" />`; }

  // --- the neon down the facades: herbal tea, bone-setter, pawnshop, ice café, mahjong; Block 9's number --------
  const sign = (x, y, text, c, w = 9, h = null) => {
    const chars = [...text]; const hh = h ?? chars.length * w * 1.05 + 2; const step = (hh - 2) / chars.length;
    let o = `<ellipse cx="${x}" cy="${f(y + hh / 2)}" rx="${f(w + 12)}" ry="${f(hh * 0.85 + 6)}" fill="${spill(c)}" />` + rect(x - w / 2, y, w, hh, '#0c0b10') + `<rect x="${f(x - w / 2 + 0.6)}" y="${f(y + 0.6)}" width="${f(w - 1.2)}" height="${f(hh - 1.2)}" fill="none" stroke="${c}" stroke-width="0.7" ${bloom} />`;
    chars.forEach((ch, i) => { o += `<text x="${f(x)}" y="${f(y + 1 + step * (i + 0.8))}" class="da-neon" fill="${mix(c, '#ffffff', 0.35)}" font-size="${f(Math.min(step * 0.86, w * 0.86))}" text-anchor="middle">${ch}</text>`; });
    o += rect(x + w / 2, y + 2, 5, 0.8, '#2b2f36') + rect(x + w / 2, y + hh - 3, 5, 0.8, '#2b2f36');
    street.push([x, c, w, 0.55]);
    return o;
  };
  const hsign = (x, y, text, c, size = 7) => {
    const w = [...text].length * size + 6;
    street.push([x + w / 2, c, w * 0.6, 0.35]);
    return `<ellipse cx="${f(x + w / 2)}" cy="${f(y + size / 2 + 1)}" rx="${f(w * 0.75)}" ry="${f(size + 6)}" fill="${spill(c)}" />` + rect(x, y, w, size + 3, '#0c0b10') + `<rect x="${f(x + 0.6)}" y="${f(y + 0.6)}" width="${f(w - 1.2)}" height="${f(size + 1.8)}" fill="none" stroke="${c}" stroke-width="0.6" ${bloom} />`
      + `<text x="${f(x + w / 2)}" y="${f(y + size + 0.6)}" class="da-neon" fill="${mix(c, '#ffffff', 0.35)}" font-size="${size}" text-anchor="middle" ${glow}>${text}</text>`;
  };
  s += hsign(560, 84, '銀扇', LIGHT, 7);
  s += sign(458, 104, '醫館', CYAN, 11);


  // --- round 3, the owner's three pictures (a corner block wrapped in lit panels and signs, a market seen from above with
  // its stall roofs glowing, a mall's floor-edge lines): the light comes from the market itself --------------------------
  { const ORANGE = '#ff8a2a'; let o = '';
    // the tall block over the dragon wrapped in lit panels, a lantern-lit facade, red bands of sign down its edges
    { const [bx, bw] = blocks[4]; let pan = ''; let dim = ''; for (let y = 0; y < 200; y += 9) for (let x = bx + 4; x < bx + bw - 6; x += 8) (r() < 0.93 ? (pan += `M${x} ${y}h6.4v7h-6.4Z`) : (dim += `M${x} ${y}h6.4v7h-6.4Z`));
      o += `<ellipse cx="${bx + bw / 2}" cy="100" rx="${bw}" ry="130" fill="${ORANGE}" opacity="0.18" ${haze} />` + rect(bx, -4, bw, 208, '#2a1408') + `<path d="M${bx - 14} 0Q${bx - 4} -2 ${bx + 6} -14H${bx + bw - 6}Q${bx + bw + 4} -2 ${bx + bw + 14} 0Q${bx + bw / 2} -6 ${bx - 14} 0Z" fill="#5a1a14" /><path d="M${bx - 14} 0Q${bx + bw / 2} -6 ${bx + bw + 14} 0" stroke="#ffd27a" stroke-width="3" opacity="0.35" fill="none" /><path d="M${bx - 14} 0Q${bx + bw / 2} -6 ${bx + bw + 14} 0" stroke="#fff0c0" stroke-width="0.8" fill="none" />` + rect(bx + 10, -20, bw - 20, 6, '#3a1410') + `<path d="M${bx + 10} -20q-4 -4 -2 -8M${bx + bw - 10} -20q4 -4 2 -8" stroke="#3a1410" stroke-width="2" fill="none" />` + `<path d="${pan}" fill="#ffb04a" opacity="0.9" /><path d="${dim}" fill="#5a2a10" />`;
      let mull = ''; for (let x = bx + 3.2; x < bx + bw - 4; x += 8) mull += `M${x} -4v208`; o += `<path d="${mull}" stroke="#2a1408" stroke-width="1.2" />`;
      for (const [sx, t, c] of [[bx - 2, '大排檔通宵', RED], [bx + bw - 12, '夜光街美食', CYAN]]) { const ch = [...t]; o += rect(sx, 8, 14, ch.length * 15 + 6, '#1a0a0a') + `<rect x="${sx + 0.8}" y="8.8" width="12.4" height="${ch.length * 15 + 4.4}" fill="none" stroke="${c}" stroke-width="1.6" ${glow} />`; ch.forEach((k, i) => { o += `<text x="${sx + 7}" y="${22 + i * 15}" class="da-neon" fill="${mix(c, '#fff', 0.7)}" font-size="12.5" text-anchor="middle">${k}</text>`; }); }
      o += rect(bx + 20, 96, bw - 40, 26, '#1a0a0a') + `<rect x="${bx + 21}" y="97" width="${bw - 42}" height="24" fill="${CYAN}" opacity="0.2" stroke="${CYAN}" stroke-width="1.4" ${glow} /><text x="${bx + bw / 2}" y="115" class="da-neon" fill="#f4ffff" font-size="15" text-anchor="middle">串燒</text>`;
      street.push([bx + bw / 2, ORANGE, bw * 0.8, 0.45]); }
    // floor-edge lines in orange along two blocks, like a mall's floors seen at night
    { let d = ''; for (const i of [1, 6]) { const [bx, bw] = blocks[i]; for (let y = Math.max(tops[i], Y0) + 20; y < STREET - 50; y += 20) d += `M${bx} ${y + 12.6}h${bw}`; }
      o += `<path d="${d}" stroke="${ORANGE}" stroke-width="3" opacity="0.28" /><path d="${d}" stroke="#ffd0a0" stroke-width="0.6" />`; }
    // big bold signs over the lane, as in the market picture: filled with their colour, thick glowing tubes, big words
    const big = (x, y, w, h, t, c, size, vert = false) => { const hot = mix(c, '#fff', 0.78); let g = `<ellipse cx="${x + w / 2}" cy="${y + h / 2}" rx="${w * 0.8 + 34}" ry="${h * 0.7 + 34}" fill="${c}" opacity="0.3" ${haze} />`;
      g += rect(x + 2, y + 3, w, h, '#000', 'opacity="0.5"') + rect(x, y, w, h, mix(c, '#0a0612', 0.9)) + rect(x + 3, y + 3, w - 6, h - 6, c, 'opacity="0.1"');
      g += `<rect x="${x + 1.5}" y="${y + 1.5}" width="${w - 3}" height="${h - 3}" rx="1.5" fill="none" stroke="${c}" stroke-width="5" opacity="0.4" /><rect x="${x + 1.5}" y="${y + 1.5}" width="${w - 3}" height="${h - 3}" rx="1.5" fill="none" stroke="${mix(c, '#fff', 0.4)}" stroke-width="1.6" />`;
      const word = (tx, ty, k) => `<text x="${tx}" y="${ty}" class="da-neon" fill="${c}" stroke="${c}" stroke-width="3.4" opacity="0.45" font-size="${size}" text-anchor="middle" ${soft}>${k}</text><text x="${tx}" y="${ty}" class="da-neon" fill="${hot}" font-size="${size}" text-anchor="middle">${k}</text>`;
      if (vert) { const step = (h - 6) / [...t].length; [...t].forEach((k, i) => { g += word(x + w / 2, y + 3 + step * i + step / 2 + size * 0.36, k); }); }
      else g += word(x + w / 2, y + h / 2 + size * 0.36, t);
      g += rect(x + 6, y - 7, 1.4, 7, '#3a3444') + rect(x + w - 7.4, y - 7, 1.4, 7, '#3a3444') + rect(x + 2, y - 8, w - 4, 1.6, '#3a3444'); street.push([x + w / 2, c, w * 0.6, 0.6]); return g; };
    o += big(-140, 2, 36, 104, '夜光街', RED, 27, true) + big(150, 100, 104, 34, '海鮮酒家', '#ffc83a', 21) + big(760, 26, 82, 50, '找換', '#4a9aff', 32) + big(258, 62, 34, 92, '電子城', PINK, 24, true) + big(700, 112, 90, 32, '茶餐廳', ORANGE, 22);
    s += o; }

  // --- round 4 (owner: "more neon on the buildings and a two tier level with some Chinese style roofing"): neon outlines
  // on every block (a tube up each lit edge, one along every roof line), and an upper shopping tier along the whole lane:
  // a gallery deck on brackets, shops lit behind glass, people strolling, a glass rail, under eaved Chinese tiled roofs --
  { const tubes = { [CYAN]: '', [PINK]: '', ['#ff8a2a']: '', [VIOLET]: '' }; const tc = Object.keys(tubes);
    for (let i = 0; i < blocks.length; i++) { const [bx, bw] = blocks[i]; const t = Math.max(tops[i], Y0 - 4); const c = tc[i % 4];
      tubes[c] += `M${bx + bw - 0.6} ${STREET - 60}V${t + 1}H${bx + 0.6}`; if (i % 3 === 0) tubes[tc[(i + 1) % 4]] += `M${bx + 0.6} ${t + 1}V${STREET - 60}`; }
    for (const [c, d] of Object.entries(tubes)) s += `<path d="${d}" stroke="${c}" stroke-width="3.2" fill="none" opacity="0.22" /><path d="${d}" stroke="${mix(c, '#fff', 0.45)}" stroke-width="0.7" fill="none" />`; }
  { const deck = 214; const shopTop = 182; let o = '';
    // the shops behind glass on the upper tier, each lit its own colour, its sign band and goods
    const SH = [['#ffb04a', '金飾'], ['#ff5fae', '時裝'], ['#3de8d8', '手機'], ['#b48cff', '遊戲'], ['#ffd27a', '餅家'], ['#5dff9b', '藥材'], ['#ff8a2a', '玩具'], ['#4a7aff', '鐘錶']];
    let k = 0; for (let x = X0; x < X1; ) { const w = 44 + r() * 26; const [c, t] = SH[k++ % SH.length];
      o += rect(x, shopTop, w, deck - shopTop, '#120c14') + rect(x + 2, shopTop + 8, w - 4, deck - shopTop - 8, mix(c, '#3a1830', 0.3)) + rect(x + 2, shopTop + 8, w - 4, deck - shopTop - 8, `url(#${p}-room)`);
      for (let gx = x + 6; gx < x + w - 6; gx += 6) o += rect(gx, deck - 12 - r() * 8, 3.6, 4 + r() * 6, pick(['#e9e2cf', '#2a2a34', mix(c, '#fff', 0.4)]), 'opacity="0.8"');
      o += rect(x, shopTop, w, 8, '#0c0a10') + `<text x="${f(x + w / 2)}" y="${shopTop + 6.6}" class="da-neon" fill="${mix(c, '#fff', 0.7)}" font-size="7" text-anchor="middle">${t}</text>` + `<path d="M${f(x)} ${shopTop + 8}h${f(w)}" stroke="${c}" stroke-width="2" opacity="0.5" />` + rect(x + w - 1, shopTop, 1.4, deck - shopTop, '#0c0a10');
      street.push([x + w / 2, c, w * 0.4, 0.25]); x += w; }
    // people strolling on the gallery
    for (let i = 0; i < 12; i++) { const px = X0 + 20 + r() * (VW - 40); o += human({ x: px, y: deck, k: 0.78, coat: pick(['#2a2a34', '#4a2a3a', '#2a3a3a', '#3a3030', '#2a2a44']), skin: pick(['#b07a58', '#8a5a3c', '#c08a68']), hair: pick(['#141214', '#2a1a14']) }); }
    // the deck, its orange underside light, brackets, and a glass rail with a cyan top line
    o += rect(X0, deck, VW, 5, '#1e1a20') + rect(X0, deck, VW, 0.8, lt('#1e1a20', 0.5)) + `<path d="M${X0} ${deck + 5.4}H${X1}" stroke="#ff8a2a" stroke-width="3" opacity="0.3" /><path d="M${X0} ${deck + 5.4}H${X1}" stroke="#ffd0a0" stroke-width="0.6" />`;
    let br = ''; for (let x = X0 + 20; x < X1; x += 60) br += `M${x} ${deck + 5}l-8 10M${x} ${deck + 5}l8 10`; o += `<path d="${br}" stroke="#2a2428" stroke-width="1.4" />`;
    o += rect(X0, deck - 9, VW, 9, '#bfe8f0', 'opacity="0.08"') + `<path d="M${X0} ${deck - 9}H${X1}" stroke="${CYAN}" stroke-width="2.4" opacity="0.25" /><path d="M${X0} ${deck - 9}H${X1}" stroke="${mix(CYAN, '#fff', 0.45)}" stroke-width="0.5" />`;
    let posts = ''; for (let x = X0 + 6; x < X1; x += 18) posts += `M${x} ${deck - 9}V${deck}`; o += `<path d="${posts}" stroke="#3a3a44" stroke-width="0.6" />`;
    // the eaved Chinese roofs over the tier: tiled, the eaves sweeping up at each end, a ridge with its ornaments, gold neon along the eave
    const roof = (a, b, y, tile) => { const d = `M${a - 10} ${y - 5}Q${a - 2} ${y + 5} ${a + 14} ${y + 5}H${b - 14}Q${b + 2} ${y + 5} ${b + 10} ${y - 5}L${b - 6} ${y - 15}H${a + 6}Z`;
      let tl = ''; for (let x = a + 6; x < b - 4; x += 3.2) tl += `M${x} ${y - 14}L${x - 1} ${y + 4}`;
      return `<path d="${d}" fill="${tile}" /><path d="${tl}" stroke="#000" stroke-width="0.5" opacity="0.35" />` + rect(a + 4, y - 17, b - a - 8, 3, mix(tile, '#000', 0.3)) + `<path d="M${a + 4} ${y - 17}q-3 -3 -1 -6M${b - 4} ${y - 17}q3 -3 1 -6" stroke="${mix(tile, '#000', 0.3)}" stroke-width="1.6" fill="none" />`
        + `<path d="M${a - 10} ${y - 5}Q${a - 2} ${y + 5} ${a + 14} ${y + 5}H${b - 14}Q${b + 2} ${y + 5} ${b + 10} ${y - 5}" stroke="#f2c040" stroke-width="3" fill="none" opacity="0.3" /><path d="M${a - 10} ${y - 5}Q${a - 2} ${y + 5} ${a + 14} ${y + 5}H${b - 14}Q${b + 2} ${y + 5} ${b + 10} ${y - 5}" stroke="#ffe8a0" stroke-width="0.7" fill="none" />`; };
    for (let x = X0 - 6, i = 0; x < X1; i++) { const w = 120 + r() * 60; o += roof(x + 6, x + w - 6, shopTop - 4, i % 2 ? '#8a2030' : '#17504a'); x += w; }
    s += o; }

  // --- the reference's crowding (owner's picture, 2026-12-02; the feeling, not the angle): signs sticking out from the
  // walls at every height, outline neon shaped like the thing sold, red lanterns strung across the lane ----------------
  { const box = (x, y, text, c, size = 6) => { const w = [...text].length * size + 6; street.push([x + w / 2, c, w * 0.5, 0.25]);
      return `<ellipse cx="${f(x + w / 2)}" cy="${f(y + size / 2 + 1)}" rx="${f(w * 0.8)}" ry="${f(size + 5)}" fill="${spill(c)}" />` + rect(x - 6, y + size / 2, 6, 0.8, '#2b2f36') + rect(x, y, w, size + 3, '#0c0b10') + rect(x, y, w, size + 3, c, 'opacity="0.18"') + `<rect x="${f(x + 0.5)}" y="${f(y + 0.5)}" width="${f(w - 1)}" height="${f(size + 2)}" fill="none" stroke="${c}" stroke-width="0.5" ${glow} />` + `<text x="${f(x + w / 2)}" y="${f(y + size + 0.6)}" class="da-neon" fill="${mix(c, '#fff', 0.4)}" font-size="${size}" text-anchor="middle">${text}</text>`; };
    let o = '';
    for (const [x, y, t, c] of [[-60, 150, '義肢', CYAN], [300, 132, '酒吧', VIOLET], [640, 116, '算命', GREEN], [792, 196, '夜宵', '#f2d541']]) o += box(x, y, t, c, 9);
    s += `<g>${o}</g>`;
    // outline neon: a lotus over the shrine, a fish over the fishball stall, a cup over the ice café
    const tube = (d, c, tx, ty, k = 1) => `<g transform="translate(${tx} ${ty}) scale(${k})"><path d="${d}" fill="none" stroke="${c}" stroke-width="2.6" opacity="0.25" /><path d="${d}" fill="none" stroke="${mix(c, '#fff', 0.4)}" stroke-width="0.8" stroke-linejoin="round" ${glow} /></g>`;
    street.push([56, CYAN, 20, 0.3]);
    // red lanterns strung across the lane on three lines
    let lan = ''; let lines = '';
    for (const [a, b, y, sag, n] of [[-90, 330, 176, 18, 11], [330, 810, 190, 16, 12], [-20, 640, 232, 10, 15]]) {
      lines += `M${a} ${y}Q${(a + b) / 2} ${y + sag * 2} ${b} ${y}`;
      for (let i = 1; i < n; i++) { const t = i / n; const x = a + (b - a) * t; const ly = y + sag * 4 * t * (1 - t);
        lan += `<ellipse cx="${f(x)}" cy="${f(ly + 6)}" rx="9" ry="8" fill="${spill(RED)}" />` + `<rect x="${f(x - 3)}" y="${f(ly + 2)}" width="6" height="7.4" rx="2.6" fill="#e02a4c" /><rect x="${f(x - 1.6)}" y="${f(ly + 2.6)}" width="3.2" height="6.2" rx="1.4" fill="#ff8a9a" opacity="0.75" />` + rect(x - 1.6, ly + 1.4, 3.2, 0.9, '#1a1416') + rect(x - 1.6, ly + 9.2, 3.2, 0.9, '#1a1416'); }
    }
    s += `<path d="${lines}" stroke="#1a1a1e" stroke-width="0.6" fill="none" />` + lan;
  }

  // --- the mahjong parlour upstairs: green table light, a hanging lamp, the players' shadows behind the glass ------
  // (owner, 2026-12-02: the players were giants against the windows) three window bays at the block's own size, lit
  // green from the table, the players small at it, a shade over the table, cage bars like every other window
  { const x = 374; const y = 132; const w = 54; const h = 15;
    s += `<ellipse cx="${x + w / 2}" cy="${y + h / 2}" rx="40" ry="18" fill="${spill(GREEN)}" />` + rect(x - 1.5, y - 1.5, w + 3, h + 3, '#14171d');
    for (let i = 0; i < 3; i++) { const px = x + i * 18.5;
      s += rect(px, y, 17, h, '#0f2a1c') + rect(px, y + h * 0.5, 17, h * 0.5, GREEN, 'opacity="0.35"');
      for (const [hx, k] of [[px + 5, 0.32], [px + 12, 0.3]]) if (i !== 1 || hx > px + 8) s += human({ x: hx, y: y + h + 1, k, coat: '#0a140e', skin: '#1a2a1e', hair: '#0a140e', arms: 'folded', legs: false, light: GREEN });
      s += rect(px, y + h - 3, 17, 3, '#1f6a40') + `<path d="M${px + 3} ${y}v${h}M${px + 7} ${y}v${h}M${px + 11} ${y}v${h}M${px + 15} ${y}v${h}" stroke="#2a3a30" stroke-width="0.4" />`; }
    const lx = x + 18.5 + 5; s += `<path d="M${lx} ${y}V${y + 3}" stroke="#2b2f36" stroke-width="0.5" />` + poly([[lx - 2.6, y + 4.6], [lx + 2.6, y + 4.6], [lx + 1.6, y + 3], [lx - 1.6, y + 3]], '#2a8a50') + poly([[lx - 2.6, y + 4.6], [lx - 6, y + h - 3], [lx + 6, y + h - 3], [lx + 2.6, y + 4.6]], GREEN, 'opacity="0.18"') + `<circle cx="${lx}" cy="${y + 4.6}" r="0.6" fill="#e9ffe0" ${glow} />`;
    s += rect(x - 1.5, y + h + 1.5, w + 3, 1.4, '#2a2d33');
    s += hsign(x - 2, y - 15, '三樓雀館', GREEN, 6.5); }

  // --- Madam Rao's Silk & Credit Emporium: a warm shopfront, saris hung from a rail in folds, gold borders, her counter --
  { const x0 = 120; const top = 222;
    s += `<path d="M${x0 + 6} ${STREET}L${x0 - 20} ${Y1}L${x0 + 110} ${Y1}L${x0 + 90} ${STREET}Z" fill="url(#${p}-door)" />` + `<ellipse cx="${x0 + 48}" cy="${STREET - 20}" rx="80" ry="40" fill="${spill(WARM)}" />`;
    s += rect(x0, top, 96, STREET - top, '#1d1520') + rect(x0 + 6, top + 6, 84, STREET - top - 6, mix('#f2d541', '#6a2a3a', 0.35)) + rect(x0 + 6, top + 6, 84, STREET - top - 6, `url(#${p}-room)`);
    s += `<path d="M${x0 + 6} ${top + 10}H${x0 + 90}" stroke="#c9a46a" stroke-width="1.2" />`;
    [['#ff9a3d', 26], ['#d42a48', 32], ['#3de8d8', 22], ['#f2d541', 30], ['#b48cff', 26], ['#ff5fae', 34]].forEach(([c, len], i) => { const sx = x0 + 10 + i * 13; const y0 = top + 10;
      s += `<path d="M${sx} ${y0}Q${sx - 1.6} ${y0 + len * 0.5} ${sx + 0.8} ${y0 + len}L${sx + 10} ${y0 + len - 2.4}Q${sx + 10.6} ${y0 + len * 0.5} ${sx + 9} ${y0}Z" fill="${dk(c, 0.04)}" /><path d="M${sx + 7.4} ${y0}Q${sx + 9} ${y0 + len * 0.5} ${sx + 8.2} ${y0 + len - 1.6}L${sx + 9.8} ${y0 + len - 2.4}Q${sx + 10.4} ${y0 + len * 0.5} ${sx + 9} ${y0}Z" fill="${lt(c, 0.45)}" />` + rect(sx, y0 + len - 2.4, 10, 1.2, '#f2d541', 'opacity="0.8"'); });
    s += human({ x: x0 + 70, y: STREET - 4, k: 0.72, coat: '#6a2a4a', skin: '#8a5a3c', hair: '#141214', bun: true, arms: 'folded', legs: false });
    s += rect(x0 + 6, STREET - 17, 84, 17, '#3a2420') + rect(x0 + 6, STREET - 17, 84, 1.4, lt('#3a2420', 0.5)) + `<path d="M${x0 + 34} ${STREET - 17}v17M${x0 + 62} ${STREET - 17}v17" stroke="#24160a" stroke-width="0.8" />` + rect(x0 + 14, STREET - 20, 12, 3, '#d42a48') + rect(x0 + 28, STREET - 19.6, 10, 2.6, '#3de8d8');
    s += poly([[x0 - 8, top - 2], [x0 + 104, top - 2], [x0 + 98, top + 6], [x0 - 2, top + 6]], '#5a2a5a') + poly([[x0 + 80, top - 2], [x0 + 104, top - 2], [x0 + 98, top + 6], [x0 + 76, top + 6]], lt('#5a2a5a', 0.4));
    s += `<path d="M${x0 - 2} ${top + 8.6}H${x0 + 98}" stroke="#f2d541" stroke-width="3" opacity="0.2" /><path d="M${x0 - 2} ${top + 8.6}H${x0 + 98}" stroke="#fff4c0" stroke-width="0.6" />`;
    s += hsign(x0 + 12, top - 18, '絲綢信貸', '#f2d541', 8);
    street.push([x0 + 48, WARM, 70, 0.4]); }

  // awnings along the ground floor: corrugated tarps on brackets, a light strip under each, bulbs hanging
  { let o = ''; for (const [a, b, c] of [[-96, -4, '#3a2a3a'], [2, 94, '#2a3a4a'], [232, 318, '#4a2a2a'], [338, 466, '#2a3a3a'], [480, 582, '#3a3a2a'], [588, 674, '#2a2a4a'], [726, 812, '#4a2a3a']]) {
      const y = STREET - 46; o += poly([[a, y], [b, y], [b + 4, y + 9], [a - 4, y + 9]], c) + poly([[b - 12, y], [b, y], [b + 4, y + 9], [b - 10, y + 9]], lt(c, 0.35));
      let rib = ''; for (let x = a + 3; x < b; x += 4) rib += `M${x} ${y}L${x - 0.8} ${y + 9}`; o += `<path d="${rib}" stroke="#000" stroke-width="0.5" opacity="0.3" />`;
      const lc = pick([PINK, CYAN, VIOLET, LIGHT]); o += `<path d="M${a - 4} ${y + 9.4}H${b + 4}" stroke="${lc}" stroke-width="2.4" opacity="0.2" /><path d="M${a - 4} ${y + 9.4}H${b + 4}" stroke="${mix(lc, '#fff', 0.4)}" stroke-width="0.5" />`;
      for (let x = a + 10; x < b - 4; x += 26) o += `<circle cx="${x}" cy="${y + 13}" r="1" fill="#fff0c8" ${glow} />`; }
    s += o; }

  // a counterfeit implant clinic under the tall block: a cold-lit window, a reclining chair, the doc in a mask, arms on a rail
  { const x = 600; const y = STREET - 32; const w = 52; const h = 32;
    s += `<ellipse cx="${x + w / 2}" cy="${y + h}" rx="40" ry="14" fill="${spill(CYAN)}" />` + rect(x, y, w, h, '#14202a') + rect(x + 2, y + 2, w - 4, h - 2, '#7fe6de', 'opacity="0.8"') + rect(x + 2, y + 2, w - 4, h - 2, `url(#${p}-room)`, 'opacity="0.6"');
    s += `<path d="M${x + 8} ${y + h - 6}L${x + 20} ${y + h - 12}H${x + 34}L${x + 38} ${y + h - 6}Z" fill="#2a3a44" />` + human({ x: x + 40, y: y + h + 2, k: 0.7, coat: '#d8e8ec', skin: '#a06a48', arms: 'folded', legs: false, light: CYAN });
    s += `<path d="M${x + 6} ${y + 6}H${x + 46}" stroke="#5a7a80" stroke-width="0.8" />`; for (const ax of [x + 10, x + 18, x + 26]) s += `<path d="M${ax} ${y + 6}v8" stroke="#8aa8b0" stroke-width="1.6" stroke-linecap="round" />`;
    s += rect(x + 2, y + h - 8, 48, 8, '#1a2a32') + hsign(x + 6, y - 12, '義肢診所', CYAN, 5.4);
    street.push([x + w / 2, CYAN, w * 0.6, 0.3]); }
  // a neighbour walking home under an umbrella, the same scale as Auntie Fung
  { const x = 572; const y = STREET + 6;
    s += `<ellipse cx="${x}" cy="${y + 0.6}" rx="6" ry="1.2" fill="#000" opacity="0.5" />` + poly([[x - 3, y], [x - 2.4, y - 12], [x - 0.4, y - 12], [x, y]], '#16171b') + poly([[x + 0.4, y], [x + 0.8, y - 12], [x + 2.8, y - 12], [x + 3, y]], '#16171b');
    s += poly([[x - 4.6, y - 11], [x - 5, y - 24], [x - 2, y - 27], [x + 2, y - 27], [x + 5, y - 24], [x + 4.6, y - 11]], '#3a2a30') + poly([[x + 2, y - 27], [x + 5, y - 24], [x + 4.6, y - 11], [x + 3, y - 11]], lt('#3a2a30', 0.4)) + `<circle cx="${x}" cy="${y - 29.4}" r="2.6" fill="#1a1416" />`;
    s += `<path d="M${x + 1} ${y - 26}L${x + 2} ${y - 38}" stroke="#2a2a2e" stroke-width="0.6" /><path d="M${x - 11} ${y - 36}Q${x + 2} ${y - 48} ${x + 15} ${y - 36}Z" fill="#8a2a3a" /><path d="M${x + 6} ${y - 43}Q${x + 12} ${y - 41} ${x + 15} ${y - 36}H${x + 9}Z" fill="${lt('#8a2a3a', 0.4)}" />`;
    s += `<path d="M${x - 11} ${y - 36}Q${x + 2} ${y - 48} ${x + 15} ${y - 36}" stroke="${PINK}" stroke-width="0.5" fill="none" opacity="0.7" ${glow} />`; }


  // --- the street: wet concrete mirroring every light, the alley's steps climbing off to the right ----------------
  s += rect(X0, STREET, VW, Y1 - STREET, `url(#${p}-street)`) + rect(X0, STREET, VW, 2, lt('#17171a', 0.3)) + rect(X0, STREET + 2, VW, 1, '#060607');
  for (let i = 0; i < 6; i++) s += rect(600 + i * 20, STREET + 40 - i * 8, 220, 8, i % 2 ? '#1a1b1f' : '#151619') + rect(600 + i * 20, STREET + 40 - i * 8, 220, 1, lt('#1a1b1f', 0.35));
  { let j = ''; for (let k = 0, y = STREET + 6; y < Y1; k++, y += 5 + k * 2.2) j += `M${X0} ${f(y)}H${X1}`;
    for (let vx = -600; vx < 1320; vx += 40) { const t = (Y1 - STREET) / (Y1 - (STREET - 70)); j += `M${f(360 + (vx - 360) * (6 / 76))} ${STREET + 6}L${f(360 + (vx - 360) * t)} ${Y1}`; }
    s += `<path d="${j}" stroke="#050506" stroke-width="0.7" opacity="0.55" />`;
    s += rect(X0, STREET + 3, VW, 3, '#0c0c0e') + rect(X0, STREET + 5.4, VW, 0.6, lt('#17171a', 0.25)); } // the gutter along the shopfronts
  s += rect(40, STREET + 30, 26, 3, '#0a0a0c') + `<path d="M42 ${STREET + 31.5}h22" stroke="#2a2b30" stroke-width="0.5" stroke-dasharray="1 1" />`; // a drain grate

  // --- the layers above the lane: the Hei Lok on its mast, footbridges between the blocks with people on them --------
  // --- the Hei Lok (canon: Hei Lok Leisure's casino airship, a long patched-silver hull tethered to a mooring mast above
  // the market; guests ride a cage lift up the mast): the hull with its patches, the gondola's gold-lit baccarat floor,
  // 喜樂 in neon, the mast with the cage lift climbing it, tethers, searchlights sweeping, warning lights -----------------
  { const cx = 250; const cy = -104; const rx = 170; const ry = 34; let o = '';
    // (owner, round 6: "the floating thing should be bigger and therefore only see the bottom half of it") the hull is
    // drawn at its old size and scaled up K times about its centre, the centre set at the top of the frame (CY)
    const K = 1.9; const CY = -168; const nose = cx - rx * K;
    o += `<path d="M${nose + 40} ${CY + 40}L${nose - 60} ${STREET - 40}M${cx + 220} ${CY + 50}L${cx + 340} 40" stroke="#3a3a44" stroke-width="0.6" opacity="0.7" />`; // tethers
    // the mast: a lattice tower from the lane to the nose, the cage lift partway up
    const mx = nose - 24; let lat = `M${mx} ${CY}V${STREET - 50}M${mx + 10} ${CY}V${STREET - 50}`; for (let y = CY; y < STREET - 50; y += 10) lat += `M${mx} ${y}L${mx + 10} ${y + 10}M${mx + 10} ${y}L${mx} ${y + 10}`;
    o += `<path d="${lat}" stroke="#2c2a32" stroke-width="1" />` + rect(mx - 2, CY - 4, 14, 6, '#2c2a32') + `<circle cx="${mx + 5}" cy="${CY - 6}" r="1.4" fill="${RED}" ${bloom} />`;
    o += rect(mx + 1, 60, 8, 12, '#3a3428') + rect(mx + 2, 61, 6, 9, '#ffd9a0', `opacity="0.85" ${glow}`) + `<circle cx="${mx + 5}" cy="65" r="1.2" fill="#2a2420" />`;
    o += `<path d="M${mx + 10} ${CY + 2}L${nose + 10} ${CY}" stroke="#2c2a32" stroke-width="2.4" />`; const hullAt = o.length;
    // searchlights from the gondola, sweeping down
    o += `<path d="M${cx - 40} ${cy + 46}L${cx - 140} ${STREET}L${cx - 90} ${STREET}Z" fill="${WARM}" opacity="0.05" /><path d="M${cx + 60} ${cy + 46}L${cx + 130} ${STREET}L${cx + 180} ${STREET}Z" fill="${PINK}" opacity="0.05" />`;
    // the hull: patched silver, lit from below by the market, a dark top, the patches
    o += `<ellipse cx="${cx}" cy="${cy + 20}" rx="${rx + 40}" ry="${ry + 30}" fill="${spill(PINK)}" />` + `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#3c3850" /><ellipse cx="${cx}" cy="${cy - 8}" rx="${rx - 6}" ry="${ry - 10}" fill="#3a3a46" /><ellipse cx="${cx + 10}" cy="${cy + 18}" rx="${rx - 30}" ry="${ry - 22}" fill="${mix('#4a3a5c', PINK, 0.38)}" />`;
    let seams = ''; for (let k = -4; k <= 4; k++) { const sx = cx + k * 34; const hh = ry * Math.sqrt(Math.max(0, 1 - (k * 34 / rx) ** 2)); seams += `M${sx} ${f(cy - hh)}Q${sx + 6} ${cy} ${sx} ${f(cy + hh)}`; } o += `<path d="${seams}" stroke="#2a2a34" stroke-width="0.7" fill="none" />`;
    for (const [px2, py2, pw, ph] of [[cx - 90, cy - 14, 26, 12], [cx + 20, cy - 20, 30, 10], [cx + 70, cy + 4, 22, 12], [cx - 40, cy + 8, 18, 10]]) o += rect(px2, py2, pw, ph, '#6a6480', 'opacity="0.35"') + `<path d="M${px2} ${py2}h${pw}v${ph}h${-pw}Z" fill="none" stroke="#2a2a34" stroke-width="0.4" stroke-dasharray="1 1" />`;
    o += `<path d="M${cx + rx - 10} ${cy}L${cx + rx + 26} ${cy - 22}L${cx + rx + 26} ${cy + 22}Z" fill="#241c34" stroke="${PINK}" stroke-width="0.6" /><path d="M${cx + rx + 6} ${cy - 4}h20" stroke="#2a2a34" stroke-width="1" />`; // the tail fins
    // a ring of neon round the hull's waist, 喜樂 on its side
    o += `<path d="M${cx - rx + 8} ${cy + 6}Q${cx} ${cy + 24} ${cx + rx - 8} ${cy + 6}" stroke="${PINK}" stroke-width="3" fill="none" opacity="0.25" /><path d="M${cx - rx + 8} ${cy + 6}Q${cx} ${cy + 24} ${cx + rx - 8} ${cy + 6}" stroke="${mix(PINK, '#fff', 0.45)}" stroke-width="0.7" fill="none" />`;
    o += `<text x="${cx - 80}" y="${cy + 22}" class="da-neon" fill="none" stroke="${PINK}" stroke-width="2" opacity="0.75" font-size="17" text-anchor="middle">喜樂</text><text x="${cx - 80}" y="${cy + 22}" class="da-neon" fill="#fff4fc" font-size="17" text-anchor="middle">喜樂</text>`;
    // the gondola: the baccarat floor lit gold, players at the windows, a strip of lights under it
    const gx = cx - 40; const gy = cy + ry - 4; o += `<path d="M${gx} ${gy}H${gx + 110}L${gx + 100} ${gy + 20}H${gx + 10}Z" fill="#2a2630" />`;
    let gw = ''; for (let k = 0; k < 8; k++) gw += `M${gx + 14 + k * 11} ${gy + 4}h8v9h-8Z`; o += `<path d="${gw}" fill="#ffd27a" opacity="0.85" ${glow} />`;
    let gp = ''; for (let k = 0; k < 8; k++) if (r() < 0.7) { const hx = gx + 18 + k * 11; { const k = 0.62; const yb = gy + 13; gp += `M${f(hx - 3.2 * k)} ${f(yb)}C${f(hx - 3.2 * k)} ${f(yb - 2.6 * k)} ${f(hx - 2 * k)} ${f(yb - 3.4 * k)} ${f(hx - k)} ${f(yb - 3.6 * k)}L${f(hx - 0.8 * k)} ${f(yb - 4.4 * k)}C${f(hx - 2.1 * k)} ${f(yb - 4.9 * k)} ${f(hx - 2.1 * k)} ${f(yb - 8.5 * k)} ${f(hx)} ${f(yb - 8.7 * k)}C${f(hx + 2.1 * k)} ${f(yb - 8.5 * k)} ${f(hx + 2.1 * k)} ${f(yb - 4.9 * k)} ${f(hx + 0.8 * k)} ${f(yb - 4.4 * k)}L${f(hx + k)} ${f(yb - 3.6 * k)}C${f(hx + 2 * k)} ${f(yb - 3.4 * k)} ${f(hx + 3.2 * k)} ${f(yb - 2.6 * k)} ${f(hx + 3.2 * k)} ${f(yb)}Z`; } } o += `<path d="${gp}" fill="#3a2a20" />`;
    o += `<path d="M${gx + 12} ${gy + 20.6}H${gx + 98}" stroke="${LIGHT}" stroke-width="2.4" opacity="0.25" /><path d="M${gx + 12} ${gy + 20.6}H${gx + 98}" stroke="${mix(LIGHT, '#fff', 0.4)}" stroke-width="0.5" />`;
    // (owner, round 8: "make it more neon") the hull's ribs traced in violet and cyan, a hot pink line along its keel,
    // a run of lights round the hull, a lit screen on its flank (百家樂 · BACCARAT), the deck outlined in gold. Each tube
    // is a wide faint stroke under a thin bright one: no filters (the cost)
    { const tube = (d, c, w = 2.6) => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" opacity="0.3" /><path d="${d}" stroke="${mix(c, '#fff', 0.5)}" stroke-width="${w * 0.25}" fill="none" />`;
      let ribs = ['', '']; for (let k = -4; k <= 4; k++) { const sx = cx + k * 34; const hh = ry * Math.sqrt(Math.max(0, 1 - (k * 34 / rx) ** 2)); ribs[(k + 4) % 2] += `M${sx} ${f(cy - hh * 0.2)}Q${sx + 6} ${f(cy + hh * 0.5)} ${sx} ${f(cy + hh)}`; }
      o += tube(ribs[0], VIOLET, 2.2) + tube(ribs[1], CYAN, 2.2);
      o += tube(`M${cx - rx + 4} ${cy + 4}Q${cx} ${cy + ry + 6} ${cx + rx - 4} ${cy + 4}`, PINK, 3.2);
      let dots = ''; for (let k = 0; k <= 28; k++) { const t = k / 28; const a = Math.PI * (0.06 + 0.88 * t); dots += `M${f(cx - Math.cos(a) * (rx - 6) - 0.9)} ${f(cy + Math.sin(a) * (ry - 4))}h1.8v1.8h-1.8Z`; }
      o += `<path d="${dots}" fill="#ffe8a0" />`;
      const scx = cx + 30; const scy = cy + 6; o += rect(scx, scy, 70, 16, '#0a0812') + rect(scx, scy, 70, 16, PINK, 'opacity="0.22"') + `<rect x="${scx}" y="${scy}" width="70" height="16" fill="none" stroke="${PINK}" stroke-width="0.8" />`;
      o += `<text x="${scx + 35}" y="${scy + 8}" class="da-neon" fill="#fff0fa" font-size="7.4" text-anchor="middle">百家樂</text><text x="${scx + 35}" y="${scy + 14}" fill="${mix(CYAN, '#fff', 0.6)}" font-size="4.8" letter-spacing="1" text-anchor="middle" style="font-family: Rajdhani, sans-serif; font-weight: 700">BACCARAT · 24H</text>`;
      const gx = cx - 40; const gy = cy + ry - 4; o += tube(`M${gx} ${gy}H${gx + 110}L${gx + 100} ${gy + 20}H${gx + 10}Z`, '#ffc040', 2.4);
      o += `<ellipse cx="${cx}" cy="${cy + ry + 26}" rx="${rx * 0.6}" ry="14" fill="${spill(PINK)}" />`; }
    o += `<circle cx="${cx - rx + 6}" cy="${cy}" r="1.4" fill="${RED}" ${bloom} /><circle cx="${cx + rx + 24}" cy="${cy - 20}" r="1.2" fill="${GREEN}" ${bloom} /><circle cx="${cx}" cy="${cy - ry}" r="1.2" fill="#fff" ${bloom} />`;
    o = o.slice(0, hullAt) + `<g transform="translate(${cx} ${CY}) scale(${K}) translate(${-cx} ${-cy})">` + o.slice(hullAt) + '</g>';
    s += o; }
  const bridge = (a, b, y, c, walkers) => { let o = `<ellipse cx="${(a + b) / 2}" cy="${y + 6}" rx="${(b - a) * 0.6}" ry="14" fill="${spill(c)}" />`;
    o += rect(a, y, b - a, 4, '#262426') + rect(a, y, b - a, 0.8, lt('#262426', 0.5)) + `<path d="M${a} ${y + 4.6}H${b}" stroke="${c}" stroke-width="2.6" opacity="0.2" /><path d="M${a} ${y + 4.6}H${b}" stroke="${mix(c, '#fff', 0.4)}" stroke-width="0.5" />`;
    for (const [wx, coat, umb] of walkers) { o += human({ x: wx, y, k: 0.62, coat, skin: pick(['#b07a58', '#8a5a3c', '#c08a68']), hair: '#141214' }); if (umb) o += `<g transform="translate(${wx} ${y}) scale(0.62)"><path d="M1 -24L2 -40" stroke="#2a2a2e" stroke-width="0.6" /><path d="M-12 -38Q1 -50 14 -38Z" fill="${umb}" /></g>`; }
    let rail = ''; for (let x = a + 3; x < b; x += 6) rail += `M${x} ${y}v-7`; o += `<path d="${rail}M${a} ${y - 7}H${b}" stroke="#3a3a40" stroke-width="0.6" />`;
    return o; };
  s += bridge(-150, 140, 130, PINK, [[-94, '#2a2a44', '#3a2a5a'], [-70, '#4a2a2a', null], [10, '#2a3a3a', null], [60, '#3a2a3a', '#8a2a3a'], [100, '#2a2a30', null]]);
  s += bridge(420, 850, 96, CYAN, [[460, '#3a3a2a', null], [500, '#2a2a34', '#1a1a20'], [612, '#4a3a30', null], [640, '#2a3a2a', null], [730, '#3a2a3a', '#2a4a6a'], [800, '#2a2a30', null]]);
  s += bridge(150, 470, 40, VIOLET, [[190, '#2a2a34', null], [260, '#4a2a3a', '#6a2a5a'], [330, '#2a3a3a', null], [420, '#3a3030', null]]);


  // stall roofs packed along the lane, seen from above (round 3: the market picture): tin roofs in colours, their goods
  // glowing yellow under them, strings of bulbs
  { let roof = ['', '', '', '', '']; let edge = ''; let goods = ''; const cols = ['#c03048', '#2a9a96', '#8a48b8', '#d8782a', '#4a6ec8'];
    for (const [a, b] of [[-150, 110], [222, 322], [486, 590], [658, 850]]) for (let x = a; x < b - 16; ) { const w = 22 + r() * 22; const y = STREET - 10 + r() * 3; const k = Math.floor(r() * 5);
      roof[k] += `M${f(x)} ${f(y)}L${f(x + w)} ${f(y - 4)}L${f(x + w + 2)} ${f(y + 3)}L${f(x + 2)} ${f(y + 7)}Z`; edge += `M${f(x + 2)} ${f(y + 7.4)}L${f(x + w + 2)} ${f(y + 3.4)}`; goods += `M${f(x + 4)} ${f(y + 8)}h${f(w - 6)}v6h${f(-(w - 6))}Z`; x += w + 1; }
    roof.forEach((d, k) => { s += `<path d="${d}" fill="${cols[k]}" />`; });
    s += `<path d="${goods}" fill="#ffd27a" opacity="0.75" ${glow} /><path d="${edge}" stroke="#ffe8b0" stroke-width="0.6" opacity="0.8" />`; }

  // --- stalls on the lane: fishballs on the left, roast meat on the right; tarp roofs with neon edges, bulbs, steam ---
  const stall = (x, base, w, name, c, vendor) => {
    let o = `<ellipse cx="${x + w / 2}" cy="${base - 20}" rx="${w * 0.9}" ry="30" fill="${spill(WARM)}" /><ellipse cx="${x + w / 2}" cy="${base + 1}" rx="${w * 0.6}" ry="3" fill="#000" opacity="0.5" />`;
    o += rect(x + 2, base - 46, 1.4, 46, '#2a2a2e') + rect(x + w - 3.4, base - 46, 1.4, 46, '#2a2a2e');
    o += rect(x + 3, base - 42, w - 6, 26, mix(c, '#4a2030', 0.45)) + rect(x + 3, base - 42, w - 6, 26, `url(#${p}-room)`); for (let k = 0; k < 7; k++) o += rect(x + 8 + k * (w - 20) / 7, base - 34 - (k % 3) * 2, 4, 5 + (k % 3) * 2, ['#ff5fae', '#3de8d8', '#f2d541', '#fff0d8'][k % 4]);
    o += human({ x: x + w * 0.4, y: base - 2, k: 0.9, coat: vendor[0], skin: vendor[1], hair: vendor[2], apron: '#d8d0c0', arms: 'folded', legs: false });
    o += rect(x, base - 18, w, 18, '#3a2e26') + rect(x, base - 18, w, 1.2, lt('#3a2e26', 0.5)) + rect(x + w - 3, base - 18, 3, 18, lt('#3a2e26', 0.4)) + rect(x + 4, base - 15, w - 8, 9, '#5a4a3a', 'opacity="0.5"');
    for (let k = 0; k < 4; k++) o += `<ellipse cx="${x + 8 + k * (w - 16) / 3}" cy="${base - 19}" rx="3.4" ry="1.2" fill="#d8d0c0" />`;
    o += `<path d="M${x + 12} ${base - 21}Q${x + 6} ${base - 30} ${x + 14} ${base - 38}Q${x + 20} ${base - 46} ${x + 12} ${base - 54}" stroke="#fff4dc" stroke-width="3" fill="none" opacity="0.16" ${soft} />`;
    o += poly([[x - 4, base - 44], [x + w + 4, base - 50], [x + w + 6, base - 44], [x - 2, base - 38]], mix(c, '#141428', 0.55)) + poly([[x + w - 10, base - 49], [x + w + 4, base - 50], [x + w + 6, base - 44], [x + w - 8, base - 42]], mix(c, '#141428', 0.25));
    o += `<path d="M${x - 2} ${base - 38}L${x + w + 6} ${base - 44}" stroke="${c}" stroke-width="3" opacity="0.2" /><path d="M${x - 2} ${base - 38}L${x + w + 6} ${base - 44}" stroke="${mix(c, '#fff', 0.4)}" stroke-width="0.7" />`;
    for (const bx of [x + 10, x + w - 12]) o += rect(bx - 0.2, base - 40, 0.4, 3, '#2a2a2e') + `<circle cx="${bx}" cy="${base - 36}" r="1.3" fill="#fff0c8" ${bloom} />`;
    o += `<ellipse cx="${x + w / 2}" cy="${base - 56}" rx="20" ry="8" fill="${spill(c)}" />` + rect(x + w / 2 - 15, base - 62, 30, 11, '#0c0b10') + `<rect x="${x + w / 2 - 14.4}" y="${base - 61.4}" width="28.8" height="9.8" fill="none" stroke="${c}" stroke-width="0.6" ${bloom} /><text x="${x + w / 2}" y="${base - 53.6}" class="da-neon" fill="${mix(c, '#fff', 0.8)}" font-size="7.6" text-anchor="middle">${name}</text>`;
    street.push([x + w / 2, c, w * 0.5, 0.3]);
    return o;
  };
  s += stall(-130, STREET + 14, 60, '炒栗子', '#f2d541', ['#3a2a2a', '#b07a58', '#141214']) + stall(22, STREET + 14, 64, '手機殼', PINK, ['#4a2a3a', '#c08a68', '#141214']) + stall(500, STREET + 14, 60, '芯片', CYAN, ['#2a3a2a', '#8a5a3c', '#2a1a14']) + stall(740, STREET + 14, 64, '魚蛋', PINK, ['#2a2a44', '#a06a48', '#141214']);
  { let bulbs = ''; let wire = ''; for (const [a, b, y] of [[-150, 330, 226], [480, 850, 222]]) { wire += `M${a} ${y}Q${(a + b) / 2} ${y + 12} ${b} ${y}`; for (let x = a + 6; x < b; x += 10) { if ([-100, 54, 530, 772, 621].some((q) => Math.abs(x - q) < 19)) continue; const t = (x - a) / (b - a); bulbs += `<circle cx="${x}" cy="${f(y + 24 * t * (1 - t) + 1.4)}" r="1.1" fill="${['#f2d541', PINK, CYAN][Math.floor(x / 10) % 3 < 0 ? 0 : Math.abs(Math.floor(x / 10)) % 3]}" />`; } } s += `<path d="${wire}" stroke="#14171d" stroke-width="0.6" fill="none" />` + `<g ${glow}>${bulbs}</g>`; }

  // --- drones over the lane: a delivery drone with a parcel, a police drone sweeping a cyan scan, small ones blinking --
  const drone = (x, y, k, light, extra = '') => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-9 -1L9 -1" stroke="#2a2c34" stroke-width="1.4" /><ellipse cx="-9" cy="-2" rx="5" ry="0.9" fill="#d8dce6" opacity="0.22" /><ellipse cx="9" cy="-2" rx="5" ry="0.9" fill="#d8dce6" opacity="0.22" /><path d="M-4 -2H4L5 1.6H-5Z" fill="#1a1c22" />${rect(-4, -2, 8, 0.6, lt('#2a2c34', 0.4))}<circle cx="-3" cy="0" r="0.7" fill="${RED}" ${glow} /><circle cx="3" cy="0" r="0.7" fill="${light}" ${glow} />${extra}</g>`;
  s += drone(118, 150, 1.2, GREEN, `<path d="M-2 1.6V5M2 1.6V5" stroke="#8a8f9c" stroke-width="0.4" />${rect(-3.4, 5, 6.8, 5, '#8a6a3a')}${rect(-3.4, 7, 6.8, 0.8, '#5a4426')}`);
  s += `<path d="M560 118L520 ${STREET + 30}L600 ${STREET + 30}Z" fill="${CYAN}" opacity="0.06" /><path d="M560 118L540 ${STREET + 28}M560 118L582 ${STREET + 28}" stroke="${CYAN}" stroke-width="0.4" opacity="0.3" />` + drone(560, 114, 1.4, CYAN, `<text x="0" y="-4" fill="${mix(CYAN, '#fff', 0.4)}" font-size="2.6" text-anchor="middle" style="font-family: Rajdhani, sans-serif; font-weight: 700">POLICE</text>`);
  for (const [dx, dy, dk2, dc] of [[170, -128, 0.7, CYAN], [404, -146, 0.9, PINK], [446, -96, 0.55, VIOLET], [650, -138, 0.75, CYAN], [-70, -158, 0.6, PINK], [262, -156, 0.5, GREEN], [560, -112, 0.5, WARM]]) s += `<path d="M${dx + 8 * dk2} ${dy}h${f(30 * dk2)}" stroke="${dc}" stroke-width="${f(1.4 * dk2)}" opacity="0.25" />` + `<g transform="translate(${dx} ${dy}) scale(${dk2})"><path d="M-9 -1H9" stroke="#2a2c34" stroke-width="1.4" /><ellipse cx="-9" cy="-2" rx="5" ry="0.9" fill="#d8dce6" opacity="0.2" /><ellipse cx="9" cy="-2" rx="5" ry="0.9" fill="#d8dce6" opacity="0.2" /><path d="M-4 -2H4L5 1.6H-5Z" fill="#1a1c22" /><circle cx="-3" cy="0" r="5" fill="${spill(RED)}" /><circle cx="3" cy="0" r="6" fill="${spill(dc)}" /><circle cx="-3" cy="0" r="0.8" fill="#ff9aa8" /><circle cx="3" cy="0" r="0.9" fill="${mix(dc, '#fff', 0.5)}" /></g>`;
  s += drone(236, 142, 0.7, PINK) + drone(648, 212, 0.8, CYAN) + drone(470, 26, 0.6, VIOLET) + drone(160, 70, 0.5, PINK);

  // --- traffic in the lane: hover bikes with light trails, a delivery pod gliding by ---------------------------------
  const bike = (x, y, dir, c) => { const d = dir; let o = `<path d="M${x - d * 6} ${y - 4}H${x - d * 70}" stroke="${c}" stroke-width="2.4" opacity="0.18" /><path d="M${x - d * 6} ${y - 3}H${x - d * 54}" stroke="${RED}" stroke-width="0.6" opacity="0.6" />`;
    o += `<ellipse cx="${x}" cy="${y + 3}" rx="16" ry="2.4" fill="${c}" opacity="0.3" ${soft} /><g transform="translate(${x} ${y}) scale(${d * 1.25} 1.25)">`;
    o += `<path d="M-14 -2Q-12 -7 -4 -7L6 -8L14 -4L13 0H-13Z" fill="#343846" /><path d="M-14 -2Q-12 -7 -4 -7L6 -8" stroke="${c}" stroke-width="0.6" fill="none" opacity="0.8" /><path d="M6 -8L14 -4L13 0H9L10 -4Z" fill="${lt('#343846', 0.45)}" />` + rect(-12, -0.6, 25, 1.4, c, glow) + `<circle cx="14" cy="-3.6" r="1" fill="#fff8e6" ${bloom} /><path d="M14 -3.6L40 -8L40 2Z" fill="#fff8e6" opacity="0.08" />`;
    o += `<path d="M-6 -7Q-6 -17 -1 -19L3 -18Q2 -12 2 -8Z" fill="#2a2a34" /><circle cx="0" cy="-21" r="2.8" fill="#14141a" /><path d="M0.6 -22.6h2.4" stroke="${c}" stroke-width="0.9" ${glow} /><path d="M2 -16L9 -9" stroke="#2a2a34" stroke-width="1.8" stroke-linecap="round" />`;
    street.push([x, c, 10, 0.3]);
    return o + '</g>'; };
  let traffic = bike(176, STREET + 20, 1, CYAN) + bike(616, STREET + 22, -1, PINK);
  // a crowd on the lane under umbrellas (the reference's busy street at our angle): one scale, nearer a little bigger
  { const walker = (x, y, k, coat, umb, back = false) => { let o = human({ x, y, k, coat, skin: pick(['#b07a58', '#8a5a3c', '#c08a68', '#a06a48']), hair: pick(['#141214', '#2a1a14', '#3a3030']), arms: 'down' });
      if (back) o += `<g transform="translate(${f(x)} ${f(y)}) scale(${k})"><ellipse cx="0" cy="-31.6" rx="2.8" ry="3.2" fill="${pick(['#141214', '#2a1a14'])}" /></g>`;
      if (umb) o += `<g transform="translate(${f(x)} ${f(y)}) scale(${k})"><path d="M1 -24L2 -40" stroke="#2a2a2e" stroke-width="0.6" /><path d="M-12 -38Q1 -50 14 -38Z" fill="${umb}" /><path d="M6 -45Q12 -43 14 -38H8Z" fill="${lt(umb, 0.35)}" /><path d="M-12 -38Q1 -50 14 -38" stroke="${umb === '#1a1a20' ? CYAN : PINK}" stroke-width="0.4" fill="none" opacity="0.6" /></g>`;
      return o; };
    traffic += walker(210, STREET + 8, 1, '#2a2a34', '#1a1a20') + walker(232, STREET + 12, 1.02, '#4a3a30', null, true) + walker(330, STREET + 10, 1.02, '#2a3a3a', '#8a2a3a');
    traffic += walker(470, STREET + 9, 1.02, '#3a2a3a', '#1a1a20', true) + walker(660, STREET + 12, 1.04, '#2a2a30', '#2a4a6a') + walker(686, STREET + 10, 1.02, '#4a2a2a', null);
    traffic += walker(-40, STREET + 14, 1.04, '#2a3a2a', '#1a1a20') + walker(-62, STREET + 10, 1.0, '#3a3030', null, true) + walker(780, STREET + 16, 1.06, '#2a2a34', '#6a2a5a');
    for (let i = 0; i < 11; i++) { const wx = -140 + r() * 980; if (wx > 320 && wx < 490) continue; traffic += walker(wx, STREET + 8 + r() * 12, 1 + r() * 0.06, pick(['#2a2a34', '#3a2a3a', '#2a3a3a', '#3a3030', '#4a2a2a']), r() < 0.45 ? pick(['#1a1a20', '#6a2a5a', '#2a4a6a', '#8a2a3a']) : null, r() < 0.4); } }

  { const x = 262; const y = STREET + 18; // a delivery pod, a rounded box gliding on its glow, a face on its screen
    traffic += `<path d="M${x - 14} ${y - 6}H${x - 60}" stroke="${VIOLET}" stroke-width="2" opacity="0.16" /><ellipse cx="${x}" cy="${y + 2}" rx="12" ry="2" fill="${VIOLET}" opacity="0.35" ${soft} />`;
    traffic += `<rect x="${x - 11}" y="${y - 16}" width="22" height="15" rx="3" fill="#2a2c36" /><rect x="${x + 5}" y="${y - 16}" width="6" height="15" rx="2" fill="${lt('#2a2c36', 0.35)}" />` + rect(x - 8, y - 13, 11, 6, '#0c1018') + `<path d="M${x - 6} ${y - 11}h1.4M${x - 2} ${y - 11}h1.4M${x - 6} ${y - 8.6}q2.2 1.4 4.4 0" stroke="${CYAN}" stroke-width="0.6" fill="none" ${glow} />` + rect(x - 11, y - 3, 22, 1, VIOLET, glow);
    street.push([x, VIOLET, 8, 0.3]); }

  street.push([372, FIRE, 30, 0.7]);
  { let o = ''; for (const [x, c, w, str] of street) o += rect(x - w / 2, STREET + 3, w, Y1 - STREET - 3, c, `opacity="${Math.min(0.5, str * 0.7).toFixed(2)}"`) + rect(x - w * 0.12, STREET + 3, w * 0.24 + 0.6, Y1 - STREET - 3, c, `opacity="${Math.min(0.95, str * 1.25).toFixed(2)}"`);
    s += `<g mask="url(#${p}-ms)">${o}</g>`; }
  s += traffic;
  for (let k = 0; k < 14; k++) s += rect(X0 + r() * VW, STREET + 6 + r() * 90, 20 + r() * 70, 0.6, '#26272c', `opacity="${(0.3 + r() * 0.4).toFixed(2)}"`);
  // a parked scooter outside the pawnshop
  { const x = 300; const y = STREET + 16;
    s += `<ellipse cx="${x + 12}" cy="${y + 1}" rx="16" ry="2" fill="#000" opacity="0.5" /><circle cx="${x}" cy="${y - 4}" r="4" fill="#0c0c0f" /><circle cx="${x + 24}" cy="${y - 4}" r="4" fill="#0c0c0f" /><circle cx="${x}" cy="${y - 4}" r="1.4" fill="#3a3a40" /><circle cx="${x + 24}" cy="${y - 4}" r="1.4" fill="#3a3a40" />`;
    s += `<path d="M${x - 2} ${y - 8}Q${x + 4} ${y - 14} ${x + 12} ${y - 12}L${x + 20} ${y - 12}L${x + 24} ${y - 20}L${x + 26} ${y - 20}L${x + 26} ${y - 6}L${x + 2} ${y - 6}Z" fill="#7a2a2a" /><path d="M${x + 20} ${y - 12}L${x + 24} ${y - 20}L${x + 26} ${y - 20}L${x + 26} ${y - 6}L${x + 22} ${y - 6}Z" fill="${lt('#7a2a2a', 0.4)}" />`;
    s += rect(x + 2, y - 15, 10, 3, '#1a1a1e') + `<path d="M${x + 25} ${y - 20}L${x + 22} ${y - 26}h-4" stroke="#2a2a2e" stroke-width="1" fill="none" /><circle cx="${x + 26.4}" cy="${y - 17}" r="0.8" fill="#fff4dc" opacity="0.6" />`; }

  // --- the Neon Dragon dai pai dong out on the lane: a canopy, the green neon dragon over it, the cook at a roaring wok,
  // folding tables and stools with diners, steam and wok smoke rising through the light -------------------------------
  { const x = 330; const base = STREET + 12; const w = 150;
    s += `<ellipse cx="372" cy="${STREET - 6}" rx="80" ry="44" fill="${spill(FIRE)}" /><ellipse cx="${x + w / 2}" cy="${base - 30}" rx="${w * 0.7}" ry="40" fill="${spill(GREEN)}" />`;
    s += rect(x + 2, base - 50, 1.6, 50, '#2a2a2e') + rect(x + w - 4, base - 50, 1.6, 50, '#2a2a2e');
    s += poly([[x - 6, base - 50], [x + w + 6, base - 56], [x + w + 8, base - 48], [x - 4, base - 42]], '#2a4a3a') + poly([[x + w - 16, base - 55], [x + w + 6, base - 56], [x + w + 8, base - 48], [x + w - 14, base - 46]], lt('#2a4a3a', 0.35));
    s += `<path d="M${x - 4} ${base - 42}L${x + w + 8} ${base - 48}" stroke="${GREEN}" stroke-width="3" opacity="0.2" /><path d="M${x - 4} ${base - 42}L${x + w + 8} ${base - 48}" stroke="${mix(GREEN, '#fff', 0.4)}" stroke-width="0.7" />`;
    s += rect(x + 66, base - 42, w - 74, 30, '#3a4a2a') + rect(x + 66, base - 42, w - 74, 30, `url(#${p}-room)`, 'opacity="0.8"');
    const dragon = `M${x + 14} ${base - 64}Q${x + 34} ${base - 84} ${x + 54} ${base - 70}Q${x + 74} ${base - 56} ${x + 94} ${base - 72}Q${x + 110} ${base - 84} ${x + 124} ${base - 74}L${x + 134} ${base - 80}L${x + 130} ${base - 70}L${x + 140} ${base - 68}L${x + 128} ${base - 64}`;
    s += `<path d="${dragon}" stroke="${GREEN}" stroke-width="5" fill="none" opacity="0.22" stroke-linejoin="round" /><path d="${dragon}" stroke="${mix(GREEN, '#fff', 0.35)}" stroke-width="2" fill="none" stroke-linejoin="round" ${glow} /><circle cx="${x + 130}" cy="${base - 74}" r="1.2" fill="${RED}" ${bloom} />`;
    s += `<ellipse cx="${x + 76}" cy="${base - 91}" rx="44" ry="14" fill="${spill(GREEN)}" />` + rect(x + 48, base - 92, 56, 13, '#07140e') + `<rect x="${x + 48.6}" y="${base - 91.4}" width="54.8" height="11.8" fill="none" stroke="${GREEN}" stroke-width="0.9" />` + `<text x="${x + 76}" y="${base - 82}" class="da-neon" fill="${mix(GREEN, '#fff', 0.7)}" font-size="9" text-anchor="middle" ${glow}>龍記大牌檔</text>`;
    // the cook's station: the burner, the wok fire, the cook
    // the cook stands on the ground beside the burner, at the same scale as everyone on the lane
    s += human({ x: x + 20, y: base - 2, k: 0.9, coat: '#d8d0c0', skin: '#8a5a3c', hair: '#141214', apron: '#e9e2cf', arms: 'folded' }) + rect(x + 30, base - 20, 34, 20, '#2b2f36') + rect(x + 60, base - 20, 4, 20, lt('#2b2f36', 0.4));
    s += `<path d="M${x + 34} ${base - 20}Q${x + 38} ${base - 34} ${x + 43} ${base - 24}Q${x + 46} ${base - 40} ${x + 50} ${base - 26}Q${x + 54} ${base - 32} ${x + 58} ${base - 20}Z" fill="${FIRE}" ${glow} /><path d="M${x + 38} ${base - 20}Q${x + 42} ${base - 28} ${x + 45} ${base - 23}Q${x + 48} ${base - 30} ${x + 52} ${base - 20}Z" fill="#ffe2a8" /><ellipse cx="${x + 46}" cy="${base - 21}" rx="10" ry="2.2" fill="#1a1a1e" />`;
    s += `<path d="M${x + 46} ${base - 40}Q${x + 36} ${base - 70} ${x + 52} ${base - 96}Q${x + 64} ${base - 120} ${x + 48} ${base - 150}" stroke="#4a4440" stroke-width="10" fill="none" opacity="0.2" filter="url(#${p}-smoke)" />`;
    let sp = ''; for (let i = 0; i < 12; i++) sp += `M${f(x + 36 + r() * 20)} ${f(base - 30 - r() * 40)}h1.1v1.1h-1.1Z`; s += `<path d="${sp}" fill="${FIRE}" opacity="0.8" ${glow} />`;
    // two folding tables with diners on stools, bowls steaming
    for (const tx of [x + 76, x + 112]) { s += human({ x: tx + 4, y: base + 2, k: 0.86, coat: pick(['#2a2a34', '#4a2a3a', '#2a3a3a']), skin: pick(['#b07a58', '#8a5a3c']), arms: 'folded', legs: false }) + human({ x: tx + 24, y: base + 2, k: 0.86, coat: pick(['#3a3030', '#2a2a44', '#3a2a2a']), skin: pick(['#c08a68', '#a06a48']), arms: 'folded', legs: false });
      s += rect(tx - 2, base - 12, 32, 2.4, '#7a1f22') + rect(tx, base - 9.6, 2, 9.6, '#3a3f4a') + rect(tx + 26, base - 9.6, 2, 9.6, '#3a3f4a') + `<ellipse cx="${tx + 8}" cy="${base - 12.6}" rx="3" ry="1" fill="#e9e2cf" /><ellipse cx="${tx + 20}" cy="${base - 12.6}" rx="3" ry="1" fill="#e9e2cf" />` + `<path d="M${tx + 8} ${base - 14}q-1 -4 0 -7M${tx + 20} ${base - 14}q1 -4 0 -7" stroke="#fff4dc" stroke-width="0.6" fill="none" opacity="0.4" />`; }
    street.push([x + 46, FIRE, 30, 0.7], [x + w / 2, GREEN, 60, 0.3]); }

  // --- holograms standing over the stalls and a running board along the gallery, in the journey streets' manner --------
  { const holo = (x, y, w, h, c, d) => `<path d="M${x + w / 2 - 3} ${y + h + 14}L${x} ${y + h}H${x + w}L${x + w / 2 + 3} ${y + h + 14}Z" fill="${c}" opacity="0.14" /><ellipse cx="${x + w / 2}" cy="${y + h / 2}" rx="${w * 0.9}" ry="${h * 0.9}" fill="${spill(c)}" /><g opacity="0.9">${d}</g>` + rect(x, y, w, h, `url(#${p}-scan)`) + rect(x + w / 2 - 5, y + h + 13, 10, 1.6, mix(c, '#fff', 0.6));
    s += `<g transform="translate(116 -62)">` + holo(-22, 196, 40, 26, CYAN, `<path d="M-18 210q10 -12 24 -4l8 -6v18l-8 -6q-14 8 -24 -2Z" fill="none" stroke="${CYAN}" stroke-width="1.8" /><circle cx="-11" cy="208" r="1.3" fill="#eaffff" /><path d="M-4 204q4 5 0 11" stroke="${CYAN}" stroke-width="1.2" fill="none" />`) + '</g>';
    s += `<g transform="translate(-114 -66)">` + holo(708, 194, 42, 26, PINK, `<path d="M712 204h34q-2 13 -11 15h-12q-9 -2 -11 -15Z" fill="${PINK}" opacity="0.8" /><path d="M713 203q4 -5 8 -1q5 -5 9 0q5 -4 8 0q4 -2 7 1" stroke="#ffe0f0" stroke-width="1.6" fill="none" /><path d="M732 201l10 -8M737 202l10 -6" stroke="#ffd0e8" stroke-width="1.2" />`) + '</g>';
    const board = (x, w, c, words) => rect(x, 214.6, w, 7.4, '#07050c') + `<path d="M${x} 214.6h${w}M${x} 222h${w}" stroke="${c}" stroke-width="0.7" /><svg x="${x}" y="214" width="${w}" height="9"><text x="4" y="6.6" class="da-neon" fill="${mix(c, '#fff', 0.5)}" font-size="6.2" letter-spacing="0.8">${words}</text></svg>`;
    s += board(-146, 200, '#ffc83a', '夜光街 · 通宵營業 · 海鮮 今晚到 · 義肢 即日換 · 金價 ▲ · 夜光街') + board(500, 236, CYAN, '三樓 麻雀 有位 · 喜樂號 03:30 登船 · 百家樂 · 龍記 走冰 · 三樓 麻雀'); }

  // --- our own roof, in front (round 10): the parapet along the bottom, the lane far below beyond it; a water tank, air-con
  // units, the back of a rooftop sign with its glow spilling over, a dish, laundry on a line --------------------------
  { const py = 298; let o = '';
    o += `<ellipse cx="350" cy="${py}" rx="520" ry="16" fill="${FIRE}" opacity="0.1" ${haze} />` + rect(X0, py, VW, Y1 - py, '#0b0912') + rect(X0, py, VW, 1.4, lt('#2a2628', 0.5)) + rect(X0, py + 1.4, VW, 3, '#1e1c1f');
    let stain = ''; for (let x = X0; x < X1; x += 14 + r() * 20) stain += `M${f(x)} ${py + 5}v${f(4 + r() * 12)}`; o += `<path d="${stain}" stroke="#0a0a0c" stroke-width="2" opacity="0.4" />`;
    // the water tank on legs, left
    o += rect(-130, py - 30, 3, 34, '#1c1a1d') + rect(-84, py - 30, 3, 34, '#1c1a1d') + rect(-134, py - 64, 56, 36, '#151020') + rect(-90, py - 64, 12, 36, '#5a3468') + `<ellipse cx="-106" cy="${py - 64}" rx="28" ry="4" fill="#241a34" />` + `<path d="M-134 ${py - 52}h56M-134 ${py - 40}h56" stroke="#1a181c" stroke-width="1" />`;
    // air-con units, right, a fan in each
    for (const [ax, ay] of [[640, py - 18], [680, py - 18], [660, py - 36], [720, py - 18]]) o += rect(ax, ay, 36, 20, '#17121f') + rect(ax + 32, ay, 4, 20, '#7a3a78') + `<circle cx="${ax + 13}" cy="${ay + 10}" r="7" fill="#07060c" stroke="#4a3a5c" stroke-width="0.7" /><path d="M${ax + 7} ${ay + 10}h12M${ax + 13} ${ay + 4}v12" stroke="#4a3a5c" stroke-width="1" />` + rect(ax + 22, ay + 4, 8, 1, '#3a3a40') + rect(ax + 22, ay + 8, 8, 1, '#3a3a40');
    // the back of a rooftop sign at the right edge: its scaffold, the pink light spilling round its edges
    o += `<ellipse cx="820" cy="${py - 40}" rx="60" ry="40" fill="${spill(PINK)}" />` + rect(790, py - 70, 70, 46, '#0e0d10') + `<path d="M790 ${py - 70}h70v46h-70Z" fill="none" stroke="${PINK}" stroke-width="1.2" opacity="0.7" ${glow} />`;
    let sc = ''; for (const x of [796, 826]) sc += `M${x} ${py - 24}V${py + 4}`; sc += `M796 ${py - 8}L826 ${py - 24}`; o += `<path d="${sc}" stroke="#2a262a" stroke-width="2" />`;
    // a satellite dish and laundry on a line
    o += `<path d="M150 ${py}V${py - 18}" stroke="#2a282c" stroke-width="1.6" /><ellipse cx="146" cy="${py - 24}" rx="10" ry="12" fill="#2a2036" transform="rotate(-25 146 ${py - 24})" /><path d="M146 ${py - 24}l10 -4" stroke="#2a282c" stroke-width="0.8" />`;
    o += `<path d="M-40 ${py - 34}Q40 ${py - 26} 110 ${py - 36}" stroke="#3a3a40" stroke-width="0.6" fill="none" />`; for (const [lx, c] of [[-20, '#5a1c34'], [0, '#4a3a58'], [24, '#1e3a5a'], [50, '#1f4a48'], [78, '#4a3a58']]) o += rect(lx, py - 31 + Math.abs(lx - 35) * 0.04, 12, 16 + r() * 6, c) + rect(lx + 11, py - 31 + Math.abs(lx - 35) * 0.04, 1, 16, mix(c, '#ff9ac8', 0.6));
    s += o; }

  // --- one of yours: back to us, hood up, the rifle across the back; sodium rim on the right, the fire on the left ---
  { const x = 330; const y = 346; const coat = '#1c1a2c'; const skin = '#8a5a3c'; const manAt = s.length;
    s += `<ellipse cx="${x + 2}" cy="${y + 1}" rx="16" ry="2.6" fill="#05070a" opacity="0.7" />` + rect(x - 9, y + 2, 20, 20, coat, `opacity="0.18" ${soft}`);
    s += poly([[x - 8, y], [x - 6, y - 26], [x - 1, y - 26], [x, y]], mix(dk(coat, 0.5), FIRE, 0.1)) + poly([[x + 1, y], [x + 2, y - 26], [x + 7, y - 26], [x + 9, y]], dk(coat, 0.35)) + poly([[x + 6, y], [x + 7, y - 26], [x + 7.6, y - 26], [x + 9, y]], lt(coat, 0.4));
    s += rect(x - 9, y - 2, 8, 2.4, '#101217') + rect(x + 1, y - 2, 9, 2.4, '#101217');
    s += poly([[x - 12, y - 24], [x - 13, y - 50], [x - 8, y - 60], [x + 8, y - 60], [x + 13, y - 50], [x + 12, y - 24]], coat);
    s += poly([[x + 6, y - 60], [x + 13, y - 50], [x + 12, y - 24], [x + 8, y - 24], [x + 9, y - 50]], lt(coat, 0.5)) + `<path d="M${x + 11.4} ${y - 50}L${x + 11.2} ${y - 25}" stroke="${mix(LIGHT, '#fff', 0.3)}" stroke-width="0.6" opacity="0.7" />`;
    s += poly([[x - 12, y - 24], [x - 13, y - 50], [x - 9, y - 56], [x - 7, y - 24]], mix(coat, FIRE, 0.3)) + rect(x - 12, y - 30, 24, 1.4, '#181a20') + `<path d="M${x - 2} ${y - 58}V${y - 26}" stroke="#181a20" stroke-width="0.6" />`;
    s += `<path d="M${x - 7} ${y - 60}Q${x - 9} ${y - 74} ${x} ${y - 75}Q${x + 9} ${y - 74} ${x + 8} ${y - 60}Z" fill="${dk(coat, 0.15)}" /><path d="M${x + 3} ${y - 74}Q${x + 9} ${y - 72} ${x + 8} ${y - 60}L${x + 5} ${y - 60}Q${x + 7} ${y - 70} ${x + 3} ${y - 74}Z" fill="${lt(coat, 0.6)}" /><path d="M${x - 7} ${y - 60}Q${x - 9} ${y - 72} ${x - 3} ${y - 74}L${x - 4} ${y - 70}Q${x - 6} ${y - 64} ${x - 5} ${y - 60}Z" fill="${mix(coat, FIRE, 0.35)}" />`;
    s += poly([[x + 12, y - 44], [x + 15, y - 30], [x + 13, y - 29], [x + 10, y - 42]], lt(skin, 0.4));
    s += `<path d="M${x - 12} ${y - 48}Q${x} ${y - 52} ${x + 12} ${y - 48}" stroke="#181a20" stroke-width="1.4" fill="none" />`;
    s += `<path d="M${x - 14} ${y - 34}L${x + 16} ${y - 66}" stroke="#2b3038" stroke-width="3" stroke-linecap="round" /><path d="M${x - 13} ${y - 35}L${x + 17} ${y - 67}" stroke="${lt('#2b3038', 0.5)}" stroke-width="0.8" />`;
    s = s.slice(0, manAt) + `<g transform="translate(${x} ${y}) scale(0.82) translate(${-x} ${-y})">` + s.slice(manAt) + '</g>'; }

  // --- mist, rain (bright near the fire and the shop), the grade, grain and a vignette ----------------------------
  s += fogBand(150, 60, 0.05);
  let far = ''; let near = ''; let lit = '';
  for (let i = 0; i < 160; i++) { const x = X0 + r() * (VW + 40); const y = Y0 + r() * VH; const l = 4 + r() * 5; far += `M${f(x)} ${f(y)}l${f(-l * 0.25)} ${f(l)}`; }
  for (let i = 0; i < 100; i++) { const x = X0 + r() * (VW + 40); const y = Y0 + r() * VH; const l = 9 + r() * 8; near += `M${f(x)} ${f(y)}l${f(-l * 0.25)} ${f(l)}`; }
  for (const [cx0, sp] of [[376, 60], [168, 70]]) for (let i = 0; i < 40; i++) { const x = cx0 + (r() - 0.5) * sp * 2; const y = STREET - 90 + r() * 110; lit += `M${f(x)} ${f(y)}l-1.6 7`; }
  s += `<path d="${far}" stroke="#c9d3e0" stroke-width="0.4" opacity="0.1" /><path d="${near}" stroke="#d9e0ea" stroke-width="0.6" opacity="0.16" /><path d="${lit}" stroke="#ffd9a0" stroke-width="0.6" opacity="0.4" />`;
  s += `<ellipse cx="760" cy="200" rx="260" ry="220" fill="#d02a9a" opacity="0.07" ${haze} />`;
  s += `<ellipse cx="350" cy="250" rx="560" ry="70" fill="#ff6a4a" opacity="0.07" ${haze} />` + rect(X0, Y0, VW, VH, '#05060a', 'opacity="0.03"') + rect(X0, Y0, VW, VH, LIGHT, 'opacity="0.05" style="mix-blend-mode:soft-light"');
  s += rect(X0, Y0, VW, VH, '#000', `filter="url(#${p}-grain)" opacity="0.09" style="mix-blend-mode:overlay"`) + rect(X0, Y0, VW, VH, `url(#${p}-vig)`);
  cache.svg = `<svg viewBox="${X0} ${Y0} ${VW} ${VH}" class="scene" role="img" aria-label="The Night Market: the Hei Lok airship moored above a crowded neon lane, holo-ads, the Neon Dragon dai pai dong, saris in Madam Rao's shopfront, one of your crew on a rooftop above" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
  return cache.svg;
}
