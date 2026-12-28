// A hall's building from the side: the shell each district's hall wears (2026-12-27; drawn in the mockup docs/mockups/2026-12-27-tong-building):
// the sky, the roof, the outer walls, the cut through them, the rooms' wallpaper and panelling, the street and the sign. ui/sideart.js
// draws the building and its rooms, and hands each shell its brushes and measures as `k` (`k.part`: which building it is;
// `k.shut`: a raid's day, the shop shut).

/** The one building of a hall that stands over a shop, as data/sites.js says: the noodle shop, the market's stalls, the tack workshop. */
export const shopUnder = ({ district, part } = {}) => part === 'room' && !!SKINS[district]?.shop;
/** What this building's sign says: its own, by part. */
const said = (k, words) => words[k.part] ?? words.room;

const pat = (id, name, w, h, body, ex = '') => `<pattern id="${id}-${name}" width="${w}" height="${h}" patternUnits="userSpaceOnUse" ${ex}>${body}</pattern>`;
const r = (x, y, w, h, f, ex = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${ex}/>`;
const cutPat = (id, a, b) => pat(id, 'skcut', 10, 10, r(0, 0, 10, 10, a) + `<path d="M0 0v10" stroke="${b}" stroke-width="3"/>`, 'patternTransform="rotate(45)"');
const skyDef = (id, a, b, c) => `<linearGradient id="${id}-sksky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
const glow = (k, svg, o = 0.6, f = 'glow') => `<g opacity="${o}" filter="url(#${k.id}-${f})">${svg}</g>`;
/** A sky with two rows of towers behind the building. */
const sky = (k, { far, near, lit, glows, seed = 7, high = 1 }) => {
  const rng = k.seeded(seed); let s = k.R(0, 0, k.W, k.H, k.u('sksky'));
  for (const [x, y, c, o] of glows) s += glow(k, k.E(x, y, 460, 200, c), o);
  s += k.towers(rng, -20, k.W + 20, 620, 260 * high, 560 * high, far, { lit: 0.22, cw: 4, ch: 5, gx: 4, gy: 6, colors: lit, dim: near });
  s += k.R(0, 1150, k.W, Math.max(0, k.H - 1150), near); // taller than the towers: their dark goes on down
  return s + k.towers(rng, -40, k.W + 40, 800, 260 * high, 560 * high, near, { lit: 0.34, cw: 5, ch: 7, gx: 5, gy: 7, colors: lit, dim: far });
};
const parapet = (k, c, top) => k.R(k.L - 26, k.ROOF - 6, k.Rr - k.L + 52, k.TOP - k.ROOF + 6, c) + k.R(k.L - 26, k.ROOF - 6, k.Rr - k.L + 52, 5, top);
const tube = (k, d, c, w = 5) => glow(k, k.P(d, 'none', `stroke="${c}" stroke-width="${w * 2.4}"`), 0.8, 'glowS') + k.P(d, 'none', `stroke="${c}" stroke-width="${w}" stroke-linecap="round"`) + k.P(d, 'none', `stroke="#fff" stroke-opacity=".75" stroke-width="${w * 0.35}" stroke-linecap="round"`);
/** A tall sign down the left of the building. */
const tall = (k, chars, c, ink, y0 = 330) => { const h = chars.length * 84 + 30, y = Math.min(y0, k.GROUND - h - 14); return glow(k, k.R(8, y - 10, 92, h + 20, c), 0.45) + k.R(14, y, 76, h, '#150d16', 'rx="4"') + k.R(14, y, 76, h, 'none', `rx="4" stroke="${c}" stroke-width="5"`) + chars.map((t, i) => k.T(26, y + 72 + i * 84, t, 52, ink)).join(''); };
const lanterns = (k, x0, x1, y, dip, n, cs) => { let s = k.P(`M${x0} ${y}Q${(x0 + x1) / 2} ${y + dip * 2} ${x1} ${y}`, 'none', 'stroke="#141720" stroke-width="3"'); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, x = x0 + (x1 - x0) * t, yy = y + 4 * dip * t * (1 - t), c = cs[i % cs.length]; s += glow(k, k.E(x, yy + 14, 24, 26, c), 0.6, 'glowS') + k.E(x, yy + 14, 12, 14, c) + k.R(x - 5, yy, 10, 3, '#2a1a10'); } return s; };
const shopBase = (k, wall) => { const y = k.GROUND + 8; return k.R(k.L - 26, y, k.Rr - k.L + 52, 226, wall) + k.R(k.L - 26, y, k.Rr - k.L + 52, 16, '#0c0e13'); };
const road = (k, y, c, lights) => k.R(0, y, k.W, k.H - y, c) + k.R(0, y, k.W, 5, '#4a5264') + lights.map(([x, col, w]) => glow(k, k.R(x, y + 8, w, k.H - y, col), 0.4)).join('');
/**
 * Someone in a shop: a dark shape against its light, built like the runners (ui/figure.js: a big head, about 180 tall) but with no
 * face or colour, so nobody takes them for one of the tong or tries to tap them. `hair`: 0 cropped, 1 a bun, 2 a cap, 3 long.
 */
