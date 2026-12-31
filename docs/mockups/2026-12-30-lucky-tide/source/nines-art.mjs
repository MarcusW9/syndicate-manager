// One corridor of the Nines, drawn in pieces. Units are the runners' own: a person is about 150 tall, the corridor 290.
let seed = 11; export const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; export const pk = (a) => a[Math.floor(rnd() * a.length)];
export const R = (x, y, w, h, f, e = '') => `<rect x="${+x.toFixed(1)}" y="${+y.toFixed(1)}" width="${+w.toFixed(1)}" height="${+h.toFixed(1)}" fill="${f}" ${e}/>`;
export const L = (d, c, w = 1, e = '') => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" ${e}/>`;
export const C = (x, y, r, f, e = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e}/>`;
export const P = (d, f, e = '') => `<path d="${d}" fill="${f}" ${e}/>`;
export const W = 440, H = 290, DEEP = 170, ROOM = 230, OP = { x: 62, w: 316, y: 72 };
export const glow = (id, c, cx, cy, r, o = 0.6) => `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${r}"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
export const text = (x, y, t, c, s, e = '') => `<text x="${x}" y="${y}" font-size="${s}" font-family="'Noto Sans CJK HK','Noto Sans CJK SC','WenQuanYi Zen Hei',sans-serif" font-weight="700" fill="${c}" text-anchor="middle" ${e}>${t}</text>`;
export const tiles = (x, y, w, h, s, c, o = 0.25) => { let d = ''; for (let i = x; i <= x + w; i += s) d += `M${i} ${y}V${y + h}`; for (let j = y; j <= y + h; j += s) d += `M${x} ${j}H${x + w}`; return L(d, c, 1, `opacity="${o}"`); };
export const jars = (x, y, n, s = 16) => Array.from({ length: n }, (_, i) => { const h = 16 + rnd() * 14, c = pk(['#c9843a', '#8a3a34', '#3f7a6a', '#c9b06a', '#54708a']); return R(x + i * s, y - h, s - 4, h, c) + R(x + i * s, y - h - 3, s - 4, 4, '#1c1a20') + R(x + i * s + 2, y - h + 3, 2.5, h - 6, '#fff', 'opacity=".25"'); }).join('');
export const shelf = (x, y, w) => jars(x + 4, y, Math.floor((w - 6) / 16)) + R(x, y, w, 5, '#2a1c18') + R(x, y + 5, w, 4, '#000', 'opacity=".4"');

