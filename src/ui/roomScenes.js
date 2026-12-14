// The rooms of a hall's buildings, drawn from the side (owner, 2026-12-09: "once you click on a building you can build it
// up with the sideview (no icons / crew) just a building mode"; the art is the mockup kit's, docs/mockups/2026-12-09-hall-
// rooms/roomhifi.mjs, brought in here). A picture a kind of room, 620 by 340, beds made and nobody in: who sleeps where is
// said in words on the slot's chip. scripts/bake-art.mjs bakes each to WebP; ui/roomArt.js shows the baked image, or loads
// this file and draws the SVG when the build made none (dev, tests). Pure strings, no DOM.

const BLANKETS = ['#2f5a8a', '#8a3046', '#2f6a50', '#7a6430', '#55407a', '#6a3e2a', '#2a6070', '#6a5488'];
const SLEEVES = ['#d8dde2', '#2a2f38', '#7a2a30', '#c9a46a', '#3a4a5a', '#e8e2d0', '#1d2a30'];

function seeded(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const n = (v) => Math.round(v * 10) / 10;
const R = (x, y, w, h, fill, ex = '') => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}" ${ex}/>`;
const P = (d, fill, ex = '') => `<path d="${d}" fill="${fill}" ${ex}/>`;
const C = (x, y, r, fill, ex = '') => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}" ${ex}/>`;
const E = (x, y, rx, ry, fill, ex = '') => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}" ${ex}/>`;
const T = (x, y, s, size, fill, ex = '') => `<text x="${n(x)}" y="${n(y)}" font-family="Noto Sans CJK TC, Noto Sans CJK SC, sans-serif" font-weight="700" font-size="${size}" fill="${fill}" ${ex}>${s}</text>`;
/** Mirror a drawing about x = cx. */
const flipX = (cx, svg) => `<g transform="translate(${n(2 * cx)} 0) scale(-1 1)">${svg}</g>`;

/** A row of windows on a grid, batched into one path per colour (ART.md "Windows on a grid"). */
function windowGrid(rng, x, y, w, h, { cw = 5, ch = 7, gx = 4, gy = 6, lit = 0.35, colors = ['#f2d58a', '#ffe2b0', '#9fd8ff'], dim = '#151a26' } = {}) {
  const paths = colors.map(() => []); const dark = [];
  for (let yy = y + gy; yy + ch < y + h; yy += ch + gy) {
    for (let xx = x + gx; xx + cw < x + w; xx += cw + gx) {
      const r = rng();
      if (r < lit) paths[Math.floor(rng() * colors.length)].push(`M${n(xx)} ${n(yy)}h${cw}v${ch}h-${cw}z`);
      else dark.push(`M${n(xx)} ${n(yy)}h${cw}v${ch}h-${cw}z`);
    }
  }
  return P(dark.join(''), dim) + paths.map((p, i) => (p.length ? P(p.join(''), colors[i], `opacity="${0.55 + (i % 2) * 0.25}"`) : '')).join('');
}

/** Distant towers: a row of dark slabs with windows on their grids. */
function towers(rng, x0, x1, base, minH, maxH, fill, opts = {}) {
  let s = ''; let x = x0;
  while (x < x1) {
    const w = 40 + rng() * 70, h = minH + rng() * (maxH - minH);
    s += R(x, base - h, w, h + 400, fill);
    if (rng() < 0.6) s += R(x + w * 0.3, base - h - 10 - rng() * 14, w * 0.2, 14, fill);
    s += windowGrid(rng, x + 3, base - h + 4, w - 6, h, opts);
    x += w + 2 + rng() * 8;
  }
  return s;
}

/** The shared definitions: light, materials, finish. */
function defs(id, extra = '') {
  return `<defs>
  <filter id="${id}-glow" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="10"/></filter>
  <filter id="${id}-glowS" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="3.5"/></filter>
  <filter id="${id}-soft" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="5"/></filter>
  <filter id="${id}-blur1" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.2"/></filter>
  <filter id="${id}-grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="11" result="n"/><feColorMatrix in="n" values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  0 0 0 .26 0"/></filter>
  <filter id="${id}-grime" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".008 .03" numOctaves="4" seed="4" result="n"/><feColorMatrix in="n" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.6 .95"/></filter>
  <filter id="${id}-speck" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".6" numOctaves="1" seed="2" result="n"/><feColorMatrix in="n" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.4 1.3"/></filter>
  <radialGradient id="${id}-vig" cx="50%" cy="48%" r="72%"><stop offset=".55" stop-color="#04050a" stop-opacity="0"/><stop offset="1" stop-color="#04050a" stop-opacity=".7"/></radialGradient>
  <linearGradient id="${id}-grade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff7ab8" stop-opacity=".1"/><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#2ad4c8" stop-opacity=".1"/></linearGradient>
  <radialGradient id="${id}-warm"><stop offset="0" stop-color="#ffd9a0" stop-opacity=".62"/><stop offset=".35" stop-color="#ffb35a" stop-opacity=".22"/><stop offset="1" stop-color="#ff9a3d" stop-opacity="0"/></radialGradient>
  <radialGradient id="${id}-warmHot"><stop offset="0" stop-color="#fff4d6" stop-opacity="1"/><stop offset=".25" stop-color="#ffd38a" stop-opacity=".7"/><stop offset="1" stop-color="#ff9a3d" stop-opacity="0"/></radialGradient>
  <radialGradient id="${id}-cool"><stop offset="0" stop-color="#cfe6f0" stop-opacity=".28"/><stop offset="1" stop-color="#8fb3c4" stop-opacity="0"/></radialGradient>
  <radialGradient id="${id}-cyan"><stop offset="0" stop-color="#3de8d8" stop-opacity=".55"/><stop offset=".4" stop-color="#3de8d8" stop-opacity=".16"/><stop offset="1" stop-color="#3de8d8" stop-opacity="0"/></radialGradient>
  <radialGradient id="${id}-pink"><stop offset="0" stop-color="#ff5fae" stop-opacity=".55"/><stop offset=".4" stop-color="#ff5fae" stop-opacity=".16"/><stop offset="1" stop-color="#ff5fae" stop-opacity="0"/></radialGradient>
  <radialGradient id="${id}-red"><stop offset="0" stop-color="#ff3d3d" stop-opacity=".6"/><stop offset="1" stop-color="#ff3d3d" stop-opacity="0"/></radialGradient>
  <radialGradient id="${id}-shadow"><stop offset="0" stop-color="#000" stop-opacity=".7"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
  <linearGradient id="${id}-cone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe2b0" stop-opacity=".4"/><stop offset=".7" stop-color="#ffb35a" stop-opacity=".08"/><stop offset="1" stop-color="#ffb35a" stop-opacity="0"/></linearGradient>
  <linearGradient id="${id}-spillP" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff5fae" stop-opacity=".38"/><stop offset="1" stop-color="#ff5fae" stop-opacity="0"/></linearGradient>
  <linearGradient id="${id}-spillC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3de8d8" stop-opacity=".34"/><stop offset="1" stop-color="#3de8d8" stop-opacity="0"/></linearGradient>
  <linearGradient id="${id}-fold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".38"/></linearGradient>
  <linearGradient id="${id}-foldH" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".3"/><stop offset=".3" stop-color="#fff" stop-opacity=".12"/><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></linearGradient>
  <linearGradient id="${id}-metal" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7d8b9a"/><stop offset=".35" stop-color="#4a5564"/><stop offset="1" stop-color="#262c36"/></linearGradient>
  <linearGradient id="${id}-metalV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7d8b9a"/><stop offset=".4" stop-color="#4a5564"/><stop offset="1" stop-color="#262c36"/></linearGradient>
  <linearGradient id="${id}-aoTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".75"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>
  <linearGradient id="${id}-aoBot" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".7"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>
  <linearGradient id="${id}-aoL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".65"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>
  <linearGradient id="${id}-aoR" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".65"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>
  <linearGradient id="${id}-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".42" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".09"/><stop offset=".58" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <linearGradient id="${id}-skyN" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070914"/><stop offset=".6" stop-color="#1a1430"/><stop offset="1" stop-color="#3a1f3c"/></linearGradient>
  <pattern id="${id}-ticking" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#c9cfd6"/><rect width="2.4" height="8" fill="#7f93a8"/><rect x="4.5" width="1" height="8" fill="#a8b4c0"/></pattern>
  <pattern id="${id}-cork" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#8a6038"/><circle cx="2" cy="3" r="1" fill="#6a4524"/><circle cx="8" cy="8" r="1.2" fill="#a07448"/><circle cx="7" cy="2" r=".7" fill="#6a4524"/><circle cx="3" cy="9" r=".8" fill="#9a6e42"/></pattern>
  <pattern id="${id}-weave" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#c9a46a"/><path d="M0 3h6M3 0v6" stroke="#a6844c" stroke-width=".8"/></pattern>
  <pattern id="${id}-rain" width="40" height="90" patternUnits="userSpaceOnUse" patternTransform="rotate(10)"><path d="M6 0v18M24 34v24M14 66v14M34 8v10" stroke="#b8c8e6" stroke-opacity=".2" stroke-width="1"/></pattern>
  <pattern id="${id}-check" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#000" fill-opacity="0"/><rect width="8" height="16" fill="#000" fill-opacity=".18"/><rect width="16" height="8" fill="#000" fill-opacity=".18"/><path d="M0 4h16M4 0v16" stroke="#fff" stroke-opacity=".1"/></pattern>
  <pattern id="${id}-stripe" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="#000" fill-opacity="0"/><rect width="20" height="3" y="3" fill="#fff" fill-opacity=".16"/><rect width="20" height="1.5" y="8" fill="#fff" fill-opacity=".1"/></pattern>
  ${extra}
</defs>`;
}
const finish = (id, w, h) => `<rect width="${w}" height="${h}" fill="url(#${id}-grade)" style="mix-blend-mode:soft-light"/>
  <rect width="${w}" height="${h}" filter="url(#${id}-grain)" opacity=".85" style="mix-blend-mode:overlay"/>
  <rect width="${w}" height="${h}" fill="url(#${id}-vig)"/>`;
const U = (id) => (name) => `url(#${id}-${name})`;


/** A made berth with nobody in it: the pillow, the blanket pulled flat and hanging over the side. */
function madeSide(u, len, blanket) {
  let s = P('M6 2Q2 -18 20 -20L60 -20Q80 -18 76 2Z', '#e6ebf0') + P('M6 2Q2 -18 20 -20L60 -20Q80 -18 76 2Z', u('fold'));
  const top = `M58 2C60 -6 66 -8 80 -8L${len - 8} -8C${len} -8 ${len} -4 ${len} 2Z`;
  s += P(top, blanket) + P(top, u('fold')) + P(top, u('stripe'), 'opacity=".5"');
  const hem = `M56 2L${len + 4} 2L${len + 6} 26Q${len - 20} 30 ${len - 46} 26T${len - 120} 27T66 27Q58 20 56 2Z`;
  s += P(hem, blanket) + P(hem, u('fold')) + P(hem, u('foldH'), 'opacity=".5"') + R(56, -10, 18, 12, '#e8e2d0', 'rx="3"');
  return s;
}

/** An empty berth: the bare mattress, a pillow without its case, the blanket folded at the foot. */
function emptySide(u, len, blanket) {
  let s = P('M8 2Q4 -14 20 -15L58 -15Q74 -14 70 2Z', '#bfc7cf') + P('M8 2Q4 -14 20 -15L58 -15Q74 -14 70 2Z', u('fold'));
  for (let k = 0; k < 3; k++) {
    const y = -12 - k * 9; const x = len - 74 + k * 2;
    s += R(x, y, 64, 10, blanket, 'rx="3"') + R(x, y, 64, 10, u('fold'), 'rx="3"') + R(x, y, 64, 2, '#fff', 'opacity=".18"');
  }
  return s;
}

// ------------------------------------------------------------------------------------------------------------------------------
// A3 · the cross-section
// ------------------------------------------------------------------------------------------------------------------------------