const person = (k, x, y, hair = 0, left = false) => { const d = '#1b1019', f = left ? -1 : 1, X = (v) => x + f * v;
  const body = k.P(`M${X(-22)} ${y - 96}Q${x} ${y - 112} ${X(20)} ${y - 96}L${X(25)} ${y - 40}H${X(-26)}z`, d) + k.R(x - 19, y - 44, 16, 40, d) + k.R(x + 3, y - 44, 16, 40, d) + k.E(X(-8), y - 4, 16, 6, d) + k.E(X(16), y - 4, 16, 6, d) + k.P(`M${X(14)} ${y - 90}Q${X(34)} ${y - 74} ${X(36)} ${y - 58}`, 'none', `stroke="${d}" stroke-width="12" stroke-linecap="round"`);
  const head = k.E(x, y - 136, 32, 35, d) + k.E(X(32), y - 130, 5, 6, d) + ['', k.C(X(-22), y - 170, 13, d), k.P(`M${X(-34)} ${y - 142}Q${X(-30)} ${y - 178} ${X(4)} ${y - 176}Q${X(30)} ${y - 172} ${X(32)} ${y - 150}L${X(50)} ${y - 144}z`, d), k.P(`M${X(-33)} ${y - 144}Q${X(-46)} ${y - 110} ${X(-32)} ${y - 88}L${X(-8)} ${y - 100}z`, d)][hair];
  return body + head + k.P(`M${X(8)} ${y - 169}Q${X(31)} ${y - 162} ${X(32)} ${y - 134}`, 'none', 'stroke="#ffb870" stroke-width="3" stroke-linecap="round" opacity=".55"'); };
/** A raid's day: the shop is shut, its steel shutter down, the last of the light under it. */
const shutter = (k, x, y, w, h, c = '#3a424c') => k.R(x, y, w, h, c) + k.P(Array.from({ length: Math.floor(h / 13) }, (_, i) => `M${x} ${y + 12 + i * 13}h${w}`).join(''), 'none', 'stroke="#000" stroke-opacity=".34" stroke-width="4"') + k.R(x, y, w, 7, '#0c0e13', 'opacity=".7"') + k.R(x + w / 2 - 26, y + h - 20, 52, 7, '#8a96a2', 'rx="3"') + k.R(x, y + h - 3, w, 3, '#ffb35a', 'opacity=".7"');