// the shops, in order along the hall: lamp colour, walls, what is on the back wall, what stands in the room
export const BAYS = [
  { id: 'noodles', name: 'Noodle kitchen', lamp: '#ffb454', wall: '#5e3a2c', side: '#472a22', sign: ['麵', '#ffb454'],
    back: () => tiles(0, 150, W, 140, 20, '#ffdca0', .16) + shelf(70, 128, 130) + shelf(240, 128, 130) + [0, 1, 2, 3, 4].map((i) => R(86 + i * 58, 20, 34, 62, '#a8252c') + R(90 + i * 58, 24, 26, 54, '#c8343a') + [0, 1, 2].map((k) => R(98 + i * 58, 30 + k * 15, 10, 8, '#ffd98a')).join('')).join(''),
    set: { who: [[190, -1, 0], [330, -1, 1]], front: () => R(80, 196, 290, 94, '#3a231c') + R(72, 186, 306, 13, '#c98a4a') + R(72, 186, 306, 3, '#ffd9a0') + [0, 1, 2, 3, 4, 5].map((i) => R(92 + i * 46, 208, 34, 70, '#4c2f25')).join('') + [104, 262].map((x) => P(`M${x} 152h52l-6 34h-40z`, '#8b95a6') + R(x - 3, 149, 58, 5, '#cfd8e4') + L(`M${x + 14} 140q-8-14 0-26M${x + 30} 140q9-16 0-34`, '#fff', 4, 'opacity=".28" stroke-linecap="round"')).join('') + [176, 206, 236].map((x) => P(`M${x} 174h22l-5 12h-12z`, '#e6eef2')).join('') } },
  { id: 'dentist', name: 'Dentist', lamp: '#8feaf0', wall: '#3f6a70', side: '#2e4f56', sign: ['牙科', '#3de8d8'],
    back: () => tiles(0, 0, W, H, 24, '#d6fbff', .16) + R(74, 40, 120, 92, '#dfeef0') + R(80, 46, 108, 80, '#23474e') + [0, 1, 2].map((r) => [0, 1, 2, 3, 4].map((i) => P(`M${88 + i * 20} ${56 + r * 25}q7-6 13 0q2 8-3 17q-3-6-6 0q-6-8-4-17z`, '#f6f3e6')).join('')).join('') + R(250, 46, 104, 74, '#e9f6f7') + text(302, 98, '牙', '#d9475a', 46),
    set: { who: [[300, -1, 2]], front: () => R(196, 250, 30, 40, '#33434c') + P('M130 216l96 22 34-6 30-74 20 6-26 92-60 16-104-34z', '#3aa0a4') + P('M130 216l96 22 34-6 30-74 8 3-30 80-42 10-98-24z', '#7fe0dc') + L('M112 290V120h58v18', '#b9c8d2', 6) + P('M150 134h44l12 18h-68z', '#e9f6f7') + P('M140 152h64l40 70h-120z', '#eaffff', 'opacity=".13"') } },
  { id: 'wall', name: 'Meters', lamp: '#ff6f9f', wall: '#4a3a4a', side: '#382b3a', sign: ['旅館', '#ff5fae'], solid: true },
  { id: 'mahjong', name: 'Mahjong', lamp: '#8be08a', wall: '#2f5a46', side: '#234636', sign: ['麻雀', '#5fe0a5'],
    back: () => R(0, 170, W, 120, '#1f3f32') + R(0, 166, W, 5, '#8a6a3a') + R(84, 44, 84, 74, '#0f1c18') + R(89, 49, 74, 64, '#e6dcc0') + text(126, 96, '發', '#2f8a5a', 40) + R(262, 44, 100, 74, '#0f1c18') + R(267, 49, 90, 64, '#7fd0e6') + P('M267 113l30-34 18 18 16-24 26 40z', '#2f6a7a'),
    set: { who: [[112, 1, 3], [330, -1, 4], [248, -1, 5]], front: () => R(208, 224, 18, 66, '#3a241c') + P('M138 208h164l12 16H126z', '#2f8a5e') + R(126, 224, 188, 9, '#7a4a2a') + Array.from({ length: 13 }, (_, i) => R(146 + i * 11.4, 198, 9, 12, '#f6f0dc') + R(146 + i * 11.4, 207, 9, 3, '#3fae78')).join('') + L('M220 0V40', '#111', 3) + P('M192 58l14-18h28l14 18z', '#2f7a5a') + P('M192 58h56l60 150H132z', '#fff3c0', 'opacity=".1"') } },
  { id: 'fishballs', name: 'Fish-ball maker', lamp: '#9cc8ff', wall: '#3d4c66', side: '#2d394e', sign: ['魚蛋', '#8fc0ff'],
    back: () => tiles(0, 0, W, H, 30, '#dcecff', .13) + shelf(80, 110, 120) + R(250, 40, 100, 100, '#aab6c6') + R(256, 46, 88, 88, '#6d7a8e') + C(300, 90, 30, '#2a3444') + [0, 1, 2, 3].map((i) => L(`M300 90l${28 * Math.cos(i * 1.57 + .4)} ${28 * Math.sin(i * 1.57 + .4)}`, '#aab6c6', 8)).join(''),
    set: { who: [[140, 1, 6], [262, 1, 7]], front: () => R(76, 210, 292, 9, '#dbe6f2') + R(76, 219, 292, 5, '#7d8a9e') + [90, 346].map((x) => R(x, 224, 8, 66, '#7d8a9e')).join('') + R(90, 258, 262, 6, '#7d8a9e') + [0, 1, 2].map((t) => R(100 + t * 84, 200, 70, 10, '#8d9ab0') + [0, 1, 2, 3, 4, 5].map((i) => C(106 + t * 84 + i * 11.5, 197, 6.4, '#fbf3dd') + C(104.5 + t * 84 + i * 11.5, 195, 2, '#fff')).join('')).join('') + [110, 180, 250].map((x) => R(x, 236, 52, 22, pk(['#3a7ac0', '#c04a5a', '#3a9a7a']))).join('') } },
  { id: 'shrine', name: 'Corner shrine', lamp: '#ff7a4a', wall: '#6a2226', side: '#4c181d', sign: ['福', '#ff7a4a'],
    back: () => R(110, 30, 220, 200, '#3a0e12') + R(118, 38, 204, 184, '#8a1f24') + R(146, 66, 148, 140, '#ffb454') + R(154, 74, 132, 132, '#5a1216') + text(220, 156, '福', '#ffd36a', 64) + [84, 356].map((x) => R(x - 15, 40, 30, 150, '#a8252c') + [0, 1, 2, 3].map((i) => R(x - 6, 54 + i * 33, 12, 18, '#ffd36a')).join('')).join(''),
    set: { who: [[118, 1, 8]], front: () => R(166, 214, 170, 14, '#a8353a') + R(174, 228, 154, 62, '#5c171c') + R(174, 228, 154, 4, '#ffb454') + P('M226 190h48l-6 24h-36z', '#c9a45e') + [-10, 0, 10].map((d) => L(`M${250 + d} 190l${d * .4}-34`, '#d9a05a', 2) + C(250 + d * 1.4, 156, 2.6, '#ff5a3a')).join('') + L('M250 150q-14-22 0-44t0-46', '#fff', 5, 'opacity=".18"') + [192, 308].map((x) => C(x, 205, 10, '#e88a2a') + C(x - 3, 202, 3, '#ffc27a')).join('') + [100, 340].map((x) => L(`M${x} 0v26`, '#1a0a0c', 2) + `<ellipse cx="${x}" cy="46" rx="25" ry="21" fill="#e0402e"/><ellipse cx="${x}" cy="46" rx="11" ry="21" fill="#ff8a4a"/>` + R(x - 10, 23, 20, 5, '#ffc65a') + R(x - 10, 64, 20, 5, '#ffc65a') + L(`M${x} 69v16`, '#ffc65a', 3)).join('') } },
];
export const dirt = (w, h, n) => Array.from({ length: n }, () => { const x = rnd() * w, y = rnd() * h * .4; return R(x, y, 3 + rnd() * 9, 30 + rnd() * h * .5, '#000', `opacity="${(.05 + rnd() * .09).toFixed(2)}"`); }).join('');
/** The wall along the hall, with a shop cut out of it. */
export function facade(b, i) {
  const base = ['#4b4650', '#40494e', '#4e434c', '#3f4a46', '#434959', '#524146'][i % 6]; let o = '';
  const hole = b.solid ? '' : `M${OP.x} ${H}V${OP.y}H${OP.x + OP.w}V${H}Z`;
  o += `<path fill-rule="evenodd" d="M0 0H${W}V${H}H0Z${hole}" fill="${base}"/>`;
  o += `<clipPath id="fc${i}"><path clip-rule="evenodd" d="M0 0H${W}V${H}H0Z${hole}"/></clipPath><g clip-path="url(#fc${i})">` + dirt(W, H, 26) + R(0, 210, W, 80, '#000', 'opacity=".22"') + R(0, 208, W, 3, '#000', 'opacity=".3"') + `<defs>${glow('fg' + i, b.lamp, 220, 150, 260, .42)}</defs>` + R(0, 0, W, H, `url(#fg${i})`) + '</g>';
  if (!b.solid) {
    o += `<path d="M${OP.x - 7} ${H}V${OP.y - 7}H${OP.x + OP.w + 7}V${H}h-7V${OP.y}H${OP.x}V${H}Z" fill="#17151c"/>` + L(`M${OP.x} ${H}V${OP.y}H${OP.x + OP.w}V${H}`, b.lamp, 2, 'opacity=".75"');
    o += R(OP.x - 2, 34, OP.w + 4, 32, '#14121a') + L(`M${OP.x + 6} 61H${OP.x + OP.w - 6}`, b.sign[1], 3) + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((k) => R(OP.x + k * 26.6, 40, 13, 15, k % 2 ? '#2a2631' : '#38323f')).join('');
    o += R(14, 120, 32, 44, '#26222c') + R(18, 124, 24, 36, pk(['#c04a5a', '#3a8a9a', '#c9a45e'])) + R(22, 130, 16, 4, '#fff', 'opacity=".6"') + R(396, 96, 30, 38, '#7a828c') + C(411, 111, 9, '#e6edf2') + L('M411 111l5-5', '#d9475a', 2) + L('M411 134V210', '#2a2630', 4);
  } else if (b.paint) o += b.paint(i); else {
    for (let r = 0; r < 3; r++) for (let k = 0; k < 6; k++) { const x = 34 + k * 37, y = 66 + r * 50; o += R(x, y, 30, 40, '#6f7884') + R(x, y, 30, 4, '#a3adb9') + C(x + 15, y + 17, 10, '#e2e9ee') + L(`M${x + 15} ${y + 17}l${(rnd() * 12 - 6).toFixed(1)}-7`, '#d9475a', 2) + R(x + 6, y + 31, 18, 4, rnd() > .4 ? '#5fe0a5' : '#ff5a4a'); }
    o += R(278, 84, 124, 206, '#17151c') + R(286, 92, 108, 198, '#7a2f45') + R(286, 92, 108, 198, `url(#fg${i})`) + R(300, 108, 80, 70, '#5c2233') + R(300, 192, 80, 82, '#5c2233') + C(378, 196, 5, '#ffd36a') + R(296, 58, 88, 22, '#ff5fae', 'opacity=".22"') + text(340, 76, '出口', '#ff8ac4', 18) + `<circle cx="340" cy="120" r="4" fill="#111"/>`;
  }
  o += [14, 22].map((y, k) => L(`M0 ${y}H${W}`, ['#7a5a3a', '#2f5e66'][k], 6) + L(`M0 ${y - 2}H${W}`, '#fff', 1, 'opacity=".25"')).join('') + [60, 280].map((x) => R(x, 9, 7, 19, '#1c1a22')).join('');
  return o;
}
export const roomBack = (b, i) => R(0, 0, W, H, b.wall) + dirt(W, H, 14) + `<g transform="translate(0 44)">${b.back()}</g>` + `<defs>${glow('rb' + i, b.lamp, 220, 30, 300, .5)}</defs>` + R(0, 0, W, H, `url(#rb${i})`) + R(0, 280, W, 10, '#000', 'opacity=".35"');
export const roomSide = (b, i) => R(0, 0, ROOM, H, b.side) + dirt(ROOM, H, 8) + shelf(40, 130, 150) + R(0, 210, ROOM, 80, '#000', 'opacity=".25"') + `<defs>${glow('rs' + i, b.lamp, 115, 20, 230, .4)}</defs>` + R(0, 0, ROOM, H, `url(#rs${i})`);
export const roomFloor = (b, i) => R(0, 0, W, ROOM, '#2a2329') + tiles(0, 0, W, ROOM, 40, b.lamp, .28) + `<defs>${glow('rf' + i, b.lamp, 220, 110, 240, .45)}</defs>` + R(0, 0, W, ROOM, `url(#rf${i})`);
export const hallFloor = (b, i) => { // wet, with the shop's light lying on it
  let o = R(0, 0, W, DEEP, '#1d1b23'); for (let y = 0; y < DEEP; y += 34) for (let x = 0; x < W; x += 44) o += R(x + 1, y + 1, 42, 32, pk(['#24212a', '#27232d', '#211f28', '#2a2630']));
  o += `<linearGradient id="hf${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${b.lamp}" stop-opacity=".6"/><stop offset="1" stop-color="${b.lamp}" stop-opacity="0"/></linearGradient>` + P(`M${OP.x} 0H${OP.x + OP.w}L${W - 10} ${DEEP}H10Z`, `url(#hf${i})`);
  for (let k = 0; k < 5; k++) o += `<ellipse cx="${40 + rnd() * 360}" cy="${30 + rnd() * 120}" rx="${24 + rnd() * 40}" ry="${6 + rnd() * 8}" fill="${b.sign[1]}" opacity=".16"/>`;
  return o + P('M0 150H440V170H0Z', '#000', 'opacity=".25"') + L('M0 158H440', '#6a5a3a', 5, 'stroke-dasharray="16 5"');
};
export const hallCeil = (b) => R(0, 0, W, DEEP, '#17151c') + [26, 48, 70, 120, 138].map((y, k) => L(`M0 ${y}H${W}`, ['#6a4a34', '#2f5e66', '#3a3642', '#55424e', '#2a4a44'][k], 10) + L(`M0 ${y - 3}H${W}`, '#fff', 1.4, 'opacity=".2"')).join('') + R(120, 88, 200, 12, '#fff') + R(110, 80, 220, 28, b.lamp, 'opacity=".45"') + [30, 390].map((x) => R(x, 10, 12, 146, '#0e0d12')).join('');
export const signArt = (b) => { const v = [...b.sign[0]], h = 26 + v.length * 48; return { w: 66, h, s: R(0, 0, 66, h, '#120f16') + `<rect x="4" y="4" width="58" height="${h - 8}" fill="none" stroke="${b.sign[1]}" stroke-width="4"/>` + R(8, 8, 50, h - 16, b.sign[1], 'opacity=".16"') + v.map((t, k) => text(33, 54 + k * 48, t, '#fff', 42, `stroke="${b.sign[1]}" stroke-width="2.4" paint-order="stroke"`)).join('') }; };
/** Where the building is cut open: the slab under the hall and over it. */
export const slab = (h) => { let o = R(0, 0, W, h, '#0d0c11'); o += R(0, 0, W, 6, '#59525f') + R(0, 6, W, 4, '#2a2630'); for (let i = 0; i < 9; i++) o += C(24 + i * 49, 30, 7, '#1c1a22') + C(24 + i * 49, 30, 4, pk(['#2f5e66', '#6a4a34', '#0a090d'])); return o + L(`M0 48H${W}`, '#1f1c25', 8); };
/** What goes by close to us: black shapes. */
export const NEAR = [
  R(30, 0, 34, 300, '#07070b') + R(64, 0, 3, 300, '#ff6f9f', 'opacity=".45"') + L('M47 40q160 80 330 10', '#07070b', 5) + L('M47 52q170 110 330 20', '#07070b', 4),
  L('M230 0v44M300 0v70', '#07070b', 4) + P('M214 44h32l8 34h-48zM286 70h28l7 30h-42z', '#07070b') + R(208, 78, 44, 3, '#ffb454', 'opacity=".6"'),
  R(300, 0, 16, 300, '#07070b') + R(332, 0, 9, 300, '#07070b') + R(292, 40, 54, 44, '#07070b') + R(292, 38, 54, 3, '#3de8d8', 'opacity=".5"') + L('M0 26q170 56 300 6', '#07070b', 6),
];