function drawDorm1(id, u, K3, rect, o = {}) {
  const { room: room0, ao: ao0, windowB, curtain, bunk } = K3; const room = (k, paper) => room0(rect, paper); const ao = () => ao0(rect);
  const [x, y, w, h] = rect; const F = y + h - 12; let s = '';
    s += room('d1', u('paperA'));
    s += windowB(x + w / 2 - 56, y + 60, 112, 104, '#ff5fae', '夜市', '#ff5fae');
    s += curtain(x + w / 2 - 82, y + 44, 26, 140, '#6a2a3a') + R(x + w / 2 - 86, y + 40, 172, 5, '#5a6478');
    // a film poster, a calendar, a shelf of tins and a radio
    s += R(x + 26, y + 58, 66, 94, '#121018') + R(x + 30, y + 62, 58, 60, '#7a2038') + C(x + 59, y + 90, 18, '#f2a541', 'opacity=".9"') + P(`M${x + 34} ${y + 118}l14 -18 10 10 14 -20 16 28z`, '#1a0f18') + T(x + 34, y + 140, '霓虹', 14, '#f2d541') + R(x + 26, y + 58, 66, 94, u('foldH'), 'opacity=".4"');
    s += R(x + w - 86, y + 70, 54, 64, '#e8e2d0') + R(x + w - 86, y + 70, 54, 16, '#c9302a') + T(x + w - 78, y + 82, '十二月', 10, '#fff') + P(Array.from({ length: 4 }, (_, i) => `M${x + w - 82} ${y + 94 + i * 10}h46`).join(''), 'none', 'stroke="#9a948a" stroke-width="1"') + C(x + w - 52, y + 114, 5, 'none', 'stroke="#c9302a" stroke-width="1.5"');
    // the spill from the window across the floor, then the bunks over it
    s += P(`M${x + w / 2 - 56} ${y + 172}h112l110 ${F - y - 172}h-332z`, u('spillP'), 'style="mix-blend-mode:screen"');
    // a rug, a low stool with a cup of tea, a thermos
    s += P(`M${x + w / 2 - 110} ${F + 2}h220l-14 10h-192z`, '#5a2a32') + P(`M${x + w / 2 - 102} ${F + 5}h204`, 'none', 'stroke="#c9a46a" stroke-opacity=".5" stroke-dasharray="4 3"');
    s += R(x + w / 2 - 30, F - 40, 60, 8, '#6a4a2a') + R(x + w / 2 - 24, F - 32, 6, 32, '#4a3220') + R(x + w / 2 + 18, F - 32, 6, 32, '#4a3220') + R(x + w / 2 - 12, F - 56, 16, 16, '#e8e2d0', 'rx="2"') + R(x + w / 2 + 8, F - 70, 14, 30, '#c94a5a', 'rx="3"');
    s += bunk(x + 12, F, [{ look: 'made', blanket: BLANKETS[0], sleeve: SLEEVES[0], curtain: '#3a5a6a' }, { look: 'made', blanket: BLANKETS[2], sleeve: SLEEVES[2] }], { ladder: 'right', headLeft: true, towel: '#e8e2d0' });
    s += o.beds === 2 ? spare(id, u, x + w - 258, F) : bunk(x + w - 258, F, [{ look: 'made', blanket: BLANKETS[1], sleeve: SLEEVES[1] }, { look: 'made', blanket: BLANKETS[3], sleeve: SLEEVES[3], curtain: '#7a5a2a' }], { ladder: 'left', headLeft: false });
    s += ao('d1');
    // the lamp: a cord, an enamel shade, a hot bulb, its cone and pool
    const lx = x + w / 2, ly = y + 40;
    s += P(`M${lx} ${y + 22}V${ly}`, 'none', 'stroke="#0b0d11" stroke-width="2"') + P(`M${lx - 22} ${ly + 18}h44l-10 -18h-24z`, '#2f5a4a') + P(`M${lx - 22} ${ly + 18}h44`, 'none', 'stroke="#8ad0b0" stroke-opacity=".4" stroke-width="2"');
    s += P(`M${lx - 20} ${ly + 18}h40l230 ${F - ly - 18}h-500z`, u('cone'), 'style="mix-blend-mode:screen"') + C(lx, ly + 20, 7, '#fff4d6') + C(lx, ly + 20, 46, u('warmHot'), 'style="mix-blend-mode:screen"') + E(lx, F - 40, 330, 150, u('warm'), 'style="mix-blend-mode:screen"');
  
  return s;
}

function drawDorm2(id, u, K3, rect, o = {}) {
  const { room: room0, ao: ao0, windowB, curtain, bunk } = K3; const room = (k, paper) => room0(rect, paper); const ao = () => ao0(rect);
  const [x, y, w, h] = rect; const F = y + h - 12; let s = '';
    s += room('d2', u('paperA'));
    s += windowB(x + w / 2 - 56, y + 60, 112, 104, '#3de8d8', '藥房', '#3de8d8');
    s += curtain(x + w / 2 + 56, y + 44, 26, 140, '#2a4a5a') + R(x + w / 2 - 86, y + 40, 172, 5, '#5a6478');
    // a washing line of shirts and socks across the room
    s += P(`M${x + 10} ${y + 40}Q${x + w / 2} ${y + 70} ${x + w - 10} ${y + 40}`, 'none', 'stroke="#9aa6b2" stroke-width="1.2"');
    for (const [t, c, kind] of [[0.08, '#c94a5a', 's'], [0.15, '#e8e2d0', 's'], [0.22, '#2a2f38', 'k'], [0.78, '#3a6a8a', 's'], [0.86, '#f2d541', 's'], [0.92, '#e8e2d0', 'k']]) {
      const xx = x + 10 + t * (w - 20), yy = y + 40 + 4 * t * (1 - t) * 30 * 1.0;
      s += kind === 's' ? P(`M${xx - 16} ${yy}h32l8 12-8 4v30h-32v-30l-8 -4z`, c) + P(`M${xx - 16} ${yy}h32l8 12-8 4v30h-32v-30l-8 -4z`, u('foldH')) : P(`M${xx - 3} ${yy}h7v20l6 4-3 4-10 -6z`, c);
    }
    // a shelf with a little TV and a lucky cat
    s += R(x + 30, y + 150, 120, 8, '#5a4632') + R(x + 40, y + 108, 54, 42, '#20262e', 'rx="4"') + R(x + 46, y + 114, 42, 28, '#3de8d8', 'opacity=".55"') + R(x + 46, y + 114, 42, 28, u('glass')) + C(x + 67, y + 128, 34, u('cyan'), 'style="mix-blend-mode:screen"');
    s += C(x + 120, y + 136, 10, '#f2efe6') + C(x + 120, y + 122, 8, '#f2efe6') + P(`M${x + 126} ${y + 120}l8 -12 2 14z`, '#f2efe6') + C(x + 117, y + 120, 1.2, '#1a1412') + C(x + 120, y + 138, 3, '#c9302a');
    s += P(`M${x + w / 2 - 56} ${y + 172}h112l110 ${F - y - 172}h-332z`, u('spillC'), 'style="mix-blend-mode:screen"');
    s += R(x + w / 2 - 34, F - 30, 68, 30, '#2f3642', 'rx="4"') + R(x + w / 2 - 28, F - 42, 14, 14, '#c94a5a', 'rx="2"') + R(x + w / 2 - 8, F - 38, 12, 10, '#d8dde2') + R(x + w / 2 + 8, F - 44, 10, 16, '#3a6a3a');
    s += bunk(x + 12, F, [{ look: 'made', blanket: BLANKETS[4], sleeve: SLEEVES[4] }, { look: 'made', blanket: BLANKETS[6], sleeve: SLEEVES[6] }], { ladder: 'right', headLeft: true, towel: '#3a6a8a' });
    s += o.beds === 2 ? spare(id, u, x + w - 258, F) : bunk(x + w - 258, F, [{ look: null, blanket: BLANKETS[7] }, { look: 'made', blanket: BLANKETS[5], sleeve: SLEEVES[5], curtain: '#4a3a6a' }], { ladder: 'left', headLeft: false, towel: '#f2d541' });
    s += ao('d2');
    const lx = x + w / 2, ly = y + 40;
    s += P(`M${lx} ${y + 22}V${ly}`, 'none', 'stroke="#0b0d11" stroke-width="2"') + P(`M${lx - 22} ${ly + 18}h44l-10 -18h-24z`, '#5a2a2a') + P(`M${lx - 22} ${ly + 18}h44`, 'none', 'stroke="#d08a8a" stroke-opacity=".4" stroke-width="2"');
    s += P(`M${lx - 20} ${ly + 18}h40l230 ${F - ly - 18}h-500z`, u('cone'), 'style="mix-blend-mode:screen" opacity=".85"') + C(lx, ly + 20, 7, '#fff4d6') + C(lx, ly + 20, 46, u('warmHot'), 'style="mix-blend-mode:screen"') + E(lx, F - 40, 330, 150, u('warm'), 'style="mix-blend-mode:screen" opacity=".85"');
  
  return s;
}