export const SKINS = {
  oldTown: {
    dado: ['#33261d', '#6a4e34', '#a07c50'],
    defs: (id) => skyDef(id, '#0d1026', '#2c1c3e', '#6a3244') + cutPat(id, '#4a4442', '#383230')
      + pat(id, 'skA', 34, 34, r(0, 0, 34, 34, '#2c4644') + r(0, 0, 17, 34, '#31504d') + '<path d="M8.5 9l3 4-3 4-3-4zM25.5 26l3 4-3 4-3-4z" fill="#48706a"/>')
      + pat(id, 'skB', 40, 40, r(0, 0, 40, 40, '#54392c') + '<g fill="none" stroke="#6e4c38" stroke-width="1.6"><circle cx="10" cy="10" r="5"/><circle cx="30" cy="30" r="5"/></g>')
      + pat(id, 'tile', 24, 24, r(0, 0, 24, 24, '#5d7a6a') + r(1, 1, 22, 22, '#6d8c7a')),
    sky: (k) => sky(k, { far: '#231d3a', near: '#171529', lit: ['#f2c46a', '#ffdf9a', '#8fd8d0'], glows: [[320, 620, '#ff7a5a', 0.3], [1200, 500, '#e0508a', 0.24]] }),
    roof: (k) => { const y = k.ROOF; let s = parapet(k, '#5a4c46', '#94806e');
      s += k.R(200, y - 130, 8, 126, '#332e34') + k.R(304, y - 130, 8, 126, '#332e34') + k.R(184, y - 204, 146, 82, '#6a7a86', 'rx="8"') + k.R(184, y - 204, 146, 82, k.u('foldH'), 'rx="8"') + k.R(184, y - 204, 146, 8, '#a6b4be', 'rx="4"') + k.T(238, y - 148, '水', 36, '#26323a');
      s += k.R(1060, y - 124, 210, 120, '#6a4a3c') + k.R(1044, y - 134, 242, 14, '#8a9aa0') + k.R(1090, y - 92, 48, 88, '#2a4a4a') + k.R(1170, y - 86, 70, 46, '#ffd38a') + k.P(`M1205 ${y - 86}v46M1170 ${y - 63}h70`, 'none', 'stroke="#3a2a22" stroke-width="5"') + glow(k, k.R(1170, y - 86, 70, 46, '#ffb35a'), 0.6);
      s += k.P(`M820 ${y - 6}V${y - 110}M1010 ${y - 6}V${y - 110}M812 ${y - 104}H1018`, 'none', 'stroke="#6a6470" stroke-width="5"') + [['#c94a5a', 832], ['#d8dde2', 880], ['#3d8a94', 926], ['#d8a43c', 968]].map(([c, x]) => k.P(`M${x} ${y - 102}h36v48q-18 7 -36 0z`, c)).join('');
      return s + lanterns(k, 380, 800, y - 66, 22, 8, ['#ff4a4a', '#ffb03a']); },
    walls: (k) => k.R(k.L - 26, k.TOP, k.Rr - k.L + 52, k.GROUND - k.TOP + 10, '#4a3c38'),
    sign: (k) => tall(k, said(k, { room: ['牛', '肉', '麵'], flat: ['住', '宅'], kitchen: ['廚', '房'] }), '#ff4a4a', '#ffe0c0'),
    street: (k) => road(k, k.GROUND, '#1c1d2a', [[300, '#ffb35a', 260], [1220, '#ff5a5a', 90]]),
    shop: (k) => { const y = k.GROUND + 8, b = y + 226; let s = shopBase(k, k.u('tile'));
      s += k.R(150, y + 62, 820, 150, '#2a1712') + k.R(150, y + 62, 820, 150, k.u('warm'), 'opacity=".9"') + k.E(560, y + 130, 520, 130, k.u('warmHot'), 'opacity=".6"');
      s += k.R(180, y + 80, 330, 50, '#8a2a24') + ['雲吞麵', '牛腩', '炸醬'].map((t, i) => k.T(196 + i * 110, y + 114, t, 28, '#ffe28a')).join('');
      s += person(k, 820, y + 208, 2, true) + k.R(560, y + 150, 390, 14, '#c9a46a') + k.R(560, y + 164, 390, 48, '#7a4a30') + [610, 700].map((x) => k.R(x - 34, y + 118, 68, 32, '#9aa6b0', 'rx="4"') + k.R(x - 38, y + 114, 76, 6, '#d0d8de') + glow(k, k.P(`M${x} ${y + 112}q-22 -26 0 -46`, 'none', 'stroke="#fff" stroke-width="16"'), 0.45)).join('');
      s += [230, 480].map((x) => k.R(x - 24, b - 58, 48, 8, '#c9302a') + k.R(x - 18, b - 50, 6, 40, '#8a2420') + k.R(x + 12, b - 50, 6, 40, '#8a2420')).join('') + person(k, 330, b - 4, 1) + person(k, 440, b - 4, 0, true);
      if (k.shut) s += shutter(k, 150, y + 62, 820, 164);
      s += k.R(1010, y + 50, 150, 176, '#28343a') + k.R(1022, y + 62, 126, 164, '#36505a') + k.P(Array.from({ length: 11 }, (_, i) => `M1022 ${y + 74 + i * 14}h126`).join(''), 'none', 'stroke="#22343a" stroke-width="3"') + k.R(1200, y + 60, 150, 166, '#1c1410') + k.R(1212, y + 72, 126, 154, '#5a3a26') + k.T(1236, y + 128, '樓上', 34, '#ffd38a');
      for (let i = 0; i < 22; i++) s += k.P(`M${130 + i * 40} ${y + 16}h40l-6 44q-17 14 -34 0z`, i % 2 ? '#e8dcc6' : '#c9402e');
      return s + road(k, b, '#1c1d2a', [[300, '#ffb35a', 260], [1220, '#ff5a5a', 90]]); },
  },
  docks: {
    dado: ['#33424a', '#d08a3a', '#f0b45a'],
    defs: (id) => skyDef(id, '#0a1a2c', '#123a4c', '#2a6a70') + cutPat(id, '#7a4a32', '#5c3626')
      + pat(id, 'skA', 28, 40, r(0, 0, 28, 40, '#2c5562') + r(0, 0, 10, 40, '#3a6a78') + r(10, 0, 3, 40, '#1e3e4a'))
      + pat(id, 'skB', 28, 40, r(0, 0, 28, 40, '#6a3e30') + r(0, 0, 10, 40, '#80503c') + r(10, 0, 3, 40, '#4c2a20'))
      + ['#a8482e', '#2a7480', '#c08a30'].map((c, i) => pat(id, `box${i}`, 26, 40, r(0, 0, 26, 40, c) + r(16, 0, 6, 40, '#000', 'opacity=".28"') + r(22, 0, 3, 40, '#fff', 'opacity=".16"'))).join(''),
    sky: (k) => { const sea = Math.min(900, k.GROUND - 120); let s = k.R(0, 0, k.W, k.H, k.u('sksky')) + glow(k, k.E(1000, 760, 700, 220, '#5ad0c0'), 0.28);
      s += k.towers(k.seeded(3), -20, k.W + 20, 900, 60, 170, '#123040', { lit: 0.35, cw: 4, ch: 5, gx: 5, gy: 7, colors: ['#ffd38a', '#9ff0e0'], dim: '#0e2634' });
      const crane = (x, h, w, c) => k.P(`M${x} 900V${h}M${x + 90} 900V${h}M${x} ${h + 130}h90M${x} ${h + 280}l90 -150M${x} ${h + 130}l90 150M${x - w} ${h}H${x + 190}M${x + 45} ${h - 96}V${h}M${x + 45} ${h - 92}L${x - w + 20} ${h}M${x + 45} ${h - 92}L${x + 180} ${h}M${x - w + 60} ${h}v90`, 'none', `stroke="${c}" stroke-width="11"`) + k.C(x + 45, h - 98, 7, '#ff5a4a') + glow(k, k.C(x + 45, h - 98, 20, '#ff5a4a'), 0.8, 'glowS');
      return s + crane(620, 110, 380, '#2c5a68') + crane(1250, 130, 300, '#3a6c78') + k.R(0, sea, k.W, k.H, '#0e3440') + k.P(Array.from({ length: 26 }, (_, i) => `M${(i * 197) % 1560} ${sea + 20 + (i * 53) % 460}h${40 + (i * 31) % 70}`).join(''), 'none', 'stroke="#5ab8b8" stroke-opacity=".5" stroke-width="4"'); },
    roof: (k) => { const y = k.ROOF; let s = k.R(k.L - 26, y - 4, k.Rr - k.L + 52, k.TOP - y + 4, k.u('box2')) + k.R(k.L - 26, y - 6, k.Rr - k.L + 52, 7, '#f0b45a');
      s += k.R(300, y - 128, 34, 126, '#4a5660') + k.R(300, y - 128, 34, 126, k.u('foldH')) + k.R(286, y - 144, 62, 18, '#6a7a86') + glow(k, k.P(`M318 ${y - 150}q-40 -30 -6 -62t24 -60`, 'none', 'stroke="#d8e6ea" stroke-width="30"'), 0.5);
      s += k.P(`M1180 ${y - 4}V${y - 190}`, 'none', 'stroke="#8a98a4" stroke-width="9"') + k.R(1110, y - 200, 140, 30, '#2a343e') + [1122, 1168, 1214].map((x) => k.R(x, y - 195, 26, 20, '#fff4d6') + glow(k, k.C(x + 13, y - 185, 40, '#ffe2b0'), 0.7)).join('') + k.P(`M1120 ${y - 170}L880 ${y + 0}h600L1240 ${y - 170}z`, '#ffe2b0', 'opacity=".12"');
      return s + k.R(520, y - 70, 120, 66, k.u('box1')) + k.R(640, y - 48, 80, 44, '#8a6a3a') + k.C(790, y - 34, 32, 'none', 'stroke="#e8703a" stroke-width="13"'); },
    walls: (k) => { let s = ''; k.storeys.forEach((st, i) => { s += k.R(k.L - 30, st.y - 26, k.Rr - k.L + 60, 372, k.u(`box${i % 3}`)); for (const x of [k.L - 34, k.Rr + 6]) s += k.R(x, st.y - 26, 28, 24, '#d0d8dc') + k.R(x, st.floor - 16, 28, 24, '#d0d8dc'); }); return s; },
    sign: (k) => k.storeys.map((st, i) => `<g transform="translate(64 ${st.y + 296}) rotate(-90)">${k.R(-6, -46, 262, 62, '#0e2630', 'opacity=".8"')}<text font-family="Rajdhani, sans-serif" font-weight="700" font-size="44" letter-spacing="5" fill="${['#ffb03a', '#e8f0f0', '#e8f0f0'][i]}">${[said(k, { room: 'STOVE 07', flat: 'RELIEF 3', kitchen: 'NETS 12' }), 'LBSU 4419', 'LBSU 2063'][i % 3]}</text></g>`).join(''),
    street: (k) => { const y = k.GROUND; return k.R(0, y + 4, k.W, 24, '#8a6a48') + k.P(Array.from({ length: 27 }, (_, i) => `M${i * 60} ${y + 4}v24`).join(''), 'none', 'stroke="#4a3624" stroke-width="4"') + k.R(0, y + 28, k.W, 40, '#0c2a36') + [100, 700, 1480].map((x) => k.R(x, y - 26, 26, 34, '#d8a43c') + k.R(x - 8, y - 32, 42, 9, '#f2c86a')).join(''); },
  },
  nightMarket: {
    dado: ['#3e2140', '#a0508a', '#ff8fc6'],
    defs: (id) => skyDef(id, '#180a30', '#4a1656', '#a02a6a') + cutPat(id, '#55386a', '#402a54')
      + pat(id, 'skA', 48, 48, r(0, 0, 48, 48, '#4a2a58') + '<path d="M0 24q12 -22 24 0t24 0M0 48q12 -22 24 0t24 0" fill="none" stroke="#6e4080" stroke-width="3"/>')
      + pat(id, 'skB', 40, 40, r(0, 0, 40, 40, '#6a2c4a') + '<path d="M20 6l14 14-14 14L6 20z" fill="none" stroke="#8e4266" stroke-width="2"/>'),
    sky: (k) => sky(k, { far: '#36164e', near: '#250f3a', lit: ['#ffb0d8', '#ffd38a', '#8ff0e8'], glows: [[300, 560, '#ff4fa0', 0.45], [1250, 420, '#a060ff', 0.4]], seed: 22, high: 0.85 }),
    roof: (k) => { const y = k.ROOF; let s = parapet(k, '#5a386e', '#c070d0');
      if (k.part === 'room') s += k.P(`M520 ${y}v-60M960 ${y}v-60`, 'none', 'stroke="#2c1a3a" stroke-width="10"') + k.R(470, y - 200, 540, 144, '#1c0e28', 'rx="8"') + tube(k, `M480 ${y - 190}H1000V${y - 66}H480z`, '#ff4fa0', 6) + ['夜', '市', '宿', '舍'].map((t, i) => glow(k, k.T(505 + i * 122, y - 94, t, 100, i % 2 ? '#4af0e0' : '#ffd84a'), 0.8, 'glowS') + k.T(505 + i * 122, y - 94, t, 100, i % 2 ? '#c8fff8' : '#fff2b8')).join('');
      return s + lanterns(k, 90, 460, y - 60, 24, 6, ['#ff4fa0', '#ffb03a']) + (k.part === 'room' ? '' : lanterns(k, 480, 1000, y - 60, 24, 7, ['#ffb03a', '#4af0e0'])) + lanterns(k, 1020, 1400, y - 60, 24, 6, ['#4af0e0', '#ff4fa0']); },
    walls: (k) => k.R(k.L - 26, k.TOP, k.Rr - k.L + 52, k.GROUND - k.TOP + 10, '#3e2654'),
    sign: (k) => tall(k, said(k, { room: ['通', '宵', '有', '位'], flat: ['備', '餐'], kitchen: ['米', '倉'] }), '#4af0e0', '#d8fffa', 380),
    street: (k) => road(k, k.GROUND, '#241432', [[160, '#ff4fa0', 220], [800, '#30c8bc', 220], [1100, '#a060ff', 220]]),
    shop: (k) => { const y = k.GROUND + 8, b = y + 226; let s = shopBase(k, '#2c1638');
      [['#ff4fa0', '烤魷魚'], ['#ffb03a', '糖水'], ['#30c8bc', '生煎包'], ['#a060ff', '奶茶']].forEach(([c, t], i) => { const x = 120 + i * 318;
        s += k.R(x, y + 66, 286, 160, '#3a1c30') + k.E(x + 143, y + 110, 210, 90, k.u('warmHot'), 'opacity=".75"') + person(k, x + 206, y + 226, (i * 3 + 2) % 4, i % 2 === 1) + k.R(x, y + 146, 286, 78, c) + k.R(x, y + 140, 286, 10, '#ffe8c8') + k.T(x + 143, y + 200, t, 42, '#1c0e28', 'text-anchor="middle"') + [30, 76, 122].map((d) => k.R(x + d, y + 118, 34, 22, ['#c9302a', '#f2c86a', '#7ac08a'][(d / 46 | 0) % 3], 'rx="5"')).join('');
        if (k.shut) s += shutter(k, x, y + 66, 286, 160) + k.T(x + 143, y + 176, t, 42, c, 'text-anchor="middle" opacity=".8"');
        for (let j = 0; j < 7; j++) s += k.P(`M${x - 6 + j * 42.5} ${y + 20}h42.5l-4 48q-17 15 -34 0z`, j % 2 ? '#fff0e0' : c); });
      if (!k.shut) s += person(k, 392, b - 2, 3, true) + person(k, 728, b - 2, 0) + person(k, 1050, b - 2, 1, true);
      return s + road(k, b, '#241432', [[160, '#ff4fa0', 220], [480, '#ffb03a', 220], [800, '#30c8bc', 220], [1100, '#a060ff', 220]]); },
  },
  basin: {
    dado: ['#3e2a1c', '#8a5c34', '#c8925a'],
    defs: (id) => skyDef(id, '#0c1a26', '#1c3a3a', '#5a6a40') + cutPat(id, '#6a5038', '#503a28')
      + pat(id, 'skA', 60, 40, r(0, 0, 60, 40, '#4c4a2c') + r(0, 0, 20, 40, '#5a5834') + r(0, 0, 3, 40, '#7a7644'))
      + pat(id, 'skB', 44, 22, r(0, 0, 44, 22, '#3c2620') + r(1, 1, 42, 9, '#80483a') + r(-21, 12, 42, 9, '#74402f') + r(23, 12, 42, 9, '#884e3a'))
      + pat(id, 'plank', 60, 60, r(0, 0, 60, 60, '#6a4a30') + r(0, 0, 60, 3, '#4a3220') + r(0, 30, 60, 3, '#4a3220')),
    sky: (k) => { let s = k.R(0, 0, k.W, k.H, k.u('sksky')) + k.towers(k.seeded(12), -20, k.W + 20, 640, 180, 420, '#1a3036', { lit: 0.3, cw: 4, ch: 6, gx: 5, gy: 7, colors: ['#ffd38a', '#bfe8c0'], dim: '#14262c' });
      s += k.P(`M-20 700L520 420H1100L1580 640V1300H-20z`, '#24443c') + k.P(Array.from({ length: 9 }, (_, i) => `M0 ${690 + i * 44}H1560`).join(''), 'none', 'stroke="#3c6a58" stroke-width="6"');
      const flood = (x) => k.P(`M${x} 760V100M${x + 34} 760V100`, 'none', 'stroke="#4a6a68" stroke-width="8"') + k.R(x - 50, 40, 134, 74, '#1c2c30') + [0, 1, 2, 3, 4, 5].map((i) => k.C(x - 26 + (i % 3) * 43, 60 + (i / 3 | 0) * 32, 13, '#fffbe6')).join('') + glow(k, k.E(x + 17, 78, 110, 80, '#f0ffd8'), 0.75);
      return s + flood(30) + flood(1476); },
    roof: (k) => { const y = k.ROOF; let s = k.P(`M${k.L - 50} ${y + 34}L${k.L + 60} ${y - 76}H${k.Rr - 60}L${k.Rr + 34} ${y + 34}z`, '#8a4632') + k.P(Array.from({ length: 5 }, (_, i) => `M${k.L + 46 - i * 21} ${y - 58 + i * 21}H${k.Rr - 48 + i * 18}`).join(''), 'none', 'stroke="#5e2c20" stroke-width="5"') + k.R(k.L - 50, y + 26, k.Rr - k.L + 84, 9, '#c8925a');
      s += k.R(560, y - 190, 160, 130, '#6a4a30') + k.P(`M540 ${y - 186}L640 ${y - 232}L740 ${y - 186}z`, '#a05a3e') + k.C(640, y - 124, 42, '#f4ecd0') + k.C(640, y - 124, 42, 'none', 'stroke="#c8925a" stroke-width="7"') + k.P(`M640 ${y - 124}V${y - 154}M640 ${y - 124}l20 12`, 'none', 'stroke="#2a1a10" stroke-width="6"');
      s += k.P(`M730 ${y - 170}Q1000 ${y - 90} 1300 ${y - 160}`, 'none', 'stroke="#d8d0b8" stroke-width="3"') + Array.from({ length: 11 }, (_, i) => { const t = i / 11, x = 740 + t * 560, yy = y - 168 + 4 * 36 * t * (1 - t) + t * 6; return k.P(`M${x} ${yy}h34l-17 40z`, ['#e8463a', '#f2c84a', '#e8e4d4', '#3aa07a'][i % 4]); }).join(''); return s; },
    walls: (k) => k.R(k.L - 26, k.TOP, k.Rr - k.L + 52, k.GROUND - k.TOP + 10, k.u('skB')),
    sign: (k) => tall(k, said(k, { room: ['馬', '具'], flat: ['鞍', '庫'], kitchen: ['草', '料'] }), '#f2c84a', '#fff2c0', 400),
    street: (k) => road(k, k.GROUND, '#26241c', [[360, '#ffb35a', 400], [1480, '#e8ffd0', 60]]),
    shop: (k) => { const y = k.GROUND + 8, b = y + 226; let s = shopBase(k, k.u('plank'));
      s += k.R(150, y + 40, 760, 186, '#2a1a10') + k.E(530, y + 100, 480, 140, k.u('warmHot'), 'opacity=".65"');
      [230, 400, 570].forEach((x, i) => { s += k.R(x - 5, y + 130, 10, 96, '#8a6a44') + k.P(`M${x - 62} ${y + 96}q22 26 62 20q40 0 58 -34q14 8 6 26q-8 20 -24 26v44q-22 14 -40 0v-40q-46 0 -62 -42z`, ['#8a4a28', '#5a3020', '#a8683a'][i]) + k.P(`M${x - 50} ${y + 104}q40 22 100 -8`, 'none', 'stroke="#e0a868" stroke-width="4"'); });
      s += [690, 740, 790, 840].map((x, i) => k.P(`M${x} ${y + 40}v36q-22 34 0 54q22 -20 0 -54`, 'none', `stroke="${['#c8925a', '#8a4a28'][i % 2]}" stroke-width="8"`) + k.C(x, y + 132, 6, '#f2c84a')).join('') + k.R(660, y + 172, 240, 12, '#c8925a');
      if (k.shut) s += shutter(k, 150, y + 40, 760, 186, '#4a4438');
      s += k.R(960, y + 50, 180, 176, '#3a5a48') + k.P(`M960 ${y + 50}l180 176M1140 ${y + 50}l-180 176`, 'none', 'stroke="#2a4436" stroke-width="12"') + k.R(960, y + 50, 180, 176, 'none', 'stroke="#2a4436" stroke-width="12"') + k.R(1200, y + 60, 130, 166, '#1c120a') + k.R(1212, y + 72, 106, 154, '#7a5434');
      return s + road(k, b, '#26241c', [[360, '#ffb35a', 400], [1480, '#e8ffd0', 60]]); },
  },
  heights: {
    dado: ['#3a4656', '#5ab0d8', '#a8e4ff'],
    defs: (id) => skyDef(id, '#081428', '#163a66', '#4a84a8') + cutPat(id, '#7a8696', '#626e7e')
      + pat(id, 'skA', 120, 110, r(0, 0, 120, 110, '#43566a') + r(0, 0, 118, 108, '#4c6178') + '<circle cx="10" cy="10" r="3" fill="#384a5c"/><circle cx="108" cy="10" r="3" fill="#384a5c"/>')
      + pat(id, 'skB', 120, 110, r(0, 0, 120, 110, '#50525e') + r(0, 0, 118, 108, '#5a5d6a'))
      + pat(id, 'haz', 40, 40, r(0, 0, 40, 40, '#f2c02a') + r(0, 0, 20, 40, '#1a1c22'), 'patternTransform="rotate(35)"'),
    sky: (k) => { const rng = k.seeded(5); let s = k.R(0, 0, k.W, k.H, k.u('sksky')) + glow(k, k.E(1000, 300, 600, 260, '#8ad8ff'), 0.3);
      for (let i = 0; i < 9; i++) { const x = -40 + i * 184, w = 130 + rng() * 40, t = 20 + rng() * 160; s += k.R(x, t, w, 1400, i % 2 ? '#1c3e62' : '#24507a') + k.R(x, t, w * 0.3, 1400, '#5a9cc8', 'opacity=".25"') + k.windowGrid(rng, x + 6, t + 12, w - 12, 900, { cw: 14, ch: 6, gx: 5, gy: 9, lit: 0.34, colors: ['#d8f4ff', '#ffe8b8', '#7ad0ff'], dim: '#1a3654' }) + k.R(x, t, w, 5, '#a8e4ff'); }
      return s; },
    roof: (k) => { const y = k.ROOF; let s = parapet(k, '#7a8696', '#d0e0ec') + k.R(k.L - 26, y + 6, k.Rr - k.L + 52, 6, '#7ae0ff') + glow(k, k.R(k.L - 26, y, k.Rr - k.L + 52, 18, '#5ac8ff'), 0.7);
      for (const x of [230, 400]) s += k.R(x, y - 104, 144, 100, '#a0acb8') + k.R(x, y - 104, 144, 100, k.u('foldH')) + k.C(x + 72, y - 54, 38, '#2c3642') + k.P(`M${x + 72} ${y - 88}v68M${x + 38} ${y - 54}h68`, 'none', 'stroke="#6a7888" stroke-width="11"');
      s += k.R(1040, y - 40, 250, 12, '#c0ccd8') + k.R(1060, y - 28, 10, 24, '#5a6878') + k.R(1260, y - 28, 10, 24, '#5a6878') + k.P(`M1090 ${y - 60}h150l-20 -34h-100z`, '#24303e') + k.P(`M1040 ${y - 92}h70M1220 ${y - 92}h70`, 'none', 'stroke="#a8e4ff" stroke-width="6"') + k.C(1165, y - 72, 7, '#ff5a4a') + glow(k, k.C(1165, y - 72, 22, '#ff5a4a'), 0.8, 'glowS');
      return s + k.P(`M760 ${y - 4}V${y - 200}M730 ${y - 170}h60M740 ${y - 140}h40`, 'none', 'stroke="#a0acb8" stroke-width="7"') + k.C(760, y - 204, 8, '#ff5a4a'); },
    walls: (k) => k.R(k.L - 26, k.TOP, k.Rr - k.L + 52, k.GROUND - k.TOP + 10, '#66727f') + k.storeys.map((st) => k.R(k.L - 26, st.floor + 6, k.Rr - k.L + 52, 5, '#7ae0ff')).join(''),
    sign: (k) => { const y = Math.min(400, k.GROUND - 344); return k.R(12, y, 78, 330, '#14202e', 'rx="4"') + k.R(12, y, 78, 330, 'none', 'rx="4" stroke="#a8e4ff" stroke-width="4"') + `<g transform="translate(66 ${y + 310}) rotate(-90)"><text font-family="Rajdhani, sans-serif" font-weight="700" font-size="44" letter-spacing="4" fill="#d8f4ff">${said(k, { room: 'NIGHT ROOMS', flat: 'STORES', kitchen: 'SURVEY' })}</text></g>` + glow(k, k.R(12, y, 78, 330, '#5ac8ff'), 0.25); },
    street: (k) => { const y = k.GROUND; return k.R(0, y + 4, k.W, 18, k.u('haz')) + k.R(0, y + 22, k.W, 50, '#2a3442') + k.P(Array.from({ length: 40 }, (_, i) => `M${i * 40 + 8} ${y + 34}v16`).join(''), 'none', 'stroke="#101820" stroke-width="14"'); },
  },
};
