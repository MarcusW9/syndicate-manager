// Mockup art, higher fidelity (2026-12-09; owner: "Can I see the three mockups higher fidelity"). The same Room as roomart.mjs (two
// Dorms, the Work board, a free 2×2), drawn again as a kit of finished pieces to the bar of the district scenes (ART.md "Scenes"):
// materials (boards, plaster, concrete, cork, fabric with folds, brushed metal), people who read as people (a sleeper's head in
// profile on the pillow, an arm over the blanket, the hat tipped over a face), props that tell you who lives here, and a lighting
// pass (dark ambient, warm lamps, neon through the glass, ambient occlusion in the corners, bloom, a grade, grain, a vignette).
// Mockup only: nothing here is in the game. Each function returns { w, h, svg, tags, free } like roomart.mjs.

import { LOOKS } from './roomart.mjs';

export { LOOKS };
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

// ------------------------------------------------------------------------------------------------------------------------------
// The people kit
// ------------------------------------------------------------------------------------------------------------------------------

/**
 * Someone asleep on their back, seen from the side, head to the left, on a mattress whose top is y = 0 from x = 0 to `len`.
 * `look` from LOOKS; `awake`: on their phone, its light on the face.
 */
function sleeperSide(u, len, look, blanket, sleeve, { awake = false } = {}) {
  const L = len;
  let s = '';
  // the pillow, a crease, its shadow on the mattress
  s += E(40, 2, 38, 5, '#000', 'opacity=".35"');
  s += P('M6 2Q2 -18 20 -20L60 -20Q80 -18 76 2Z', '#e6ebf0') + P('M6 2Q2 -18 20 -20L60 -20Q80 -18 76 2Z', u('fold')) + P('M22 -12q18 4 36 -1', 'none', 'stroke="#b8c2cc" stroke-width="1.2"');
  // the head, face up, crown to the left
  const hx = 40, hy = -32, r = 16;
  s += C(hx + 2, hy + 4, r, '#000', 'opacity=".3"');
  s += C(hx, hy, r, look.skin);
  s += P(`M${hx - 4} ${hy - r + 1}a${r} ${r} 0 0 1 ${r + 3} ${r - 2}`, 'none', 'stroke="#fff" stroke-opacity=".25" stroke-width="2.5"'); // lit rim
  s += P(`M${hx + 3} ${hy - r - 0.5}q4 -7 9 -1q-2 3 -8 2z`, look.skin) + P(`M${hx + 4} ${hy - r - 4}q3 -2 6 1`, 'none', 'stroke="#fff" stroke-opacity=".3" stroke-width="1"'); // nose
  s += P(`M${hx + 10} ${hy - r + 4}q3 -2 5 1`, 'none', `stroke="#6a3a30" stroke-opacity=".7" stroke-width="1.4"`); // mouth
  s += awake ? C(hx + 1, hy - 9, 1.6, '#16110e') : P(`M${hx - 3} ${hy - 9}q4 2.5 7 0`, 'none', 'stroke="#2a1a14" stroke-width="1.5" stroke-linecap="round"'); // eye
  s += E(hx - 5, hy + 2, 3.5, 4.5, '#000', 'opacity=".18"'); // ear
  if (look.hat) {
    s += P(`M${hx - 30} ${hy - 6}L${hx + 3} ${hy - 44}L${hx + 36} ${hy - 6}Q${hx + 3} ${hy + 2} ${hx - 30} ${hy - 6}Z`, u('weave'));
    s += P(`M${hx - 30} ${hy - 6}L${hx + 3} ${hy - 44}L${hx + 36} ${hy - 6}Q${hx + 3} ${hy + 2} ${hx - 30} ${hy - 6}Z`, u('foldH'), 'stroke="#6e5530" stroke-width="1"');
    s += P(`M${hx - 18} ${hy - 19}Q${hx + 3} ${hy - 12} ${hx + 24} ${hy - 19}M${hx - 8} ${hy - 31}Q${hx + 3} ${hy - 27} ${hx + 14} ${hy - 31}`, 'none', 'stroke="#7a5a30" stroke-width="1.2"');
    s += P(`M${hx + 3} ${hy - 44}L${hx + 36} ${hy - 6}`, 'none', 'stroke="#ffe7b8" stroke-opacity=".5" stroke-width="1.5"');
  } else if (look.bald) {
    s += E(hx - 6, hy - 8, 6, 4, '#fff', 'opacity=".22" transform="rotate(-35 ' + (hx - 6) + ' ' + (hy - 8) + ')"');
    s += P(`M${hx - 12} ${hy + 8}q-4 -10 -2 -20`, 'none', 'stroke="#000" stroke-opacity=".2" stroke-width="3"');
  } else if (look.curls) {
    const pts = [[-14, -6], [-15, 4], [-10, 12], [-12, -14], [-5, -18], [2, -19], [-2, 14], [6, 13]];
    s += pts.map(([a, b]) => C(hx + a, hy + b, 6.5, look.hair)).join('') + pts.slice(0, 5).map(([a, b]) => C(hx + a - 1, hy + b - 2, 2.2, '#fff', 'opacity=".12"')).join('');
  } else {
    s += P(`M${hx + 6} ${hy - r - 1}C${hx - 10} ${hy - r - 3} ${hx - r - 4} ${hy - 6} ${hx - r - 2} ${hy + 6}C${hx - r} ${hy + 14} ${hx - 6} ${hy + r + 2} ${hx + 6} ${hy + r}C${hx - 6} ${hy + 8} ${hx - 8} ${hy - 4} ${hx + 6} ${hy - r - 1}Z`, look.hair);
    s += P(`M${hx - 2} ${hy - r + 1}C${hx - 10} ${hy - 10} ${hx - 12} ${hy} ${hx - 10} ${hy + 8}`, 'none', 'stroke="#fff" stroke-opacity=".2" stroke-width="2"');
    if (look.hair === '#5fc9d6') s += P(`M${hx - r - 2} ${hy - 2}l-8 -4 8 -2-6 -8 9 2-2 -9 8 6`, look.hair) + C(hx - 8, hy - 4, 12, '#5fc9d6', `opacity=".18" filter="${u('glowS')}"`);
  }
  // the blanket over the body (shoulder, chest, hip, knees, feet), and where it hangs over the mattress's side
  const body = `M54 2C55 -20 62 -40 84 -42C106 -44 126 -37 142 -33C162 -29 176 -38 198 -38C222 -38 236 -27 ${L - 52} -27C${L - 32} -27 ${L - 24} -42 ${L - 12} -38C${L - 2} -34 ${L} -14 ${L} 2Z`;
  s += P(body, blanket) + P(body, u('fold')) + P(body, u('stripe'), 'opacity=".5"');
  s += P(`M66 -40C100 -46 130 -36 146 -34C166 -31 180 -40 200 -40`, 'none', 'stroke="#fff" stroke-opacity=".22" stroke-width="3.5" stroke-linecap="round"');
  s += P(`M98 -38C104 -22 100 -8 108 2M156 -32C164 -16 160 -6 168 2M214 -36C218 -20 224 -8 230 2M${L - 30} -30C${L - 26} -16 ${L - 20} -6 ${L - 16} 2`, 'none', 'stroke="#000" stroke-opacity=".28" stroke-width="2.2" stroke-linecap="round"');
  const hem = `M50 2L${L + 4} 2L${L + 6} 26Q${L - 20} 31 ${L - 46} 26T${L - 120} 27T${L - 190} 26T60 27Q52 20 50 2Z`;
  s += P(hem, blanket) + P(hem, u('fold')) + P(hem, u('stripe'), 'opacity=".5"') + P(hem, u('foldH'), 'opacity=".5"');
  s += P(`M80 4v20M130 4v22M180 4v21M230 4v22M${L - 30} 4v20`, 'none', 'stroke="#000" stroke-opacity=".2" stroke-width="3"');
  s += P(`M50 2H${L + 4}`, 'none', 'stroke="#fff" stroke-opacity=".18" stroke-width="2"');
  // an arm over the blanket, or up holding the phone
  if (awake) {
    s += P(`M78 -40C82 -58 70 -70 60 -76L54 -70C62 -64 70 -54 68 -40Z`, sleeve) + E(57, -78, 6, 5, look.skin);
    s += `<g transform="rotate(-20 52 -84)">${R(40, -88, 24, 7, '#0d1116', 'rx="1.5"')}${R(42, -82, 20, 2, '#7ff6ec')}</g>`;
    s += E(48, -60, 30, 26, '#3de8d8', `opacity=".35" filter="${u('glow')}"`);
  } else {
    s += P(`M76 -40C96 -50 120 -50 138 -44L136 -34C118 -40 98 -40 80 -32Z`, sleeve) + P(`M80 -44C98 -50 118 -50 136 -45`, 'none', 'stroke="#fff" stroke-opacity=".25" stroke-width="1.5"');
    s += E(143, -39, 8, 6, look.skin) + P('M140 -44q5 -2 9 2', 'none', 'stroke="#fff" stroke-opacity=".3" stroke-width="1"');
  }
  return s;
}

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
  o.tagAt ??= () => {};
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
    s += bunk(x + 12, F, [{ look: o.made ? 'made' : LOOKS[0], blanket: BLANKETS[0], sleeve: SLEEVES[0], curtain: '#3a5a6a' }, { look: o.made ? 'made' : LOOKS[2], blanket: BLANKETS[2], sleeve: SLEEVES[2] }], { ladder: 'right', headLeft: true, towel: '#e8e2d0' });
    s += bunk(x + w - 258, F, [{ look: o.made ? 'made' : LOOKS[1], blanket: BLANKETS[1], sleeve: SLEEVES[1] }, { look: o.made ? 'made' : LOOKS[3], blanket: BLANKETS[3], sleeve: SLEEVES[3], curtain: '#7a5a2a' }], { ladder: 'left', headLeft: false });
    o.tagAt(x + 12 + 123, F - 202 + 36, 0); o.tagAt(x + 12 + 123, F - 72 + 36, 2); o.tagAt(x + w - 258 + 123, F - 202 + 36, 1); o.tagAt(x + w - 258 + 123, F - 72 + 36, 3);
    s += ao('d1');
    // the lamp: a cord, an enamel shade, a hot bulb, its cone and pool
    const lx = x + w / 2, ly = y + 40;
    s += P(`M${lx} ${y + 22}V${ly}`, 'none', 'stroke="#0b0d11" stroke-width="2"') + P(`M${lx - 22} ${ly + 18}h44l-10 -18h-24z`, '#2f5a4a') + P(`M${lx - 22} ${ly + 18}h44`, 'none', 'stroke="#8ad0b0" stroke-opacity=".4" stroke-width="2"');
    s += P(`M${lx - 20} ${ly + 18}h40l230 ${F - ly - 18}h-500z`, u('cone'), 'style="mix-blend-mode:screen"') + C(lx, ly + 20, 7, '#fff4d6') + C(lx, ly + 20, 46, u('warmHot'), 'style="mix-blend-mode:screen"') + E(lx, F - 40, 330, 150, u('warm'), 'style="mix-blend-mode:screen"');
  
  return s;
}

function drawDorm2(id, u, K3, rect, o = {}) {
  const { room: room0, ao: ao0, windowB, curtain, bunk } = K3; const room = (k, paper) => room0(rect, paper); const ao = () => ao0(rect);
  o.tagAt ??= () => {};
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
    s += bunk(x + 12, F, [{ look: o.made ? 'made' : LOOKS[4], blanket: BLANKETS[4], sleeve: SLEEVES[4] }, { look: o.made ? 'made' : LOOKS[6], blanket: BLANKETS[6], sleeve: SLEEVES[6], awake: !o.made }], { ladder: 'right', headLeft: true, towel: '#3a6a8a' });
    s += bunk(x + w - 258, F, [{ look: null, blanket: BLANKETS[7] }, { look: o.made ? 'made' : LOOKS[5], blanket: BLANKETS[5], sleeve: SLEEVES[5], curtain: '#4a3a6a' }], { ladder: 'left', headLeft: false, towel: '#f2d541' });
    o.tagAt(x + 12 + 123, F - 202 + 36, 4); o.tagAt(x + 12 + 123, F - 72 + 36, 6); o.tagAt(x + w - 258 + 123, F - 202 + 36, null); o.tagAt(x + w - 258 + 123, F - 72 + 36, 5);
    s += ao('d2');
    const lx = x + w / 2, ly = y + 40;
    s += P(`M${lx} ${y + 22}V${ly}`, 'none', 'stroke="#0b0d11" stroke-width="2"') + P(`M${lx - 22} ${ly + 18}h44l-10 -18h-24z`, '#5a2a2a') + P(`M${lx - 22} ${ly + 18}h44`, 'none', 'stroke="#d08a8a" stroke-opacity=".4" stroke-width="2"');
    s += P(`M${lx - 20} ${ly + 18}h40l230 ${F - ly - 18}h-500z`, u('cone'), 'style="mix-blend-mode:screen" opacity=".85"') + C(lx, ly + 20, 7, '#fff4d6') + C(lx, ly + 20, 46, u('warmHot'), 'style="mix-blend-mode:screen"') + E(lx, F - 40, 330, 150, u('warm'), 'style="mix-blend-mode:screen" opacity=".85"');
  
  return s;
}