function drawWork(id, u, K3, rect, o = {}) {
  const { room: room0, ao: ao0, windowB, curtain, bunk } = K3; const room = (k, paper) => room0(rect, paper); const ao = () => ao0(rect);
  const [x, y, w, h] = rect; const F = y + h - 12; let s = '';
    s += room('wb', u('paperB'));
    // where the plaster's come away, brick
    s += P(`M${x + w - 190} ${y + 40}q40 -8 70 6t64 -4q20 30 8 70t-30 50q-50 10 -80 -10t-32 -112z`, u('brick')) + P(`M${x + w - 190} ${y + 40}q40 -8 70 6t64 -4q20 30 8 70t-30 50q-50 10 -80 -10t-32 -112z`, 'none', 'stroke="#4a3a32" stroke-width="3"');
    // the cork board: photos of faces, a map, notes, the red string
    const bx = x + 34, by = y + 44, bwid = 360, bh = 178;
    s += R(bx + 6, by + 8, bwid, bh, '#000', `opacity=".55" filter="url(#${id}-soft)"`) + R(bx, by, bwid, bh, u('cork')) + R(bx, by, bwid, bh, '#000', 'fill-opacity="0" stroke="#3a2814" stroke-width="8"');
    s += `<g transform="rotate(-2 ${bx + 120} ${by + 90})">${R(bx + 90, by + 60, 130, 90, '#d8d0b8')}${P(`M${bx + 96} ${by + 80}q30 10 50 -4t50 12M${bx + 100} ${by + 120}q40 -16 60 6t50 -8M${bx + 150} ${by + 62}v86`, 'none', 'stroke="#7a8a9a" stroke-width="1.5"')}${C(bx + 170, by + 100, 9, 'none', 'stroke="#ff3d5f" stroke-width="2.5"')}</g>`;
    const photo = (px, py, rot, skin, hair) => `<g transform="rotate(${rot} ${px + 20} ${py + 24})">${R(px, py, 40, 50, '#eeeae0')}${R(px + 4, py + 4, 32, 32, '#2a3038')}${C(px + 20, py + 18, 8, skin)}${P(`M${px + 12} ${py + 16}a8 8 0 0 1 16 0z`, hair)}${P(`M${px + 8} ${py + 36}q12 -12 24 0z`, '#4a5564')}${R(px + 6, py + 40, 26, 2, '#8a8478')}</g>`;
    s += photo(bx + 16, by + 18, -5, '#c9a080', '#2a1a10') + photo(bx + 240, by + 14, 4, '#8a5a3a', '#1a120c') + photo(bx + 300, by + 80, -3, '#e0b89a', '#9a9a9a') + photo(bx + 20, by + 104, 3, '#6a4028', '#1a120c');
    s += [[230, 120, '#f2d541', -4], [290, 30, '#e8e2d0', 6], [70, 80, '#ff8fc6', 2], [250, 150, '#e8e2d0', -2]].map(([a, b, c, r]) => `<g transform="rotate(${r} ${bx + a + 14} ${by + b + 10})">${R(bx + a, by + b, 30, 22, c)}${P(`M${bx + a + 4} ${by + b + 8}h20M${bx + a + 4} ${by + b + 13}h14`, 'none', 'stroke="#5a564a" stroke-width="1"')}</g>`).join('');
    const pins = [[36, 30], [170, 100], [262, 36], [318, 96], [44, 118], [242, 130], [84, 90]];
    s += P(`M${pins.map(([a, b]) => `${bx + a} ${by + b}`).join('L')}`, 'none', 'stroke="#ff3d5f" stroke-width="1.8"') + pins.map(([a, b]) => C(bx + a, by + b, 3.5, '#ff3d5f') + C(bx + a - 1, by + b - 1, 1.2, '#fff', 'opacity=".7"')).join('');
    // the desk: two screens, a keyboard, takeaway, an ashtray, the lamp; a chair with a jacket over it
    const dy = F - 112;
    s += R(x + 40, dy, 360, 12, '#5a4630') + R(x + 40, dy, 360, 3, '#8a6e4a') + R(x + 54, dy + 12, 10, 100, '#3a2c1e') + R(x + 376, dy + 12, 10, 100, '#3a2c1e') + R(x + 280, dy + 12, 96, 70, '#3a2c1e') + P(`M${x + 284} ${dy + 46}h88`, 'none', 'stroke="#1c1611" stroke-width="2"') + R(x + 320, dy + 26, 16, 4, '#c9d2da') + R(x + 320, dy + 58, 16, 4, '#c9d2da');
    s += R(x + 40, dy + 12, 360, 30, '#000', `opacity=".35" filter="url(#${id}-soft)"`);
    const screen = (sx, sy, sw, sh, inner) => R(sx - 6, sy - 6, sw + 12, sh + 12, '#0d1116', 'rx="3"') + R(sx, sy, sw, sh, '#06201e') + inner + R(sx, sy, sw, sh, u('glass')) + R(sx + sw / 2 - 4, sy + sh + 6, 8, 16, '#1a1f26') + R(sx + sw / 2 - 20, sy + sh + 20, 40, 5, '#1a1f26', 'rx="2"');
    s += screen(x + 150, dy - 110, 120, 76, P(`M${x + 156} ${dy - 96}l24 10 18 -8 30 18 20 -6M${x + 160} ${dy - 56}l26 -14 30 6 34 -10`, 'none', 'stroke="#3de8d8" stroke-width="1.6" stroke-opacity=".85"') + C(x + 206, dy - 74, 6, 'none', 'stroke="#ff3d5f" stroke-width="2"') + R(x + 154, dy - 104, 30, 4, '#3de8d8', 'opacity=".7"'));
    s += screen(x + 288, dy - 92, 78, 58, P(Array.from({ length: 6 }, (_, i) => `M${x + 294} ${dy - 84 + i * 8}h${[50, 36, 60, 28, 44, 52][i]}`).join(''), 'none', 'stroke="#5dff9b" stroke-width="2" stroke-opacity=".75"'));
    s += C(x + 230, dy - 60, 150, u('cyan'), 'style="mix-blend-mode:screen"');
    s += R(x + 170, dy - 8, 90, 8, '#1a1f26', 'rx="2"') + P(Array.from({ length: 3 }, (_, i) => `M${x + 174} ${dy - 6 + i * 2}h82`).join(''), 'none', 'stroke="#3a4252" stroke-width=".8"');
    s += P(`M${x + 90} ${dy}l4 -26h28l4 26z`, '#e8e2d0') + P(`M${x + 96} ${dy - 26}l10 -26M${x + 104} ${dy - 26}l12 -24`, 'none', 'stroke="#a07a4a" stroke-width="2"') + R(x + 92, dy - 22, 30, 6, '#c9302a', 'opacity=".8"');
    s += E(x + 290, dy - 4, 16, 4, '#5a6478') + R(x + 296, dy - 8, 14, 3, '#e8e2d0') + P(`M${x + 310} ${dy - 10}c4 -14 -6 -20 2 -34c6 -10 -2 -18 4 -26`, 'none', `stroke="#c9d2da" stroke-opacity=".25" stroke-width="3" filter="url(#${id}-blur1)"`);
    s += R(x + 132, dy - 18, 14, 18, '#d8dde2', 'rx="2"') + R(x + 134, dy - 14, 10, 4, '#3a2c1e');
    // the desk lamp, its warm cone
    s += P(`M${x + 70} ${dy}h24M${x + 82} ${dy}l-6 -50 34 -22`, 'none', 'stroke="#2f3642" stroke-width="4"') + P(`M${x + 102} ${dy - 78}l30 6-10 18-28 -8z`, '#c9302a');
    s += P(`M${x + 112} ${dy - 62}l24 6 70 ${62}h-150z`, u('cone'), 'style="mix-blend-mode:screen"') + C(x + 120, dy - 64, 60, u('warmHot'), 'style="mix-blend-mode:screen" opacity=".8"');
    // the office chair, a jacket over its back
    const cx0 = x + 130;
    s += R(cx0, dy + 34, 70, 10, '#20262e', 'rx="3"') + R(cx0 - 8, dy - 6, 12, 50, '#20262e', 'rx="4"') + R(cx0 + 30, dy + 44, 6, 40, '#2f3642') + P(`M${cx0} ${dy + 92}l33 -8 33 8`, 'none', 'stroke="#2f3642" stroke-width="5"') + C(cx0 + 2, dy + 96, 5, '#14181e') + C(cx0 + 66, dy + 96, 5, '#14181e');
    s += P(`M${cx0 - 14} ${dy - 8}h24l6 56-10 4-6 -36-8 36-10 -4z`, '#3a2a22') + P(`M${cx0 - 14} ${dy - 8}h24l6 56-10 4-6 -36-8 36-10 -4z`, u('foldH'));
    // Joss: the red lantern by the desk, warm, watching
    const jx = x + w - 70, jy = y + 110;
    s += P(`M${jx} ${y + 22}V${jy - 34}`, 'none', 'stroke="#1a1d24" stroke-width="2"') + R(jx - 12, jy - 36, 24, 6, '#c9a46a') + E(jx, jy, 28, 34, '#c9302a') + E(jx, jy, 28, 34, u('foldH')) + P(`M${jx - 20} ${jy - 24}q-8 24 0 48M${jx} ${jy - 34}v68M${jx + 20} ${jy - 24}q8 24 0 48`, 'none', 'stroke="#7a1a18" stroke-width="1.5"') + R(jx - 12, jy + 32, 24, 6, '#c9a46a') + P(`M${jx - 6} ${jy + 38}v16M${jx} ${jy + 38}v20M${jx + 6} ${jy + 38}v16`, 'none', 'stroke="#f2d541" stroke-width="1.5"');
    s += C(jx, jy, 110, u('warm'), 'style="mix-blend-mode:screen"') + E(jx, jy, 16, 20, '#ffd38a', `opacity=".55" filter="url(#${id}-glowS)"`);
    // a cabinet of drawers, stickers on it; cables across the floor to a power strip with its lights; a server box blinking
    s += R(x + w - 210, F - 150, 84, 150, '#3a4150') + R(x + w - 210, F - 150, 84, 150, u('foldH'), 'opacity=".5"') + P([50, 100].map((d) => `M${x + w - 206} ${F - 150 + d}h76`).join(''), 'none', 'stroke="#14181e" stroke-width="2"') + [25, 75, 125].map((d) => R(x + w - 178, F - 150 + d, 20, 5, '#c9d2da')).join('') + R(x + w - 200, F - 140, 18, 12, '#f2d541', 'transform="rotate(-8 ' + (x + w - 191) + ' ' + (F - 134) + ')"') + C(x + w - 146, F - 82, 7, '#ff5fae');
    s += R(x + 236, F - 60, 40, 60, '#14181e') + [0, 1, 2, 3].map((k) => C(x + 246 + (k % 2) * 8, F - 50 + k * 10, 2, k % 2 ? '#5dff9b' : '#3de8d8')).join('');
    s += P(`M${x + 260} ${F}q40 -6 80 0t80 -2t70 0M${x + 270} ${F - 4}q60 4 120 -2`, 'none', 'stroke="#0d1116" stroke-width="3"') + R(x + 420, F - 8, 44, 8, '#d8dde2', 'rx="2"') + [0, 1, 2].map((k) => C(x + 428 + k * 10, F - 4, 1.5, '#ff3d5f')).join('');
    // the shrine at the door: red, two electric candles, an orange, incense
    const sx = x + w - 92;
    s += R(sx, F - 58, 54, 58, '#7a1a18') + R(sx + 6, F - 50, 42, 34, '#3a0a0a') + T(sx + 16, F - 26, '福', 18, '#f2d541') + R(sx - 4, F - 62, 62, 6, '#c9302a') + [8, 44].map((d) => R(sx + d, F - 76, 4, 14, '#ff3d3d') + C(sx + d + 2, F - 78, 3, '#ffb35a')).join('') + C(sx + 27, F - 66, 5, '#ff9a3d') + C(sx + 27, F - 20, 60, u('red'), 'style="mix-blend-mode:screen"');
    s += ao('wb');
    const lx = x + 320, ly = y + 40;
    s += P(`M${lx} ${y + 22}V${ly}`, 'none', 'stroke="#0b0d11" stroke-width="2"') + P(`M${lx - 22} ${ly + 18}h44l-10 -18h-24z`, '#2f3642') + C(lx, ly + 20, 6, '#fff4d6') + C(lx, ly + 20, 60, u('warmHot'), 'style="mix-blend-mode:screen" opacity=".8"') + E(lx, F - 120, 300, 200, u('warm'), 'style="mix-blend-mode:screen" opacity=".7"');
  
  return s;
}

/** The cross-section's pieces: a room's walls and floor, its corners darkened, a window onto the city, a curtain, a bunk bed. */
function kit3(id, u) {
  const room = (rect, paper) => {
    const [x, y, w, h] = rect;
    let r = R(x, y, w, h, paper) + R(x, y, w, h, '#000', `filter="url(#${id}-grime)" opacity=".5"`);
    r += R(x, y + h - 120, w, 92, '#2a221c') + R(x, y + h - 120, w, 92, u('foldH'), 'opacity=".3"') + R(x, y + h - 122, w, 5, '#5a4632') + R(x, y + h - 117, w, 1.5, '#8a6e4a', 'opacity=".6"');
    for (let xx = x + 60; xx < x + w; xx += 80) r += R(xx, y + h - 116, 2, 88, '#1c1611');
    r += R(x, y + h - 28, w, 28, u('boardsV')) + P(Array.from({ length: 14 }, (_, i) => `M${n(x + (i * w) / 13)} ${y + h - 28}L${n(x + w / 2 + ((i * w) / 13 - w / 2) * 1.25)} ${y + h}`).join(''), 'none', 'stroke="#140f0c" stroke-width="1.2"');
    r += R(x, y + h - 30, w, 4, '#140f0c');
    r += R(x, y, w, 22, '#1b2029') + R(x, y + 22, w, 2, '#3a4252') + P(`M${x} ${y + 12}H${x + w}`, 'none', 'stroke="#4a5262" stroke-width="5"') + P(`M${x} ${y + 10}H${x + w}`, 'none', 'stroke="#8a96a8" stroke-opacity=".35" stroke-width="1.2"');
    return r;
  };
  const ao = (rect) => {
    const [x, y, w, h] = rect;
    return R(x, y + 24, w, 70, u('aoTop')) + R(x, y + h - 80, w, 80, u('aoBot'), 'opacity=".7"') + R(x, y, 60, h, u('aoL')) + R(x + w - 60, y, 60, h, u('aoR'));
  };
  /** A window in the back wall, the city behind wet glass, a neon sign, a sill. */
  const windowB = (x, y, w, h, neon, word, glow) => {
    let r = R(x - 10, y - 10, w + 20, h + 26, '#000', `opacity=".5" filter="url(#${id}-soft)"`);
    r += `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" overflow="hidden">`;
    r += R(0, 0, w, h, u('skyN'));
    const wr = seeded(x * 7 + y);
    r += towers(wr, -10, w + 10, h + 10, h * 0.4, h * 0.95, '#0d0f1c', { lit: 0.3, cw: 3, ch: 4, gx: 3, gy: 4, colors: ['#f2d58a', '#9fd8ff', '#ff8fc6'], dim: '#121527' });
    r += R(w * 0.52, h * 0.16, w * 0.38, h * 0.26, '#120a14', 'rx="3"') + T(w * 0.55, h * 0.36, word, h * 0.2, neon) + T(w * 0.55, h * 0.36, word, h * 0.2, neon, `filter="url(#${id}-glowS)"`);
    r += R(0, 0, w, h, u('rain')) + R(0, 0, w, h, u('glass'));
    r += R(0, h * 0.78, w, h * 0.22, '#c9d8e6', `opacity=".12" filter="url(#${id}-glowS)"`);
    r += `</svg>`;
    r += P(`M${x} ${y}h${w}v${h}h-${w}z M${x + w / 2} ${y}v${h}M${x} ${y + h * 0.45}h${w}`, 'none', 'stroke="#1d232c" stroke-width="7"') + P(`M${x - 3} ${y - 3}h${w + 6}`, 'none', 'stroke="#5a6478" stroke-width="2"');
    r += R(x - 14, y + h, w + 28, 9, '#4a5160') + R(x - 14, y + h, w + 28, 2, '#8a96a8');
    r += R(x, y, w, h, glow, `opacity=".55" filter="url(#${id}-glow)" style="mix-blend-mode:screen"`);
    return r;
  };
  /** A curtain gathered to one side, folds down its length. */
  const curtain = (x, y, w, h, c) => P(`M${x} ${y}h${w}q-6 ${h * 0.5} 4 ${h}h-${w + 8}q8 ${-h * 0.5} 4 ${-h}z`, c) + R(x - 4, y, w + 8, h, u('foldH'), 'opacity=".6"') + P(Array.from({ length: 4 }, (_, i) => `M${x + 4 + i * (w / 4)} ${y + 4}q-3 ${h / 2} 2 ${h - 6}`).join(''), 'none', 'stroke="#000" stroke-opacity=".3" stroke-width="2.5"');
  /** A bunk bed: two berths, each a sleeper or a free place, a ladder, a curtain rail, bits underneath. */
  const bunk = (x, F, berths, { ladder = 'right', headLeft = true, towel = '#c94a5a' } = {}) => {
    const bw = 246, top = F - 296;
    let r = R(x + 10, F - 8, bw, 10, '#000', `opacity=".55" filter="url(#${id}-soft)"`);
    // under the lower berth: a bag, a box, slippers, a cup of noodles
    r += R(x + 40, F - 46, 70, 38, '#3b302a', 'rx="10"') + R(x + 40, F - 46, 70, 38, u('fold'), 'rx="10"') + P(`M${x + 52} ${F - 44}q24 -14 46 0`, 'none', 'stroke="#1d1714" stroke-width="3"');
    r += R(x + 130, F - 40, 56, 32, '#6b5a2a') + R(x + 130, F - 40, 56, 32, u('foldH'), 'opacity=".5"') + R(x + 130, F - 40, 56, 3, '#8a7a4a') + T(x + 138, F - 18, 'FRAGILE', 8, '#3a2f14', 'font-weight="700"');
    r += P(`M${x + 200} ${F - 10}h22v-7h-12zM${x + 226} ${F - 10}h22v-7h-12z`, '#d8dde2') + P(`M${x + 202} ${F - 14}h8M${x + 228} ${F - 14}h8`, 'none', 'stroke="#ff3d5f" stroke-width="2"');
    // the posts and rails, brushed steel
    r += R(x, top, 12, 300, u('metal')) + R(x + bw - 12, top, 12, 300, u('metal')) + R(x, top, bw, 8, u('metalV')) + R(x + 12, F - 202 - 36, bw * 0.46, 5, u('metalV'));
    [F - 202, F - 72].forEach((deckY, k) => {
      const b = berths[k];
      r += R(x + 4, deckY, bw - 8, 14, '#2a3140') + R(x + 4, deckY, bw - 8, 2, '#5d6b7a') + R(x + 4, deckY + 14, bw - 8, 10, '#000', `opacity=".35" filter="url(#${id}-blur1)"`);
      r += R(x + 12, deckY - 26, bw - 24, 26, u('ticking'), 'rx="7"') + R(x + 12, deckY - 26, bw - 24, 26, u('fold'), 'rx="7"');
      const inner = b.look === 'made' ? madeSide(u, bw - 40, b.blanket) : emptySide(u, bw - 40, b.blanket);
      const g = `<g transform="translate(${x + 16} ${deckY - 26})">${inner}</g>`;
      r += headLeft ? g : flipX(x + bw / 2, g);
      if (b.curtain) r += curtain(headLeft ? x + bw - 60 : x + 16, k ? F - 202 + 16 : top + 8, 44, k ? 108 : 110, b.curtain);
    });
    const lx = ladder === 'right' ? x + bw - 50 : x + 20;
    r += R(lx, top + 8, 5, 292, u('metal')) + R(lx + 26, top + 8, 5, 292, u('metal')) + P([60, 120, 180, 240].map((d) => `M${lx} ${F - d}h31`).join(''), 'none', 'stroke="#6a7888" stroke-width="4"');
    // a towel over the rail at the foot
    const tx = headLeft ? x + bw - 70 : x + 44;
    r += P(`M${tx} ${top + 8}h26v34q-13 5 -26 0z`, towel) + P(`M${tx} ${top + 8}h26v34q-13 5 -26 0z`, u('foldH'));
    return r;
  };
  return { room, ao, windowB, curtain, bunk };
}

