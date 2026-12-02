// Old Town (owner, 2026-12-02: "now do old town the same way", then fifteen rounds; they are in
// docs/mockups/2026-12-02-oldtown-atmosphere/README.md). Alley 4 at 3am, Brass Anchor sodium from the right, seen from a
// rooftop across the lane, drawn in the old 720 x 360 coordinates and framed on 1000 x 500 from (-150, -170). Tenements
// rising out of the top (caged balconies, air-con boxes, laundry, LED strips), a hologram off the mahjong block; a
// double-decker tram in neon on a lit viaduct, footbridges with people crossing, drones in the sky; signs at every
// height, red lanterns strung across, awnings; on the lane, Auntie Fung at her tea shop's counter, the shrine, the ice
// café, the corner store, two stalls, the joss fire, hover bikes, a crowd under umbrellas; our own roof along the
// bottom, one of yours at the parapet. One scale for people (36 px on the lane, smaller inside the shops). Seeded,
// pure strings, no DOM. Replaces the flat oldTownScene in ui/districtArt.js, which re-exports this one.
import { mix } from './art.js';

const W = 720; const H = 360;
const SHADOW = '#1b2340';
const LIGHT = '#f2d541'; // Brass Anchor sodium
const RED = '#ff3d5f'; const CYAN = '#3de8d8'; const PINK = '#ff5fae'; const GREEN = '#5dff9b'; const VIOLET = '#b48cff';
const FIRE = '#ff9a3d'; const WARM = '#ffd9a0'; const HAZE = '#5a4630';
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
/** Old Town at 3am (720 x 360), the same every time. */
export function oldTownScene() {
  if (cache.svg) return cache.svg;
  const r = seeded(4);
  const pick = (a) => a[Math.floor(r() * a.length)];
  const lt = (c, t = 0.45) => mix(c, LIGHT, t);
  const dk = (c, t = 0.45) => mix(c, SHADOW, t);
  const p = 'ota';
  let s = `<defs>
    <linearGradient id="${p}-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#05060a" /><stop offset="0.6" stop-color="#100f12" /><stop offset="1" stop-color="#18150f" /></linearGradient>
    <radialGradient id="${p}-light" cx="1.05" cy="0.5" r="0.8"><stop offset="0" stop-color="${LIGHT}" stop-opacity="0.22" /><stop offset="0.55" stop-color="${LIGHT}" stop-opacity="0.05" /><stop offset="1" stop-color="${LIGHT}" stop-opacity="0" /></radialGradient>
    <linearGradient id="${p}-street" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#17171a" /><stop offset="1" stop-color="#0a0b0d" /></linearGradient>
    <linearGradient id="${p}-fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.9" /><stop offset="1" stop-color="#fff" stop-opacity="0" /></linearGradient>
    <mask id="${p}-ms" maskUnits="userSpaceOnUse" x="${X0}" y="${Y0}" width="${VW}" height="${VH}"><rect x="${X0}" y="${STREET + 2}" width="${VW}" height="${Y1 - STREET - 2}" fill="url(#${p}-fade)" /></mask>
    <linearGradient id="${p}-side" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity="0.45" /><stop offset="0.45" stop-color="#000" stop-opacity="0.08" /><stop offset="1" stop-color="#000" stop-opacity="0" /></linearGradient>
    <linearGradient id="${p}-shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${LIGHT}" stop-opacity="0.06" /><stop offset="0.5" stop-color="#000" stop-opacity="0" /><stop offset="1" stop-color="#000" stop-opacity="0.4" /></linearGradient>
    <linearGradient id="${p}-door" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${WARM}" stop-opacity="0.3" /><stop offset="1" stop-color="${WARM}" stop-opacity="0" /></linearGradient>
    ${[['y', LIGHT], ['r', RED], ['c', CYAN], ['p', PINK], ['g', GREEN], ['f', FIRE], ['w', WARM], ['v', VIOLET]].map(([k, c]) => `<radialGradient id="${p}-sp${k}"><stop offset="0" stop-color="${c}" stop-opacity="0.32" /><stop offset="0.45" stop-color="${c}" stop-opacity="0.09" /><stop offset="1" stop-color="${c}" stop-opacity="0" /></radialGradient>`).join('')}
    <linearGradient id="${p}-railglow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${PINK}" stop-opacity="0.16" /><stop offset="1" stop-color="${PINK}" stop-opacity="0" /></linearGradient>
    <pattern id="${p}-scan" width="4" height="2" patternUnits="userSpaceOnUse"><rect width="4" height="0.7" fill="#bff" opacity="0.18" /></pattern>
    <filter id="${p}-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.4" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
    <filter id="${p}-bloom" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur in="SourceGraphic" stdDeviation="1.1" result="a" /><feGaussianBlur in="SourceGraphic" stdDeviation="4.5" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="b" /><feMergeNode in="a" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
    <filter id="${p}-haze"><feGaussianBlur stdDeviation="8" /></filter>
    <filter id="${p}-soft"><feGaussianBlur stdDeviation="1.2" /></filter>
    <filter id="${p}-smoke"><feGaussianBlur stdDeviation="3" /></filter>
    <filter id="${p}-grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.3" numOctaves="2" seed="4" /><feColorMatrix type="saturate" values="0" /></filter>
    <radialGradient id="${p}-vig" cx="0.5" cy="0.5" r="0.75"><stop offset="0.5" stop-color="#000" stop-opacity="0" /><stop offset="1" stop-color="#000" stop-opacity="0.72" /></radialGradient>
  </defs>`;
  const glow = `filter="url(#${p}-glow)"`; const bloom = `filter="url(#${p}-bloom)"`; const haze = `filter="url(#${p}-haze)"`; const soft = `filter="url(#${p}-soft)"`;
  const spill = (c) => `url(#${p}-sp${{ [LIGHT]: 'y', [RED]: 'r', [CYAN]: 'c', [PINK]: 'p', [GREEN]: 'g', [FIRE]: 'f', [WARM]: 'w', [VIOLET]: 'v' }[c] ?? 'w'})`;

  // A person at one scale: 36 px tall at the shopfronts (k scales it). Facing us: a head with a lit cheek and hair, a
  // neck, sloped shoulders, arms with hands, a coat with its lit edge on the right, legs. Built to read at small sizes.
  const human = ({ x, y, k = 1, coat = '#2a2a30', skin = '#b07a58', hair = '#141214', bun = false, apron = null, arms = 'down', legs = true, light = LIGHT }) => {
    const L = (c, t) => mix(c, light, t); let o = `<g transform="translate(${f(x)} ${f(y)}) scale(${k})">`;
    if (legs) o += `<ellipse cx="0" cy="0.4" rx="6" ry="1.2" fill="#000" opacity="0.45" />` + rect(-3.2, -15, 2.8, 15, dk(coat, 0.45)) + rect(0.4, -15, 2.8, 15, dk(coat, 0.3)) + rect(2.4, -15, 0.8, 15, L(coat, 0.3)) + rect(-3.6, -1.2, 3.4, 1.4, '#0c0c0e') + rect(0.2, -1.2, 3.6, 1.4, '#0c0c0e');
    o += `<path d="M-5 -14L-5.6 -23.6Q-5.2 -26.4 -2.4 -27H2.4Q5.2 -26.4 5.6 -23.6L5 -14Z" fill="${coat}" /><path d="M2.4 -27Q5.2 -26.4 5.6 -23.6L5 -14H3.4L3.8 -23.4Q3.6 -26 2.4 -27Z" fill="${L(coat, 0.45)}" />`;
    if (apron) o += `<path d="M-3.4 -22H3.4L3.8 -13H-3.8Z" fill="${apron}" /><path d="M-3.4 -22L-2 -26M3.4 -22L2 -26" stroke="${apron}" stroke-width="0.5" />`;
    if (arms === 'down') o += `<path d="M-5.2 -24.6Q-6.6 -20 -6.4 -15.4" stroke="${dk(coat, 0.2)}" stroke-width="2" stroke-linecap="round" fill="none" /><path d="M5.2 -24.6Q6.6 -20 6.4 -15.4" stroke="${L(coat, 0.35)}" stroke-width="2" stroke-linecap="round" fill="none" /><circle cx="-6.4" cy="-14.6" r="1" fill="${dk(skin, 0.2)}" /><circle cx="6.4" cy="-14.6" r="1" fill="${L(skin, 0.3)}" />`;
    else o += `<path d="M-5.2 -24.6Q-6.4 -20 -4 -17.4L1 -17" stroke="${dk(coat, 0.2)}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none" /><path d="M5.2 -24.6Q6.4 -20 4 -17.4L-1 -17" stroke="${L(coat, 0.35)}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none" /><circle cx="1.6" cy="-17" r="1" fill="${L(skin, 0.3)}" /><circle cx="-1.6" cy="-17" r="1" fill="${dk(skin, 0.15)}" />`; // arms folded or on a counter
    o += rect(-1, -29, 2, 2.4, dk(skin, 0.25)) + `<ellipse cx="0" cy="-31.6" rx="2.6" ry="3" fill="${dk(skin, 0.15)}" /><path d="M0.4 -34.5A2.6 3 0 0 1 0.4 -28.7Q2 -31.6 0.4 -34.5Z" fill="${L(skin, 0.4)}" />`;
    o += `<path d="M-2.8 -31Q-3 -35.4 0 -35.2Q3 -35.4 2.8 -31.6Q2 -33.6 0 -33.6Q-1.8 -33.6 -2.8 -31Z" fill="${hair}" />` + (bun ? `<circle cx="0" cy="-35.6" r="1.4" fill="${hair}" /><circle cx="0.5" cy="-36" r="0.5" fill="${L(hair, 0.5)}" />` : '');
    return o + '</g>';
  };
  const fogBand = (y, h, op) => `<rect x="${X0}" y="${y}" width="${VW}" height="${h}" fill="#8a6a44" opacity="${op}" ${haze} /><rect x="140" y="${y + h * 0.25}" width="440" height="${h * 0.5}" fill="#ffc070" opacity="${op * 0.5}" ${haze} />`;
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
    const [x, w] = blocks[i]; const top = [-260, -60, -230, -30, -250, -80, -140, -190, -110, -220][i] + r() * 10; tops.push(top);
    const c = dk(['#3a3530', '#2f3438', '#3b3234', '#33363c', '#2c3036', '#3a332c', '#33302e', '#30343a', '#38322e', '#2e3238'][i], 0.35);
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
        if (r() < 0.55) { B.cage += sq(wx - 1.5, wy - 1.5, 16, 14); B.bars += `M${wx + 2} ${wy - 1}v13M${wx + 5} ${wy - 1}v13M${wx + 8} ${wy - 1}v13M${wx + 11} ${wy - 1}v13M${wx - 1} ${wy + 6}h15`; }
        if (r() < 0.3) { B.pot += sq(wx, wy + 9, 4, 2); B.leaf += sq(wx + 0.4, wy + 6.8, 3.2, 2.4); }
        if (r() < 0.35) { B.ac += sq(wx + 14, wy + 6, 6, 5); B.acRim += sq(wx + 19, wy + 6, 1, 5); B.fan += sq(wx + 15.6, wy + 7.2, 2.8, 2.6); if (r() < 0.5) B.drip += sq(wx + 16.6, wy + 11, 0.5, 4 + r() * 6); }
        if (r() < 0.22) { B.line += `M${wx + 13} ${wy + 2}h16`; for (let k = 0; k < 3; k++) B.wash[Math.floor(r() * 5)] += sq(wx + 15 + k * 4.5, wy + 2.5, 3.5, 5 + r() * 3); }
      }
    }
    s += `<path d="${B.frame}" fill="${dk(c, 0.5)}" /><path d="${B.dark}" fill="#0d0f13" /><path d="${B.tv}" fill="#5a9ac8" opacity="0.55" />`;
    B.lit.forEach((d, k) => { s += `<path d="${d}" fill="${mix(LIGHT, '#c9772f', k * 0.3)}" opacity="0.82" />`; });
    s += `<path d="${B.door}" fill="url(#${p}-door)" /><path d="${B.curtain}" fill="#8a4a2a" opacity="0.3" /><path d="${B.bulb}" fill="#fff4dc" ${glow} />`;
    s += `<path d="${B.cage}" fill="none" stroke="${mix('#5a606c', LIGHT, 0.1)}" stroke-width="0.7" /><path d="${B.bars}" stroke="#4a4f5a" stroke-width="0.45" />`;
    s += `<path d="${B.pot}" fill="#2f5a2a" /><path d="${B.leaf}" fill="#2a4a24" /><path d="${B.ac}" fill="#454a55" /><path d="${B.acRim}" fill="${lt('#454a55', 0.5)}" /><path d="${B.fan}" fill="#2a2e36" /><path d="${B.drip}" fill="#9ab8d0" opacity="0.35" />`;
    s += `<path d="${B.line}" stroke="#5a606c" stroke-width="0.6" />`; ['#8a3a3a', '#3a5a7a', '#c9c2b0', '#5a7a4a', '#7a5a8a'].forEach((col, k) => { s += `<path d="${B.wash[k]}" fill="${col}" opacity="0.85" />`; });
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
  { const x = 350; const y = 36; const w = 96; const h = 44; // a hologram projected off the mahjong block's wall
    s += `<ellipse cx="${x + w / 2}" cy="${y + h / 2}" rx="70" ry="40" fill="${spill(CYAN)}" />` + rect(x, y, w, h, CYAN, 'opacity="0.08"') + rect(x, y, w, h, `url(#${p}-scan)`) + `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${CYAN}" stroke-width="0.5" opacity="0.6" />`;
    s += `<path d="M${x + 14} ${y + 26}Q${x + 22} ${y + 12} ${x + 34} ${y + 20}Q${x + 40} ${y + 14} ${x + 42} ${y + 22}Q${x + 40} ${y + 30} ${x + 34} ${y + 26}Q${x + 22} ${y + 36} ${x + 14} ${y + 26}Z" fill="none" stroke="${PINK}" stroke-width="0.9" ${glow} />`; // a koi
    s += `<text x="${x + 70}" y="${y + 22}" class="da-neon" fill="${mix(PINK, '#fff', 0.3)}" font-size="10" text-anchor="middle" ${glow}>雲吞麵</text>` + `<text x="${x + 70}" y="${y + 34}" fill="${mix(CYAN, '#fff', 0.4)}" font-size="6" text-anchor="middle" letter-spacing="1" style="font-family: Rajdhani, 'Arial Narrow', sans-serif; font-weight: 700" ${glow}>24H · 夜宵</text>`;
    s += `<path d="M${x + w / 2} ${y + h}L${x + w / 2 + 6} ${y + h + 40}" stroke="${CYAN}" stroke-width="4" opacity="0.08" /><circle cx="${x + w / 2 + 6}" cy="${y + h + 40}" r="1.2" fill="${CYAN}" ${bloom} />`; }

  // --- Block 9's rusted iron stairwell zigzagging up its right-hand side, a bulb on every other landing -----------
  { const sx = 700; const rust = '#6b3a24'; let o = '';
    for (let y = Math.max(tops[5] + 12, Y0 - 10), k = 0; y < STREET - 10; y += 22, k++) {
      const a = k % 2 ? sx - 26 : sx; const b = k % 2 ? sx : sx - 26;
      o += `<path d="M${a} ${y}L${b} ${y + 22}" stroke="${rust}" stroke-width="2.4" /><path d="M${a + 1} ${y}L${b + 1} ${y + 22}" stroke="${lt(rust, 0.5)}" stroke-width="0.7" />`;
      let tr = ''; for (let t = 0.15; t < 1; t += 0.17) tr += `M${f(a + (b - a) * t - 2)} ${f(y + 22 * t)}h4`; o += `<path d="${tr}" stroke="${rust}" stroke-width="0.8" />`;
      o += rect(Math.min(a, b) - 3, y + 21, 32, 2, rust) + rect(Math.min(a, b) - 3, y + 21, 32, 0.7, lt(rust, 0.5)) + `<path d="M${Math.min(a, b) - 3} ${y + 21}V${y + 13}H${Math.min(a, b) + 29}V${y + 21}" stroke="${dk(rust, 0.2)}" stroke-width="0.6" fill="none" />`;
      if (k % 2 === 0) o += `<ellipse cx="${Math.min(a, b) + 13}" cy="${y + 18}" rx="14" ry="9" fill="${spill(WARM)}" /><circle cx="${Math.min(a, b) + 13}" cy="${y + 15}" r="1" fill="#fff0c8" ${bloom} />`;
    }
    o += `<path d="M676 ${f(Math.max(tops[5], Y0 - 10))}V${STREET}M704 ${f(Math.max(tops[5], Y0 - 10))}V${STREET}" stroke="${dk(rust, 0.2)}" stroke-width="1.2" />`;
    s += o; }

  // --- the neon down the facades: herbal tea, bone-setter, pawnshop, ice café, mahjong; Block 9's number --------
  const sign = (x, y, text, c, w = 9, h = null) => {
    const chars = [...text]; const hh = h ?? chars.length * w * 1.05 + 2; const step = (hh - 2) / chars.length;
    let o = `<ellipse cx="${x}" cy="${f(y + hh / 2)}" rx="${f(w + 12)}" ry="${f(hh * 0.85 + 6)}" fill="${spill(c)}" />` + rect(x - w / 2, y, w, hh, '#0c0b10') + `<rect x="${f(x - w / 2 + 0.6)}" y="${f(y + 0.6)}" width="${f(w - 1.2)}" height="${f(hh - 1.2)}" fill="none" stroke="${c}" stroke-width="0.7" ${bloom} />`;
    chars.forEach((ch, i) => { o += `<text x="${f(x)}" y="${f(y + 1 + step * (i + 0.8))}" class="da-neon" fill="${mix(c, '#ffffff', 0.35)}" font-size="${f(Math.min(step * 0.86, w * 0.86))}" text-anchor="middle" ${glow}>${ch}</text>`; });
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
  s += hsign(612, 84, '九座', LIGHT, 7);
  s += sign(110, 104, '涼茶', LIGHT) + sign(226, 92, '跌打', PINK) + sign(330, 110, '押', RED, 11) + sign(470, 98, '冰室', CYAN) + sign(580, 116, '麻雀', GREEN);


  // --- the reference's crowding (owner's picture, 2026-12-02; the feeling, not the angle): signs sticking out from the
  // walls at every height, outline neon shaped like the thing sold, red lanterns strung across the lane ----------------
  { const box = (x, y, text, c, size = 6) => { const w = [...text].length * size + 6; street.push([x + w / 2, c, w * 0.5, 0.25]);
      return `<ellipse cx="${f(x + w / 2)}" cy="${f(y + size / 2 + 1)}" rx="${f(w * 0.8)}" ry="${f(size + 5)}" fill="${spill(c)}" />` + rect(x - 6, y + size / 2, 6, 0.8, '#2b2f36') + rect(x, y, w, size + 3, '#0c0b10') + rect(x, y, w, size + 3, c, 'opacity="0.18"') + `<rect x="${f(x + 0.5)}" y="${f(y + 0.5)}" width="${f(w - 1)}" height="${f(size + 2)}" fill="none" stroke="${c}" stroke-width="0.5" ${glow} />` + `<text x="${f(x + w / 2)}" y="${f(y + size + 0.6)}" class="da-neon" fill="${mix(c, '#fff', 0.4)}" font-size="${size}" text-anchor="middle">${text}</text>`; };
    let o = '';
    for (const [x, y, t, c] of [[-60, 150, '當舖', RED], [30, 196, '花店', PINK], [60, 120, '理髮', CYAN], [200, 150, '金舖', LIGHT], [250, 206, '藥房', GREEN], [300, 132, '酒吧', VIOLET], [476, 180, '電器', CYAN], [520, 226, '涼粉', PINK], [640, 116, '針灸', GREEN], [740, 170, '按摩', PINK], [760, 210, '夜宵', LIGHT]]) o += box(x, y, t, c, 9);
    s += `<g>${o}</g>`;
    // outline neon: a lotus over the shrine, a fish over the fishball stall, a cup over the ice café
    const tube = (d, c, tx, ty, k = 1) => `<g transform="translate(${tx} ${ty}) scale(${k})"><path d="${d}" fill="none" stroke="${c}" stroke-width="2.6" opacity="0.25" /><path d="${d}" fill="none" stroke="${mix(c, '#fff', 0.4)}" stroke-width="0.8" stroke-linejoin="round" ${glow} /></g>`;
    s += `<ellipse cx="278" cy="214" rx="26" ry="18" fill="${spill(PINK)}" />` + tube('M0 0Q-8 -4 -12 -12Q-4 -12 0 -4Q4 -12 12 -12Q8 -4 0 0ZM0 -4Q-3 -12 0 -20Q3 -12 0 -4ZM-14 2H14', PINK, 278, 222);
    s += `<ellipse cx="56" cy="214" rx="24" ry="14" fill="${spill(CYAN)}" />` + tube('M-12 0Q-4 -9 6 -3L12 -8L11 0L12 8L6 3Q-4 9 -12 0ZM-7 -1h0.1', CYAN, 56, 214);
    s += `<ellipse cx="430" cy="226" rx="18" ry="12" fill="${spill(LIGHT)}" />` + tube('M-6 -6H6L4 4H-4ZM6 -3Q10 -3 9 1L5 1M-2 -10q-1 -2 0 -4M2 -10q1 -2 0 -4', LIGHT, 430, 228);
    street.push([278, PINK, 20, 0.35], [56, CYAN, 20, 0.3]);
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
  { const x = 374; const y = 176; const w = 54; const h = 15;
    s += `<ellipse cx="${x + w / 2}" cy="${y + h / 2}" rx="40" ry="18" fill="${spill(GREEN)}" />` + rect(x - 1.5, y - 1.5, w + 3, h + 3, '#14171d');
    for (let i = 0; i < 3; i++) { const px = x + i * 18.5;
      s += rect(px, y, 17, h, '#0f2a1c') + rect(px, y + h * 0.5, 17, h * 0.5, GREEN, 'opacity="0.35"');
      for (const [hx, k] of [[px + 5, 0.32], [px + 12, 0.3]]) if (i !== 1 || hx > px + 8) s += human({ x: hx, y: y + h + 1, k, coat: '#0a140e', skin: '#1a2a1e', hair: '#0a140e', arms: 'folded', legs: false, light: GREEN });
      s += rect(px, y + h - 3, 17, 3, '#1f6a40') + `<path d="M${px + 3} ${y}v${h}M${px + 7} ${y}v${h}M${px + 11} ${y}v${h}M${px + 15} ${y}v${h}" stroke="#2a3a30" stroke-width="0.4" />`; }
    const lx = x + 18.5 + 5; s += `<path d="M${lx} ${y}V${y + 3}" stroke="#2b2f36" stroke-width="0.5" />` + poly([[lx - 2.6, y + 4.6], [lx + 2.6, y + 4.6], [lx + 1.6, y + 3], [lx - 1.6, y + 3]], '#2a8a50') + poly([[lx - 2.6, y + 4.6], [lx - 6, y + h - 3], [lx + 6, y + h - 3], [lx + 2.6, y + 4.6]], GREEN, 'opacity="0.18"') + `<circle cx="${lx}" cy="${y + 4.6}" r="0.6" fill="#e9ffe0" ${glow} />`;
    s += rect(x - 1.5, y + h + 1.5, w + 3, 1.4, '#2a2d33');
    s += hsign(x + 4, y - 15, '麻雀館', GREEN, 6.5); }

  // --- Auntie Fung's tea shop: the lit doorway, jars on the shelves, the urn steaming, her sign, the cup on the step --
  { const x0 = 120; const top = 226;
    s += `<path d="M${x0 + 6} ${STREET}L${x0 - 20} ${H}L${x0 + 110} ${H}L${x0 + 90} ${STREET}Z" fill="url(#${p}-door)" />`;
    s += `<ellipse cx="${x0 + 48}" cy="${STREET - 20}" rx="80" ry="40" fill="${spill(WARM)}" />` + rect(x0, top, 96, STREET - top, '#1b120a') + rect(x0 + 6, top + 6, 84, STREET - top - 6, mix('#f2b544', '#7a4a1a', 0.4), 'opacity="0.92"');
    for (let i = 0; i < 6; i++) { const jx = x0 + 12 + i * 13; s += rect(jx, top + 12, 8, 10, ['#8a5a2a', '#5a3a1a', '#a06a2a'][i % 3]) + rect(jx + 6, top + 12, 2, 10, lt('#a06a2a', 0.3)) + rect(jx + 1, top + 11, 6, 1.4, '#3a2410') + rect(jx, top + 26, 8, 10, ['#5a3a1a', '#a06a2a', '#8a5a2a'][i % 3]) + rect(jx + 1, top + 25, 6, 1.4, '#3a2410'); }
    s += rect(x0 + 6, top + 22.4, 84, 1.2, '#3a2410') + rect(x0 + 6, top + 36.4, 84, 1.2, '#3a2410');
    s += rect(x0 + 60, top + 38, 16, 8, '#5a3a1a') + `<path d="M${x0 + 62} ${top + 38}Q${x0 + 68} ${top + 30} ${x0 + 64} ${top + 24}Q${x0 + 60} ${top + 18} ${x0 + 66} ${top + 12}" stroke="#fff4dc" stroke-width="2.4" fill="none" opacity="0.22" ${soft} />`; // the urn and its steam
    // her shape at the counter
    s += human({ x: x0 + 30, y: STREET - 4, k: 0.72, coat: '#3a2a3a', skin: '#c08a68', hair: '#9a948e', bun: true, apron: '#6a4a3a', arms: 'folded', legs: false }) + rect(x0 + 6, STREET - 17, 84, 17, '#3a2410') + rect(x0 + 6, STREET - 17, 84, 1.4, lt('#3a2410', 0.5)) + `<path d="M${x0 + 6} ${STREET - 11}h84M${x0 + 34} ${STREET - 17}v17M${x0 + 62} ${STREET - 17}v17" stroke="#24160a" stroke-width="0.8" />` + rect(x0 + 44, STREET - 20, 8, 3, '#c9a46a') + rect(x0 + 56, STREET - 19, 5, 2, '#e9e2cf');
    s += poly([[x0 - 8, top - 2], [x0 + 104, top - 2], [x0 + 98, top + 6], [x0 - 2, top + 6]], '#7a1f22') + poly([[x0 + 80, top - 2], [x0 + 104, top - 2], [x0 + 98, top + 6], [x0 + 76, top + 6]], lt('#7a1f22', 0.4));
    let fringe = ''; for (let fx = x0 - 2; fx < x0 + 98; fx += 4) fringe += `M${fx} ${top + 6}v2`; s += `<path d="${fringe}" stroke="#c9a46a" stroke-width="0.8" />`;
    s += `<path d="M${x0 - 2} ${top + 8.6}H${x0 + 98}" stroke="${PINK}" stroke-width="3" opacity="0.2" /><path d="M${x0 - 2} ${top + 8.6}H${x0 + 98}" stroke="${mix(PINK, '#fff', 0.4)}" stroke-width="0.6" />`;
    s += hsign(x0 + 12, top - 18, '芬記涼茶', LIGHT, 8);
    s += rect(x0 + 30, STREET - 3, 6, 3, '#e9e2cf') + rect(x0 + 31, STREET - 5, 4, 2, '#7a4a1a') + `<path d="M${x0 + 33} ${STREET - 6}q-2 -4 0 -8" stroke="#fff4dc" stroke-width="0.6" fill="none" opacity="0.4" />`; // the cup of bitter tea, for the ghosts
    street.push([x0 + 48, WARM, 70, 0.4]); }

  // --- the Red Incense Shrine of To Dei Gung: a red altar box, oranges, incense and its smoke --------------------
  { const x = 266; const y = STREET - 24;
    s += `<ellipse cx="${x + 12}" cy="${y + 10}" rx="30" ry="24" fill="${spill(RED)}" />` + rect(x, y, 24, 24, '#7a1f22') + rect(x + 19, y, 5, 24, lt('#7a1f22', 0.4)) + rect(x - 2, y - 2, 28, 2.4, '#5a1418') + rect(x + 4, y + 4, 14, 11, RED, `opacity="0.75" ${glow}`);
    s += `<text x="${x + 11}" y="${y + 12.5}" class="da-neon" fill="#ffe2a8" font-size="6" text-anchor="middle">土地</text>`;
    for (const ox of [5, 9, 15]) s += `<circle cx="${x + ox}" cy="${y + 19}" r="1.6" fill="#ff9a3d" />`;
    for (const ix of [6, 12, 18]) s += rect(x + ix, y - 7, 0.7, 7, '#c9a46a') + `<circle cx="${x + ix + 0.35}" cy="${y - 7}" r="0.8" fill="${FIRE}" ${bloom} />`;
    s += `<path d="M${x + 12} ${y - 8}Q${x + 6} ${y - 26} ${x + 16} ${y - 40}Q${x + 24} ${y - 54} ${x + 14} ${y - 68}Q${x + 6} ${y - 80} ${x + 16} ${y - 96}" stroke="#d8d0c0" stroke-width="3" fill="none" opacity="0.14" ${soft} />`;
    street.push([x + 12, RED, 20, 0.5]); }



  // awnings along the ground floor: corrugated tarps on brackets, a light strip under each, bulbs hanging
  { let o = ''; for (const [a, b, c] of [[-96, -4, '#3a2a3a'], [2, 94, '#2a3a4a'], [232, 318, '#4a2a2a'], [338, 466, '#2a3a3a'], [480, 582, '#3a3a2a'], [588, 674, '#2a2a4a'], [726, 812, '#4a2a3a']]) {
      const y = STREET - 46; o += poly([[a, y], [b, y], [b + 4, y + 9], [a - 4, y + 9]], c) + poly([[b - 12, y], [b, y], [b + 4, y + 9], [b - 10, y + 9]], lt(c, 0.35));
      let rib = ''; for (let x = a + 3; x < b; x += 4) rib += `M${x} ${y}L${x - 0.8} ${y + 9}`; o += `<path d="${rib}" stroke="#000" stroke-width="0.5" opacity="0.3" />`;
      const lc = pick([PINK, CYAN, VIOLET, LIGHT]); o += `<path d="M${a - 4} ${y + 9.4}H${b + 4}" stroke="${lc}" stroke-width="2.4" opacity="0.2" /><path d="M${a - 4} ${y + 9.4}H${b + 4}" stroke="${mix(lc, '#fff', 0.4)}" stroke-width="0.5" />`;
      for (let x = a + 10; x < b - 4; x += 26) o += `<circle cx="${x}" cy="${y + 13}" r="1" fill="#fff0c8" ${glow} />`; }
    s += o; }

  // the ice café on the ground floor of the mahjong block, open all night: a lit window, two at a table
  { const x = 398; const y = STREET - 32; const w = 64; const h = 26;
    s += `<ellipse cx="${x + w / 2}" cy="${y + h}" rx="50" ry="16" fill="${spill(CYAN)}" />` + rect(x - 2, y - 2, w + 4, h + 4, '#101214') + rect(x, y, w, h, '#e9e2c0', 'opacity="0.75"') + rect(x, y, w, h, `url(#${p}-door)`);
    s += human({ x: x + 16, y: y + h + 2, k: 0.66, coat: '#2a3a4a', skin: '#b07a58', arms: 'folded', legs: false, light: CYAN }) + human({ x: x + 42, y: y + h + 2, k: 0.66, coat: '#4a2a2a', skin: '#8a5a3c', hair: '#2a1a14', arms: 'folded', legs: false }) + rect(x + 2, y + h - 9, w - 4, 9, '#3a2a20') + rect(x + 2, y + h - 9, w - 4, 1.4, '#7a5a3a') + `<path d="M${x + 8} ${y + h - 7.6}V${y + h}M${x + w - 8} ${y + h - 7.6}V${y + h}" stroke="#24180f" stroke-width="1.2" />`;
    s += rect(x + 26, y + h - 11, 3, 2, '#fff4dc') + `<path d="M${x + 27.5} ${y + h - 12}q-1 -3 0 -6" stroke="#fff" stroke-width="0.5" fill="none" opacity="0.4" />` + `<path d="M${x + w / 2} ${y}V${y + h}" stroke="#101214" stroke-width="1.4" />` + rect(x, y + 1, w, 0.8, CYAN, `opacity="0.7" ${glow}`);
    street.push([x + w / 2, WARM, w * 0.7, 0.3]); }
  // a corner store under Block 9: shelves, a fridge's cold light, its sign
  { const x = 600; const y = STREET - 32; const w = 52; const h = 32;
    s += `<ellipse cx="${x + w / 2}" cy="${y + h}" rx="40" ry="14" fill="${spill(WARM)}" />` + rect(x, y, w, h, '#2a2418') + rect(x + 2, y + 2, w - 4, h - 2, '#d8c890', 'opacity="0.55"');
    for (let k = 0; k < 3; k++) { s += rect(x + 4, y + 6 + k * 8, 30, 1, '#4a3a22'); for (let j = 0; j < 7; j++) s += rect(x + 5 + j * 4, y + 2 + k * 8, 3, 4, pick(['#c94a3a', '#3a7ac9', '#e9c04a', '#4ac97a', '#e9e2cf'])); }
    s += rect(x + 38, y + 4, 10, h - 4, '#bfe8f0', `opacity="0.7" ${glow}`) + rect(x + 43, y + 4, 0.6, h - 4, '#5a7a80');
    s += human({ x: x + 18, y: y + h + 2, k: 0.7, coat: '#2a4a3a', skin: '#a06a48', arms: 'folded', legs: false }) + rect(x + 2, y + h - 8, 36, 8, '#3a3022') + rect(x + 2, y + h - 8, 36, 0.8, lt('#3a3022', 0.4));
    s += hsign(x + 6, y - 12, '士多', RED, 6);
    street.push([x + w / 2, WARM, w * 0.6, 0.3]); }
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

  // --- the layers above the lane (round 10): the monorail on its girder, footbridges between the blocks with people on
  // them, lit strips under each deck (canon: rusted overhead monorails, footbridges that never quite reach the top) -----
  { // the viaduct: a rusted girder on columns carrying the tram line
    const my = -24; let o = '';
    for (const cx of [-120, 110, 320, 560, 790]) o += rect(cx, my + 8, 6, 60, '#1e1a1c') + rect(cx + 4.6, my + 8, 1.4, 60, lt('#1e1a1c', 0.4)) + poly([[cx - 10, my + 8], [cx + 16, my + 8], [cx + 6, my + 20], [cx, my + 20]], '#1e1a1c');
    o += rect(X0, my, VW, 8, '#2a2224') + rect(X0, my, VW, 1, lt('#2a2224', 0.5)) + rect(X0, my + 8, VW, 2, '#14100f');
    let rivets = ''; for (let x = X0; x < X1; x += 12) rivets += `M${x} ${my + 2}v5`; o += `<path d="${rivets}" stroke="#14100f" stroke-width="0.6" />`;
    // (owner: "a bit cyberpunky, the rail and some neon pattern on it") the rail lit: a cyan strip along the girder's top,
    // a pink one under it, violet LED markers in a run, rings of light round each column, a glow falling on the facades
    o += `<rect x="${X0}" y="${my + 10}" width="${VW}" height="30" fill="url(#${p}-railglow)" />`;
    o += `<path d="M${X0} ${my + 0.6}H${X1}" stroke="${CYAN}" stroke-width="3.4" opacity="0.2" /><path d="M${X0} ${my + 0.6}H${X1}" stroke="${mix(CYAN, '#fff', 0.45)}" stroke-width="0.8" />`;
    o += `<path d="M${X0} ${my + 9.6}H${X1}" stroke="${PINK}" stroke-width="3" opacity="0.22" /><path d="M${X0} ${my + 9.6}H${X1}" stroke="${mix(PINK, '#fff', 0.4)}" stroke-width="0.6" />`;
    let led = ''; for (let x = X0 + 4; x < X1; x += 12) led += `M${x} ${my + 3.4}h4v1.4h-4Z`; o += `<path d="${led}" fill="${VIOLET}" opacity="0.8" ${glow} />`;
    for (const cx of [-120, 110, 320, 560, 790]) o += `<path d="M${cx - 1} ${my + 30}h8M${cx - 1} ${my + 50}h8" stroke="${CYAN}" stroke-width="3" opacity="0.25" /><path d="M${cx - 1} ${my + 30}h8M${cx - 1} ${my + 50}h8" stroke="${mix(CYAN, '#fff', 0.4)}" stroke-width="0.7" />`;
    // (owner, 2026-12-02: "a Hong Kong tram on top instead of the train"; canon: the city's electric trams) a double-decker
    // tram on the viaduct: boxy, two decks of windows with passengers, a full advertising wrap, folding doors at the ends,
    // its route box on the roof, the trolley pole up to the overhead wire, running left with its headlight on
    { const tx = 400; const tw = 150; const th = 60; const bot = my; const top = bot - th; const ad = '#d8342a';
      // the overhead wire on its poles
      o += `<path d="M${X0} ${top - 26}H${X1}" stroke="#2a2a30" stroke-width="0.7" />`; for (const cx of [-120, 110, 320, 560, 790]) o += rect(cx + 2, top - 30, 1.6, my - top + 30, '#1e1a1c') + rect(cx - 6, top - 28, 16, 1.2, '#1e1a1c');
      o += `<ellipse cx="${tx + tw / 2}" cy="${bot - th / 2}" rx="${tw * 0.9}" ry="${th}" fill="${spill(WARM)}" />`;
      // the body: the advertising wrap, red, the top deck's window band, the bottom deck's windows and doors
      o += `<path d="M${tx} ${bot}V${top + 6}Q${tx} ${top} ${tx + 6} ${top}H${tx + tw - 6}Q${tx + tw} ${top} ${tx + tw} ${top + 6}V${bot}Z" fill="${ad}" />` + rect(tx + tw - 8, top + 2, 8, th - 2, lt(ad, 0.3)) + rect(tx, top, tw, 1.4, mix(ad, '#fff', 0.35));
      o += `<path d="M${tx + 2} ${top + 22}Q${tx + 40} ${top + 4} ${tx + 80} ${top + 18}" stroke="#f2d541" stroke-width="3" fill="none" opacity="0.8" /><path d="M${tx + 2} ${top + 25}Q${tx + 40} ${top + 7} ${tx + 80} ${top + 21}" stroke="#3de8d8" stroke-width="2.4" fill="none" opacity="0.7" /><path d="M${tx + 2} ${top + 28}Q${tx + 40} ${top + 10} ${tx + 80} ${top + 24}" stroke="#b48cff" stroke-width="2.4" fill="none" opacity="0.7" />`; // a rainbow over the ad
      let up = ''; for (let k = 0; k < 8; k++) up += `M${tx + 6 + k * 17.4} ${top + 5}h14v11h-14Z`;
      o += rect(tx + 4, top + 3.6, tw - 8, 13.8, '#2a1a18') + `<path d="${up}" fill="#ffe8b0" opacity="0.82" ${glow} />`;
      // passengers as one silhouette each (head, neck and shoulders in one shape), inside the window, clipped to the glass
      const bust = (hx, yb, k = 1) => `M${f(hx - 3.2 * k)} ${f(yb)}C${f(hx - 3.2 * k)} ${f(yb - 2.6 * k)} ${f(hx - 2 * k)} ${f(yb - 3.4 * k)} ${f(hx - 1 * k)} ${f(yb - 3.6 * k)}L${f(hx - 0.8 * k)} ${f(yb - 4.4 * k)}C${f(hx - 2.1 * k)} ${f(yb - 4.9 * k)} ${f(hx - 2.1 * k)} ${f(yb - 8.5 * k)} ${f(hx)} ${f(yb - 8.7 * k)}C${f(hx + 2.1 * k)} ${f(yb - 8.5 * k)} ${f(hx + 2.1 * k)} ${f(yb - 4.9 * k)} ${f(hx + 0.8 * k)} ${f(yb - 4.4 * k)}L${f(hx + 1 * k)} ${f(yb - 3.6 * k)}C${f(hx + 2 * k)} ${f(yb - 3.4 * k)} ${f(hx + 3.2 * k)} ${f(yb - 2.6 * k)} ${f(hx + 3.2 * k)} ${f(yb)}Z`;
      { let pax = ''; for (let k = 0; k < 8; k++) { const wx = tx + 6 + k * 17.4; for (const hx of (r() < 0.4 ? [wx + 7 + (r() - 0.5) * 2] : [wx + 4.2, wx + 10])) pax += bust(hx, top + 16.4); }
        o += `<clipPath id="${p}-tup"><path d="${up}" /></clipPath><path d="${pax}" fill="#2a2420" clip-path="url(#${p}-tup)" />`; }
      // the ad's band across the middle: its words, in this city's own business
      o += rect(tx + 4, top + 20, tw - 8, 12, '#f2e2b8') + `<text x="${tx + tw / 2}" y="${top + 29.4}" class="da-neon" fill="#c0201a" font-size="9" text-anchor="middle">請食雲吞麵 · 24H</text>`;
      let low = ''; for (let k = 0; k < 4; k++) low += `M${tx + 34 + k * 22} ${top + 36}h18v12h-18Z`;
      o += `<path d="${low}" fill="#ffe8b0" opacity="0.78" ${glow} />`;
      { let pax = ''; for (let k = 0; k < 4; k++) { const wx = tx + 34 + k * 22; for (const hx of (r() < 0.35 ? [wx + 9 + (r() - 0.5) * 3] : [wx + 5, wx + 13])) pax += bust(hx, top + 48.4, 1.1); }
        o += `<clipPath id="${p}-tlow"><path d="${low}" /></clipPath><path d="${pax}" fill="#2a2420" clip-path="url(#${p}-tlow)" />`; }
      for (const dx of [tx + 8, tx + tw - 24]) o += rect(dx, top + 34, 14, 22, '#3a2a28') + rect(dx + 1, top + 35, 5.6, 20, '#ffe8b0', 'opacity="0.55"') + rect(dx + 7.4, top + 35, 5.6, 20, '#ffe8b0', 'opacity="0.55"');
            o += rect(tx, bot - 4, tw, 4, '#1a1416') + rect(tx + 20, bot - 2, 30, 3, '#0e0c0e') + rect(tx + tw - 50, bot - 2, 30, 3, '#0e0c0e');
      // the tram's neon: a cyan tube round its body, a pink line under each deck, a circuit pattern in violet across the
      // lower panels, a light bar on the roof, and a cyan underglow on the rail
      const body = `M${tx} ${bot - 1}V${top + 6}Q${tx} ${top} ${tx + 6} ${top}H${tx + tw - 6}Q${tx + tw} ${top} ${tx + tw} ${top + 6}V${bot - 1}`;
      o += `<path d="${body}" fill="none" stroke="${CYAN}" stroke-width="3" opacity="0.25" /><path d="${body}" fill="none" stroke="${mix(CYAN, '#fff', 0.45)}" stroke-width="0.7" />`;
      const decks = `M${tx + 2} ${top + 18.6}H${tx + tw - 2}M${tx + 2} ${top + 33.4}H${tx + tw - 2}`;
      o += `<path d="${decks}" stroke="${PINK}" stroke-width="2.4" opacity="0.3" /><path d="${decks}" stroke="${mix(PINK, '#fff', 0.45)}" stroke-width="0.5" />`;
      { const y0 = top + 51.6; const y1 = top + 54; const pts = [[tx + 24, y0], [tx + 40, y0], [tx + 44, y1], [tx + 66, y1], [tx + 70, y0], [tx + 88, y0], [tx + 92, y1], [tx + 112, y1], [tx + 116, y0], [tx + 124, y0]];
        const d = `M${pts.map(([px, py]) => `${f(px)} ${f(py)}`).join('L')}`; let nodes = ''; for (const [px, py] of [pts[0], pts[3], pts[5], pts[7], pts[9]]) nodes += `M${f(px - 1)} ${f(py)}a1 1 0 1 0 2 0a1 1 0 1 0 -2 0`;
        o += `<path d="${d}" stroke="${VIOLET}" stroke-width="2.2" opacity="0.25" fill="none" /><path d="${d}" stroke="${mix(VIOLET, '#fff', 0.45)}" stroke-width="0.55" fill="none" stroke-linejoin="round" /><path d="${nodes}" fill="${mix(VIOLET, '#fff', 0.6)}" ${glow} />`; }
      o += rect(tx + 10, top - 2.6, 50, 1.6, PINK, glow) + `<ellipse cx="${tx + tw / 2}" cy="${bot + 1}" rx="${tw * 0.55}" ry="3" fill="${CYAN}" opacity="0.45" ${soft} />`;
      // the front: the destination box, the headlight, its beam down the line
      o += rect(tx - 2, top + 4, 4, 10, '#1a1416') + `<text x="${tx + 22}" y="${top - 2}" fill="#ffe8b0" font-size="5" text-anchor="middle" class="da-neon" ${glow}>舊城</text>`;
      o += `<circle cx="${tx + 1}" cy="${bot - 9}" r="1.6" fill="#fff8e6" ${bloom} /><path d="M${tx} ${bot - 9}L${tx - 90} ${bot - 22}L${tx - 90} ${bot + 2}Z" fill="#fff8e6" opacity="0.07" /><circle cx="${tx + tw - 1}" cy="${bot - 9}" r="1.2" fill="${RED}" ${bloom} />`;
      // the roof: the route box, lit, and the trolley pole up to the wire with a spark where it runs
      o += rect(tx + tw - 40, top - 8, 26, 8, '#d8d4cc') + rect(tx + tw - 40, top - 8, 26, 1, '#fff') + `<text x="${tx + tw - 27}" y="${top - 1.8}" fill="#1a1a1e" font-size="6.4" text-anchor="middle" style="font-family: Rajdhani, sans-serif; font-weight: 700">9</text>`;
      o += `<path d="M${tx + 70} ${top}L${tx + 110} ${top - 26}" stroke="#2a2a30" stroke-width="1.2" /><circle cx="${tx + 110}" cy="${top - 26}" r="1.4" fill="#cfe8ff" ${bloom} />`;
    }
    /* the tram's tail light is on its rear */;
    s += o; }
  const bridge = (a, b, y, c, walkers) => { let o = `<ellipse cx="${(a + b) / 2}" cy="${y + 6}" rx="${(b - a) * 0.6}" ry="14" fill="${spill(c)}" />`;
    o += rect(a, y, b - a, 4, '#262426') + rect(a, y, b - a, 0.8, lt('#262426', 0.5)) + `<path d="M${a} ${y + 4.6}H${b}" stroke="${c}" stroke-width="2.6" opacity="0.2" /><path d="M${a} ${y + 4.6}H${b}" stroke="${mix(c, '#fff', 0.4)}" stroke-width="0.5" />`;
    for (const [wx, coat, umb] of walkers) { o += human({ x: wx, y, k: 0.62, coat, skin: pick(['#b07a58', '#8a5a3c', '#c08a68']), hair: '#141214' }); if (umb) o += `<g transform="translate(${wx} ${y}) scale(0.62)"><path d="M1 -24L2 -40" stroke="#2a2a2e" stroke-width="0.6" /><path d="M-12 -38Q1 -50 14 -38Z" fill="${umb}" /></g>`; }
    let rail = ''; for (let x = a + 3; x < b; x += 6) rail += `M${x} ${y}v-7`; o += `<path d="${rail}M${a} ${y - 7}H${b}" stroke="#3a3a40" stroke-width="0.6" />`;
    return o; };
  s += bridge(-150, 140, 130, PINK, [[-110, '#2a2a34', '#1a1a20'], [-70, '#4a2a2a', null], [10, '#2a3a3a', null], [60, '#3a2a3a', '#8a2a3a'], [100, '#2a2a30', null]]);
  s += bridge(420, 850, 96, CYAN, [[460, '#3a3a2a', null], [500, '#2a2a34', '#1a1a20'], [612, '#4a3a30', null], [640, '#2a3a2a', null], [730, '#3a2a3a', '#2a4a6a'], [800, '#2a2a30', null]]);
  s += bridge(150, 470, 40, VIOLET, [[190, '#2a2a34', null], [260, '#4a2a3a', '#6a2a5a'], [330, '#2a3a3a', null], [420, '#3a3030', null]]);

  // --- stalls on the lane: fishballs on the left, roast meat on the right; tarp roofs with neon edges, bulbs, steam ---
  const stall = (x, base, w, name, c, vendor) => {
    let o = `<ellipse cx="${x + w / 2}" cy="${base - 20}" rx="${w * 0.9}" ry="30" fill="${spill(WARM)}" /><ellipse cx="${x + w / 2}" cy="${base + 1}" rx="${w * 0.6}" ry="3" fill="#000" opacity="0.5" />`;
    o += rect(x + 2, base - 46, 1.4, 46, '#2a2a2e') + rect(x + w - 3.4, base - 46, 1.4, 46, '#2a2a2e');
    o += human({ x: x + w * 0.4, y: base - 2, k: 0.9, coat: vendor[0], skin: vendor[1], hair: vendor[2], apron: '#d8d0c0', arms: 'folded', legs: false });
    o += rect(x, base - 18, w, 18, '#3a2e26') + rect(x, base - 18, w, 1.2, lt('#3a2e26', 0.5)) + rect(x + w - 3, base - 18, 3, 18, lt('#3a2e26', 0.4)) + rect(x + 4, base - 15, w - 8, 9, '#5a4a3a', 'opacity="0.5"');
    for (let k = 0; k < 4; k++) o += `<ellipse cx="${x + 8 + k * (w - 16) / 3}" cy="${base - 19}" rx="3.4" ry="1.2" fill="#d8d0c0" />`;
    o += `<path d="M${x + 12} ${base - 21}Q${x + 6} ${base - 30} ${x + 14} ${base - 38}Q${x + 20} ${base - 46} ${x + 12} ${base - 54}" stroke="#fff4dc" stroke-width="3" fill="none" opacity="0.16" ${soft} />`;
    o += poly([[x - 4, base - 44], [x + w + 4, base - 50], [x + w + 6, base - 44], [x - 2, base - 38]], '#2a4a5a') + poly([[x + w - 10, base - 49], [x + w + 4, base - 50], [x + w + 6, base - 44], [x + w - 8, base - 42]], lt('#2a4a5a', 0.35));
    o += `<path d="M${x - 2} ${base - 38}L${x + w + 6} ${base - 44}" stroke="${c}" stroke-width="3" opacity="0.2" /><path d="M${x - 2} ${base - 38}L${x + w + 6} ${base - 44}" stroke="${mix(c, '#fff', 0.4)}" stroke-width="0.7" />`;
    for (const bx of [x + 10, x + w - 12]) o += rect(bx - 0.2, base - 40, 0.4, 3, '#2a2a2e') + `<circle cx="${bx}" cy="${base - 36}" r="1.3" fill="#fff0c8" ${bloom} />`;
    o += `<ellipse cx="${x + w / 2}" cy="${base - 56}" rx="20" ry="8" fill="${spill(c)}" />` + rect(x + w / 2 - 15, base - 62, 30, 11, '#0c0b10') + `<rect x="${x + w / 2 - 14.4}" y="${base - 61.4}" width="28.8" height="9.8" fill="none" stroke="${c}" stroke-width="0.6" ${bloom} /><text x="${x + w / 2}" y="${base - 53.6}" class="da-neon" fill="${mix(c, '#fff', 0.35)}" font-size="7" text-anchor="middle" ${glow}>${name}</text>`;
    street.push([x + w / 2, c, w * 0.5, 0.3]);
    return o;
  };
  s += stall(22, STREET + 14, 64, '魚蛋', PINK, ['#4a2a3a', '#c08a68', '#141214']) + stall(484, STREET + 14, 60, '燒味', CYAN, ['#2a3a2a', '#8a5a3c', '#2a1a14']);

  // --- drones over the lane: a delivery drone with a parcel, a police drone sweeping a cyan scan, small ones blinking --
  const drone = (x, y, k, light, extra = '') => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-9 -1L9 -1" stroke="#2a2c34" stroke-width="1.4" /><ellipse cx="-9" cy="-2" rx="5" ry="0.9" fill="#d8dce6" opacity="0.22" /><ellipse cx="9" cy="-2" rx="5" ry="0.9" fill="#d8dce6" opacity="0.22" /><path d="M-4 -2H4L5 1.6H-5Z" fill="#1a1c22" />${rect(-4, -2, 8, 0.6, lt('#2a2c34', 0.4))}<circle cx="-3" cy="0" r="0.7" fill="${RED}" ${bloom} /><circle cx="3" cy="0" r="0.7" fill="${light}" ${bloom} />${extra}</g>`;
  s += drone(92, 178, 1.2, GREEN, `<path d="M-2 1.6V5M2 1.6V5" stroke="#8a8f9c" stroke-width="0.4" />${rect(-3.4, 5, 6.8, 5, '#8a6a3a')}${rect(-3.4, 7, 6.8, 0.8, '#5a4426')}`);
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
    traffic += walker(-40, STREET + 14, 1.04, '#2a3a2a', '#1a1a20') + walker(-62, STREET + 10, 1.0, '#3a3030', null, true) + walker(780, STREET + 16, 1.06, '#2a2a34', '#6a2a5a'); }

  { const x = 262; const y = STREET + 18; // a delivery pod, a rounded box gliding on its glow, a face on its screen
    traffic += `<path d="M${x - 14} ${y - 6}H${x - 60}" stroke="${VIOLET}" stroke-width="2" opacity="0.16" /><ellipse cx="${x}" cy="${y + 2}" rx="12" ry="2" fill="${VIOLET}" opacity="0.35" ${soft} />`;
    traffic += `<rect x="${x - 11}" y="${y - 16}" width="22" height="15" rx="3" fill="#2a2c36" /><rect x="${x + 5}" y="${y - 16}" width="6" height="15" rx="2" fill="${lt('#2a2c36', 0.35)}" />` + rect(x - 8, y - 13, 11, 6, '#0c1018') + `<path d="M${x - 6} ${y - 11}h1.4M${x - 2} ${y - 11}h1.4M${x - 6} ${y - 8.6}q2.2 1.4 4.4 0" stroke="${CYAN}" stroke-width="0.6" fill="none" ${glow} />` + rect(x - 11, y - 3, 22, 1, VIOLET, glow);
    street.push([x, VIOLET, 8, 0.3]); }

  street.push([372, FIRE, 30, 0.7]);
  { let o = ''; for (const [x, c, w, str] of street) o += rect(x - w / 2, STREET + 3, w, Y1 - STREET - 3, c, `opacity="${(str * 0.3).toFixed(2)}"`) + rect(x - w * 0.12, STREET + 3, w * 0.24 + 0.6, Y1 - STREET - 3, c, `opacity="${(str * 0.6).toFixed(2)}"`);
    s += `<g mask="url(#${p}-ms)">${o}</g>`; }
  s += traffic;
  for (let k = 0; k < 14; k++) s += rect(X0 + r() * VW, STREET + 6 + r() * 90, 20 + r() * 70, 0.6, '#26272c', `opacity="${(0.3 + r() * 0.4).toFixed(2)}"`);
  // a parked scooter outside the pawnshop
  { const x = 300; const y = STREET + 16;
    s += `<ellipse cx="${x + 12}" cy="${y + 1}" rx="16" ry="2" fill="#000" opacity="0.5" /><circle cx="${x}" cy="${y - 4}" r="4" fill="#0c0c0f" /><circle cx="${x + 24}" cy="${y - 4}" r="4" fill="#0c0c0f" /><circle cx="${x}" cy="${y - 4}" r="1.4" fill="#3a3a40" /><circle cx="${x + 24}" cy="${y - 4}" r="1.4" fill="#3a3a40" />`;
    s += `<path d="M${x - 2} ${y - 8}Q${x + 4} ${y - 14} ${x + 12} ${y - 12}L${x + 20} ${y - 12}L${x + 24} ${y - 20}L${x + 26} ${y - 20}L${x + 26} ${y - 6}L${x + 2} ${y - 6}Z" fill="#7a2a2a" /><path d="M${x + 20} ${y - 12}L${x + 24} ${y - 20}L${x + 26} ${y - 20}L${x + 26} ${y - 6}L${x + 22} ${y - 6}Z" fill="${lt('#7a2a2a', 0.4)}" />`;
    s += rect(x + 2, y - 15, 10, 3, '#1a1a1e') + `<path d="M${x + 25} ${y - 20}L${x + 22} ${y - 26}h-4" stroke="#2a2a2e" stroke-width="1" fill="none" /><circle cx="${x + 26.4}" cy="${y - 17}" r="0.8" fill="#fff4dc" opacity="0.6" />`; }

  // --- joss paper burning in a metal bin: the fire, sparks rising, smoke, its light on the street and the walls ------
  { const x = 360; const y = STREET - 14;
    s += `<ellipse cx="372" cy="${STREET - 6}" rx="70" ry="44" fill="${spill(FIRE)}" /><ellipse cx="372" cy="${STREET + 6}" rx="50" ry="10" fill="${FIRE}" opacity="0.14" ${soft} />`;
    s += rect(x, y, 24, 18, '#2b2f36') + rect(x + 20, y, 4, 18, lt('#2b2f36', 0.4)) + `<path d="M${x + 2} ${y + 5}h20M${x + 2} ${y + 11}h20" stroke="#1a1c22" stroke-width="0.7" />` + rect(x - 1, y - 1, 26, 2, '#3a3f48');
    s += `<path d="M${x + 2} ${y}Q${x + 6} ${y - 16} ${x + 11} ${y - 6}Q${x + 14} ${y - 22} ${x + 18} ${y - 8}Q${x + 22} ${y - 14} ${x + 22} ${y}Z" fill="${FIRE}" ${glow} /><path d="M${x + 6} ${y}Q${x + 10} ${y - 10} ${x + 13} ${y - 3}Q${x + 16} ${y - 12} ${x + 19} ${y}Z" fill="#ffe2a8" />`;
    s += `<path d="M${x + 12} ${y - 18}Q${x + 2} ${y - 50} ${x + 18} ${y - 80}Q${x + 30} ${y - 104} ${x + 14} ${y - 130}" stroke="#4a4440" stroke-width="10" fill="none" opacity="0.2" filter="url(#${p}-smoke)" />`;
    let sp = ''; for (let i = 0; i < 16; i++) sp += `M${f(x + 4 + r() * 20 + (r() - 0.5) * 20)} ${f(y - 16 - r() * 70)}h1.2v1.2h-1.2Z`; s += `<path d="${sp}" fill="${FIRE}" opacity="0.8" ${glow} />`;
    for (let i = 0; i < 5; i++) { const px = x + r() * 30 - 4; const py = y - 30 - r() * 50; s += `<rect x="${f(px)}" y="${f(py)}" width="3" height="2" fill="#c9a46a" opacity="0.55" transform="rotate(${Math.round(r() * 80 - 40)} ${f(px)} ${f(py)})" />`; } }


  // --- our own roof, in front (round 10): the parapet along the bottom, the lane far below beyond it; a water tank, air-con
  // units, the back of a rooftop sign with its glow spilling over, a dish, laundry on a line --------------------------
  { const py = 298; let o = '';
    o += `<ellipse cx="350" cy="${py}" rx="520" ry="16" fill="${FIRE}" opacity="0.1" ${haze} />` + rect(X0, py, VW, Y1 - py, '#141316') + rect(X0, py, VW, 1.4, lt('#2a2628', 0.5)) + rect(X0, py + 1.4, VW, 3, '#1e1c1f');
    let stain = ''; for (let x = X0; x < X1; x += 14 + r() * 20) stain += `M${f(x)} ${py + 5}v${f(4 + r() * 12)}`; o += `<path d="${stain}" stroke="#0a0a0c" stroke-width="2" opacity="0.4" />`;
    // the water tank on legs, left
    o += rect(-130, py - 30, 3, 34, '#1c1a1d') + rect(-84, py - 30, 3, 34, '#1c1a1d') + rect(-134, py - 64, 56, 36, '#2a282c') + rect(-90, py - 64, 12, 36, lt('#2a282c', 0.3)) + `<ellipse cx="-106" cy="${py - 64}" rx="28" ry="4" fill="#323035" />` + `<path d="M-134 ${py - 52}h56M-134 ${py - 40}h56" stroke="#1a181c" stroke-width="1" />`;
    // air-con units, right, a fan in each
    for (const [ax, ay] of [[640, py - 18], [680, py - 18], [660, py - 36], [720, py - 18]]) o += rect(ax, ay, 36, 20, '#2c2c32') + rect(ax + 32, ay, 4, 20, lt('#2c2c32', 0.4)) + `<circle cx="${ax + 13}" cy="${ay + 10}" r="7" fill="#18181c" /><path d="M${ax + 7} ${ay + 10}h12M${ax + 13} ${ay + 4}v12" stroke="#2c2c32" stroke-width="1" />` + rect(ax + 22, ay + 4, 8, 1, '#3a3a40') + rect(ax + 22, ay + 8, 8, 1, '#3a3a40');
    // the back of a rooftop sign at the right edge: its scaffold, the pink light spilling round its edges
    o += `<ellipse cx="820" cy="${py - 40}" rx="60" ry="40" fill="${spill(PINK)}" />` + rect(790, py - 70, 70, 46, '#0e0d10') + `<path d="M790 ${py - 70}h70v46h-70Z" fill="none" stroke="${PINK}" stroke-width="1.2" opacity="0.7" ${glow} />`;
    let sc = ''; for (const x of [796, 826]) sc += `M${x} ${py - 24}V${py + 4}`; sc += `M796 ${py - 8}L826 ${py - 24}`; o += `<path d="${sc}" stroke="#2a262a" stroke-width="2" />`;
    // a satellite dish and laundry on a line
    o += `<path d="M150 ${py}V${py - 18}" stroke="#2a282c" stroke-width="1.6" /><ellipse cx="146" cy="${py - 24}" rx="10" ry="12" fill="#3a383e" transform="rotate(-25 146 ${py - 24})" /><path d="M146 ${py - 24}l10 -4" stroke="#2a282c" stroke-width="0.8" />`;
    o += `<path d="M-40 ${py - 34}Q40 ${py - 26} 110 ${py - 36}" stroke="#3a3a40" stroke-width="0.6" fill="none" />`; for (const [lx, c] of [[-20, '#8a3a3a'], [0, '#c9c2b0'], [24, '#3a5a7a'], [50, '#5a7a4a'], [78, '#c9c2b0']]) o += rect(lx, py - 31 + Math.abs(lx - 35) * 0.04, 12, 16 + r() * 6, c, 'opacity="0.8"');
    s += o; }

  // --- one of yours: back to us, hood up, the rifle across the back; sodium rim on the right, the fire on the left ---
  { const x = 330; const y = 346; const coat = '#232733'; const skin = '#8a5a3c'; const manAt = s.length;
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
  s += fogBand(150, 90, 0.1);
  let far = ''; let near = ''; let lit = '';
  for (let i = 0; i < 160; i++) { const x = X0 + r() * (VW + 40); const y = Y0 + r() * VH; const l = 4 + r() * 5; far += `M${f(x)} ${f(y)}l${f(-l * 0.25)} ${f(l)}`; }
  for (let i = 0; i < 100; i++) { const x = X0 + r() * (VW + 40); const y = Y0 + r() * VH; const l = 9 + r() * 8; near += `M${f(x)} ${f(y)}l${f(-l * 0.25)} ${f(l)}`; }
  for (const [cx0, sp] of [[372, 60], [168, 70]]) for (let i = 0; i < 40; i++) { const x = cx0 + (r() - 0.5) * sp * 2; const y = STREET - 90 + r() * 110; lit += `M${f(x)} ${f(y)}l-1.6 7`; }
  s += `<path d="${far}" stroke="#c9d3e0" stroke-width="0.4" opacity="0.1" /><path d="${near}" stroke="#d9e0ea" stroke-width="0.6" opacity="0.16" /><path d="${lit}" stroke="#ffd9a0" stroke-width="0.6" opacity="0.4" />`;
  s += `<ellipse cx="760" cy="200" rx="260" ry="220" fill="#d02a9a" opacity="0.12" ${haze} />`;
  s += rect(X0, Y0, VW, VH, '#05060a', 'opacity="0.16"') + rect(X0, Y0, VW, VH, LIGHT, 'opacity="0.05" style="mix-blend-mode:soft-light"');
  s += rect(X0, Y0, VW, VH, '#000', `filter="url(#${p}-grain)" opacity="0.09" style="mix-blend-mode:overlay"`) + rect(X0, Y0, VW, VH, `url(#${p}-vig)`);
  cache.svg = `<svg viewBox="${X0} ${Y0} ${VW} ${VH}" class="scene" role="img" aria-label="Old Town at night: tenements up the hill, Auntie Fung's tea shop, the shrine, joss paper burning, one of your crew in the street" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
  return cache.svg;
}