function drawWork(id, u, K3, rect, o = {}) {
  const { room: room0, ao: ao0, windowB, curtain, bunk } = K3; const room = (k, paper) => room0(rect, paper); const ao = () => ao0(rect);
  o.tagAt ??= () => {};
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
      const inner = b.look === 'made' ? madeSide(u, bw - 40, b.blanket) : b.look ? sleeperSide(u, bw - 40, b.look, b.blanket, b.sleeve, { awake: b.awake }) : emptySide(u, bw - 40, b.blanket);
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

export function sectionHifi(id = 'rh3') {
  const u = U(id);
  const rng = seeded(20261209);
  const W = 1500, H = 1080;
  const L = 110, Rr = 1390, MID = 750, WT = 14; // outer walls, the middle wall's centre, wall thickness
  const ROOF = 172, CEIL1 = 206, F1 = 580, SLAB = 30, CEIL2 = F1 + SLAB, F2 = 984, STREET = 1016;
  const rooms = { d1: [L + WT, CEIL1, MID - 6 - (L + WT), F1 - CEIL1], d2: [MID + 6, CEIL1, Rr - WT - (MID + 6), F1 - CEIL1], wb: [L + WT, CEIL2, MID - 6 - (L + WT), F2 - CEIL2], free: [MID + 6, CEIL2, Rr - WT - (MID + 6), F2 - CEIL2] };
  let s = defs(id, `
    ${sectionPatterns(id)}
    <clipPath id="${id}-cD1"><rect x="${rooms.d1[0]}" y="${rooms.d1[1]}" width="${rooms.d1[2]}" height="${rooms.d1[3]}"/></clipPath>
    <clipPath id="${id}-cD2"><rect x="${rooms.d2[0]}" y="${rooms.d2[1]}" width="${rooms.d2[2]}" height="${rooms.d2[3]}"/></clipPath>
    <clipPath id="${id}-cWB"><rect x="${rooms.wb[0]}" y="${rooms.wb[1]}" width="${rooms.wb[2]}" height="${rooms.wb[3]}"/></clipPath>
    <clipPath id="${id}-cFR"><rect x="${rooms.free[0]}" y="${rooms.free[1]}" width="${rooms.free[2]}" height="${rooms.free[3]}"/></clipPath>`);

  // ---- the night outside: sky, haze, four rows of towers, power lines, rain
  s += R(0, 0, W, H, u('skyN'));
  s += E(300, 520, 520, 160, '#ff6a9a', `opacity=".16" filter="url(#${id}-glow)"`) + E(1200, 560, 520, 160, '#3de8d8', `opacity=".1" filter="url(#${id}-glow)"`);
  s += towers(rng, -20, W + 20, 640, 260, 520, '#0e1020', { lit: 0.18, cw: 3, ch: 4, gx: 3, gy: 4, colors: ['#8a7a9a', '#c9a46a'], dim: '#121527' });
  s += R(0, 300, W, 500, '#2a1a3a', 'opacity=".25"');
  s += towers(rng, -40, W + 40, 720, 200, 420, '#0b0c18', { lit: 0.26, cw: 4, ch: 5, gx: 3, gy: 5, colors: ['#f2d58a', '#9fd8ff'], dim: '#10121f' });
  s += R(0, 520, W, 400, '#1a1028', 'opacity=".3"');
  // the near neighbours either side of our block, dark, lit here and there
  s += R(0, 60, 74, H, '#0a0b12') + windowGrid(rng, 4, 80, 64, 820, { cw: 10, ch: 12, gx: 8, gy: 16, lit: 0.22, dim: '#0e1019' });
  s += R(1426, 30, 80, H, '#0a0b12') + windowGrid(rng, 1432, 50, 70, 850, { cw: 10, ch: 12, gx: 8, gy: 16, lit: 0.22, dim: '#0e1019' });
  // power lines sagging across the gap, with a pair of shoes slung over
  s += P(`M0 70Q380 150 760 56M740 58Q1100 140 1500 40M0 96Q420 190 820 84`, 'none', 'stroke="#05060a" stroke-width="2"');

  // ---- the block: the roof and its clutter
  s += R(L - 26, ROOF - 6, Rr - L + 52, CEIL1 - ROOF + 6, u('conc')) + R(L - 26, ROOF - 6, Rr - L + 52, 4, '#5a6478');
  s += R(L - 26, ROOF - 28, 10, 24, '#2a2f38') + R(Rr + 16, ROOF - 28, 10, 24, '#2a2f38') + R(L - 26, ROOF - 30, Rr - L + 52, 6, '#3a4150');
  // a water tank on stilts, an aerial, a dish, a string of lanterns, a pot of something growing
  s += R(220, ROOF - 120, 6, 100, '#262c36') + R(300, ROOF - 120, 6, 100, '#262c36') + R(206, ROOF - 182, 114, 66, '#3a4a5a', 'rx="6"') + R(206, ROOF - 182, 114, 66, u('foldH'), 'rx="6"') + R(206, ROOF - 182, 114, 6, '#6a7a8a', 'rx="3"');
  s += T(232, ROOF - 140, '水', 24, '#1c242c', 'opacity=".8"');
  s += P(`M1180 ${ROOF - 30}V${ROOF - 170}M1160 ${ROOF - 150}h40M1166 ${ROOF - 126}h28M1172 ${ROOF - 104}h16`, 'none', 'stroke="#2a303b" stroke-width="3"') + C(1180, ROOF - 172, 3, '#ff3d5f') + C(1180, ROOF - 172, 10, '#ff3d5f', `opacity=".5" filter="url(#${id}-glowS)"`);
  s += P(`M1010 ${ROOF - 30}l18 -36a40 40 0 0 1 50 -10z`, '#4a5466') + P(`M1028 ${ROOF - 66}l18 6`, 'none', 'stroke="#2a303b" stroke-width="3"');
  s += P(`M420 ${ROOF - 54}Q640 ${ROOF - 20} 900 ${ROOF - 58}`, 'none', 'stroke="#1a1d24" stroke-width="1.5"');
  for (let k = 0; k < 9; k++) {
    const t = (k + 0.5) / 9, x = 420 + t * 480, y = ROOF - 54 + 2 * t * (1 - t) * 66 - 4 * t * 0;
    const c = ['#ff3d5f', '#f2d541', '#ff9a3d'][k % 3];
    s += E(x, y + 9, 6, 8, c) + E(x, y + 9, 14, 16, c, `opacity=".5" filter="url(#${id}-glowS)"`);
  }
  s += R(600, ROOF - 40, 44, 34, '#6a4a2a') + P(`M606 ${ROOF - 40}q8 -30 16 -4q6 -26 14 2`, '#3a6a3a') + R(660, ROOF - 30, 30, 24, '#4a5160');

  // ---- the shell: outer walls, slabs, cut faces
  s += R(L - 26, CEIL1, Rr - L + 52, F2 - CEIL1 + 40, '#14161c');

  // ================================= Dorm 1 (top left) =================================
  const K3 = kit3(id, u); const room = (k, paper) => K3.room(rooms[k], paper); const ao = (k) => K3.ao(rooms[k]); const { windowB, curtain, bunk } = K3;
  const tags = [];
  const tagAt = (x, y, i) => tags.push(i == null ? { x: (x / W) * 100, y: (y / H) * 100, free: true } : { x: (x / W) * 100, y: (y / H) * 100, i });

  // Dorm 1
  s += `<g clip-path="url(#${id}-cD1)">`;
  s += drawDorm1(id, u, K3, rooms.d1, { tagAt });
  s += `</g>`;

  // ================================= Dorm 2 (top right) =================================
  s += `<g clip-path="url(#${id}-cD2)">`;
  s += drawDorm2(id, u, K3, rooms.d2, { tagAt });
  s += `</g>`;

  // ================================= the Work board (bottom left) =================================
  s += `<g clip-path="url(#${id}-cWB)">`;
  s += drawWork(id, u, K3, rooms.wb, { tagAt });
  s += `</g>`;

  // ================================= the free room (bottom right) =================================
  s += `<g clip-path="url(#${id}-cFR)">`;
  { const [x, y, w, h] = rooms.free; const F = y + h - 12;
    s += R(x, y, w, h, u('conc')) + R(x, y, w, h, '#000', `filter="url(#${id}-grime)" opacity=".7"`);
    s += R(x, F - 4, w, 16, '#191b20') + R(x, F - 4, w, 2, '#2c3038');
    // a window boarded over, neon leaking through the gaps
    const wx = x + w / 2 - 80, wy = y + 70;
    s += R(wx, wy, 160, 110, '#3de8d8', 'opacity=".35"') + R(wx, wy, 160, 110, '#3de8d8', `opacity=".3" filter="url(#${id}-glow)"`);
    s += [0, 1, 2, 3].map((k) => `<g transform="rotate(${[-3, 2, -1, 4][k]} ${wx + 80} ${wy + 14 + k * 28})">${R(wx - 16, wy + 2 + k * 28, 192, 22, ['#5a4a32', '#4a3d2a', '#544530', '#4e4030'][k])}${R(wx - 16, wy + 2 + k * 28, 192, 2, '#7a6a4a')}${C(wx - 6, wy + 13 + k * 28, 2, '#8a96a8')}${C(wx + 166, wy + 13 + k * 28, 2, '#8a96a8')}</g>`).join('');
    s += P(`M${wx + 20} ${wy + 110}h120l60 ${F - wy - 110}h-240z`, u('spillC'), 'style="mix-blend-mode:screen" opacity=".5"');
    // a water stain and a drip into a bucket
    s += E(x + w - 120, y + 40, 60, 30, '#000', `opacity=".35" filter="url(#${id}-soft)"`) + P(`M${x + w - 120} ${y + 30}v${F - y - 70}`, 'none', 'stroke="#9fb3d6" stroke-opacity=".3" stroke-dasharray="2 18"');
    s += P(`M${x + w - 140} ${F - 40}h40l-4 40h-32z`, '#4a5a6a') + E(x + w - 120, F - 40, 20, 4, '#2a3a4a');
    // crates stacked with stencils, a pallet, paint tins, a ladder leaning, plastic sheeting
    s += R(x + 40, F - 14, 150, 14, '#5a4a2a') + P(`M${x + 40} ${F - 8}h150`, 'none', 'stroke="#2a2214" stroke-width="2"');
    s += R(x + 50, F - 94, 80, 80, '#6b5a2a') + R(x + 50, F - 94, 80, 80, u('foldH'), 'opacity=".5"') + P(`M${x + 50} ${F - 94}l80 80M${x + 130} ${F - 94}l-80 80`, 'none', 'stroke="#3a2f14" stroke-width="3"') + R(x + 50, F - 94, 80, 80, 'none', 'stroke="#3a2f14" stroke-width="4"');
    s += R(x + 130, F - 74, 60, 60, '#7a6838') + R(x + 130, F - 74, 60, 60, u('foldH'), 'opacity=".4"') + T(x + 136, F - 38, 'KOWLOON', 9, '#3a2f14', 'letter-spacing="1"');
    s += R(x + 70, F - 150, 64, 56, '#6b5a2a') + R(x + 70, F - 150, 64, 56, u('foldH'), 'opacity=".5"') + T(x + 78, F - 114, '小心', 16, '#3a2f14');
    s += [0, 1].map((k) => R(x + 210 + k * 34, F - 36, 28, 36, ['#8a96a8', '#5a6a7a'][k], 'rx="2"') + E(x + 224 + k * 34, F - 36, 14, 3, '#2a313b')).join('') + P(`M${x + 214} ${F - 20}h20`, 'none', 'stroke="#ff5fae" stroke-width="3"');
    s += P(`M${x + w - 70} ${F}L${x + w - 140} ${y + 70}M${x + w - 44} ${F}L${x + w - 114} ${y + 70}`, 'none', 'stroke="#8a7a5a" stroke-width="5"') + P(Array.from({ length: 7 }, (_, i) => { const t = (i + 1) / 8; return `M${n(x + w - 70 - 70 * t)} ${n(F - (F - y - 70) * t)}h26`; }).join(''), 'none', 'stroke="#8a7a5a" stroke-width="4"');
    s += P(`M${x + 20} ${y + 24}h90q-10 120 6 ${h - 60}q-50 10 -100 0q16 -140 4 -${h - 60}z`, '#bcd0e6', 'opacity=".09"') + P(`M${x + 34} ${y + 30}q-8 120 4 ${h - 70}M${x + 70} ${y + 30}q10 140 0 ${h - 70}`, 'none', 'stroke="#d8e6f2" stroke-opacity=".14" stroke-width="2"');
    // dust on the floor
    s += Array.from({ length: 40 }, () => C(x + rng() * w, F - rng() * 6, 0.6 + rng() * 1.2, '#6a6458', 'opacity=".4"')).join('');
    s += ao('free') + R(x, y, w, h, '#000', 'opacity=".25"');
    // a bare bulb, cool and weak
    const lx = x + w / 2 + 120, ly = y + 70;
    s += P(`M${lx} ${y + 22}V${ly}`, 'none', 'stroke="#0b0d11" stroke-width="2"') + R(lx - 4, ly - 2, 8, 8, '#4a5160') + C(lx, ly + 12, 7, '#e8f0f2') + C(lx, ly + 12, 130, u('cool'), 'style="mix-blend-mode:screen"');
    // to build: the outline and the +
    s += R(x + 22, y + 34, w - 44, h - 56, 'none', 'stroke="#3de8d8" stroke-opacity=".75" stroke-width="3" stroke-dasharray="16 10"');
    s += C(x + w / 2, y + 220, 40, '#3de8d8', 'opacity=".1"') + C(x + w / 2, y + 220, 34, '#0b1214', 'opacity=".6"') + C(x + w / 2, y + 220, 34, 'none', 'stroke="#3de8d8" stroke-width="3"') + P(`M${x + w / 2} ${y + 202}v36M${x + w / 2 - 18} ${y + 220}h36`, 'none', 'stroke="#3de8d8" stroke-width="4"');
  }
  s += `</g>`;

  // ---- the cut: walls and slabs in section, hatched, a pipe and conduits under the slab
  const cut = (x, y, w, h) => R(x, y, w, h, u('cut')) + R(x, y, w, 2, '#8a96a8', 'opacity=".5"') + R(x, y, 2, h, '#8a96a8', 'opacity=".35"');
  s += cut(L, CEIL1 - 34, Rr - L, 34) + cut(L, F1, Rr - L, SLAB) + cut(L, F2, Rr - L, 22) + cut(L, CEIL1 - 34, WT, F2 - CEIL1 + 56) + cut(Rr - WT, CEIL1 - 34, WT, F2 - CEIL1 + 56) + cut(MID - 6, CEIL1, 12, F2 - CEIL1);
  s += R(MID - 6, F1 - 150, 12, 140, '#0d1014') + R(MID - 6, F2 - 150, 12, 140, '#0d1014'); // doorways through the middle wall
  // the street: wet, the block's lights in it
  s += R(0, F2 + 22, W, H - F2 - 22, '#0b0d12') + R(0, STREET, W, 2, '#3a4252') + R(0, STREET + 2, W, H, '#090b10');
  s += [[320, '#ffd38a'], [520, '#ff5fae'], [1080, '#3de8d8'], [1200, '#ffd38a'], [1440, '#ff5fae']].map(([x, c]) => R(x - 6, STREET + 6, 12, 60, c, `opacity=".3" filter="url(#${id}-glowS)"`)).join('');
  // on the block's side: a vertical sign, air-con boxes dripping, a drainpipe
  s += R(Rr + 30, 230, 40, 300, '#1a0f18', 'rx="3"') + R(Rr + 30, 230, 40, 300, 'none', 'rx="3" stroke="#ff5fae" stroke-width="3"') + ['旅', '館', '冷', '氣'].map((c, i) => T(Rr + 36, 290 + i * 66, c, 30, '#ffd0e6')).join('') + R(Rr + 20, 220, 60, 320, '#ff5fae', `opacity=".35" filter="url(#${id}-glow)"`);
  s += R(Rr + 8, 230, 22, 5, '#2a303b') + R(Rr + 8, 500, 22, 5, '#2a303b');
  s += [[L - 70, 340], [L - 70, 700]].map(([x, y]) => R(x, y, 44, 34, '#5a6270') + R(x, y, 44, 34, u('foldH'), 'opacity=".6"') + C(x + 22, y + 17, 12, '#2a303b') + P(`M${x + 12} ${y + 17}h20M${x + 22} ${y + 7}v20`, 'none', 'stroke="#5a6270" stroke-width="2"') + R(x + 44, y + 12, 26, 4, '#2a303b') + P(`M${x + 6} ${y + 34}v${50}`, 'none', 'stroke="#9fb3d6" stroke-opacity=".3" stroke-dasharray="2 10"')).join('');
  s += R(L - 22, CEIL1, 8, F2 - CEIL1 + 30, '#3a4150') + R(L - 22, CEIL1, 2, F2 - CEIL1 + 30, '#6a7888');
  s += R(0, 0, W, H, u('rain'), 'opacity=".7"');
  s += finish(id, W, H);
  return { w: W, h: H, svg: s, tags, free: { x: ((MID + 6 + (Rr - WT - MID - 6) / 2) / W) * 100, y: ((CEIL2 + 290) / H) * 100 } };
}

// ------------------------------------------------------------------------------------------------------------------------------
// A1 · the plan, straight down
// ------------------------------------------------------------------------------------------------------------------------------

/** A cot from above, `len` × `wid`, head to the left: frame, mattress, pillow, someone asleep under the blanket (or a free place). */
function cotTop(u, len, wid, look, blanket, sleeve, { awake = false } = {}) {
  let s = R(8, 10, len, wid, '#000', `opacity=".55" filter="${u('soft')}"`);
  s += R(0, 0, len, wid, '#2a313b', 'rx="4"') + R(0, 0, len, wid, 'none', 'rx="4" stroke="#7d8b9a" stroke-opacity=".5" stroke-width="2"');
  s += R(5, 5, len - 10, wid - 10, u('ticking'), 'rx="5"') + R(5, 5, len - 10, wid - 10, u('foldH'), 'rx="5" opacity=".5"');
  const pw = 40, cy = wid / 2;
  if (!look) {
    s += R(10, 12, pw - 6, wid - 24, '#bfc7cf', 'rx="9"') + R(10, 12, pw - 6, wid - 24, u('foldH'), 'rx="9"');
    for (let k = 0; k < 3; k++) s += R(len - 66 + k * 3, 10 + k * 3, 52, wid - 20, blanket, 'rx="4"') + R(len - 66 + k * 3, 10 + k * 3, 52, wid - 20, u('foldH'), 'rx="4"') + R(len - 66 + k * 3, 10 + k * 3, 52, 3, '#fff', 'opacity=".2"');
    return s;
  }
  s += R(8, 9, pw, wid - 18, '#e6ebf0', 'rx="11"') + R(8, 9, pw, wid - 18, u('foldH'), 'rx="11" opacity=".6"') + P(`M${8 + pw / 2} 14v${wid - 28}`, 'none', 'stroke="#c2ccd6" stroke-width="1.5"');
  if (look === 'made') {
    // made, nobody in it: the blanket pulled flat, the sheet turned down over it, a crease or two
    s += R(50, 6, len - 56, wid - 12, blanket, 'rx="4"') + R(50, 6, len - 56, wid - 12, u('stripe'), 'rx="4" opacity=".4"') + R(50, 6, len - 56, wid - 12, u('foldH'), 'rx="4" opacity=".5"');
    s += R(48, 6, 16, wid - 12, '#e8e2d0', 'rx="3"') + R(48, 6, 16, wid - 12, u('foldH'), 'rx="3"') + P(`M90 ${wid * 0.3}q30 6 60 -2M100 ${wid * 0.7}q30 -4 50 3`, 'none', 'stroke="#000" stroke-opacity=".22" stroke-width="2"');
    return s;
  }
  // the body under the blanket: shoulders, a slimmer waist, legs, feet; folds; the turned-down top edge
  const b0 = 50, b1 = len - 6;
  const body = `M${b0} ${cy - wid * 0.4}C${b0 + 30} ${cy - wid * 0.46} ${b0 + 70} ${cy - wid * 0.42} ${b0 + 110} ${cy - wid * 0.36}S${b1 - 30} ${cy - wid * 0.3} ${b1} ${cy - wid * 0.34}L${b1} ${cy + wid * 0.36}C${b1 - 30} ${cy + wid * 0.3} ${b0 + 110} ${cy + wid * 0.38} ${b0 + 70} ${cy + wid * 0.42}S${b0 + 10} ${cy + wid * 0.46} ${b0} ${cy + wid * 0.4}Z`;
  s += P(body, blanket) + P(body, u('stripe'), 'opacity=".4"');
  s += P(body, u('fold'), 'opacity=".6"');
  s += P(`M${b0 + 66} ${cy - wid * 0.38}c6 14 2 26 8 ${wid * 0.4}M${b0 + 96} ${cy + wid * 0.38}c-4 -14 2 -24 -6 ${-wid * 0.36}M${b1 - 40} ${cy - wid * 0.3}c-6 12 4 22 -2 ${wid * 0.3}M${b0 + 130} ${cy}h${b1 - b0 - 150}`, 'none', 'stroke="#000" stroke-opacity=".3" stroke-width="2.2" stroke-linecap="round"');
  s += P(body, 'none', 'stroke="#000" stroke-opacity=".35" stroke-width="1.5"');
  s += R(b0 - 2, cy - wid * 0.41, 14, wid * 0.82, '#e8e2d0', 'rx="4"') + R(b0 - 2, cy - wid * 0.41, 14, wid * 0.82, u('foldH'), 'rx="4"');
  // the head from above, on the pillow
  const hx = 32, hr = wid * 0.19;
  s += E(hx + 3, cy + 4, hr + 2, hr * 1.1, '#000', 'opacity=".3"');
  if (look.hat) {
    s += C(hx + 4, cy, wid * 0.36, u('weave')) + C(hx + 4, cy, wid * 0.36, u('foldH'), 'stroke="#6e5530" stroke-width="1.2"') + [0.7, 0.42].map((k) => C(hx + 4, cy, wid * 0.36 * k, 'none', 'stroke="#8a6a3a" stroke-width="1.2"')).join('') + C(hx + 2, cy - 2, 3, '#f0d9a8') + P(`M${hx + 4 - wid * 0.36} ${cy}a${wid * 0.36} ${wid * 0.36} 0 0 1 ${wid * 0.36} ${-wid * 0.36}`, 'none', 'stroke="#ffe7b8" stroke-opacity=".5" stroke-width="2"');
  } else {
    // face up: the hair spread on the pillow behind, the face an oval (forehead toward the headboard), eyes shut, a nose, a mouth
    if (look.curls) s += [[-14, -8], [-16, 4], [-10, 14], [-12, -16], [-2, -18], [-2, 18], [-20, -2], [6, -16], [6, 16]].map(([a, b]) => C(hx + a * hr / 14, cy + b * hr / 14, hr * 0.42, look.hair)).join('');
    else if (!look.bald) s += P(`M${hx + hr * 0.5} ${cy - hr * 1.02}C${hx - hr * 0.6} ${cy - hr * 1.3} ${hx - hr * 1.5} ${cy - hr * 0.7} ${hx - hr * 1.45} ${cy}C${hx - hr * 1.5} ${cy + hr * 0.7} ${hx - hr * 0.6} ${cy + hr * 1.3} ${hx + hr * 0.5} ${cy + hr * 1.02}Z`, look.hair) + P(`M${hx - hr * 1.2} ${cy - hr * 0.4}q-4 ${hr * 0.4} 0 ${hr * 0.8}`, 'none', 'stroke="#fff" stroke-opacity=".2" stroke-width="2"');
    if (look.hair === '#5fc9d6') s += C(hx - 4, cy, hr * 1.7, look.hair, `opacity=".16" filter="${u('glowS')}"`);
    s += E(hx + hr * 0.1, cy, hr * 1.02, hr * 0.8, look.skin) + E(hx - hr * 0.2, cy - hr * 0.25, hr * 0.5, hr * 0.32, '#fff', 'opacity=".14"');
    if (!look.bald && !look.curls) s += P(`M${hx - hr * 0.55} ${cy - hr * 0.78}Q${hx - hr * 0.2} ${cy - hr * 0.1} ${hx - hr * 0.62} ${cy + hr * 0.7}Q${hx - hr * 1.1} ${cy} ${hx - hr * 0.55} ${cy - hr * 0.78}Z`, look.hair); // a fringe
    if (look.curls) s += [[-11, -6], [-12, 2], [-10, 8]].map(([a, b]) => C(hx + a * hr / 14, cy + b * hr / 14, hr * 0.32, look.hair)).join('');
    s += P(`M${hx - hr * 0.2} ${cy - hr * 0.5}q${hr * 0.12} ${hr * 0.22} 0 ${hr * 0.34}M${hx - hr * 0.2} ${cy + hr * 0.16}q${hr * 0.12} ${hr * 0.22} 0 ${hr * 0.34}`, 'none', `stroke="#2a1a14" stroke-width="1.6" stroke-linecap="round"${awake ? ' stroke-opacity="0"' : ''}`);
    if (awake) s += C(hx - hr * 0.16, cy - hr * 0.33, 1.8, '#16110e') + C(hx - hr * 0.16, cy + hr * 0.33, 1.8, '#16110e');
    s += P(`M${hx - hr * 0.42} ${cy - hr * 0.55}v${hr * 0.4}M${hx - hr * 0.42} ${cy + hr * 0.15}v${hr * 0.4}`, 'none', 'stroke="#1a120e" stroke-opacity=".55" stroke-width="2" stroke-linecap="round"'); // brows
    s += E(hx + hr * 0.22, cy, hr * 0.2, hr * 0.12, '#000', 'opacity=".14"') + E(hx + hr * 0.14, cy - hr * 0.04, hr * 0.1, hr * 0.06, '#fff', 'opacity=".25"'); // the nose
    s += P(`M${hx + hr * 0.6} ${cy - hr * 0.2}q${hr * 0.06} ${hr * 0.2} 0 ${hr * 0.4}`, 'none', 'stroke="#7a3a34" stroke-opacity=".7" stroke-width="1.8" stroke-linecap="round"');
  }
  // an arm out over the blanket, the hand; or up with the phone, its light on the face
  if (awake) {
    s += P(`M${b0 + 10} ${cy - wid * 0.34}c-6 -2 -16 -4 -24 0l2 7c8 -2 14 0 22 2z`, sleeve) + R(hx + 4, cy - 10, 12, 20, '#0d1116', 'rx="2"') + R(hx + 5.5, cy - 8, 9, 16, '#7ff6ec') + C(hx + 8, cy, 40, u('cyan'), 'style="mix-blend-mode:screen"');
  } else {
    s += P(`M${b0 + 18} ${cy - wid * 0.42}C${b0 + 34} ${cy - wid * 0.3} ${b0 + 52} ${cy - wid * 0.14} ${b0 + 70} ${cy - wid * 0.06}l-4 14C${b0 + 46} ${cy - wid * 0.02} ${b0 + 26} ${cy - wid * 0.16} ${b0 + 8} ${cy - wid * 0.3}z`, sleeve) + P(`M${b0 + 18} ${cy - wid * 0.42}C${b0 + 34} ${cy - wid * 0.3} ${b0 + 52} ${cy - wid * 0.14} ${b0 + 70} ${cy - wid * 0.06}`, 'none', 'stroke="#fff" stroke-opacity=".25" stroke-width="1.5"');
    s += E(b0 + 76, cy + 2, 9, 7, look.skin) + P(`M${b0 + 71} ${cy - 3}q5 -2 10 1`, 'none', 'stroke="#fff" stroke-opacity=".3"');
  }
  return s;
}

export function planHifi(id = 'rh1', opt = {}) {
  const u = U(id);
  const rng = seeded(1209);
  const W = 1080, H = 1080, O = 60, S = 960, t = 26; // the Room is S × S at (O, O); t the outer wall
  const X = (v) => O + v, Y = (v) => O + v;
  const M = S / 2, mt = 22; // the middle walls, centred on M
  let s = defs(id, `
    <pattern id="${id}-conc" width="60" height="60" patternUnits="userSpaceOnUse"><rect width="60" height="60" fill="#25282f"/><path d="M6 14l9 5M33 44l10-4M44 10l4 7M14 50l3-6" stroke="#2f333c" stroke-width="1.2"/><circle cx="24" cy="24" r="1.2" fill="#1c1e23"/></pattern>
    <pattern id="${id}-wet" width="80" height="80" patternUnits="userSpaceOnUse"><rect width="80" height="80" fill="#0c0e13"/><path d="M0 40h80M40 0v80" stroke="#12151c" stroke-width="2"/></pattern>
    <clipPath id="${id}-in"><rect x="${X(t)}" y="${Y(t)}" width="${S - 2 * t}" height="${S - 2 * t}"/></clipPath>`);
  // outside: the wet alley all round, puddles holding the neon, an AC box and pipes on the outer wall
  s += R(0, 0, W, H, u('wet')) + R(0, 0, W, H, '#000', `filter="url(#${id}-grime)" opacity=".5"`);
  s += E(240, 26, 180, 18, '#ff5fae', `opacity=".22" filter="url(#${id}-glow)"`) + E(780, 26, 180, 18, '#3de8d8', `opacity=".2" filter="url(#${id}-glow)"`);
  s += E(160, 1050, 120, 16, '#ff5fae', 'opacity=".18"') + E(160, 1050, 60, 6, '#ff8fc6', 'opacity=".35"') + E(900, 1046, 90, 12, '#f2d541', 'opacity=".14"');
  s += [[20, 300], [20, 700], [1030, 420]].map(([x, y]) => R(x, y, 30, 50, '#4a5160') + R(x, y, 30, 50, u('foldH')) + C(x + 15, y + 25, 11, '#2a303b') + P(`M${x + 15} ${y + 14}v22M${x + 4} ${y + 25}h22`, 'none', 'stroke="#4a5160" stroke-width="2"')).join('');
  s += R(X(S) + 6, 80, 10, 900, '#3a4150') + R(X(S) + 6, 80, 3, 900, '#6a7888');
  s += R(X(12), Y(16), S, S, '#000', `opacity=".7" filter="url(#${id}-glow)"`);

  s += `<g clip-path="url(#${id}-in)">`;
  // the floor: boards with each plank its own tone, worn paths, the free quarter bare concrete
  { let fl = '';
    const pw = 24;
    for (let y = 0; y < S; y += pw) {
      let x = -rng() * 120;
      while (x < S) {
        const len = 90 + rng() * 170; const tone = rng();
        const c = tone < 0.33 ? '#33281f' : tone < 0.66 ? '#2d231b' : '#3a2d22';
        fl += R(X(x), Y(y), len - 2, pw - 2, c);
        if (rng() < 0.4) fl += P(`M${n(X(x + 10 + rng() * 40))} ${Y(y + 6 + rng() * 10)}h${n(20 + rng() * 40)}`, 'none', 'stroke="#47382a" stroke-width="1" opacity=".7"');
        x += len;
      }
    }
    s += R(X(0), Y(0), S, S, '#140f0c') + fl + R(X(0), Y(0), S, S, '#000', `filter="url(#${id}-grime)" opacity=".35"`);
    s += R(X(M), Y(M), M, M, u('conc')) + R(X(M), Y(M), M, M, '#000', `filter="url(#${id}-grime)" opacity=".6"`) + Array.from({ length: 70 }, () => C(X(M + rng() * M), Y(M + rng() * M), 0.8 + rng() * 1.6, '#7a7466', 'opacity=".35"')).join('');
  }
  // neon through the north windows, onto the dorm floors
  s += P(`M${X(M / 2 - 70)} ${Y(t)}h140l70 320h-280z`, u('spillP'), 'style="mix-blend-mode:screen"') + P(`M${X(M + M / 2 - 70)} ${Y(t)}h140l70 320h-280z`, u('spillC'), 'style="mix-blend-mode:screen"');
  const tags = []; const spots = {};
  const tagAt = (x, y, i) => tags.push(i == null ? { x: (x / W) * 100, y: (y / H) * 100, free: true } : { x: (x / W) * 100, y: (y / H) * 100, i });
  const cotAt = (x, y, headLeft, look, b, sleeve, i, opts) => {
    const len = 176, wid = 92;
    const g = `<g transform="translate(${X(x)} ${Y(y)})">${cotTop(u, len, wid, opt.empty && look ? 'made' : look, b, sleeve, opts)}</g>`;
    s += headLeft ? g : flipX(X(x + len / 2), g);
    tagAt(X(x + len / 2), Y(y + wid + 14), i);
    spots[`bed${i ?? 'Free'}`] = [X(headLeft ? x + 34 : x + len - 34), Y(y + wid / 2)];
    spots[`side${i ?? 'Free'}`] = [X(x + len / 2), Y(y + wid + 26)];
  };
  const locker = (x, y, w, h, c) => R(X(x) + 6, Y(y) + 8, w, h, '#000', `opacity=".5" filter="${u('soft')}"`) + R(X(x), Y(y), w, h, c) + R(X(x), Y(y), w, h, u('foldH'), 'opacity=".6"') + R(X(x), Y(y), w, 3, '#9aa6b2', 'opacity=".6"') + P(`M${X(x + w / 2)} ${Y(y + 3)}v${h - 6}`, 'none', 'stroke="#0b0d11" stroke-width="1.5"') + R(X(x + w / 2 - 8), Y(y + h / 2 - 2), 4, 8, '#c9d2da');
  const rug = (x, y, w, h, c, edge) => R(X(x), Y(y), w, h, c) + R(X(x), Y(y), w, h, u('check'), 'opacity=".6"') + R(X(x + 6), Y(y + 6), w - 12, h - 12, 'none', `stroke="${edge}" stroke-opacity=".45" stroke-dasharray="5 4" stroke-width="1.5"`) + P(Array.from({ length: Math.floor(w / 6) }, (_, i) => `M${X(x + 3 + i * 6)} ${Y(y)}v-6M${X(x + 3 + i * 6)} ${Y(y + h)}v6`).join(''), 'none', `stroke="${edge}" stroke-opacity=".4"`);
  const bag = (x, y, c, r = 0) => `<g transform="rotate(${r} ${X(x + 26)} ${Y(y + 18)})">${E(X(x + 30), Y(y + 22), 30, 18, '#000', `opacity=".45" filter="${u('soft')}"`)}${R(X(x), Y(y), 56, 36, c, 'rx="14"')}${R(X(x), Y(y), 56, 36, u('fold'), 'rx="14"')}${P(`M${X(x + 12)} ${Y(y + 4)}q16 -16 32 0`, 'none', 'stroke="#1d1714" stroke-width="4"')}${R(X(x + 6), Y(y + 18), 44, 3, '#fff', 'opacity=".14"')}</g>`;
  const shoes = (x, y, c, d, r = 0) => `<g transform="rotate(${r} ${X(x + 10)} ${Y(y)})">${[0, 20].map((o) => E(X(x + o), Y(y + o / 6), 8, 16, c, 'stroke="#0b0d11" stroke-width="1"') + E(X(x + o), Y(y + o / 6 - 6), 5, 6, '#000', 'opacity=".25"') + P(`M${X(x + o - 6)} ${Y(y + o / 6 + 8)}h12`, 'none', `stroke="${d}" stroke-width="2.5"`)).join('')}</g>`;
  const mug = (x, y, c = '#d8e2ea') => C(X(x) + 2, Y(y) + 3, 10, '#000', 'opacity=".4"') + C(X(x), Y(y), 10, c, 'stroke="#0b0d11"') + C(X(x), Y(y), 7, '#3a2216') + E(X(x - 2), Y(y - 2), 3, 2, '#fff', 'opacity=".3"') + R(X(x + 9), Y(y - 3), 6, 6, c);
  const noodles = (x, y) => C(X(x) + 2, Y(y) + 3, 13, '#000', 'opacity=".4"') + C(X(x), Y(y), 13, '#e8e2d0') + C(X(x), Y(y), 10, '#c9302a') + C(X(x), Y(y), 10, '#c9a46a', 'opacity=".5"') + P(`M${X(x - 14)} ${Y(y - 10)}l26 22M${X(x - 12)} ${Y(y - 14)}l26 22`, 'none', 'stroke="#d8b47a" stroke-width="2"');
  const phone = (x, y, r = 0) => `<g transform="rotate(${r} ${X(x)} ${Y(y)})">${R(X(x - 6), Y(y - 11), 12, 22, '#0d1116', 'rx="2"')}${R(X(x - 4.5), Y(y - 9), 9, 18, '#3de8d8', 'opacity=".9"')}</g>${C(X(x), Y(y), 30, u('cyan'), 'style="mix-blend-mode:screen"')}`;
  const lamp = (x, y, r = 240, shade = '#2f5a4a') => C(X(x), Y(y), r, u('warm'), 'style="mix-blend-mode:screen"') + C(X(x) + 6, Y(y) + 8, 22, '#000', `opacity=".5" filter="${u('soft')}"`) + C(X(x), Y(y), 22, shade) + C(X(x), Y(y), 22, u('foldH')) + C(X(x), Y(y), 22, 'none', 'stroke="#000" stroke-opacity=".4" stroke-width="2"') + C(X(x), Y(y), 7, '#fff4d6') + C(X(x), Y(y), 50, u('warmHot'), 'style="mix-blend-mode:screen" opacity=".6"');

  // ---- Dorm 1 (top left): four cots, heads to the side walls; lockers; a rug; kit
  { const a = t + 4, b = M - mt / 2 - 4; // the quarter's inner span
    s += rug(M / 2 - 52, 150, 104, 250, '#5a2a32', '#c9a46a');
    s += locker(a, 168, 54, 64, '#45515f') + locker(b - 54, 168, 54, 64, '#4b4a5e');
    s += bag(70, 290, '#3b302a', -6) + shoes(200, 244, '#e9eef2', '#ff3d5f', 12) + mug(146, 380) + noodles(300, 250) + phone(196, 150, 20);
    cotAt(a + 4, 58, true, LOOKS[0], BLANKETS[0], SLEEVES[0], 0); cotAt(b - 180, 58, false, LOOKS[1], BLANKETS[1], SLEEVES[1], 1);
    cotAt(a + 4, 270, true, LOOKS[2], BLANKETS[2], SLEEVES[2], 2); cotAt(b - 180, 270, false, LOOKS[3], BLANKETS[3], SLEEVES[3], 3);
  }
  // ---- Dorm 2 (top right)
  { const a = M + mt / 2 + 4, b = S - t - 4;
    s += rug(M + M / 2 - 52, 150, 104, 250, '#2a3a5a', '#9fb3d6');
    s += locker(a, 168, 54, 64, '#3e5560') + locker(b - 54, 168, 54, 64, '#45515f');
    s += bag(M + 300, 300, '#2a3a30', 8) + shoes(M + 120, 250, '#2a2f38', '#3de8d8', -8) + mug(M + 350, 168) + phone(M + 280, 404, -30);
    // a fan on its stand
    s += C(X(M + 150) + 6, Y(400) + 8, 26, '#000', `opacity=".45" filter="${u('soft')}"`) + C(X(M + 150), Y(400), 26, '#2f3642') + C(X(M + 150), Y(400), 26, 'none', 'stroke="#8a96a8" stroke-opacity=".5" stroke-width="2"') + [0, 120, 240].map((r) => E(X(M + 150), Y(386), 7, 13, '#8b9aab', `transform="rotate(${r} ${X(M + 150)} ${Y(400)})"`)).join('') + C(X(M + 150), Y(400), 5, '#d8dde2');
    cotAt(a + 4, 58, true, LOOKS[4], BLANKETS[4], SLEEVES[4], 4); cotAt(b - 180, 58, false, LOOKS[5], BLANKETS[5], SLEEVES[5], 5);
    cotAt(a + 4, 270, true, LOOKS[6], BLANKETS[6], SLEEVES[6], 6, { awake: true }); cotAt(b - 180, 270, false, null, BLANKETS[7], null, null);
  }
  // ---- the Work board (bottom left): the table with the city map pinned and strung, the terminal, papers, chairs; the cork
  // board on the west wall; the cabinet; the server box; the shrine by the door; Joss's lantern overhead
  { const y0 = M + mt / 2, tx = 90, ty = y0 + 120, tw = 260, th = 170;
    s += R(X(t), Y(y0 + 40), 22, 340, u('cork')) + R(X(t), Y(y0 + 40), 22, 340, 'none', 'stroke="#3a2814" stroke-width="3"');
    s += [[0, 60, '#e8e2d0', 5], [2, 110, '#2a3038', -6], [-1, 170, '#e8e2d0', 4], [1, 230, '#f2d541', -5], [0, 290, '#e8e2d0', 6]].map(([d, yy, c, r]) => R(X(t + 3 + d), Y(y0 + yy), 17, 26, c, `transform="rotate(${r} ${X(t + 11)} ${Y(y0 + yy + 13)})"`)).join('') + P(`M${X(t + 11)} ${Y(y0 + 70)}L${X(t + 10)} ${Y(y0 + 180)}L${X(t + 12)} ${Y(y0 + 240)}L${X(t + 10)} ${Y(y0 + 300)}`, 'none', 'stroke="#ff3d5f" stroke-width="1.8"');
    s += R(X(tx) + 10, Y(ty) + 14, tw, th, '#000', `opacity=".6" filter="${u('soft')}"`) + R(X(tx), Y(ty), tw, th, '#5a4630') + R(X(tx), Y(ty), tw, th, u('foldH'), 'opacity=".4"') + R(X(tx), Y(ty), tw, 4, '#8a6e4a');
    // the map: districts, a river, our pins and the string between them
    s += `<g transform="rotate(-3 ${X(tx + 100)} ${Y(ty + 80)})">${R(X(tx + 16), Y(ty + 18), 170, 130, '#d8d0b8')}${P(`M${X(tx + 16)} ${Y(ty + 90)}q50 -20 90 6t80 -10`, 'none', 'stroke="#7aa0b8" stroke-width="7" opacity=".6"')}${P(`M${X(tx + 40)} ${Y(ty + 18)}v130M${X(tx + 100)} ${Y(ty + 18)}v130M${X(tx + 16)} ${Y(ty + 50)}h170M${X(tx + 16)} ${Y(ty + 120)}h170`, 'none', 'stroke="#9a947f" stroke-width="1"')}${P(`M${X(tx + 50)} ${Y(ty + 40)}L${X(tx + 110)} ${Y(ty + 70)}L${X(tx + 150)} ${Y(ty + 40)}L${X(tx + 130)} ${Y(ty + 126)}`, 'none', 'stroke="#ff3d5f" stroke-width="2"')}${[[50, 40], [110, 70], [150, 40], [130, 126]].map(([a, b]) => C(X(tx + a), Y(ty + b), 4.5, '#ff3d5f') + C(X(tx + a) - 1, Y(ty + b) - 1, 1.5, '#fff', 'opacity=".7"')).join('')}</g>`;
    s += R(X(tx + 196), Y(ty + 14), 52, 38, '#0d1116', 'rx="2"') + R(X(tx + 199), Y(ty + 17), 46, 30, '#06201e') + P(`M${X(tx + 203)} ${Y(ty + 24)}h28M${X(tx + 203)} ${Y(ty + 30)}h36M${X(tx + 203)} ${Y(ty + 36)}h20`, 'none', 'stroke="#5dff9b" stroke-width="2" opacity=".8"') + R(X(tx + 196), Y(ty + 54), 52, 22, '#1a1f26', 'rx="2"') + C(X(tx + 222), Y(ty + 34), 80, u('cyan'), 'style="mix-blend-mode:screen"');
    s += `<g transform="rotate(8 ${X(tx + 214)} ${Y(ty + 120)})">${R(X(tx + 196), Y(ty + 96), 40, 52, '#e8e2d0')}${P(`M${X(tx + 200)} ${Y(ty + 106)}h30M${X(tx + 200)} ${Y(ty + 114)}h26M${X(tx + 200)} ${Y(ty + 122)}h30M${X(tx + 200)} ${Y(ty + 130)}h18`, 'none', 'stroke="#7a766a"')}</g>`;
    s += mug(tx + 230, ty + 156 - 20) + noodles(tx + 30, ty + 150) + C(X(tx + 180), Y(ty + 156), 9, '#5a6478') + R(X(tx + 178), Y(ty + 150), 14, 3, '#e8e2d0');
    const seats = [[tx + 60, ty - 30], [tx + 170, ty - 30], [tx + 60, ty + th + 30], [tx + 170, ty + th + 30], ...(opt.stairs ? [] : [[tx + tw + 34, ty + 80]])];
    seats.forEach(([a, b2], k) => { spots[`seat${k}`] = [X(a), Y(b2)]; });
    spots.board = [X(t + 46), Y(y0 + 210)];
    s += seats.map(([a, b]) => C(X(a) + 6, Y(b) + 8, 24, '#000', `opacity=".5" filter="${u('soft')}"`) + C(X(a), Y(b), 24, '#20262e') + C(X(a), Y(b), 16, '#2f3642') + C(X(a) - 4, Y(b) - 4, 8, '#3a4352')).join('');
    s += P(`M${X(tx + 60) - 18} ${Y(ty + th + 30) - 22}h36v14h-36z`, '#3a2a22'); // a jacket over a chair back
    s += locker(M - mt / 2 - 90, y0 + 20, 80, 56, '#3a4150') + R(X(M - mt / 2 - 84), Y(y0 + 26), 18, 12, '#f2d541') + C(X(M - mt / 2 - 30), Y(y0 + 50), 6, '#ff5fae');
    if (opt.stairs) {
      // the stair up to the next floor: treads lit at the nosing, a rail, the way up
      const sx0 = M - mt / 2 - 96, sy0 = y0 + 110, sw = 92, sh = 200;
      s += R(X(sx0) + 8, Y(sy0) + 10, sw, sh, '#000', `opacity=".55" filter="${u('soft')}"`) + R(X(sx0), Y(sy0), sw, sh, '#1d2129');
      for (let k = 0; k < 10; k++) { const yy = sy0 + k * (sh / 10); s += R(X(sx0 + 4), Y(yy + 2), sw - 8, sh / 10 - 3, ['#3a4150', '#363d4b', '#323947', '#2e3542', '#2a313d', '#262c38', '#222833', '#1e242e', '#1b2029', '#181c24'][k]) + R(X(sx0 + 4), Y(yy + 2), sw - 8, 2, '#8a96a8', `opacity="${0.5 - k * 0.04}"`); }
      s += R(X(sx0) - 4, Y(sy0), 4, sh, '#7d8b9a') + R(X(sx0 + sw), Y(sy0), 4, sh, '#7d8b9a') + P(`M${X(sx0 + sw / 2)} ${Y(sy0 + sh - 30)}V${Y(sy0 + 40)}m-12 14l12 -14 12 14`, 'none', 'stroke="#3de8d8" stroke-width="3" stroke-opacity=".8"') + T(X(sx0 + 22), Y(sy0 + sh - 10), 'UP · 1F', 12, '#3de8d8', 'letter-spacing="1"');
      spots.stairTop = [X(sx0 + sw / 2), Y(sy0 + 20)]; spots.stairFoot = [X(sx0 + sw / 2), Y(sy0 + sh + 24)];
    }
    s += R(X(M - mt / 2 - 64), Y(S - t - 64), 52, 52, '#14181e') + [0, 1, 2, 3].map((k) => C(X(M - mt / 2 - 54 + (k % 2) * 30), Y(S - t - 54 + Math.floor(k / 2) * 30), 2.5, k % 2 ? '#5dff9b' : '#3de8d8')).join('') + C(X(M - mt / 2 - 38), Y(S - t - 38), 40, u('cyan'), 'style="mix-blend-mode:screen" opacity=".5"');
    s += P(`M${X(M - mt / 2 - 64)} ${Y(S - t - 40)}C${X(300)} ${Y(S - t - 30)} ${X(320)} ${Y(ty + th + 40)} ${X(tx + 222)} ${Y(ty + 76)}`, 'none', 'stroke="#0d1116" stroke-width="3.5"');
    // the shrine by the door: red, two candles, an orange, incense, its red glow on the boards
    const sx = 300, sy = S - t - 70;
    s += C(X(sx + 28), Y(sy + 28), 90, u('red'), 'style="mix-blend-mode:screen"') + R(X(sx) + 5, Y(sy) + 7, 56, 56, '#000', `opacity=".5" filter="${u('soft')}"`) + R(X(sx), Y(sy), 56, 56, '#7a1a18') + R(X(sx + 6), Y(sy + 6), 44, 44, '#3a0a0a') + T(X(sx + 18), Y(sy + 36), '福', 20, '#f2d541') + [10, 46].map((d) => C(X(sx + d), Y(sy + 10), 4, '#ffb35a') + C(X(sx + d), Y(sy + 10), 10, '#ff9a3d', `opacity=".6" filter="${u('glowS')}"`)).join('') + C(X(sx + 28), Y(sy + 48), 5, '#ff9a3d');
    s += C(X(tx + tw / 2), Y(ty + th / 2), 280, u('warm'), 'style="mix-blend-mode:screen"');
    // Joss's lantern hangs by the board: a red globe, ribs, its tassel, a warm glow
    const jx = 380, jy = y0 + 70;
    s += C(X(jx), Y(jy), 150, u('warm'), 'style="mix-blend-mode:screen"') + C(X(jx) + 10, Y(jy) + 14, 30, '#000', `opacity=".45" filter="${u('soft')}"`) + C(X(jx), Y(jy), 30, '#c9302a') + C(X(jx), Y(jy), 30, u('foldH')) + [0.35, 0.7].map((k) => C(X(jx), Y(jy), 30 * k, 'none', 'stroke="#7a1a18" stroke-width="1.5"')).join('') + C(X(jx), Y(jy), 9, '#c9a46a') + C(X(jx), Y(jy), 24, '#ffd38a', `opacity=".45" filter="${u('glowS')}"`);
  }
  if (opt.clinic) {
  // ---- the Clinic, built in the free quarter: lino, two beds with rails, an IV stand, a curtain on its rail, the drug cabinet, a
  // monitor on a cart, a sink; cold light over it
  { const x0 = M + mt / 2, y0 = M + mt / 2, qw = S - t - x0;
    s += `<pattern id="${id}-lino" width="44" height="44" patternUnits="userSpaceOnUse"><rect width="44" height="44" fill="#33413f"/><rect width="22" height="22" fill="#2d3a38"/><rect x="22" y="22" width="22" height="22" fill="#2d3a38"/></pattern>`;
    s += R(X(x0), Y(y0), qw, qw, `url(#${id}-lino)`) + R(X(x0), Y(y0), qw, qw, '#000', `filter="url(#${id}-grime)" opacity=".45"`);
    const bed = (x, y, blanket) => {
      const len = 190, wid = 96;
      let r = R(X(x) + 8, Y(y) + 10, len, wid, '#000', `opacity=".55" filter="${u('soft')}"`) + R(X(x), Y(y), len, wid, '#8a96a8', 'rx="6"') + R(X(x + 5), Y(y + 5), len - 10, wid - 10, '#e9eef2', 'rx="5"') + R(X(x + 5), Y(y + 5), len - 10, wid - 10, u('foldH'), 'rx="5" opacity=".4"');
      r += R(X(x + 10), Y(y + 14), 42, wid - 28, '#f6f8fa', 'rx="10"') + R(X(x + 70), Y(y + 8), len - 80, wid - 16, blanket, 'rx="4"') + R(X(x + 70), Y(y + 8), len - 80, wid - 16, u('foldH'), 'rx="4" opacity=".5"') + R(X(x + 66), Y(y + 8), 14, wid - 16, '#f6f8fa', 'rx="3"');
      r += P(`M${X(x + 40)} ${Y(y) - 4}h${len - 70}M${X(x + 40)} ${Y(y + wid) + 4}h${len - 70}`, 'none', 'stroke="#c9d2da" stroke-width="3"') + R(X(x) - 6, Y(y + 6), 8, wid - 12, '#5a6478', 'rx="2"');
      return r;
    };
    s += bed(x0 + 40, y0 + 50, '#9fc3d6') + bed(x0 + 40, y0 + 250, '#9fc3d6');
    spots.clinic0 = [X(x0 + 70), Y(y0 + 98)]; spots.clinic1 = [X(x0 + 70), Y(y0 + 298)];
    // the IV stand by the first bed, its bag lit by the window light
    s += C(X(x0 + 26), Y(y0 + 40), 14, '#000', 'opacity=".4"') + C(X(x0 + 24), Y(y0 + 36), 12, 'none', 'stroke="#9aa6b2" stroke-width="3"') + R(X(x0 + 16), Y(y0 + 26), 16, 22, '#cfe8f0', 'rx="4" opacity=".75"') + P(`M${X(x0 + 24)} ${Y(y0 + 48)}C${X(x0 + 40)} ${Y(y0 + 80)} ${X(x0 + 60)} ${Y(y0 + 90)} ${X(x0 + 90)} ${Y(y0 + 96)}`, 'none', 'stroke="#cfe8f0" stroke-opacity=".6" stroke-width="1.5"');
    // the curtain between the beds, half drawn
    s += P(`M${X(x0 + 20)} ${Y(y0 + 196)}H${X(x0 + 300)}`, 'none', 'stroke="#9aa6b2" stroke-width="3" stroke-dasharray="2 6"') + P(`M${X(x0 + 20)} ${Y(y0 + 188)}h140v16h-140z`, '#7fb3a0') + R(X(x0 + 20), Y(y0 + 188), 140, 16, u('foldH')) + P(Array.from({ length: 9 }, (_, k) => `M${X(x0 + 30 + k * 15)} ${Y(y0 + 188)}v16`).join(''), 'none', 'stroke="#000" stroke-opacity=".25" stroke-width="3"');
    // the drug cabinet on the east wall: glass, bottles, a green cross
    const cx = S - t - 70, cy = y0 + 40;
    s += R(X(cx) + 6, Y(cy) + 8, 64, 140, '#000', `opacity=".5" filter="${u('soft')}"`) + R(X(cx), Y(cy), 64, 140, '#d8dde2') + R(X(cx + 6), Y(cy + 6), 52, 128, '#1c2a2c') + Array.from({ length: 12 }, (_, k) => C(X(cx + 16 + (k % 3) * 16), Y(cy + 20 + Math.floor(k / 3) * 30), 5, ['#e8e2d0', '#ff8f6a', '#9fc3d6', '#f2d541'][k % 4])).join('') + R(X(cx + 6), Y(cy + 6), 52, 128, u('glass')) + R(X(cx + 22), Y(cy + 56), 20, 6, '#5dff9b') + R(X(cx + 29), Y(cy + 49), 6, 20, '#5dff9b') + C(X(cx + 32), Y(cy + 59), 40, '#5dff9b', `opacity=".22" filter="${u('glowS')}"`);
    // a monitor on its cart by the first bed, the heart line
    s += R(X(x0 + 250) + 6, Y(y0 + 70) + 8, 60, 44, '#000', `opacity=".5" filter="${u('soft')}"`) + R(X(x0 + 250), Y(y0 + 70), 60, 44, '#2f3642', 'rx="4"') + R(X(x0 + 255), Y(y0 + 75), 50, 30, '#06201e') + P(`M${X(x0 + 257)} ${Y(y0 + 92)}h12l4 -10 5 18 4 -8h22`, 'none', 'stroke="#5dff9b" stroke-width="2"') + C(X(x0 + 280), Y(y0 + 90), 50, u('cyan'), 'style="mix-blend-mode:screen" opacity=".6"');
    // a sink in the corner, a bin, a chair for whoever sits with the hurt
    s += R(X(cx - 10), Y(S - t - 90), 74, 60, '#c9d2da', 'rx="8"') + R(X(cx - 2), Y(S - t - 82), 58, 40, '#8a96a8', 'rx="12"') + C(X(cx + 27), Y(S - t - 62), 4, '#2a313b') + R(X(cx + 24), Y(S - t - 96), 6, 16, '#9aa6b2');
    s += C(X(x0 + 260), Y(y0 + 160), 20, '#000', 'opacity=".45"') + C(X(x0 + 256), Y(y0 + 156), 20, '#20262e') + C(X(x0 + 256), Y(y0 + 156), 13, '#2f3642');
    spots.clinicChair = [X(x0 + 256), Y(y0 + 156)];
    s += C(X(x0 + 200), Y(y0 + 200), 230, u('cool'), 'style="mix-blend-mode:screen"') + C(X(x0 + 200), Y(y0 + 200), 160, u('cool'), 'style="mix-blend-mode:screen"');
  }
  } else {
  // ---- the free quarter (bottom right): crates, a pallet, a tarp, tins, a ladder laid down, a bucket under a drip
  { const x0 = M + mt / 2, y0 = M + mt / 2;
    const crate = (x, y, w, h, c, r = 0, word = '') => `<g transform="rotate(${r} ${X(x + w / 2)} ${Y(y + h / 2)})">${R(X(x) + 8, Y(y) + 10, w, h, '#000', `opacity=".55" filter="${u('soft')}"`)}${R(X(x), Y(y), w, h, c)}${R(X(x), Y(y), w, h, u('foldH'), 'opacity=".5"')}${R(X(x), Y(y), w, h, 'none', 'stroke="#3a2f14" stroke-width="4"')}${P(`M${X(x)} ${Y(y)}l${w} ${h}M${X(x + w)} ${Y(y)}l${-w} ${h}`, 'none', 'stroke="#3a2f14" stroke-width="3"')}${word ? T(X(x + 8), Y(y + h / 2 + 5), word, 12, '#3a2f14') : ''}</g>`;
    s += R(X(x0 + 260) + 6, Y(y0 + 290) + 8, 150, 110, '#000', `opacity=".5" filter="${u('soft')}"`) + R(X(x0 + 260), Y(y0 + 290), 150, 110, '#5a4a2a') + P(Array.from({ length: 5 }, (_, i) => `M${X(x0 + 260)} ${Y(y0 + 300 + i * 22)}h150`).join(''), 'none', 'stroke="#2a2214" stroke-width="5"');
    s += crate(x0 + 280, y0 + 300, 70, 70, '#6b5a2a', 4) + crate(x0 + 330, y0 + 250, 60, 56, '#7a6838', -6) + crate(x0 + 40, y0 + 330, 64, 64, '#6b5a2a', 10, '小心');
    s += P(`M${X(x0 + 60)} ${Y(y0 + 60)}l130 -14 26 110-136 20z`, '#2a4256') + P(`M${X(x0 + 60)} ${Y(y0 + 60)}l130 -14 26 110-136 20z`, u('foldH')) + P(`M${X(x0 + 70)} ${Y(y0 + 90)}l130 -14M${X(x0 + 76)} ${Y(y0 + 120)}l130 -14M${X(x0 + 120)} ${Y(y0 + 50)}l10 116`, 'none', 'stroke="#fff" stroke-opacity=".08" stroke-width="3"');
    s += [0, 1, 2].map((k) => C(X(x0 + 200 + k * 34) + 4, Y(y0 + 380) + 5, 15, '#000', 'opacity=".45"') + C(X(x0 + 200 + k * 34), Y(y0 + 380), 15, ['#8a96a8', '#5a6a7a', '#8a96a8'][k]) + C(X(x0 + 200 + k * 34), Y(y0 + 380), 11, ['#ff5fae', '#e8e2d0', '#3de8d8'][k], 'opacity=".7"')).join('');
    s += P(`M${X(x0 + 360)} ${Y(y0 + 40)}l-30 200M${X(x0 + 388)} ${Y(y0 + 44)}l-30 200`, 'none', 'stroke="#8a7a5a" stroke-width="6"') + P(Array.from({ length: 7 }, (_, i) => `M${n(X(x0 + 358 - i * 4.3))} ${n(Y(y0 + 60 + i * 26))}h28`).join(''), 'none', 'stroke="#8a7a5a" stroke-width="5"');
    s += C(X(x0 + 120), Y(y0 + 230), 22, '#000', 'opacity=".45"') + C(X(x0 + 116), Y(y0 + 226), 22, '#4a5a6a') + C(X(x0 + 116), Y(y0 + 226), 17, '#1a2a3a') + C(X(x0 + 116), Y(y0 + 226), 12, '#9fb3d6', 'opacity=".25"');
    s += R(X(x0), Y(y0), M, M, '#000', 'opacity=".28"');
    s += C(X(x0 + 300), Y(y0 + 140), 200, u('cool'), 'style="mix-blend-mode:screen"') + C(X(x0 + 300), Y(y0 + 140), 6, '#e8f0f2');
    s += R(X(x0 + 24), Y(y0 + 24), M - mt / 2 - t - 48, M - mt / 2 - t - 48, 'none', 'stroke="#3de8d8" stroke-opacity=".75" stroke-width="3" stroke-dasharray="16 10"');
    s += C(X(x0 + 220), Y(y0 + 200), 40, '#0b1214', 'opacity=".65"') + C(X(x0 + 220), Y(y0 + 200), 40, 'none', 'stroke="#3de8d8" stroke-width="3"') + P(`M${X(x0 + 220)} ${Y(y0 + 180)}v40M${X(x0 + 200)} ${Y(y0 + 200)}h40`, 'none', 'stroke="#3de8d8" stroke-width="4"');
  }
  }
  // the lamps over the dorms
  s += lamp(M / 2, 230, 280, '#2f5a4a') + lamp(M + M / 2, 230, 280, '#5a2a2a');
  // ambient occlusion along every wall
  const aoBox = (x, y, w, h) => R(X(x), Y(y), w, 40, u('aoTop'), 'opacity=".8"') + R(X(x), Y(y + h - 40), w, 40, u('aoBot'), 'opacity=".8"') + R(X(x), Y(y), 40, h, u('aoL'), 'opacity=".8"') + R(X(x + w - 40), Y(y), 40, h, u('aoR'), 'opacity=".8"');
  s += aoBox(t, t, M - mt / 2 - t, M - mt / 2 - t) + aoBox(M + mt / 2, t, M - mt / 2 - t, M - mt / 2 - t) + aoBox(t, M + mt / 2, M - mt / 2 - t, M - mt / 2 - t) + aoBox(M + mt / 2, M + mt / 2, M - mt / 2 - t, M - mt / 2 - t);
  s += `</g>`;
  // the walls, from above: a lit top edge, a dark side; doorways as gaps; windows in the north wall
  const wall = (x, y, w, h) => R(X(x), Y(y), w, h, '#2b3240') + R(X(x), Y(y), w, h, u('conc'), 'opacity=".35"') + P(`M${X(x) + 1} ${Y(y + h)}V${Y(y) + 1}H${X(x + w)}`, 'none', 'stroke="#9aa8c0" stroke-opacity=".45" stroke-width="2"') + P(`M${X(x + w) - 1} ${Y(y)}V${Y(y + h) - 1}H${X(x)}`, 'none', 'stroke="#05060a" stroke-opacity=".8" stroke-width="2.5"');
  const H2 = M - mt / 2;
  s += wall(0, 0, S, t) + wall(0, S - t, 380, t) + wall(560, S - t, 400, t) + wall(0, 0, t, S) + wall(S - t, 0, t, S);
  s += wall(H2, t, mt, 300) + wall(H2, 420, mt, 120) + wall(H2, 660, mt, S - t - 660);
  s += wall(t, H2, 150, mt) + wall(290, H2, H2 - 290 + mt, mt) + wall(M + mt / 2, H2, 150, mt) + wall(M + 290, H2, H2 - 290 - t + mt / 2, mt);
  // the front door: a warm strip of the landing's light
  s += R(X(380), Y(S - t), 180, t, '#11151b') + R(X(380), Y(S - 6), 180, 6, '#f2d541', 'opacity=".8"') + R(X(380), Y(S - 30), 180, 30, '#f2d541', `opacity=".25" filter="url(#${id}-glow)"`);
  // windows: the glass lit by the signs outside
  s += [[M / 2 - 70, '#ff8fc6', '#ff5fae'], [M + M / 2 - 70, '#8ff4ea', '#3de8d8']].map(([x, c1, c2]) => R(X(x), Y(6), 140, 14, c1, 'opacity=".9"') + R(X(x), Y(6), 140, 14, c2, `filter="url(#${id}-glow)"`) + P(`M${X(x + 70)} ${Y(6)}v14`, 'none', 'stroke="#1d232c" stroke-width="4"')).join('');
  s += finish(id, W, H);
  spots.door = [X(470), Y(S - t - 18)]; spots.rug1 = [X(M / 2), Y(300)]; spots.rug2 = [X(M + M / 2), Y(300)]; spots.window1 = [X(M / 2), Y(t + 40)]; spots.window2 = [X(M + M / 2), Y(t + 40)];
  return { w: W, h: H, svg: s, tags, spots, free: { x: (X(M + mt / 2 + 220) / W) * 100, y: (Y(M + mt / 2 + 266) / H) * 100 } };
}

// ------------------------------------------------------------------------------------------------------------------------------
// A2 · the cutaway: the same floor seen from the front and above (tops squashed by K, fronts standing), the back wall whole
// ------------------------------------------------------------------------------------------------------------------------------

export function cutawayHifi(id = 'rh2') {
  const u = U(id);
  const rng = seeded(2209);
  const S = 960, K = 0.7, LX = 60, WALL = 220, Y0 = 40 + WALL, t = 26, M = S / 2, mt = 22, CUT = 64;
  const W = S + 2 * LX, H = Y0 + S * K + 70;
  const X = (v) => LX + v, Y = (v) => Y0 + v * K; // a point on the floor
  const H2 = M - mt / 2;
  let s = defs(id, `
    <pattern id="${id}-paperW" width="34" height="34" patternUnits="userSpaceOnUse"><rect width="34" height="34" fill="#24323a"/><rect width="17" height="34" fill="#28363f"/><path d="M8.5 9l3 4-3 4-3-4zM25.5 26l3 4-3 4-3-4z" fill="#33454f"/></pattern>
    <pattern id="${id}-conc" width="60" height="60" patternUnits="userSpaceOnUse"><rect width="60" height="60" fill="#25282f"/><path d="M6 14l9 5M33 44l10-4M44 10l4 7M14 50l3-6" stroke="#2f333c" stroke-width="1.2"/></pattern>
    <pattern id="${id}-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#4a5466"/><path d="M0 0v8" stroke="#3a4352" stroke-width="3"/></pattern>
    <linearGradient id="${id}-wallshade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></linearGradient>
    <clipPath id="${id}-floor"><rect x="${X(t)}" y="${Y(t)}" width="${S - 2 * t}" height="${(S - 2 * t) * K}"/></clipPath>`);
  s += R(0, 0, W, H, '#0a0c11') + R(0, 0, W, H, '#000', `filter="url(#${id}-grime)" opacity=".4"`);
  s += R(X(14), Y(10), S, S * K, '#000', `opacity=".7" filter="url(#${id}-glow)"`);

  // ---- the back wall, standing: wallpaper, a dado, two windows onto the city, a poster, a calendar, a clock, a shelf with a TV
  const wt = Y0 - WALL;
  s += R(X(0), wt - 14, S, 14, '#4a5466') + R(X(0), wt - 14, S, 14, u('hatch'), 'opacity=".6"') + R(X(0), wt - 14, S, 2, '#9aa8c0', 'opacity=".6"');
  s += R(X(0), wt, S, WALL, u('paperW')) + R(X(0), wt, S, WALL, '#000', `filter="url(#${id}-grime)" opacity=".45"`) + R(X(0), wt, S, WALL, u('wallshade'));
  s += R(X(0), Y0 - 70, S, 70, '#2a221c') + R(X(0), Y0 - 72, S, 5, '#5a4632') + P(Array.from({ length: 12 }, (_, i) => `M${X(40 + i * 80)} ${Y0 - 66}v66`).join(''), 'none', 'stroke="#1c1611" stroke-width="2"');
  const win = (x, word, neon, spill) => {
    const w = 170, h = 110, y = wt + 30;
    let r = R(X(x) - 8, y - 8, w + 16, h + 20, '#000', `opacity=".5" filter="${u('soft')}"`);
    r += `<svg x="${X(x)}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" overflow="hidden">${R(0, 0, w, h, u('skyN'))}${towers(seeded(x), -10, w + 10, h + 10, h * 0.4, h * 0.95, '#0d0f1c', { lit: 0.3, cw: 3, ch: 4, gx: 3, gy: 4, colors: ['#f2d58a', '#9fd8ff', '#ff8fc6'], dim: '#121527' })}${R(w * 0.48, h * 0.14, w * 0.42, h * 0.26, '#120a14', 'rx="3"')}${T(w * 0.52, h * 0.34, word, h * 0.2, neon)}${T(w * 0.52, h * 0.34, word, h * 0.2, neon, `filter="${u('glowS')}"`)}${R(0, 0, w, h, u('rain'))}${R(0, 0, w, h, u('glass'))}</svg>`;
    r += P(`M${X(x)} ${y}h${w}v${h}h-${w}zM${X(x + w / 2)} ${y}v${h}M${X(x)} ${y + h * 0.45}h${w}`, 'none', 'stroke="#1d232c" stroke-width="7"') + R(X(x) - 12, y + h, w + 24, 9, '#4a5160') + R(X(x) - 12, y + h, w + 24, 2, '#8a96a8');
    r += R(X(x), y, w, h, neon, `opacity=".45" filter="${u('glow')}" style="mix-blend-mode:screen"`);
    r += P(`M${X(x)} ${Y0}h${w}l90 ${300 * K}h-${w + 180}z`, u(spill), 'style="mix-blend-mode:screen"');
    return r;
  };
  s += win(M / 2 - 85, '夜市', '#ff5fae', 'spillP') + win(M + M / 2 - 85, '藥房', '#3de8d8', 'spillC');
  s += R(X(40), wt + 34, 62, 88, '#121018') + R(X(44), wt + 38, 54, 56, '#7a2038') + C(X(71), wt + 64, 16, '#f2a541', 'opacity=".9"') + P(`M${X(46)} ${wt + 90}l14 -16 10 9 14 -18 14 25z`, '#1a0f18') + T(X(48), wt + 112, '霓虹', 13, '#f2d541');
  s += R(X(H2 - 80), wt + 40, 52, 62, '#e8e2d0') + R(X(H2 - 80), wt + 40, 52, 15, '#c9302a') + T(X(H2 - 73), wt + 52, '十二月', 9, '#fff') + P(Array.from({ length: 4 }, (_, i) => `M${X(H2 - 76)} ${wt + 64 + i * 9}h44`).join(''), 'none', 'stroke="#9a948a"');
  s += R(X(M + 40), wt + 96, 120, 8, '#5a4632') + R(X(M + 50), wt + 56, 50, 40, '#20262e', 'rx="4"') + R(X(M + 55), wt + 61, 40, 28, '#3de8d8', 'opacity=".5"') + C(X(M + 75), wt + 76, 40, u('cyan'), 'style="mix-blend-mode:screen"') + C(X(M + 128), wt + 84, 9, '#f2efe6') + C(X(M + 128), wt + 72, 7, '#f2efe6') + C(X(M + 128), wt + 86, 2.5, '#c9302a');
  s += C(X(S - 90), wt + 70, 18, '#e8e2d0') + C(X(S - 90), wt + 70, 18, 'none', 'stroke="#0b0d11" stroke-width="3"') + P(`M${X(S - 90)} ${wt + 70}v-11M${X(S - 90)} ${wt + 70}h8`, 'none', 'stroke="#0b0d11" stroke-width="2"');
  // a washing line across Dorm 2's wall
  s += P(`M${X(M + 200)} ${wt + 20}Q${X(M + 340)} ${wt + 40} ${X(S - 30)} ${wt + 20}`, 'none', 'stroke="#9aa6b2" stroke-width="1.2"') + [[M + 230, '#c94a5a'], [M + 280, '#e8e2d0'], [M + 420, '#f2d541']].map(([x, c]) => P(`M${X(x) - 14} ${wt + 26}h28l7 10-7 3v26h-28v-26l-7 -3z`, c) + P(`M${X(x) - 14} ${wt + 26}h28l7 10-7 3v26h-28v-26l-7 -3z`, u('foldH'))).join('');

  // ---- the floor: boards (concrete in the free quarter), rugs, spill, as the plan but squashed
  s += `<g clip-path="url(#${id}-floor)"><g transform="translate(${LX} ${Y0}) scale(1 ${K})">`;
  { let fl = '';
    for (let y = 0; y < S; y += 24) { let x = -rng() * 120; while (x < S) { const len = 90 + rng() * 170, tone = rng(); fl += R(x, y, len - 2, 22, tone < 0.33 ? '#33281f' : tone < 0.66 ? '#2d231b' : '#3a2d22'); x += len; } }
    s += R(0, 0, S, S, '#140f0c') + fl + R(0, 0, S, S, '#000', `filter="url(#${id}-grime)" opacity=".35"`) + R(M, M, M, M, u('conc')) + R(M, M, M, M, '#000', `filter="url(#${id}-grime)" opacity=".6"`);
    s += Array.from({ length: 60 }, () => C(M + rng() * M, M + rng() * M, 1 + rng() * 1.6, '#7a7466', 'opacity=".35"')).join('');
    s += R(M / 2 - 52, 150, 104, 250, '#5a2a32') + R(M / 2 - 52, 150, 104, 250, u('check'), 'opacity=".6"') + R(M + M / 2 - 52, 150, 104, 250, '#2a3a5a') + R(M + M / 2 - 52, 150, 104, 250, u('check'), 'opacity=".6"');
    s += P(`M${M + 60} ${M + 60}l130 -14 26 110-136 20z`, '#2a4256') + P(`M${M + 60} ${M + 60}l130 -14 26 110-136 20z`, u('foldH'));
    s += R(M + 24 + mt / 2, M + 24 + mt / 2, M - mt / 2 - t - 48, M - mt / 2 - t - 48, 'none', 'stroke="#3de8d8" stroke-opacity=".75" stroke-width="4" stroke-dasharray="16 10"');
    s += R(M, M, M, M, '#000', 'opacity=".3"');
  }
  s += `</g></g>`;

  // ---- things with height, drawn back to front
  const items = [];
  const add = (z, svg) => items.push({ z, svg });
  /** A box at (x, y) on the plan, w × d, h tall: its shadow, front face, top face; `top` and `front` may carry drawings. */
  const box = (x, y, w, d, h, topFill, frontFill, { top = '', front = '', z = y + d, shadow = true } = {}) => add(z,
    (shadow ? P(`M${X(x + 8)} ${Y(y + d) + 2}h${w + 8}l0 ${-d * K * 0.5}l-12 ${-8}z`, '#000', `opacity=".5" filter="${u('soft')}"`) : '')
    + `<g transform="translate(${LX} ${Y0 - h}) scale(1 ${K})">${R(x, y, w, d, topFill)}${top}</g>`
    + R(X(x), Y(y + d) - h, w, h, frontFill) + R(X(x), Y(y + d) - h, w, h, u('fold'), 'opacity=".7"') + front
    + P(`M${X(x)} ${Y(y + d) - h}h${w}`, 'none', 'stroke="#fff" stroke-opacity=".18" stroke-width="1.5"'));
  const tags = [];
  const cot = (x, y, headLeft, look, b, sleeve, i, opts) => {
    const len = 176, wid = 92, h = 26;
    const top = headLeft ? `<g transform="translate(${x} ${y})">${cotTop(u, len, wid, look, b, sleeve, opts)}</g>` : flipX(x + len / 2, `<g transform="translate(${x} ${y})">${cotTop(u, len, wid, look, b, sleeve, opts)}</g>`);
    const fy = Y(y + wid) - h;
    const front = R(X(x + 4), fy + 2, len - 8, 12, u('ticking')) + (look ? P(`M${X(x + (headLeft ? 54 : 6))} ${fy}h${len - 60}v14q${-(len - 60) / 4} 5 ${-(len - 60) / 2} 1t${-(len - 60) / 2} 1z`, b) + P(`M${X(x + (headLeft ? 54 : 6))} ${fy}h${len - 60}v14q${-(len - 60) / 4} 5 ${-(len - 60) / 2} 1t${-(len - 60) / 2} 1z`, u('fold')) : '') + R(X(x), fy + 16, len, 10, '#2a313b') + R(X(x), fy + 16, len, 2, '#7d8b9a') + R(X(x + 4), fy + 26, 6, 6, '#2a313b') + R(X(x + len - 10), fy + 26, 6, 6, '#2a313b');
    add(y + wid, P(`M${X(x + 10)} ${Y(y + wid) + 6}h${len + 6}l-10 ${-wid * K * 0.5}z`, '#000', `opacity=".5" filter="${u('soft')}"`) + `<g transform="translate(${LX} ${Y0 - h}) scale(1 ${K})">${top}</g>` + front);
    tags.push(i == null ? { x: (X(x + len / 2) / W) * 100, y: ((Y(y + wid) + 20) / H) * 100, free: true } : { x: (X(x + len / 2) / W) * 100, y: ((Y(y + wid) + 20) / H) * 100, i });
  };
  const locker = (x, y, c) => box(x, y, 54, 34, 50, '#5a6472', c, { front: P(`M${X(x + 27)} ${Y(y + 34) - 48}v46`, 'none', 'stroke="#0b0d11" stroke-width="1.5"') + P([0, 1, 2].map((k) => `M${X(x + 6)} ${Y(y + 34) - 42 + k * 5}h14M${X(x + 34)} ${Y(y + 34) - 42 + k * 5}h14`).join(''), 'none', 'stroke="#1d232c" stroke-width="1.2"') + R(X(x + 20), Y(y + 34) - 24, 4, 8, '#c9d2da') });
  // Dorm 1
  { const a = t + 4, b = H2 - 4;
    locker(a, 190, '#45515f'); locker(b - 54, 190, '#4b4a5e');
    cot(a + 4, 58, true, LOOKS[0], BLANKETS[0], SLEEVES[0], 0); cot(b - 180, 58, false, LOOKS[1], BLANKETS[1], SLEEVES[1], 1);
    cot(a + 4, 270, true, LOOKS[2], BLANKETS[2], SLEEVES[2], 2); cot(b - 180, 270, false, LOOKS[3], BLANKETS[3], SLEEVES[3], 3);
    box(M / 2 - 22, 300, 44, 30, 30, '#6a4a2a', '#4a3220', { top: R(M / 2 - 12, 306, 14, 14, '#e8e2d0') });
    add(250, E(X(200), Y(250), 10, 6, '#e9eef2') + E(X(220), Y(254), 10, 6, '#e9eef2') + P(`M${X(194)} ${Y(252)}h12M${X(214)} ${Y(256)}h12`, 'none', 'stroke="#ff3d5f" stroke-width="2"'));
    box(66, 300, 56, 30, 24, '#3b302a', '#2e2520');
  }
  // Dorm 2
  { const a = M + mt / 2 + 4, b = S - t - 4;
    locker(a, 190, '#3e5560'); locker(b - 54, 190, '#45515f');
    cot(a + 4, 58, true, LOOKS[4], BLANKETS[4], SLEEVES[4], 4); cot(b - 180, 58, false, LOOKS[5], BLANKETS[5], SLEEVES[5], 5);
    cot(a + 4, 270, true, LOOKS[6], BLANKETS[6], SLEEVES[6], 6, { awake: true }); cot(b - 180, 270, false, null, BLANKETS[7], null, null);
    // a fan on its stand
    add(400, R(X(M + 148), Y(400) - 70, 4, 70, '#2f3642') + E(X(M + 150), Y(400), 16, 6, '#2f3642') + C(X(M + 150), Y(400) - 84, 22, '#2f3642') + C(X(M + 150), Y(400) - 84, 22, 'none', 'stroke="#8a96a8" stroke-opacity=".6" stroke-width="2"') + [0, 120, 240].map((r) => E(X(M + 150), Y(400) - 95, 6, 11, '#8b9aab', `transform="rotate(${r} ${X(M + 150)} ${Y(400) - 84})"`)).join('') + C(X(M + 150), Y(400) - 84, 4, '#d8dde2'));
    box(M + 300, 300, 56, 30, 24, '#2a3a30', '#22302a');
  }
  // the Work board
  { const y0 = M + mt / 2, tx = 90, ty = y0 + 130, tw = 260, th = 160;
    const map = `<g transform="rotate(-3 ${tx + 100} ${ty + 80})">${R(tx + 16, ty + 14, 170, 130, '#d8d0b8')}${P(`M${tx + 16} ${ty + 86}q50 -20 90 6t80 -10`, 'none', 'stroke="#7aa0b8" stroke-width="7" opacity=".6"')}${P(`M${tx + 40} ${ty + 14}v130M${tx + 100} ${ty + 14}v130M${tx + 16} ${ty + 46}h170M${tx + 16} ${ty + 116}h170`, 'none', 'stroke="#9a947f" stroke-width="1"')}${P(`M${tx + 50} ${ty + 36}L${tx + 110} ${ty + 66}L${tx + 150} ${ty + 36}L${tx + 130} ${ty + 122}`, 'none', 'stroke="#ff3d5f" stroke-width="2.4"')}${[[50, 36], [110, 66], [150, 36], [130, 122]].map(([a, b]) => C(tx + a, ty + b, 5, '#ff3d5f')).join('')}</g>`;
    box(tx, ty, tw, th, 44, '#5a4630', '#3a2c1e', { top: map, front: R(X(tx + 10), Y(ty + th) - 44, 8, 44, '#2a1f16') + R(X(tx + tw - 18), Y(ty + th) - 44, 8, 44, '#2a1f16') });
    // the terminal on the table, standing up off it
    add(ty + 40, R(X(tx + 196), Y(ty + 40) - 44 - 50, 56, 44, '#0d1116', 'rx="3"') + R(X(tx + 200), Y(ty + 40) - 44 - 46, 48, 34, '#06201e') + P(`M${X(tx + 204)} ${Y(ty + 40) - 82}h28M${X(tx + 204)} ${Y(ty + 40) - 74}h38M${X(tx + 204)} ${Y(ty + 40) - 66}h22`, 'none', 'stroke="#5dff9b" stroke-width="2" opacity=".85"') + R(X(tx + 220), Y(ty + 40) - 50, 8, 8, '#1a1f26') + C(X(tx + 224), Y(ty + 40) - 70, 90, u('cyan'), 'style="mix-blend-mode:screen"'));
    for (const [a, b] of [[tx + 50, ty - 50], [tx + 160, ty - 50], [tx + 50, ty + th + 20], [tx + 160, ty + th + 20], [tx + tw + 20, ty + 60]]) box(a, b, 40, 34, 26, '#2f3642', '#20262e', { front: R(X(a + 4), Y(b + 34), 4, 16, '#14181e') + R(X(a + 32), Y(b + 34), 4, 16, '#14181e') });
    add(ty + th + 54, R(X(tx + 46), Y(ty + th + 20) - 60, 48, 34, '#3a2a22') + R(X(tx + 46), Y(ty + th + 20) - 60, 48, 34, u('foldH'))); // a jacket on a chair back
    box(H2 - 100, y0 + 30, 84, 56, 64, '#4a5160', '#3a4150', { front: P([32].map((d) => `M${X(H2 - 96)} ${Y(y0 + 86) - 64 + d}h76`).join(''), 'none', 'stroke="#14181e" stroke-width="2"') + [14, 46].map((d) => R(X(H2 - 68), Y(y0 + 86) - 64 + d, 20, 5, '#c9d2da')).join('') + R(X(H2 - 92), Y(y0 + 86) - 60, 18, 12, '#f2d541') + C(X(H2 - 34), Y(y0 + 86) - 40, 6, '#ff5fae') });
    box(H2 - 70, S - t - 70, 52, 40, 56, '#1a1f26', '#14181e', { front: [0, 1, 2, 3].map((k) => C(X(H2 - 60 + (k % 2) * 10), Y(S - t - 30) - 46 + k * 11, 2.2, k % 2 ? '#5dff9b' : '#3de8d8')).join('') });
    // the shrine by the door
    box(300, S - t - 60, 56, 40, 52, '#c9302a', '#7a1a18', { top: C(328, S - t - 40, 6, '#ff9a3d'), front: R(X(306), Y(S - t - 20) - 46, 44, 36, '#3a0a0a') + T(X(318), Y(S - t - 20) - 20, '福', 18, '#f2d541') + C(X(328), Y(S - t - 20) - 20, 80, u('red'), 'style="mix-blend-mode:screen"') + [310, 346].map((x) => R(X(x), Y(S - t - 60) - 52 * 1 - 14, 4, 14, '#ff3d3d') + C(X(x + 2), Y(S - t - 60) - 68, 3.5, '#ffb35a') + C(X(x + 2), Y(S - t - 60) - 68, 9, '#ff9a3d', `opacity=".6" filter="${u('glowS')}"`)).join('') });
  }
  // the free quarter: a pallet with crates, tins, a bucket under the drip, a ladder against the back of it
  { const x0 = M + mt / 2, y0 = M + mt / 2;
    const crate = (x, y, w, h, c, word = '') => box(x, y, w, w * 0.8, h, '#7a6838', c, { front: R(X(x), Y(y + w * 0.8) - h, w, h, 'none', 'stroke="#3a2f14" stroke-width="4"') + P(`M${X(x)} ${Y(y + w * 0.8) - h}l${w} ${h}M${X(x + w)} ${Y(y + w * 0.8) - h}l${-w} ${h}`, 'none', 'stroke="#3a2f14" stroke-width="3"') + (word ? T(X(x + 8), Y(y + w * 0.8) - h / 2, word, 13, '#2a2010') : '') });
    box(x0 + 250, y0 + 290, 160, 110, 14, '#5a4a2a', '#4a3d24');
    crate(x0 + 270, y0 + 300, 70, 66, '#6b5a2a'); crate(x0 + 340, y0 + 260, 56, 56, '#6b5a2a', '');
    crate(x0 + 40, y0 + 320, 70, 70, '#6b5a2a', '小心');
    for (const [k, c] of [[0, '#8a96a8'], [1, '#5a6a7a'], [2, '#8a96a8']]) box(x0 + 190 + k * 34, y0 + 370, 26, 22, 30, c, c, { top: C(x0 + 203 + k * 34, y0 + 381, 9, ['#ff5fae', '#e8e2d0', '#3de8d8'][k], 'opacity=".7"') });
    box(x0 + 100, y0 + 210, 40, 34, 34, '#1a2a3a', '#4a5a6a');
    add(y0 + 250, P(`M${X(x0 + 360)} ${Y(y0 + 40)}L${X(x0 + 330)} ${Y(y0 + 240)}M${X(x0 + 388)} ${Y(y0 + 44)}L${X(x0 + 358)} ${Y(y0 + 244)}`, 'none', 'stroke="#8a7a5a" stroke-width="6"') + P(Array.from({ length: 7 }, (_, i) => `M${n(X(x0 + 358 - i * 4.3))} ${n(Y(y0 + 60 + i * 26))}h28`).join(''), 'none', 'stroke="#8a7a5a" stroke-width="5"'));
  }
  // the walls, cut low: the outer side walls, the inner walls with their doorways; the cork board on the Work board's wall
  const wallBox = (x, y, w, d, extraFront = '') => box(x, y, w, d, CUT, u('hatch'), '#232a36', { front: R(X(x), Y(y + d) - CUT, w, CUT, u('wallshade'), 'opacity=".5"') + extraFront, shadow: false });
  wallBox(0, 0, t, S); wallBox(S - t, 0, t, S);
  wallBox(H2, t, mt, 300 - t); wallBox(H2, 420, mt, 120); wallBox(H2, 660, mt, S - t - 660);
  const cork = R(X(t + 30), Y(H2 + mt) - CUT + 6, 240, 52, u('cork')) + R(X(t + 30), Y(H2 + mt) - CUT + 6, 240, 52, 'none', 'stroke="#3a2814" stroke-width="4"') + [[40, 10, '#e8e2d0', -4], [80, 14, '#2a3038', 3], [130, 8, '#e8e2d0', 2], [180, 16, '#f2d541', -3], [60, 32, '#ff8fc6', 3], [150, 30, '#e8e2d0', -2], [210, 30, '#2a3038', 4]].map(([a, b2, c, r]) => R(X(t + a), Y(H2 + mt) - CUT + b2, 22, 16, c, `transform="rotate(${r} ${X(t + a + 11)} ${Y(H2 + mt) - CUT + b2 + 8})"`)).join('') + P(`M${X(t + 50)} ${Y(H2 + mt) - CUT + 16}L${X(t + 92)} ${Y(H2 + mt) - CUT + 22}L${X(t + 140)} ${Y(H2 + mt) - CUT + 14}L${X(t + 190)} ${Y(H2 + mt) - CUT + 24}L${X(t + 160)} ${Y(H2 + mt) - CUT + 38}L${X(t + 70)} ${Y(H2 + mt) - CUT + 40}`, 'none', 'stroke="#ff3d5f" stroke-width="1.6"');
  wallBox(t, H2, 150, mt); wallBox(290, H2, H2 - 290 + mt, mt);
  add(H2 + mt + 0.1, cork);
  wallBox(M + mt / 2, H2, 150, mt); wallBox(M + 290, H2, H2 - 290 - t + mt / 2, mt);
  items.sort((a, b) => a.z - b.z);
  s += items.map((i) => i.svg).join('');
  // the front wall, cut to a stub, its doorway lit by the landing
  s += R(X(0), Y(S) - 30, 380, 30, '#1b2029') + R(X(560), Y(S) - 30, 400, 30, '#1b2029') + R(X(0), Y(S - t) - 30, 380, t * K, u('hatch')) + R(X(560), Y(S - t) - 30, 400, t * K, u('hatch')) + R(X(380), Y(S) - 4, 180, 4, '#f2d541', 'opacity=".8"') + R(X(380), Y(S) - 30, 180, 30, '#f2d541', `opacity=".22" filter="${u('glow')}"`);
  // light: pools under the lamps, cords from the dark above, shades, hot bulbs; Joss's lantern over the Work board; the bare bulb
  const lamp = (x, y, shade, r = 300) => E(X(x), Y(y), r, r * K, u('warm'), 'style="mix-blend-mode:screen"') + P(`M${X(x)} ${Y(y) - 250}V${Y(y) - 210}`, 'none', 'stroke="#0b0d11" stroke-width="2"') + P(`M${X(x) - 24} ${Y(y) - 190}h48l-11 -20h-26z`, shade) + P(`M${X(x) - 24} ${Y(y) - 190}h48`, 'none', 'stroke="#fff" stroke-opacity=".3" stroke-width="2"') + C(X(x), Y(y) - 188, 7, '#fff4d6') + C(X(x), Y(y) - 188, 46, u('warmHot'), 'style="mix-blend-mode:screen"') + P(`M${X(x) - 22} ${Y(y) - 190}h44l${r * 0.5} ${190}h-${r + 44}z`, u('cone'), 'style="mix-blend-mode:screen" opacity=".55"');
  s += lamp(M / 2, 240, '#2f5a4a') + lamp(M + M / 2, 240, '#5a2a2a') + E(X(220), Y(M + 210), 280, 280 * K, u('warm'), 'style="mix-blend-mode:screen" opacity=".8"');
  const jx = 410, jy = M + 200;
  s += P(`M${X(jx)} ${Y(jy) - 170}V${Y(jy) - 130}`, 'none', 'stroke="#1a1d24" stroke-width="2"') + R(X(jx) - 12, Y(jy) - 132, 24, 6, '#c9a46a') + E(X(jx), Y(jy) - 96, 26, 32, '#c9302a') + E(X(jx), Y(jy) - 96, 26, 32, u('foldH')) + P(`M${X(jx) - 18} ${Y(jy) - 118}q-8 22 0 44M${X(jx)} ${Y(jy) - 128}v64M${X(jx) + 18} ${Y(jy) - 118}q8 22 0 44`, 'none', 'stroke="#7a1a18" stroke-width="1.5"') + R(X(jx) - 12, Y(jy) - 66, 24, 6, '#c9a46a') + P(`M${X(jx) - 6} ${Y(jy) - 60}v14M${X(jx)} ${Y(jy) - 60}v18M${X(jx) + 6} ${Y(jy) - 60}v14`, 'none', 'stroke="#f2d541" stroke-width="1.5"') + C(X(jx), Y(jy) - 96, 130, u('warm'), 'style="mix-blend-mode:screen"') + E(X(jx), Y(jy) - 96, 16, 20, '#ffd38a', `opacity=".5" filter="${u('glowS')}"`);
  const bx = M + 320, by = M + 150;
  s += P(`M${X(bx)} ${Y(by) - 150}V${Y(by) - 110}`, 'none', 'stroke="#0b0d11" stroke-width="2"') + R(X(bx) - 4, Y(by) - 112, 8, 8, '#4a5160') + C(X(bx), Y(by) - 100, 7, '#e8f0f2') + E(X(bx), Y(by), 220, 220 * K, u('cool'), 'style="mix-blend-mode:screen"') + C(X(bx), Y(by) - 100, 30, u('cool'), 'style="mix-blend-mode:screen"');
  // to build
  const fx = M + mt / 2 + 220, fy = M + mt / 2 + 190;
  s += E(X(fx), Y(fy), 40, 40 * K, '#0b1214', 'opacity=".7"') + E(X(fx), Y(fy), 40, 40 * K, 'none', 'stroke="#3de8d8" stroke-width="3"') + P(`M${X(fx)} ${Y(fy) - 16}v32M${X(fx) - 20} ${Y(fy)}h40`, 'none', 'stroke="#3de8d8" stroke-width="4"');
  s += finish(id, W, H);
  return { w: W, h: H, svg: s, tags, free: { x: (X(fx) / W) * 100, y: ((Y(fy) + 46) / H) * 100 } };
}

// ------------------------------------------------------------------------------------------------------------------------------
// The side view with people in it (owner: "What about the sideview?"): three storeys (the Work board and the Clinic on the ground,
// the Dorms above, the Canteen and the Den on top), a steel fire escape up the outside as the way between floors, a rooftop nest.
// The beds are made and empty: the people are drawn over it (life.mjs).
// ------------------------------------------------------------------------------------------------------------------------------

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
  s += R(sx + 40, F - 82, 50, 26, '#c9a46a', 'rx="8"') + R(sx + 190, F - 84, 50, 28, '#3a6a8a', 'rx="8"') + P(`M${sx + 110} ${F - 102}h80l6 40h-92z`, '#2f6a50', 'opacity=".9"');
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

/** Steps in a flight of the fire escape (2026-12-10): the art draws them, a climbing figure lands on each. */
export const STAIR_TREADS = 10;
export function sectionLife(id = 'rl', o = {}) {
  const u = U(id);
  const rng = seeded(20261210);
  const W = 1560, H = 1420;
  const L = 110, Rr = 1390, MID = 750, WT = 14, RH = 340, SLAB = 28;
  const ROOF = 236, TOP = ROOF + 34; // the roof's surface; the top storey's ceiling
  const storeys = [0, 1, 2].map((k) => { const y = TOP + k * (RH + SLAB); return { y, F: y + RH - 12, floor: y + RH }; }); // 2F, 1F, GF
  const GROUND = storeys[2].floor + 22;
  const left = (k) => [L + WT, storeys[k].y, MID - 6 - (L + WT), RH];
  const right = (k) => [MID + 6, storeys[k].y, Rr - WT - (MID + 6), RH];
  let s = defs(id, sectionPatterns(id) + tierPatterns(id) + [0, 1, 2].map((k) => `<clipPath id="${id}-cL${k}"><rect x="${left(k)[0]}" y="${left(k)[1]}" width="${left(k)[2]}" height="${RH}"/></clipPath><clipPath id="${id}-cR${k}"><rect x="${right(k)[0]}" y="${right(k)[1]}" width="${right(k)[2]}" height="${RH}"/></clipPath>`).join(''));
  const K3 = kit3(id, u);
  // ---- the night
  s += R(0, 0, W, H, u('skyN'));
  s += E(300, 700, 560, 200, '#ff6a9a', `opacity=".16" filter="url(#${id}-glow)"`) + E(1250, 760, 560, 200, '#3de8d8', `opacity=".1" filter="url(#${id}-glow)"`);
  s += towers(rng, -20, W + 20, 800, 340, 700, '#0e1020', { lit: 0.18, cw: 3, ch: 4, gx: 3, gy: 4, colors: ['#8a7a9a', '#c9a46a'], dim: '#121527' });
  s += R(0, 380, W, 700, '#2a1a3a', 'opacity=".25"');
  s += towers(rng, -40, W + 40, 900, 280, 600, '#0b0c18', { lit: 0.26, cw: 4, ch: 5, gx: 3, gy: 5, colors: ['#f2d58a', '#9fd8ff'], dim: '#10121f' });
  s += R(0, 0, 70, H, '#0a0b12') + windowGrid(rng, 4, 120, 60, 1200, { cw: 10, ch: 12, gx: 8, gy: 16, lit: 0.22, dim: '#0e1019' });
  s += P(`M0 120Q380 220 760 110M740 112Q1100 210 1560 90`, 'none', 'stroke="#05060a" stroke-width="2"');
  // ---- the roof: parapet, the tank, the aerial, lanterns, and the rooftop nest (sandbags, a tarp)
  s += R(L - 26, ROOF - 6, Rr - L + 52, TOP - ROOF + 6, u('conc')) + R(L - 26, ROOF - 6, Rr - L + 52, 4, '#5a6478') + R(L - 26, ROOF - 30, Rr - L + 52, 6, '#3a4150') + R(L - 26, ROOF - 28, 10, 24, '#2a2f38') + R(Rr + 16, ROOF - 28, 10, 24, '#2a2f38');
  s += R(220, ROOF - 120, 6, 100, '#262c36') + R(300, ROOF - 120, 6, 100, '#262c36') + R(206, ROOF - 182, 114, 66, '#3a4a5a', 'rx="6"') + R(206, ROOF - 182, 114, 66, u('foldH'), 'rx="6"') + R(206, ROOF - 182, 114, 6, '#6a7a8a', 'rx="3"') + T(232, ROOF - 140, '水', 24, '#1c242c', 'opacity=".8"');
  s += P(`M960 ${ROOF - 30}V${ROOF - 170}M940 ${ROOF - 150}h40M946 ${ROOF - 126}h28`, 'none', 'stroke="#2a303b" stroke-width="3"') + C(960, ROOF - 172, 3, '#ff3d5f') + C(960, ROOF - 172, 10, '#ff3d5f', `opacity=".5" filter="url(#${id}-glowS)"`);
  s += P(`M420 ${ROOF - 54}Q600 ${ROOF - 20} 820 ${ROOF - 58}`, 'none', 'stroke="#1a1d24" stroke-width="1.5"');
  for (let k = 0; k < 8; k++) { const t = (k + 0.5) / 8, xx = 420 + t * 400, yy = ROOF - 54 + 2 * t * (1 - t) * 60; const c = ['#ff3d5f', '#f2d541', '#ff9a3d'][k % 3]; s += E(xx, yy + 9, 6, 8, c) + E(xx, yy + 9, 14, 16, c, `opacity=".5" filter="url(#${id}-glowS)"`); }
  const nx = 1150;
  s += P(`M${nx} ${ROOF - 30}h170`, 'none', 'stroke="#5a6478" stroke-width="2"') + Array.from({ length: 7 }, (_, k) => E(nx + 12 + k * 24, ROOF - 14, 14, 9, '#7a6a48') + E(nx + 12 + k * 24, ROOF - 16, 12, 4, '#9a8a62', 'opacity=".6"')).join('') + Array.from({ length: 6 }, (_, k) => E(nx + 24 + k * 24, ROOF - 30, 14, 9, '#6a5a3c') + E(nx + 24 + k * 24, ROOF - 32, 12, 4, '#8a7a52', 'opacity=".6"')).join('') + P(`M${nx + 10} ${ROOF - 40}l70 -46 80 40`, 'none', 'stroke="#3a4150" stroke-width="3"') + P(`M${nx + 10} ${ROOF - 40}l70 -46 80 40z`, '#2a4256', 'opacity=".7"');
  // ---- the shell
  s += R(L - 26, TOP, Rr - L + 52, GROUND - TOP + 10, '#14161c');
  // ---- the rooms
  const room = (k, side, svg) => `<g clip-path="url(#${id}-c${side}${k})">${svg}</g>`;
  s += room(0, 'L', drawCanteen3(id, u, K3, left(0))) + room(0, 'R', drawDen3(id, u, K3, right(0)));
  s += room(1, 'L', o.d1Tier > 1 ? drawDormTier(id, u, K3, left(1), o.d1Tier) : drawDorm1(id, u, K3, left(1), { made: true })) + room(1, 'R', o.d2Tier > 1 ? drawDormTier(id, u, K3, right(1), o.d2Tier) : drawDorm2(id, u, K3, right(1), { made: true }));
  s += room(2, 'L', drawWork(id, u, K3, left(2))) + room(2, 'R', drawClinic3(id, u, K3, right(2)));
  // ---- the cut: slabs, walls, the doorways through the middle wall, doors out onto the fire escape
  const cut = (x, y, w, hh) => R(x, y, w, hh, u('cut')) + R(x, y, w, 2, '#8a96a8', 'opacity=".5"') + R(x, y, 2, hh, '#8a96a8', 'opacity=".35"');
  s += cut(L, TOP - 34, Rr - L, 34);
  storeys.forEach((st, k) => { s += cut(L, st.floor, Rr - L, k === 2 ? 22 : SLAB); });
  s += cut(L, TOP - 34, WT, GROUND - TOP + 34) + cut(Rr - WT, TOP - 34, WT, GROUND - TOP + 34) + cut(MID - 6, TOP, 12, GROUND - TOP - 22);
  storeys.forEach((st) => {
    s += R(MID - 6, st.F - 150, 12, 150, '#0d1014') + R(Rr - WT, st.F - 150, WT, 150, '#120f0a') + R(Rr - WT, st.F - 150, WT, 150, '#ffd38a', `opacity=".25" filter="url(#${id}-glowS)"`);
  });
  s += R(L, storeys[2].F - 150, WT, 150, '#120f0a') + R(L - 4, storeys[2].F - 150, WT + 8, 150, '#f2d541', `opacity=".22" filter="url(#${id}-glowS)"`); // the front door, onto the street
  // ---- the street, wet
  s += R(0, GROUND, W, H - GROUND, '#0b0d12') + R(0, GROUND + 18, W, 2, '#3a4252') + [[300, '#ffd38a'], [560, '#ff5fae'], [1100, '#3de8d8'], [1250, '#ffd38a']].map(([xx, c]) => R(xx - 6, GROUND + 24, 12, 50, c, `opacity=".3" filter="url(#${id}-glowS)"`)).join('');
  // ---- the fire escape: a landing at each floor and at the roof, two flights a storey, a rail
  const FX0 = Rr + 8, FX1 = Rr + 140;
  const levels = [ROOF, ...storeys.map((st) => st.floor), GROUND];
  const steel = '#5a6478';
  let fe = '';
  levels.forEach((ly, k) => {
    if (k === levels.length - 1) return;
    fe += R(FX0, ly - 4, FX1 - FX0, 6, steel) + R(FX0, ly - 4, FX1 - FX0, 1.5, '#9aa8c0') + P(`M${FX0} ${ly - 40}H${FX1}V${ly}`, 'none', `stroke="${steel}" stroke-width="2.5"`) + P(Array.from({ length: 8 }, (_, i) => `M${FX0 + 8 + i * 17} ${ly - 40}v36`).join(''), 'none', `stroke="${steel}" stroke-width="1.2"`);
    const ny = levels[k + 1]; const mid = (ly + ny) / 2;
    // up from this landing's right end to a half landing on the left, then up again to its right end
    // (2026-12-10) a flight is STAIR_TREADS steps between the half landing and a landing, each tread a steel plate with a lit
    // nosing, under it a sawtooth stringer; the treads sit exactly where a climbing figure's feet land (figures.mjs walk)
    const flight = (ax, ay, bx, by) => {
      const pts = Array.from({ length: STAIR_TREADS + 1 }, (_, j) => [ax + (bx - ax) * j / STAIR_TREADS, ay + (by - ay) * j / STAIR_TREADS]);
      const dir = Math.sign(bx - ax);
      let f = P(`M${n(ax)} ${n(ay + 10)}L${n(bx)} ${n(by + 10)}`, 'none', `stroke="#3a4150" stroke-width="5"`);
      f += P(pts.slice(0, -1).map(([x, y], j) => `M${n(x)} ${n(y)}H${n(x + dir * 9)}V${n(pts[j + 1][1])}`).join(''), 'none', `stroke="${steel}" stroke-width="2"`);
      pts.slice(1, -1).forEach(([x, y]) => { f += R(n(x - 9), n(y), 18, 3.4, steel) + R(n(x - 9), n(y), 18, 1.2, '#9aa8c0'); });
      // a handrail along the flight, on two posts
      f += P(`M${n(ax)} ${n(ay - 46)}L${n(bx)} ${n(by - 46)}M${n(ax + (bx - ax) * 0.1)} ${n(ay + (by - ay) * 0.1)}v-46M${n(ax + (bx - ax) * 0.9)} ${n(ay + (by - ay) * 0.9)}v-46`, 'none', `stroke="${steel}" stroke-width="2.4"`) + P(`M${n(ax)} ${n(ay - 47)}L${n(bx)} ${n(by - 47)}`, 'none', `stroke="#9aa8c0" stroke-width=".9"`);
      return f;
    };
    fe += R(FX0, mid - 3, 40, 5, steel) + flight(FX0 + 20, mid - 2, FX1 - 14, ny - 4) + flight(FX0 + 20, mid - 2, FX1 - 14, ly - 4);
  });
  fe += R(FX0 - 2, ROOF - 44, 4, GROUND - ROOF + 44, '#3a4150') + R(FX1 - 2, ROOF - 44, 4, GROUND - ROOF + 44, '#3a4150');
  s += fe;
  // a vertical sign on the left of the block, AC boxes
  s += R(L - 80, 360, 42, 320, '#1a0f18', 'rx="3"') + R(L - 80, 360, 42, 320, 'none', 'rx="3" stroke="#ff5fae" stroke-width="3"') + ['旅', '館', '冷', '氣'].map((c, i) => T(L - 74, 420 + i * 72, c, 30, '#ffd0e6')).join('') + R(L - 90, 350, 62, 340, '#ff5fae', `opacity=".35" filter="url(#${id}-glow)"`);
  s += R(0, 0, W, H, u('rain'), 'opacity=".7"');
  s += finish(id, W, H);
  // ---- where people can be: [x, y] in the picture (feet, or for someone lying the head)
  const sp = {};
  const [g, f1, f2] = [storeys[2], storeys[1], storeys[0]];
  const wb = left(2), cl = right(2), d2 = right(1), ca = left(0), dn = right(0);
  // standing: the feet; sitting: the hips over the seat (feet on the floor); lying: the middle of the face on the pillow
  const gb = d2[0] + 12, gDeck = f1.F - 202, cbx = cl[0] + 40, cDeck = g.F - 72;
  Object.assign(sp, {
    board: [wb[0] + 300, g.F], terminal: [wb[0] + 152, g.F - 26], frontDoor: [L + 30, g.F], outL: [44, g.F], gMid: [MID, g.F], gDoor: [Rr - 8, g.F],
    clinicBed: [cbx + 47, cDeck - 40], clinicChair: [cl[0] + 386, g.F], clinicIn: [cl[0] + 470, g.F],
    galeBed: [gb + 16 + 41, gDeck - 42], galeLadder: [gb + 246 - 36, f1.F], f1Door: [Rr - 8, f1.F],
    bench: [ca[0] + 200, f2.F], f2Mid: [MID, f2.F], denIn: [dn[0] + 300, f2.F], f2Door: [Rr - 8, f2.F],
    roofIn: [Rr - 40, ROOF - 6], nest: [nx + 90, ROOF - 6],
  });
  levels.forEach((ly, k) => { sp[`land${k}`] = [FX1 - 14, ly - 4]; sp[`landIn${k}`] = [FX0 + 14, ly - 4]; if (k < levels.length - 1) sp[`half${k}`] = [FX0 + 20, (ly + levels[k + 1]) / 2 - 2]; });
  const rect = (r) => ({ x: r[0] / W * 100, y: r[1] / H * 100, w: r[2] / W * 100, h: r[3] / H * 100 });
  return { w: W, h: H, svg: s, spots: sp, levels, rooms: { canteen: rect(ca), den: rect(dn), dorm1: rect(left(1)), dorm2: rect(d2), work: rect(wb), clinic: rect(cl) } };
}

// ------------------------------------------------------------------------------------------------------------------------------
// Room upgrades (owner: "Can the bedrooms be upgraded? ... something maybe like a cyberpunk pod"): one dorm at three tiers.
// Tier 1 the old steel bunks (drawDorm1); tier 2 capsules, plywood boxes fitted into the old room, a blind and a reading light
// each; tier 3 sleep pods, white moulded shells three high, frosted sliding doors, light strips, the room panelled and lit by LED.
// ------------------------------------------------------------------------------------------------------------------------------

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
export function drawDormTier(id, u, K3, rect, tier) {
  if (tier === 1) return drawDorm1(id, u, K3, rect, { made: true });
  const [x, y, w, h] = rect; const F = y + h - 12;
  let s = '';
  if (tier === 2) {
    s += K3.room(rect, u('paperA'));
    s += K3.windowB(x + w / 2 - 56, y + 60, 112, 104, '#ff5fae', '夜市', '#ff5fae');
    s += P(`M${x + w / 2 - 56} ${y + 172}h112l110 ${F - y - 172}h-332z`, u('spillP'), 'style="mix-blend-mode:screen" opacity=".7"');
    // a plinth of drawers under each stack, a step stool, a small table under the window with a kettle
    const len = 236, hgt = 118;
    for (const [sx, flip] of [[x + 14, false], [x + w - 14 - len, true]]) {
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
  // tier 3: the room stripped and panelled, LED strips, pods three high in two stacks, a lit ladder at each, a locker wall
  s += R(x, y, w, h, u('panel')) + R(x, y, w, h, u('gloss'));
  s += R(x, y, w, 22, '#10141d') + R(x, y + 22, w, 3, '#ff5fae') + R(x, y + 20, w, 8, '#ff5fae', `opacity=".5" filter="url(#${id}-glowS)"`);
  s += R(x, F - 2, w, 14, '#0e121a') + R(x, F - 2, w, 2, '#3de8d8') + R(x, F - 6, w, 8, '#3de8d8', `opacity=".45" filter="url(#${id}-glowS)"`) + R(x, F + 12, w, h - (F + 12 - y), '#0b0e15');
  s += P(Array.from({ length: 10 }, (_, i) => `M${x + i * (w / 9)} ${F}L${x + w / 2 + (i * (w / 9) - w / 2) * 1.2} ${y + h}`).join(''), 'none', 'stroke="#1a2030" stroke-width="1"');
  s += K3.windowB(x + w / 2 - 50, y + 56, 100, 84, '#3de8d8', '膠囊', '#3de8d8');
  s += P(`M${x + w / 2 - 50} ${y + 146}h100l90 ${F - y - 146}h-280z`, u('spillC'), 'style="mix-blend-mode:screen" opacity=".6"');
  // lockers under the window, numbered, a green light each
  s += Array.from({ length: 3 }, (_, k) => R(x + w / 2 - 51 + k * 34, F - 120, 32, 118, '#2a3142') + R(x + w / 2 - 51 + k * 34, F - 120, 32, 118, u('foldH'), 'opacity=".4"') + C(x + w / 2 - 35 + k * 34, F - 104, 2.5, '#5dff9b') + R(x + w / 2 - 41 + k * 34, F - 64, 12, 3, '#8a96a8')).join('');
  const len = 238, hgt = 88, gap = 6;
  const glows = [['#3de8d8', '#ff5fae'], ['#ff5fae', '#3de8d8'], ['#a98bff', '#f2d541']];
  for (const [sx, flip, side] of [[x + 12, false, 0], [x + w - 12 - len, true, 1]]) {
    for (let k = 0; k < 3; k++) {
      const py = F - 6 - (k + 1) * hgt - k * gap;
      s += R(sx + 30, py + hgt - 2, len - 60, gap + 4, '#3a4252');
      s += pod(id, u, sx, py, len, hgt, { glow: glows[k][side], screen: glows[(k + 1) % 3][side], door: [0.35, 0.6, 0.48][k] + side * 0.1, num: `${'AB'[side]}${k + 1}`, flip, lit: !(side === 1 && k === 2) });
    }
    const lx = flip ? sx - 26 : sx + len + 4;
    s += R(lx + 4, F - 3 * (hgt + gap) - 4, 3, 3 * (hgt + gap), '#3a4252') + R(lx + 17, F - 3 * (hgt + gap) - 4, 3, 3 * (hgt + gap), '#3a4252') + Array.from({ length: 8 }, (_, i) => R(lx + 4, F - 30 - i * 34, 16, 3, '#3de8d8') + R(lx + 2, F - 32 - i * 34, 20, 7, '#3de8d8', `opacity=".35" filter="url(#${id}-glowS)"`)).join('');
  }
  s += R(x, y + 24, w, 70, u('aoTop'), 'opacity=".6"') + R(x, y, 50, h, u('aoL'), 'opacity=".7"') + R(x + w - 50, y, 50, h, u('aoR'), 'opacity=".7"');
  s += E(x + w / 2, y + 30, 380, 60, u('pink'), 'style="mix-blend-mode:screen" opacity=".7"') + E(x + w / 2, F, 380, 70, u('cyan'), 'style="mix-blend-mode:screen" opacity=".7"');
  return s;
}

/** The three tiers side by side, each a room in its cut walls: for the comparison still. */
export function dormTiers(id = 'rt') {
  const u = U(id);
  const RW = 620, RH = 340, PAD = 30, GAP = 40;
  const W = PAD * 2 + RW * 3 + GAP * 2, H = RH + PAD * 2;
  const rects = [0, 1, 2].map((k) => [PAD + k * (RW + GAP), PAD, RW, RH]);
  let s = defs(id, sectionPatterns(id) + tierPatterns(id) + rects.map((r, k) => `<clipPath id="${id}-c${k}"><rect x="${r[0]}" y="${r[1]}" width="${RW}" height="${RH}"/></clipPath>`).join(''));
  const K3 = kit3(id, u);
  s += R(0, 0, W, H, '#0b0d12');
  rects.forEach((r, k) => {
    s += R(r[0] - 14, r[1] - 14, RW + 28, RH + 28, u('cut')) + `<g clip-path="url(#${id}-c${k})">${drawDormTier(id, u, K3, r, k + 1)}</g>`;
  });
  s += finish(id, W, H);
  return { w: W, h: H, svg: s, rects: rects.map(([x, y, w, h]) => ({ x: x / W * 100, y: y / H * 100, w: w / W * 100, h: h / H * 100 })) };
}

/** The drawing kit, for the compound art (compoundart.mjs). */
export const KIT = { n, R, P, C, E, T, seeded, defs, finish, U, windowGrid };