/** The cross-section's wallpapers, brick, concrete and the hatching of a cut wall. */
const sectionPatterns = (id) => `
    <pattern id="${id}-paperA" width="34" height="34" patternUnits="userSpaceOnUse"><rect width="34" height="34" fill="#24323a"/><rect width="17" height="34" fill="#28363f"/><path d="M8.5 9l3 4-3 4-3-4zM25.5 26l3 4-3 4-3-4z" fill="#33454f"/><path d="M8.5 0v34" stroke="#2c3b44" stroke-width=".6"/></pattern>
    <pattern id="${id}-paperB" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#3a2e2a"/><circle cx="10" cy="10" r="5" fill="none" stroke="#4a3a32" stroke-width="1.4"/><circle cx="30" cy="30" r="5" fill="none" stroke="#4a3a32" stroke-width="1.4"/><circle cx="10" cy="10" r="1.4" fill="#57453a"/><circle cx="30" cy="30" r="1.4" fill="#57453a"/></pattern>
    <pattern id="${id}-brick" width="44" height="22" patternUnits="userSpaceOnUse"><rect width="44" height="22" fill="#2a1d1a"/><rect x="1" y="1" width="42" height="9" fill="#5a3226"/><rect x="-21" y="12" width="42" height="9" fill="#55302a"/><rect x="23" y="12" width="42" height="9" fill="#60382a"/></pattern>
    <pattern id="${id}-conc" width="60" height="60" patternUnits="userSpaceOnUse"><rect width="60" height="60" fill="#22252c"/><path d="M6 14l9 5M33 44l10-4M44 10l4 7M14 50l3-6" stroke="#2c3038" stroke-width="1.2"/><circle cx="24" cy="24" r="1.2" fill="#1a1c21"/><circle cx="50" cy="52" r="1" fill="#1a1c21"/></pattern>
    <pattern id="${id}-cut" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="10" height="10" fill="#3a4150"/><path d="M0 0v10" stroke="#2c323e" stroke-width="3"/></pattern>
    <linearGradient id="${id}-boardsV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1f18"/><stop offset="1" stop-color="#4a3626"/></linearGradient>`;
function drawClinic3(id, u, K3, rect) {
  const [x, y, w, h] = rect; const F = y + h - 12;
  let s = `<pattern id="${id}-linoV" width="30" height="30" patternUnits="userSpaceOnUse"><rect width="30" height="30" fill="#2c3a38"/><rect width="15" height="30" fill="#303f3d"/></pattern>`;
  s += R(x, y, w, h, '#34413f') + R(x, y, w, h, '#000', `filter="url(#${id}-grime)" opacity=".4"`) + R(x, y + h - 130, w, 102, '#d8e0e0', 'opacity=".12"') + R(x, y + h - 132, w, 4, '#7fb3a0') + R(x, y + h - 28, w, 28, `url(#${id}-linoV)`) + R(x, y + h - 30, w, 3, '#11181a');
  s += R(x, y, w, 22, '#1b2029') + R(x, y + 22, w, 2, '#3a4252');
  // a window, frosted, the cyan of the pharmacy sign across the street through it
  s += K3.windowB(x + w - 210, y + 60, 120, 96, '#3de8d8', '藥', '#3de8d8') + R(x + w - 210, y + 60, 120, 96, '#d8eef0', 'opacity=".18"');
  // the bed: steel, rails, a white sheet and a pale blue blanket, the pillow at the left; the IV stand
  const bx = x + 40, bw = 270, deck = F - 72;
  s += R(bx + 10, F - 8, bw, 10, '#000', `opacity=".5" filter="url(#${id}-soft)"`);
  s += R(bx, deck - 40, 8, 112, u('metal')) + R(bx + bw - 8, deck - 10, 8, 82, u('metal')) + R(bx, deck, bw, 12, '#8a96a8') + R(bx, deck, bw, 2, '#c9d2da') + C(bx + 20, F - 6, 6, '#2a313b') + C(bx + bw - 20, F - 6, 6, '#2a313b');
  s += R(bx + 6, deck - 22, bw - 12, 22, '#e9eef2', 'rx="6"') + R(bx + 6, deck - 22, bw - 12, 22, u('fold'), 'rx="6"');
  s += P(`M${bx + 14} ${deck - 22}Q${bx + 10} ${deck - 40} ${bx + 30} ${deck - 42}L${bx + 66} ${deck - 42}Q${bx + 84} ${deck - 40} ${bx + 80} ${deck - 22}Z`, '#f6f8fa');
  s += P(`M${bx + 86} ${deck - 22}L${bx + 86} ${deck - 30}Q${bx + 160} ${deck - 34} ${bx + bw - 10} ${deck - 30}L${bx + bw - 10} ${deck + 8}L${bx + 86} ${deck + 8}Z`, '#9fc3d6') + P(`M${bx + 86} ${deck - 22}L${bx + 86} ${deck - 30}Q${bx + 160} ${deck - 34} ${bx + bw - 10} ${deck - 30}L${bx + bw - 10} ${deck + 8}L${bx + 86} ${deck + 8}Z`, u('fold'));
  s += P(`M${bx + 90} ${deck - 4}H${bx + bw - 14}`, 'none', 'stroke="#c9d2da" stroke-width="4"');
  s += R(bx - 30, F - 190, 4, 190, '#9aa6b2') + E(bx - 28, F - 2, 18, 4, '#5a6478') + R(bx - 40, F - 190, 24, 34, '#cfe8f0', 'rx="5" opacity=".75"') + P(`M${bx - 28} ${F - 156}C${bx - 20} ${F - 110} ${bx + 10} ${deck - 30} ${bx + 40} ${deck - 30}`, 'none', 'stroke="#cfe8f0" stroke-opacity=".6" stroke-width="1.5"');
  // the monitor on its arm, the heart line; the cabinet with the green cross; a chair; a curtain on its rail
  s += R(bx + 150, F - 220, 70, 48, '#2f3642', 'rx="4"') + R(bx + 156, F - 214, 58, 34, '#06201e') + P(`M${bx + 158} ${F - 196}h14l5 -12 6 22 5 -10h24`, 'none', 'stroke="#5dff9b" stroke-width="2"') + R(bx + 182, F - 172, 6, 60, '#5a6478') + C(bx + 185, F - 196, 60, u('cyan'), 'style="mix-blend-mode:screen" opacity=".6"');
  const cx = x + w - 92;
  s += R(cx, F - 210, 70, 210, '#d8dde2') + R(cx + 6, F - 204, 58, 120, '#1c2a2c') + Array.from({ length: 12 }, (_, k) => R(cx + 12 + (k % 4) * 13, F - 196 + Math.floor(k / 4) * 38, 8, 22, ['#e8e2d0', '#ff8f6a', '#9fc3d6', '#f2d541'][k % 4], 'rx="2"')).join('') + R(cx + 6, F - 204, 58, 120, u('glass')) + R(cx + 6, F - 76, 58, 4, '#9aa6b2') + R(cx + 26, F - 54, 18, 5, '#5a6478');
  s += R(cx + 25, F - 238, 20, 6, '#5dff9b') + R(cx + 32, F - 245, 6, 20, '#5dff9b') + C(cx + 35, F - 235, 30, '#5dff9b', `opacity=".25" filter="url(#${id}-glowS)"`);
  s += R(x + 360, F - 52, 50, 8, '#20262e', 'rx="3"') + R(x + 400, F - 100, 8, 56, '#20262e', 'rx="3"') + R(x + 370, F - 44, 6, 44, '#2f3642') + R(x + 396, F - 44, 6, 44, '#2f3642');
  s += P(`M${x + 20} ${y + 40}H${x + 330}`, 'none', 'stroke="#9aa6b2" stroke-width="3"') + P(`M${x + 330} ${y + 40}h40q-6 ${h * 0.4} 4 ${h - 120}h-48q8 ${-h * 0.4} 4 ${-(h - 120)}z`, '#7fb3a0', 'opacity=".85"') + R(x + 326, y + 40, 48, h - 120, u('foldH'), 'opacity=".6"');
  s += K3.ao(rect);
  // cold light from a tube, and a warm reading lamp by the bed
  s += R(x + 120, y + 24, 140, 8, '#e8f4f4') + E(x + 190, y + 120, 260, 220, u('cool'), 'style="mix-blend-mode:screen"') + E(x + 190, y + 120, 180, 140, u('cool'), 'style="mix-blend-mode:screen"');
  s += C(bx + 120, deck - 60, 120, u('warm'), 'style="mix-blend-mode:screen" opacity=".6"');
  return s;
}

function drawCanteen3(id, u, K3, rect) {
  const [x, y, w, h] = rect; const F = y + h - 12;
  let s = K3.room(rect, u('paperB'));
  s += K3.windowB(x + 80, y + 60, 120, 96, '#ff9a3d', '粥', '#ff9a3d');
  // the menu board, red with gold characters
  s += R(x + 250, y + 54, 150, 80, '#7a1a18') + R(x + 250, y + 54, 150, 80, 'none', 'stroke="#c9a46a" stroke-width="3"') + T(x + 262, y + 84, '茶 · 飯 · 麵', 20, '#f2d541') + T(x + 262, y + 116, '$12 · $18 · $22', 14, '#e8e2d0');
  // the counter: a rice cooker, a kettle on the gas ring, a wok, bottles; a fridge with magnets
  const cx = x + 420;
  s += R(cx, F - 96, 150, 96, '#3a3026') + R(cx, F - 100, 150, 8, '#8a96a8') + R(cx, F - 96, 150, 96, u('foldH'), 'opacity=".5"');
  s += R(cx + 10, F - 130, 36, 30, '#e8e2d0', 'rx="10"') + R(cx + 16, F - 136, 24, 6, '#c9d2da', 'rx="3"') + C(cx + 28, F - 114, 3, '#ff3d5f');
  s += R(cx + 60, F - 104, 40, 4, '#2a2f38') + C(cx + 80, F - 102, 14, '#3d7bff', 'opacity=".35"') + R(cx + 66, F - 128, 28, 24, '#9aa6b2', 'rx="6"') + P(`M${cx + 94} ${F - 120}l10 -6`, 'none', 'stroke="#9aa6b2" stroke-width="3"') + P(`M${cx + 80} ${F - 132}c-6 -14 8 -20 0 -34c-6 -10 6 -18 0 -28`, 'none', `stroke="#e8f0f2" stroke-opacity=".3" stroke-width="5" filter="url(#${id}-blur1)"`);
  s += P(`M${cx + 108} ${F - 104}q20 18 40 0z`, '#2a2f38') + [0, 1, 2].map((k) => R(cx + 112 + k * 10, F - 140, 7, 36 - k * 6, ['#7a3a2a', '#3a6a3a', '#c9a46a'][k], 'rx="2"')).join('');
  s += R(x + w - 74, F - 230, 66, 230, '#d8dde2', 'rx="4"') + R(x + w - 74, F - 230, 66, 230, u('foldH'), 'rx="4" opacity=".5"') + R(x + w - 74, F - 150, 66, 2, '#8a96a8') + R(x + w - 66, F - 140, 4, 30, '#5a6478') + [[12, 30, '#ff5fae'], [34, 60, '#f2d541'], [20, 100, '#3de8d8']].map(([a, b, c]) => R(x + w - 74 + a, F - 230 + b, 12, 10, c)).join('');
  // the long table, benches, bowls and chopsticks, a teapot
  const tx = x + 40, tw = 340, ty = F - 70;
  s += R(tx + 6, F - 6, tw, 8, '#000', `opacity=".5" filter="url(#${id}-soft)"`) + R(tx, ty, tw, 12, '#6a4a2a') + R(tx, ty, tw, 3, '#9a7a4a') + R(tx + 14, ty + 12, 10, 58, '#4a3220') + R(tx + tw - 24, ty + 12, 10, 58, '#4a3220');
  s += R(tx - 20, F - 34, tw + 40, 8, '#5a3a22') + R(tx - 10, F - 26, 8, 26, '#3a2618') + R(tx + tw, F - 26, 8, 26, '#3a2618');
  s += [60, 150, 240].map((a) => P(`M${tx + a} ${ty}q14 -16 28 0z`, '#e8e2d0') + P(`M${tx + a + 22} ${ty - 12}l14 -10`, 'none', 'stroke="#d8b47a" stroke-width="2"')).join('') + P(`M${tx + 190} ${ty}h30v-16q-15 -10 -30 0z`, '#c9302a') + P(`M${tx + 220} ${ty - 10}l10 -6`, 'none', 'stroke="#c9302a" stroke-width="3"');
  s += K3.ao(rect);
  // two lamps over the table, warm
  for (const lx of [tx + 100, tx + 250]) s += P(`M${lx} ${y + 22}V${y + 60}`, 'none', 'stroke="#0b0d11" stroke-width="2"') + P(`M${lx - 18} ${y + 74}h36l-8 -14h-20z`, '#c9302a') + C(lx, y + 76, 6, '#fff4d6') + C(lx, y + 76, 40, u('warmHot'), 'style="mix-blend-mode:screen"') + P(`M${lx - 16} ${y + 74}h32l120 ${F - y - 74}h-272z`, u('cone'), 'style="mix-blend-mode:screen" opacity=".6"');
  s += E(x + w / 2, F - 80, 360, 170, u('warm'), 'style="mix-blend-mode:screen" opacity=".85"');
  return s;
}

function drawDen3(id, u, K3, rect) {
  const [x, y, w, h] = rect; const F = y + h - 12;
  let s = K3.room(rect, u('paperA'));
  s += K3.windowB(x + 260, y + 60, 120, 96, '#ff5fae', '麻雀', '#ff5fae');
  // a neon sign on the wall, a framed photo, a plant
  s += T(x + 40, y + 120, '發', 64, '#5dff9b') + T(x + 40, y + 120, '發', 64, '#5dff9b', `filter="url(#${id}-glowS)"`) + C(x + 72, y + 98, 70, '#5dff9b', 'opacity=".08"');
  s += R(x + w - 130, y + 70, 56, 70, '#1a1d24') + R(x + w - 126, y + 74, 48, 62, '#c9a46a', 'opacity=".5"') + C(x + w - 102, y + 98, 10, '#6a4a3a');
  // the sofa, long and low, cushions, a blanket over the back
  const sx = x + 30, sw = 250;
  s += R(sx + 8, F - 6, sw, 8, '#000', `opacity=".5" filter="url(#${id}-soft)"`) + R(sx, F - 100, sw, 50, '#4a2a3a', 'rx="12"') + R(sx, F - 60, sw, 52, '#5a3048', 'rx="10"') + R(sx - 14, F - 80, 30, 72, '#5a3048', 'rx="10"') + R(sx + sw - 16, F - 80, 30, 72, '#5a3048', 'rx="10"') + R(sx, F - 100, sw, 102, u('fold'), 'rx="12" opacity=".6"');
  s += R(sx + 40, F - 82, 50, 26, '#c9a46a', 'rx="8"') + R(sx + 190, F - 84, 50, 28, '#3a6a8a', 'rx="8"');
  // a throw over the sofa's left arm (2026-12-12, was a green panel on the back that read as a door): draped over the top,
  // hanging down the front, three stripes and a fringe
  { const tx = sx - 20, ty = F - 86, tw = 44, th = 58;
    s += P(`M${tx} ${ty + 8}q${tw / 2} -16 ${tw} 0l2 ${th}h-${tw + 4}z`, '#2f6a50') + P(`M${tx} ${ty + 8}q${tw / 2} -16 ${tw} 0l2 ${th}h-${tw + 4}z`, u('fold'), 'opacity=".7"');
    s += [18, 32, 46].map((d) => R(tx - 1, ty + d, tw + 3, 4, '#c9a46a', 'opacity=".75"')).join('');
    s += P(Array.from({ length: 8 }, (_, k) => `M${tx + 1 + k * 6} ${ty + th + 8}v6`).join(''), 'none', 'stroke="#c9a46a" stroke-width="2" stroke-opacity=".8"'); }
  // the mahjong table: green baize, tiles standing, a lamp low over it
  const mx = x + 318;
  s += R(mx, F - 74, 150, 10, '#2f6a50') + R(mx, F - 76, 150, 3, '#5a9a7a') + R(mx + 10, F - 64, 8, 64, '#3a2a1e') + R(mx + 132, F - 64, 8, 64, '#3a2a1e');
  s += Array.from({ length: 12 }, (_, k) => R(mx + 12 + k * 11, F - 90, 9, 14, '#e8e2d0', 'rx="1.5"') + R(mx + 12 + k * 11, F - 90, 9, 4, '#3a7a5a', 'rx="1.5"')).join('');
  s += [mx - 20, mx + 150].map((a) => R(a, F - 46, 26, 8, '#3a2a1e') + R(a + 4, F - 38, 4, 38, '#2a1e14') + R(a + 18, F - 38, 4, 38, '#2a1e14')).join('');
  // the TV on its cabinet, its light
  s += R(x + w - 120, F - 60, 100, 60, '#2a221c') + R(x + w - 114, F - 132, 88, 66, '#0d1116', 'rx="3"') + R(x + w - 108, F - 126, 76, 54, '#3d7bff', 'opacity=".55"') + R(x + w - 108, F - 126, 76, 54, u('glass')) + C(x + w - 70, F - 100, 140, u('cyan'), 'style="mix-blend-mode:screen" opacity=".7"');
  s += R(x + w - 20, F - 80, 16, 80, '#3a2a1e') + P(`M${x + w - 12} ${F - 80}q-20 -30 -6 -60q8 20 14 -10q10 30 -2 70z`, '#3a6a3a');
  s += K3.ao(rect);
  const lx = mx + 75;
  s += P(`M${lx} ${y + 22}V${F - 200}`, 'none', 'stroke="#0b0d11" stroke-width="2"') + P(`M${lx - 30} ${F - 182}h60l-14 -18h-32z`, '#2f6a50') + C(lx, F - 180, 7, '#fff4d6') + P(`M${lx - 28} ${F - 182}h56l60 110h-176z`, u('cone'), 'style="mix-blend-mode:screen" opacity=".8"') + E(lx, F - 70, 160, 80, u('warm'), 'style="mix-blend-mode:screen"');
  return s;
}

const tierPatterns = (id) => `
  <pattern id="${id}-ply" width="60" height="18" patternUnits="userSpaceOnUse"><rect width="60" height="18" fill="#9a7448"/><path d="M0 5q15 -3 30 0t30 0M0 13q20 3 40 -1t20 1" stroke="#7e5c36" stroke-width="1" fill="none"/></pattern>
  <pattern id="${id}-panel" width="80" height="120" patternUnits="userSpaceOnUse"><rect width="80" height="120" fill="#1a1f2c"/><rect x="1" y="1" width="78" height="118" fill="#1e2433"/><path d="M0 60h80" stroke="#151a25" stroke-width="2"/><circle cx="6" cy="6" r="1.2" fill="#2c3446"/><circle cx="74" cy="114" r="1.2" fill="#2c3446"/></pattern>
  <linearGradient id="${id}-shell" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f7fa"/><stop offset=".55" stop-color="#cdd6de"/><stop offset="1" stop-color="#8e9aa8"/></linearGradient>
  <linearGradient id="${id}-podIn" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2a1a44"/><stop offset=".5" stop-color="#1a2a48"/><stop offset="1" stop-color="#14203a"/></linearGradient>
  <linearGradient id="${id}-frost" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8f4ff" stop-opacity=".55"/><stop offset="1" stop-color="#b8d4ec" stop-opacity=".3"/></linearGradient>
  <linearGradient id="${id}-gloss" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2a5a" stop-opacity=".5"/><stop offset="1" stop-color="#0d1120" stop-opacity="0"/></linearGradient>`;

/** A capsule seen from its long side: a plywood box, an opening along it, the bed inside, a blind half down, a reading light. */
function capsule(id, u, x, y, len, hgt, { blind = '#3a6a8a', num = '01', down = 0.4, flip = false } = {}) {
  let s = R(x + 4, y + 6, len, hgt, '#000', `opacity=".45" filter="url(#${id}-soft)"`);
  s += R(x, y, len, hgt, u('ply'), 'rx="10"') + R(x, y, len, hgt, u('fold'), 'rx="10" opacity=".7"') + R(x, y, len, 3, '#c9a070', 'rx="2" opacity=".7"');
  const ox = x + 22, oy = y + 16, ow = len - 44, oh = hgt - 30;
  s += R(ox - 4, oy - 4, ow + 8, oh + 8, '#5a3e22', 'rx="14"') + R(ox, oy, ow, oh, '#2a1f17', 'rx="12"');
  // inside: the reading light's pool, the mattress, the pillow at the head, a folded blanket at the foot, a shelf with a phone
  const hx = flip ? ox + ow - 40 : ox + 40;
  s += C(hx, oy + 14, 70, u('warm'), 'style="mix-blend-mode:screen"') + R(hx - 10, oy + 6, 20, 5, '#fff4d6', 'rx="2"') + C(hx, oy + 8, 14, u('warmHot'), 'style="mix-blend-mode:screen" opacity=".8"');
  s += R(ox + 6, oy + oh - 18, ow - 12, 16, u('ticking'), 'rx="5"') + R(ox + 6, oy + oh - 18, ow - 12, 16, u('fold'), 'rx="5"');
  const px = flip ? ox + ow - 70 : ox + 12;
  s += R(px, oy + oh - 30, 58, 16, '#eef2f5', 'rx="7"') + R(px, oy + oh - 30, 58, 16, u('fold'), 'rx="7"');
  const bx = flip ? ox + 14 : ox + ow - 80;
  s += R(bx, oy + oh - 30, 66, 14, blind, 'rx="4"') + R(bx, oy + oh - 30, 66, 14, u('fold'), 'rx="4"') + P(`M${bx + 4} ${oy + oh - 23}h58`, 'none', 'stroke="#000" stroke-opacity=".25" stroke-width="1.5"');
  s += R(ox + ow / 2 - 30, oy + 10, 60, 4, '#5a3e22') + R(ox + ow / 2 - 8, oy + 1, 14, 9, '#1a1f26', 'rx="1.5"') + R(ox + ow / 2 - 6, oy + 2, 10, 6, '#3de8d8', 'opacity=".6"');
  // the blind, rolled from the top, half down: striped fabric, a pull ring
  const bh = oh * down;
  s += R(ox - 2, oy - 6, ow + 4, 10, '#3a2a1c', 'rx="4"') + R(ox, oy + 2, ow, bh, blind) + R(ox, oy + 2, ow, bh, u('stripe'), 'opacity=".35"') + R(ox, oy + 2, ow, bh, u('fold'), 'opacity=".6"') + R(ox, oy + bh, ow, 4, '#000', 'opacity=".3"') + C(ox + ow / 2, oy + bh + 8, 4, 'none', 'stroke="#c9d2da" stroke-width="2"');
  // a number plate and a little hook with a towel
  s += R(x + len - 18, y + 8, 14, 22, '#e8e2d0', 'rx="2"') + T(x + len - 17, y + 24, num, 9, '#3a2a1c');
  return s;
}

/** A sleep pod from its long side: a white moulded shell, a frosted door slid half across, the light strip, a screen inside. */
function pod(id, u, x, y, len, hgt, { glow = '#3de8d8', door = 0.5, num = 'A1', flip = false, lit = true, screen = '#ff5fae' } = {}) {
  const r = hgt / 2;
  let s = R(x + 6, y + 8, len, hgt, '#000', `opacity=".5" filter="url(#${id}-soft)"`);
  s += R(x, y, len, hgt, u('shell'), `rx="${r}"`) + R(x, y, len, hgt * 0.45, '#fff', `rx="${r}" opacity=".18"`) + P(`M${x + r} ${y + 3}H${x + len - r}`, 'none', 'stroke="#fff" stroke-opacity=".8" stroke-width="2"');
  const ox = x + 18, oy = y + 12, ow = len - 36, oh = hgt - 22;
  s += R(ox - 3, oy - 3, ow + 6, oh + 6, '#6a7686', `rx="${oh / 2 + 3}"`) + R(ox, oy, ow, oh, u('podIn'), `rx="${oh / 2}"`);
  if (lit) s += R(ox, oy, ow, oh, glow, `rx="${oh / 2}" opacity=".18"`) + R(ox + 16, oy + 2, ow - 32, 3, glow) + R(ox + 16, oy, ow - 32, 7, glow, `opacity=".6" filter="url(#${id}-glowS)"`);
  // inside: a thin mattress, a pillow, a screen on the back wall
  s += R(ox + 10, oy + oh - 14, ow - 20, 11, '#d6dde6', 'rx="5"') + R(ox + 10, oy + oh - 14, ow - 20, 11, u('fold'), 'rx="5"');
  const px = flip ? ox + ow - 64 : ox + 14;
  s += R(px, oy + oh - 24, 50, 12, '#f4f7fa', 'rx="6"');
  const sx = flip ? ox + 26 : ox + ow - 76;
  s += R(sx, oy + 10, 50, 26, '#0b0f18', 'rx="3"') + R(sx + 3, oy + 13, 44, 20, screen, 'opacity=".75"') + P(`M${sx + 7} ${oy + 28}l8 -7 6 4 9 -9 8 5`, 'none', 'stroke="#fff" stroke-opacity=".7" stroke-width="1.5"') + C(sx + 25, oy + 23, 30, screen, `opacity=".25" filter="url(#${id}-glowS)"`);
  // the frosted door, slid part of the way across
  const dw = ow * door, dx = flip ? ox + ow - dw : ox;
  s += `<g clip-path="none">${R(dx, oy, dw, oh, u('frost'), `rx="${oh / 2}"`)}${R(dx, oy, dw, oh, '#fff', `rx="${oh / 2}" opacity=".08" filter="url(#${id}-blur1)"`)}${P(`M${flip ? dx + 10 : dx + dw - 10} ${oy + 8}v${oh - 16}`, 'none', 'stroke="#fff" stroke-opacity=".7" stroke-width="3" stroke-linecap="round"')}</g>`;
  // the status light and number on the shell
  const lx = flip ? x + 10 : x + len - 14;
  s += C(lx, y + hgt / 2 - 8, 3.2, lit ? '#5dff9b' : '#ff9a3d') + C(lx, y + hgt / 2 - 8, 8, lit ? '#5dff9b' : '#ff9a3d', `opacity=".5" filter="url(#${id}-glowS)"`) + T(lx - 6, y + hgt / 2 + 10, num, 8, '#5a6478');
  return s;
}

/** A dorm at its tier, with the shape of drawDorm1 (rect, made and empty). Tier 1 is drawDorm1 itself. */
function drawDormTier(id, u, K3, rect, tier, beds = 4) {
  if (tier === 1) return drawDorm1(id, u, K3, rect, { made: true, beds });
  const [x, y, w, h] = rect; const F = y + h - 12;
  let s = '';
  if (tier === 2) {
    s += K3.room(rect, u('paperA'));
    s += K3.windowB(x + w / 2 - 56, y + 60, 112, 104, '#ff5fae', '夜市', '#ff5fae');
    s += P(`M${x + w / 2 - 56} ${y + 172}h112l110 ${F - y - 172}h-332z`, u('spillP'), 'style="mix-blend-mode:screen" opacity=".7"');
    // a plinth of drawers under each stack, a step stool, a small table under the window with a kettle
    const len = 236, hgt = 118;
    for (const [sx, flip] of [[x + 14, false], [x + w - 14 - len, true]]) {
      if (flip && beds === 2) { s += spare(id, u, x + w - 258, F); continue; } // two beds: the second stack still to come
      s += R(sx, F - 34, len, 34, '#5a3e22') + R(sx, F - 34, len, 34, u('foldH'), 'opacity=".5"') + [0, 1, 2].map((k) => R(sx + 10 + k * 76, F - 28, 66, 22, '#6e4c2a', 'rx="2"') + R(sx + 36 + k * 76, F - 19, 14, 4, '#c9d2da', 'rx="2"')).join('');
      s += capsule(id, u, sx, F - 34 - hgt, len, hgt, { blind: flip ? '#7a3a4a' : '#2f5a8a', num: flip ? '03' : '01', down: 0.3, flip });
      s += capsule(id, u, sx, F - 34 - hgt * 2 - 4, len, hgt, { blind: flip ? '#6a5a2a' : '#2f6a50', num: flip ? '04' : '02', down: 0.55, flip });
      const lx = flip ? sx - 2 : sx + len - 30;
      s += R(lx, F - 34 - hgt - 10, 32, 6, '#8a96a8') + R(lx + 4, F - 34 - hgt - 4, 4, hgt - 20, '#6a7888') + R(lx + 24, F - 34 - hgt - 4, 4, hgt - 20, '#6a7888');
    }
    s += R(x + w / 2 - 34, F - 46, 68, 8, '#6a4a2a') + R(x + w / 2 - 28, F - 38, 6, 38, '#4a3220') + R(x + w / 2 + 22, F - 38, 6, 38, '#4a3220') + R(x + w / 2 - 20, F - 72, 22, 26, '#c9d2da', 'rx="6"') + R(x + w / 2 + 8, F - 62, 14, 16, '#c94a5a', 'rx="2"');
    s += K3.ao(rect);
    const lx = x + w / 2, ly = y + 40;
    s += P(`M${lx} ${y + 22}V${ly}`, 'none', 'stroke="#0b0d11" stroke-width="2"') + P(`M${lx - 22} ${ly + 18}h44l-10 -18h-24z`, '#2f5a4a') + C(lx, ly + 20, 7, '#fff4d6') + C(lx, ly + 20, 46, u('warmHot'), 'style="mix-blend-mode:screen"') + E(lx, F - 40, 300, 140, u('warm'), 'style="mix-blend-mode:screen" opacity=".7"');
    return s;
  }
  // tier 3: the room stripped and panelled, LED strips, pods two high in two stacks (a bed each), a lit ladder at each, a
  // locker wall
  s += R(x, y, w, h, u('panel')) + R(x, y, w, h, u('gloss'));
  s += R(x, y, w, 22, '#10141d') + R(x, y + 22, w, 3, '#ff5fae') + R(x, y + 20, w, 8, '#ff5fae', `opacity=".5" filter="url(#${id}-glowS)"`);
  s += R(x, F - 2, w, 14, '#0e121a') + R(x, F - 2, w, 2, '#3de8d8') + R(x, F - 6, w, 8, '#3de8d8', `opacity=".45" filter="url(#${id}-glowS)"`) + R(x, F + 12, w, h - (F + 12 - y), '#0b0e15');
  s += P(Array.from({ length: 10 }, (_, i) => `M${x + i * (w / 9)} ${F}L${x + w / 2 + (i * (w / 9) - w / 2) * 1.2} ${y + h}`).join(''), 'none', 'stroke="#1a2030" stroke-width="1"');
  s += K3.windowB(x + w / 2 - 50, y + 56, 100, 84, '#3de8d8', '膠囊', '#3de8d8');
  s += P(`M${x + w / 2 - 50} ${y + 146}h100l90 ${F - y - 146}h-280z`, u('spillC'), 'style="mix-blend-mode:screen" opacity=".6"');
  // lockers under the window, numbered, a green light each
  s += Array.from({ length: 3 }, (_, k) => R(x + w / 2 - 51 + k * 34, F - 120, 32, 118, '#2a3142') + R(x + w / 2 - 51 + k * 34, F - 120, 32, 118, u('foldH'), 'opacity=".4"') + C(x + w / 2 - 35 + k * 34, F - 104, 2.5, '#5dff9b') + R(x + w / 2 - 41 + k * 34, F - 64, 12, 3, '#8a96a8')).join('');
  const len = 238, hgt = 112, gap = 8, high = 2;
  const glows = [['#3de8d8', '#ff5fae'], ['#a98bff', '#f2d541']];
  for (const [sx, flip, side] of [[x + 12, false, 0], [x + w - 12 - len, true, 1]]) {
    if (flip && beds === 2) { s += spare(id, u, x + w - 258, F); continue; } // two beds: the second stack still to come
    for (let k = 0; k < high; k++) {
      const py = F - 6 - (k + 1) * hgt - k * gap;
      s += R(sx + 30, py + hgt - 2, len - 60, gap + 4, '#3a4252');
      s += pod(id, u, sx, py, len, hgt, { glow: glows[k][side], screen: glows[(k + 1) % high][side], door: [0.35, 0.6][k] + side * 0.1, num: `${'AB'[side]}${k + 1}`, flip, lit: !(side === 1 && k === 1) });
    }
    const lx = flip ? sx - 26 : sx + len + 4;
    const tall = high * (hgt + gap);
    s += R(lx + 4, F - tall - 4, 3, tall, '#3a4252') + R(lx + 17, F - tall - 4, 3, tall, '#3a4252') + Array.from({ length: 7 }, (_, i) => R(lx + 4, F - 30 - i * 34, 16, 3, '#3de8d8') + R(lx + 2, F - 32 - i * 34, 20, 7, '#3de8d8', `opacity=".35" filter="url(#${id}-glowS)"`)).join('');
  }
  s += R(x, y + 24, w, 70, u('aoTop'), 'opacity=".6"') + R(x, y, 50, h, u('aoL'), 'opacity=".7"') + R(x + w - 50, y, 50, h, u('aoR'), 'opacity=".7"');
  s += E(x + w / 2, y + 30, 380, 60, u('pink'), 'style="mix-blend-mode:screen" opacity=".7"') + E(x + w / 2, F, 380, 70, u('cyan'), 'style="mix-blend-mode:screen" opacity=".7"');
  return s;
}


/** Where a dorm's second bunk will go, while it sleeps two: boxes stacked, a rolled mattress, a frame leaning on the wall. */
function spare(id, u, x, F) {
  const bw = 246;
  let s = R(x + 10, F - 8, bw, 10, '#000', `opacity=".45" filter="url(#${id}-soft)"`);
  // the bunk's frame, flat-packed against the wall
  s += `<g transform="rotate(-8 ${x + 200} ${F})">${R(x + 180, F - 286, 12, 286, u('metal'))}${R(x + 214, F - 286, 12, 286, u('metal'))}${P([40, 100, 160, 220].map((d) => `M${x + 186} ${F - d}h34`).join(''), 'none', 'stroke="#6a7888" stroke-width="4"')}</g>`;
  // boxes, taped, one open with blankets in it
  const box = (bx, by, bw2, bh, c, word) => R(bx, by, bw2, bh, c) + R(bx, by, bw2, bh, u('foldH'), 'opacity=".5"') + R(bx, by, bw2, 3, '#000', 'opacity=".2"') + R(bx + bw2 / 2 - 6, by, 12, bh, '#c9b48a', 'opacity=".55"') + (word ? T(bx + 8, by + bh - 10, word, 9, '#3a2f14') : '');
  s += box(x + 10, F - 62, 96, 62, '#6b5a2a', 'BEDDING') + box(x + 110, F - 50, 70, 50, '#7a6430', '') + box(x + 22, F - 112, 72, 50, '#5e4e24', 'FRAGILE');
  s += R(x + 26, F - 122, 64, 12, BLANKETS[6], 'rx="3"') + R(x + 26, F - 122, 64, 12, u('fold'), 'rx="3"');
  // the mattress rolled and tied, on its end
  s += R(x + 112, F - 140, 58, 90, u('ticking'), 'rx="24"') + R(x + 112, F - 140, 58, 90, u('foldH'), 'rx="24"') + P(`M${x + 112} ${F - 112}h58M${x + 112} ${F - 78}h58`, 'none', 'stroke="#7a5a2a" stroke-width="3"');
  return s;
}

/** The stash: a back room behind a steel cage door, shelves of crates and bags, a floor safe, one bare bulb. */
function drawStash(id, u, K3, rect) {
  const [x, y, w, h] = rect; const F = y + h - 12;
  let s = K3.room(rect, u('conc'));
  s += R(x, y + h - 130, w, 102, '#1d2027') + R(x, y + h - 132, w, 3, '#3a4150');
  // steel shelving along the back, two runs, crates, sports bags, shrink-wrapped bricks, a cash box
  const shelf = (sx, sw) => {
    let r = R(sx, F - 250, 8, 250, u('metal')) + R(sx + sw - 8, F - 250, 8, 250, u('metal'));
    [F - 250, F - 170, F - 90].forEach((sy) => { r += R(sx, sy, sw, 7, u('metalV')) + R(sx, sy + 7, sw, 6, '#000', `opacity=".4" filter="url(#${id}-blur1)"`); });
    return r;
  };
  s += shelf(x + 30, 230) + shelf(x + 300, 170);
  const crate = (cx, cy, cw, ch, c) => R(cx, cy - ch, cw, ch, c) + R(cx, cy - ch, cw, ch, u('foldH'), 'opacity=".5"') + P(`M${cx + 4} ${cy - ch + 4}l${cw - 8} ${ch - 8}M${cx + cw - 4} ${cy - ch + 4}l-${cw - 8} ${ch - 8}`, 'none', 'stroke="#000" stroke-opacity=".25" stroke-width="2"');
  s += crate(x + 44, F - 250, 70, 46, '#5a4a2a') + crate(x + 122, F - 250, 56, 40, '#4a5a3a') + R(x + 188, F - 290, 62, 40, '#2a2f38', 'rx="12"') + R(x + 188, F - 290, 62, 40, u('fold'), 'rx="12"');
  s += Array.from({ length: 6 }, (_, k) => R(x + 44 + k * 30, F - 196, 26, 26, '#c9d2da', 'rx="3" opacity=".75"') + R(x + 44 + k * 30, F - 196, 26, 26, '#6a8a5a', 'rx="3" opacity=".35"')).join('');
  s += crate(x + 50, F - 90, 90, 60, '#6b5a2a') + T(x + 60, F - 104, '茶葉', 16, '#2a1f10') + R(x + 160, F - 150, 84, 60, '#7a1a18', 'rx="14"') + R(x + 160, F - 150, 84, 60, u('fold'), 'rx="14"') + P(`M${x + 176} ${F - 148}q26 -16 52 0`, 'none', 'stroke="#2a0a0a" stroke-width="4"');
  s += crate(x + 310, F - 250, 70, 50, '#4a3a2a') + crate(x + 390, F - 250, 64, 44, '#5a4a2a') + R(x + 314, F - 170 - 34, 74, 34, '#2a313b', 'rx="3"') + R(x + 340, F - 170 - 22, 20, 8, '#c9a46a') + R(x + 400, F - 170 - 44, 52, 44, '#3a5a8a', 'rx="10"') + R(x + 400, F - 170 - 44, 52, 44, u('fold'), 'rx="10"');
  s += crate(x + 312, F - 90, 140, 70, '#3a3026');
  // the floor safe in front, its dial, a torch lying by it
  const fx = x + 470;
  s += R(fx + 6, F - 4, 110, 8, '#000', `opacity=".5" filter="url(#${id}-soft)"`) + R(fx, F - 96, 110, 96, '#2f3642') + R(fx, F - 96, 110, 96, u('metal'), 'opacity=".6"') + R(fx + 6, F - 90, 98, 84, 'none', 'stroke="#14181e" stroke-width="3"');
  s += C(fx + 55, F - 50, 18, '#1a1f26') + C(fx + 55, F - 50, 13, '#8a96a8') + P(Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `M${n(fx + 55 + Math.cos(a) * 10)} ${n(F - 50 + Math.sin(a) * 10)}L${n(fx + 55 + Math.cos(a) * 13)} ${n(F - 50 + Math.sin(a) * 13)}`; }).join(''), 'none', 'stroke="#1a1f26" stroke-width="1.5"') + R(fx + 86, F - 62, 8, 24, '#c9d2da', 'rx="2"');
  s += R(fx - 52, F - 10, 40, 10, '#20262e', 'rx="4"') + P(`M${fx - 12} ${F - 10}l60 -6v14z`, '#fff4d6', 'opacity=".15"');
  // the cage: a steel mesh door on the right, open a crack, a padlock hanging
  const gx = x + w - 40;
  s += R(gx, y + 24, 30, h - 36, '#000', 'opacity=".35"') + P(Array.from({ length: 16 }, (_, i) => `M${gx} ${y + 30 + i * 18}l30 18M${gx + 30} ${y + 30 + i * 18}l-30 18`).join(''), 'none', 'stroke="#6a7888" stroke-width="1.6"') + R(gx - 3, y + 24, 6, h - 36, u('metal')) + R(gx + 27, y + 24, 6, h - 36, u('metal'));
  s += R(gx - 16, F - 150, 18, 22, '#c9a46a', 'rx="3"') + P(`M${gx - 13} ${F - 150}q6 -14 12 0`, 'none', 'stroke="#9aa6b2" stroke-width="3"');
  s += K3.ao(rect);
  // one bare bulb on its flex, a hard pool of light
  const lx = x + 260;
  s += P(`M${lx} ${y + 22}V${y + 70}`, 'none', 'stroke="#0b0d11" stroke-width="2"') + C(lx, y + 76, 7, '#fff4d6') + C(lx, y + 76, 50, u('warmHot'), 'style="mix-blend-mode:screen"') + P(`M${lx - 6} ${y + 80}h12l240 ${F - y - 80}h-492z`, u('cone'), 'style="mix-blend-mode:screen" opacity=".9"');
  s += E(lx, F - 40, 300, 120, u('warm'), 'style="mix-blend-mode:screen" opacity=".6"');
  return s;
}

/** The lookout: the room with the big window on the street, a scope on its tripod, the scanner, a wall of camera feeds. */
function drawLookout(id, u, K3, rect) {
  const [x, y, w, h] = rect; const F = y + h - 12;
  let s = K3.room(rect, u('paperB'));
  // the window, wide, blinds half up: the street's neon through it
  s += K3.windowB(x + 40, y + 52, 250, 130, '#ff5fae', '當舖', '#ff5fae');
  s += Array.from({ length: 5 }, (_, k) => R(x + 36, y + 46 + k * 8, 258, 6, '#c9c2b0', 'opacity=".9"') + R(x + 36, y + 46 + k * 8, 258, 6, u('fold'))).join('') + P(`M${x + 60} ${y + 86}V${y + 150}`, 'none', 'stroke="#c9c2b0" stroke-width="1.2"');
  s += P(`M${x + 40} ${y + 190}h250l120 ${F - y - 190}h-490z`, u('spillP'), 'style="mix-blend-mode:screen" opacity=".7"');
  // the scope on its tripod at the glass; a stool by it
  const tx = x + 190;
  s += P(`M${tx} ${F - 120}L${tx - 40} ${F}M${tx} ${F - 120}L${tx + 40} ${F}M${tx} ${F - 120}V${F}`, 'none', 'stroke="#2f3642" stroke-width="5"') + R(tx - 10, F - 130, 20, 14, '#20262e');
  s += `<g transform="rotate(-10 ${tx} ${F - 138})">${R(tx - 70, F - 148, 120, 20, '#3a4150', 'rx="8"')}${R(tx - 70, F - 148, 120, 20, u('metalV'), 'rx="8" opacity=".6"')}${R(tx - 86, F - 152, 22, 28, '#2a2f38', 'rx="4"')}${C(tx - 86, F - 138, 10, '#3de8d8', 'opacity=".35"')}</g>`;
  s += R(x + 60, F - 56, 50, 8, '#3a2a1e') + R(x + 64, F - 48, 6, 48, '#2a1e14') + R(x + 100, F - 48, 6, 48, '#2a1e14');
  // the desk of screens: four camera feeds, grey and green, a radio scanner with its red numbers, a mug
  const dx = x + 340, dy = F - 96;
  s += R(dx, dy, 250, 10, '#5a4630') + R(dx + 10, dy + 10, 10, 86, '#3a2c1e') + R(dx + 226, dy + 10, 10, 86, '#3a2c1e');
  const feed = (fx, fy, fw, fh, k) => R(fx - 4, fy - 4, fw + 8, fh + 8, '#0d1116', 'rx="2"') + R(fx, fy, fw, fh, ['#1a2a24', '#22282a', '#1a2420', '#26262a'][k]) + P([`M${fx + 6} ${fy + fh - 8}l${fw * 0.3} ${-fh * 0.4}l${fw * 0.2} ${fh * 0.2}l${fw * 0.3} ${-fh * 0.3}`, `M${fx + 4} ${fy + fh * 0.6}h${fw - 8}M${fx + fw * 0.3} ${fy + 4}v${fh - 8}`, `M${fx + 8} ${fy + 8}h${fw * 0.4}v${fh * 0.5}h-${fw * 0.4}z`, `M${fx + fw * 0.2} ${fy + fh - 6}q${fw * 0.3} ${-fh * 0.6} ${fw * 0.6} 0`][k], 'none', 'stroke="#9fe0b0" stroke-opacity=".55" stroke-width="1.5"') + C(fx + fw - 8, fy + 7, 2.5, '#ff3d5f') + R(fx, fy, fw, fh, u('glass'));
  s += feed(dx + 20, y + 60, 100, 64, 0) + feed(dx + 132, y + 60, 100, 64, 1) + feed(dx + 20, y + 136, 100, 64, 2) + feed(dx + 132, y + 136, 100, 64, 3);
  s += C(dx + 126, y + 130, 160, u('cyan'), 'style="mix-blend-mode:screen" opacity=".6"');
  s += R(dx + 20, dy - 30, 110, 30, '#20262e', 'rx="3"') + R(dx + 28, dy - 24, 56, 14, '#2a0a0a') + T(dx + 30, dy - 13, '446.25', 12, '#ff3d3d', `font-family="ui-monospace, monospace"`) + C(dx + 102, dy - 15, 8, '#3a4150') + C(dx + 120, dy - 15, 5, '#3a4150') + P(`M${dx + 124} ${dy - 30}v-44`, 'none', 'stroke="#2f3642" stroke-width="3"');
  s += R(dx + 170, dy - 22, 18, 22, '#e8e2d0', 'rx="3"') + R(dx + 200, dy - 6, 34, 6, '#1a1f26', 'rx="2"');
  // a city map on the wall, pins in it; a chair pushed back
  s += R(dx + 248, y + 60, 2, 2, '#000');
  s += R(x + 300, y + 210, 30, 8, '#20262e', 'rx="3"');
  s += R(dx + 60, F - 52, 56, 8, '#20262e', 'rx="3"') + R(dx + 108, F - 100, 8, 56, '#20262e', 'rx="3"') + R(dx + 84, F - 44, 6, 36, '#2f3642') + P(`M${dx + 60} ${F - 4}l27 -6 27 6`, 'none', 'stroke="#2f3642" stroke-width="3"');
  s += K3.ao(rect);
  s += E(x + 165, y + 120, 200, 140, u('pink'), 'style="mix-blend-mode:screen" opacity=".55"');
  return s;
}

/** The cyber doc: a white-tiled back room, the reclining chair under its lamp, the arm, the screens, the tray of chrome. */
function drawCyberdoc(id, u, K3, rect) {
  const [x, y, w, h] = rect; const F = y + h - 12;
  let s = `<pattern id="${id}-tile" width="28" height="28" patternUnits="userSpaceOnUse"><rect width="28" height="28" fill="#c9d2d6"/><rect x="1" y="1" width="26" height="26" fill="#dde4e6"/></pattern>`;
  s += R(x, y, w, h, u('tile')) + R(x, y, w, h, '#0a1418', 'opacity=".55"') + R(x, y, w, h, '#000', `filter="url(#${id}-grime)" opacity=".45"`);
  s += R(x, y, w, 22, '#1b2029') + R(x, y + 22, w, 2, '#3a4252') + R(x, F, w, h - (F - y), '#1a2226') + R(x, F - 2, w, 3, '#3de8d8', 'opacity=".5"');
  // the chair: reclined, padded, chrome base, straps
  const cx = x + 150;
  s += R(cx - 10, F - 6, 260, 10, '#000', `opacity=".5" filter="url(#${id}-soft)"`) + R(cx + 100, F - 70, 30, 70, u('metal')) + E(cx + 115, F - 4, 60, 6, '#5a6478');
  s += P(`M${cx} ${F - 140}l40 50h170l30 -10v24l-30 16h-180z`, '#2a3140') + P(`M${cx + 4} ${F - 138}l38 46h166l28 -10`, 'none', 'stroke="#5a6b7a" stroke-width="2"') + R(cx - 6, F - 160, 44, 26, '#2a3140', 'rx="10" transform="rotate(50 ' + (cx + 16) + ' ' + (F - 147) + ')"');
  s += R(cx + 90, F - 98, 10, 20, '#c9302a') + R(cx + 180, F - 98, 10, 20, '#c9302a');
  // the surgical lamp and the arm with its tools, over the chair
  s += P(`M${cx + 220} ${y + 22}V${y + 60}L${cx + 150} ${y + 110}L${cx + 120} ${y + 150}`, 'none', 'stroke="#8a96a8" stroke-width="7" stroke-linejoin="round"') + C(cx + 220, y + 60, 7, '#5a6478') + C(cx + 150, y + 110, 7, '#5a6478');
  s += E(cx + 110, y + 160, 44, 16, '#e9eef2') + E(cx + 110, y + 164, 34, 9, '#fff4d6') + P(`M${cx + 80} ${y + 168}h60l70 ${F - 140 - y - 168}h-200z`, u('cool'), 'style="mix-blend-mode:screen" opacity=".9"') + E(cx + 110, F - 110, 140, 40, '#cfe6f0', 'opacity=".12"');
  s += P(`M${x + 40} ${y + 22}V${y + 80}L${x + 90} ${y + 120}L${x + 130} ${y + 150}`, 'none', 'stroke="#5a6478" stroke-width="5" stroke-linejoin="round"') + P(`M${x + 130} ${y + 150}l10 8l-4 10M${x + 130} ${y + 150}l14 -2M${x + 130} ${y + 150}l4 14`, 'none', 'stroke="#c9d2da" stroke-width="2.5"') + C(x + 140, y + 156, 2.5, '#ff3d5f');
  // the tray of parts: a chrome hand, eye lenses, a spine segment, wires
  const tx = x + 40;
  s += R(tx, F - 96, 100, 6, '#c9d2da') + R(tx + 44, F - 90, 6, 90, '#5a6478') + E(tx + 47, F - 2, 26, 4, '#5a6478');
  s += P(`M${tx + 8} ${F - 96}l6 -18h10l2 -10h6l1 10h5l1 -12h6l1 12h5l1 -8h5l1 18z`, '#d8dde2') + C(tx + 66, F - 103, 6, '#3de8d8') + C(tx + 80, F - 103, 6, '#ff5fae') + C(tx + 66, F - 103, 2, '#0a1418') + C(tx + 80, F - 103, 2, '#0a1418') + R(tx + 88, F - 110, 8, 14, '#9aa6b2', 'rx="2"');
  // the rack of screens: a body scan, a nerve map, code
  const rx = x + w - 190;
  s += R(rx, F - 260, 170, 260, '#14181e') + R(rx, F - 260, 170, 260, u('foldH'), 'opacity=".4"');
  const scr = (sx, sy, sw, sh, inner, c) => R(sx, sy, sw, sh, '#06141a') + inner + R(sx, sy, sw, sh, c, 'opacity=".08"') + R(sx, sy, sw, sh, u('glass'));
  s += scr(rx + 10, F - 250, 70, 100, P(`M${rx + 45} ${F - 240}a8 8 0 1 1 0.1 0M${rx + 45} ${F - 224}v40M${rx + 45} ${F - 214}l-16 18M${rx + 45} ${F - 214}l16 18M${rx + 45} ${F - 184}l-10 28M${rx + 45} ${F - 184}l10 28`, 'none', 'stroke="#3de8d8" stroke-width="2"') + C(rx + 61, F - 196, 4, '#ff3d5f'), '#3de8d8');
  s += scr(rx + 90, F - 250, 70, 46, P(Array.from({ length: 5 }, (_, i) => `M${rx + 94} ${F - 242 + i * 8}h${[50, 34, 58, 26, 42][i]}`).join(''), 'none', 'stroke="#5dff9b" stroke-width="2" stroke-opacity=".8"'), '#5dff9b');
  s += scr(rx + 90, F - 196, 70, 46, P(`M${rx + 94} ${F - 170}h10l5 -14 6 24 5 -10h40`, 'none', 'stroke="#ff5fae" stroke-width="2"'), '#ff5fae');
  s += R(rx + 10, F - 130, 150, 120, '#1a1f26') + Array.from({ length: 4 }, (_, k) => R(rx + 18, F - 122 + k * 28, 134, 22, '#20262e') + C(rx + 140, F - 111 + k * 28, 3, k % 2 ? '#5dff9b' : '#3de8d8')).join('');
  s += C(rx + 85, F - 200, 150, u('cyan'), 'style="mix-blend-mode:screen" opacity=".75"');
  // a hazard sticker, a cross, in neon
  s += R(x + 300, y + 50, 46, 46, '#0d1116') + R(x + 316, y + 58, 14, 30, '#5dff9b') + R(x + 308, y + 66, 30, 14, '#5dff9b') + R(x + 300, y + 50, 46, 46, '#5dff9b', `opacity=".25" filter="url(#${id}-glowS)"`);
  s += K3.ao(rect);
  return s;
}

/** An empty slot: bare walls, the old paper peeling, a dust sheet, a ladder and paint tins, a bulb on a flex. */
function drawEmpty(id, u, K3, rect) {
  const [x, y, w, h] = rect; const F = y + h - 12;
  let s = R(x, y, w, h, u('conc')) + R(x, y, w, h, '#000', `filter="url(#${id}-grime)" opacity=".55"`);
  s += P(`M${x + 60} ${y + 40}h180l-20 60 10 40-40 30-30 -20-50 10-20 -40z`, u('paperA'), 'opacity=".55"') + P(`M${x + w - 200} ${y + 70}h120l-6 50-30 20-40 -6-30 10z`, u('paperB'), 'opacity=".5"');
  s += R(x, y, w, 22, '#1b2029') + R(x, y + 22, w, 2, '#3a4252') + R(x, F, w, h - (F - y), '#1a1c21') + R(x, F - 2, w, 2, '#3a4150');
  // marks on the wall where furniture stood, a socket hanging out
  s += R(x + 300, y + 120, 140, 110, 'none', 'stroke="#2c3038" stroke-width="3" stroke-dasharray="6 4"') + R(x + 470, F - 60, 20, 14, '#c9c2b0') + P(`M${x + 480} ${F - 46}q10 20 -6 40`, 'none', 'stroke="#1a1d24" stroke-width="2"');
  // a stepladder, paint tins, a dust sheet over something
  s += P(`M${x + 120} ${F}L${x + 150} ${F - 170}L${x + 180} ${F}`, 'none', 'stroke="#8a7a5a" stroke-width="6"') + P([40, 80, 120].map((d) => `M${x + 120 + d * 0.18} ${F - d}h${60 - d * 0.36}`).join(''), 'none', 'stroke="#8a7a5a" stroke-width="4"');
  s += R(x + 200, F - 30, 34, 30, '#9aa6b2') + E(x + 217, F - 30, 17, 4, '#c9d2da') + R(x + 240, F - 24, 26, 24, '#c94a5a') + P(`M${x + 210} ${F - 30}q-4 -18 10 -20`, 'none', 'stroke="#5a6478" stroke-width="2"');
  s += P(`M${x + 360} ${F}q-6 -80 40 -96q60 -14 100 6q34 30 30 90z`, '#b8b4a8') + P(`M${x + 360} ${F}q-6 -80 40 -96q60 -14 100 6q34 30 30 90z`, u('fold')) + P(`M${x + 400} ${F - 90}q20 40 4 90M${x + 460} ${F - 86}q-10 40 6 86`, 'none', 'stroke="#000" stroke-opacity=".15" stroke-width="3"');
  s += K3.ao(rect);
  const lx = x + w / 2 - 20;
  s += P(`M${lx} ${y + 22}V${y + 90}`, 'none', 'stroke="#0b0d11" stroke-width="2"') + C(lx, y + 96, 6, '#fff4d6', 'opacity=".7"') + C(lx, y + 96, 40, u('warmHot'), 'style="mix-blend-mode:screen" opacity=".5"');
  s += R(x, y, w, h, '#05070b', 'opacity=".25"');
  return s;
}

// ------------------------------------------------------------------------------------------------------------------------------
// The scenes: a room a picture, 620 by 340, keyed by what is in the slot.
// ------------------------------------------------------------------------------------------------------------------------------

export const ROOM_W = 620;
export const ROOM_H = 340;

const DRAW = {
  'dorm-a-4': (id, u, K3, r) => drawDorm1(id, u, K3, r, { made: true }),
  'dorm-a-2': (id, u, K3, r) => drawDorm1(id, u, K3, r, { made: true, beds: 2 }),
  'dorm-b-4': (id, u, K3, r) => drawDorm2(id, u, K3, r, { made: true }),
  'dorm-b-2': (id, u, K3, r) => drawDorm2(id, u, K3, r, { made: true, beds: 2 }),
  'dorm-capsules-4': (id, u, K3, r) => drawDormTier(id, u, K3, r, 2, 4),
  'dorm-capsules-2': (id, u, K3, r) => drawDormTier(id, u, K3, r, 2, 2),
  'dorm-pods-4': (id, u, K3, r) => drawDormTier(id, u, K3, r, 3, 4),
  'dorm-pods-2': (id, u, K3, r) => drawDormTier(id, u, K3, r, 3, 2),
  clinic: drawClinic3,
  canteen: drawCanteen3,
  den: drawDen3,
  workboard: drawWork,
  stash: drawStash,
  lookout: drawLookout,
  cyberdoc: drawCyberdoc,
  empty: drawEmpty,
};
const ALT = {
  'dorm-a-4': "A dorm: two steel bunk beds, made, under a lamp, the market's pink neon through the window",
  'dorm-a-2': 'A dorm with one bunk bed made and boxes where the second will go',
  'dorm-b-4': "A dorm: two bunk beds, a washing line of shirts, the pharmacy's cyan sign through the window",
  'dorm-b-2': 'A dorm with one bunk bed made and boxes where the second will go',
  'dorm-capsules-4': 'A capsule dorm: four plywood sleeping capsules in two stacks, blinds half down, reading lights on',
  'dorm-capsules-2': 'A capsule dorm: two plywood sleeping capsules, and boxes where the next two will go',
  'dorm-pods-4': 'A pod dorm: four white sleep pods in two stacks, frosted doors, light strips, lit ladders',
  'dorm-pods-2': 'A pod dorm: two white sleep pods, and boxes where the next two will go',
  clinic: 'The clinic: a steel bed with a drip, a heart monitor, a cabinet with a green cross',
  canteen: 'The canteen: a long table with bowls, a counter with a rice cooker and a kettle, a red menu board',
  den: 'The den: a long sofa, a mahjong table under a low lamp, the TV on',
  workboard: 'The work board: a cork board of photos and red string, a desk of screens, a red lantern',
  stash: 'The stash: steel shelves of crates and bags behind a cage door, a floor safe',
  lookout: 'The lookout: a wide window on the street, a scope on a tripod, a desk of camera feeds',
  cyberdoc: 'The cyber doc: a reclining chair under a surgical lamp, a tray of chrome parts, screens',
  empty: 'An empty room: bare walls, a stepladder, paint tins, a dust sheet',
};
/** The keys that have a picture. */
export const ROOM_KEYS = Object.freeze(Object.keys(DRAW));
/** The alt text for a key. */
export const roomAlt = (key) => ALT[key] ?? '';

/** A room's picture as an SVG string, or '' for a key with none. */
export function roomScene(key) {
  const draw = DRAW[key];
  if (!draw) return '';
  const id = `rm-${key}`;
  const u = U(id);
  const K3 = kit3(id, u);
  const rect = [0, 0, ROOM_W, ROOM_H];
  const body = draw(id, u, K3, rect);
  return `<svg viewBox="0 0 ${ROOM_W} ${ROOM_H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${ALT[key]}" preserveAspectRatio="xMidYMid slice">${defs(id, sectionPatterns(id) + tierPatterns(id))}${body}${finish(id, ROOM_W, ROOM_H)}</svg>`;
}

/** The drawing kit, for the compound from above (ui/compoundScenes.js). */
export const KIT = { n, R, P, C, E, T, seeded, defs, finish, U };
