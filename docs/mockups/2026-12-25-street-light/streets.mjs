// Mockup (2026-12-25): the journey screen's streets redrawn by ART.md "Scenes": one light, signs that light the wall, wet ground.
// The Docks, Old Town and the Night Market. Same sizes and the same loop as scripts/bake-journey-art.mjs, so they drop straight in.
// Run: node docs/mockups/2026-12-25-street-light/streets.mjs <out dir>
import fs from 'node:fs';
import { chromium } from 'playwright';

let sd = 11; const R = (a = 1, b = 0) => { sd = (sd * 16807) % 2147483647; return b + (sd / 2147483647) * (a - b); };
const N = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const mix = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
const used = new Set();
const g = (c) => { used.add(c); return `url(#g${c.slice(1)})`; };
/** Light falling on something: a soft pool, no edge. */
const glow = (x, y, rx, ry, c, o = 0.4) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${g(c)}" opacity="${o}"/>`;
const rect = (x, y, w, h, f, o) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"${o ? ` opacity="${o}"` : ''}/>`;
const line = (d, c, w = 2, o = 1) => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" opacity="${o}"/>`;
const text = (x, y, z, c, t, w = 700) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${z}" font-weight="${w}" font-family="WenQuanYi Zen Hei,Rajdhani,sans-serif" fill="${c}">${t}</text>`;
/** A neon sign on its bracket: a dark box lit from inside, a coloured edge, letters nearly white, its light on what is behind. */
const sign = (x, y, t, c, z = 24, up = 14) => {
  const h = t.length * z * 1.14 + 12, w = z * 1.5;
  return glow(x, y + h / 2, w * 2.1, h * 0.95, c, 0.5) + line(`M${x - w / 2 + 5} ${y}V${y - up}M${x + w / 2 - 5} ${y}V${y - up}M${x - w / 2 - 6} ${y - up}H${x + w / 2 + 6}`, '#0c0b12', 3)
    + rect(x - w / 2 + 4, y + 4, w, h, '#000', 0.45) + rect(x - w / 2, y, w, h, mix(c, '#0b0912', 0.84)) + `<rect x="${x - w / 2 + 2}" y="${y + 2}" width="${w - 4}" height="${h - 4}" fill="none" stroke="${c}" stroke-width="2.5"/>`
    + [...t].map((k, i) => text(x, y + z * 0.98 + i * z * 1.14 + 3, z, mix(c, '#ffffff', 0.62), k)).join('');
};
/** Somebody in silhouette, lit down one side: all of them `h` tall, or from the counter at `y` up. */
const who = (x, y, h, c, lit, flip = 1, legs = true) => { const k = legs ? h / 100 : h * 0.8 / 62;
  const d = legs ? 'v13l1 40h-9l-3-34-3 34h-9l1-40v-13' : 'v15h-22v-15';
  return `<g transform="translate(${x} ${legs ? y : y + 38 * k}) scale(${flip * k} ${k})">${[[-1.6, lit], [0, c]].map(([dx, f]) => `<path transform="translate(${dx} 0)" fill="${f}" d="M0-100c6 0 9 4 9 10s-3 11-6 12v4c7 1 11 4 12 11l3 25c0 3-4 3-5 1l-2-16${d}l-2 16c-1 2-5 2-5-1l3-25c1-7 5-10 12-11v-4c-3-1-6-6-6-12s3-10 9-10z"/>`).join('')}</g>`; };
const awning = (x, y, w, c, d = 26) => { const n = Math.round(w / 26), s = w / n;
  return `<path d="M${x + 7} ${y}H${x + w - 7}L${x + w + 5} ${y + d}H${x - 5}z" fill="${c}"/>${N(n, (i) => i % 2 ? '' : `<path d="M${x + 7 + i * (w - 14) / n} ${y}h${(w - 14) / n}L${x - 5 + (i + 1) * (w + 10) / n} ${y + d}h${-(w + 10) / n}z" fill="${mix(c, '#140d18', 0.45)}"/>`)}`
    + `<path d="M${x + 7} ${y}H${x + w - 7}L${x + w + 5} ${y + d}H${x - 5}z" fill="url(#down)" opacity=".75"/><path d="M${x - 5} ${y + d}${N(n, () => `q${(w + 10) / n / 2} 9 ${(w + 10) / n} 0`)}" fill="${mix(c, '#140d18', 0.35)}"/>` + line(`M${x + 7} ${y}H${x + w - 7}`, mix(c, '#ffffff', 0.45), 2, 0.8) + rect(x, y + d + 4, w, 26, 'url(#down)', 0.8); };
const steam = (x, y, h = 60, o = 0.2) => `<g filter="url(#soft)" opacity="${o}">${line(`M${x} ${y}q-12-${h * 0.3} 3-${h * 0.55}t2-${h * 0.45}`, '#fff1dc', 11)}${line(`M${x + 15} ${y}q11-${h * 0.25} -1-${h * 0.5}`, '#fff1dc', 8)}</g>`;
const ac = (x, y) => rect(x + 3, y + 4, 34, 22, '#000', 0.35) + rect(x, y, 34, 22, '#59606f') + rect(x, y, 34, 3, '#8f98a8') + `<circle cx="${x + 12}" cy="${y + 12.5}" r="7.5" fill="#262b38"/>` + line(`M${x + 23} ${y + 8}h8M${x + 23} ${y + 12}h8M${x + 23} ${y + 16}h8`, '#343a49', 2) + line(`M${x + 6} ${y + 22}v5M${x + 28} ${y + 22}v5`, '#20222c', 3);
const lantern = (x, y, c = '#ff4a3d', r = 11) => glow(x, y, r * 3.6, r * 3.6, c, 0.42) + line(`M${x} ${y - r * 1.7}v${r}`, '#120c14', 2) + `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.12}" fill="${c}"/><ellipse cx="${x - r * 0.1}" cy="${y + r * 0.1}" rx="${r * 0.5}" ry="${r * 0.85}" fill="${mix(c, '#ffe6a8', 0.65)}"/>` + rect(x - r * 0.5, y - r * 1.2, r, 3.5, '#3b1a1c') + rect(x - r * 0.5, y + r * 0.95, r, 3.5, '#3b1a1c') + line(`M${x} ${y + r * 1.2}v7`, '#e0a24a', 2);
/** A window: dark glass with a bit of sky in it, or a room with somebody's light, curtain and grille. */
const win = (x, y, w, h, c, extra = '') => rect(x - 3, y - 3, w + 6, h + 6, '#12101a') + (c
  ? glow(x + w / 2, y + h / 2, w * 1.25, h * 1.2, c, 0.28) + rect(x, y, w, h, mix(c, '#6a3c26', 0.25)) + rect(x, y, w, h * 0.55, c, 0.6) + extra + rect(x, y, w * 0.2, h, mix(c, '#3a2028', 0.62), 0.85) + rect(x, y, w, h, 'url(#down)', 0.35)
  : rect(x, y, w, h, '#151a2a') + `<path d="M${x} ${y + h}V${y + h * 0.5}L${x + w * 0.6} ${y}h${w * 0.2}z" fill="#56709a" opacity=".2"/>`)
  + line(`M${x + w / 2} ${y}v${h}M${x} ${y + h * 0.38}h${w}`, '#14111b', 3) + rect(x - 5, y + h + 2, w + 10, 5, '#5b5262') + rect(x - 5, y + h + 7, w + 10, 7, '#000', 0.3);
const cage = (x, y, w, h) => line(N(6, (i) => `M${x - 2 + i * (w + 4) / 5} ${y + h * 0.42}V${y + h + 1}`) + `M${x - 3} ${y + h * 0.42}h${w + 6}M${x - 3} ${y + h * 0.72}h${w + 6}`, '#8a93a6', 1.4, 0.75);

const oldTown = () => {
  let s = '', over = '';
  // Seven fronts, none the same width; the gap between two is an alley you can see down. [x, width, wall, roof line]
  const wall = (x, w, y, c) => rect(x, y, w, 300 - y, c) + rect(x, y, w, 300 - y, 'url(#wall)') + N(Math.ceil((112 - y) / 15), (i) => line(`M${x + ((i % 2) * 22)} ${y + 12 + i * 15}h${w - (i % 2) * 22}`, '#000', 1, 0.14)) + rect(x + w - 7, y, 7, 300 - y, mix(c, '#ffd2a0', 0.2), 0.5) + rect(x, y, 9, 300 - y, '#000', 0.28) + rect(x - 2, y, w + 4, 7, mix(c, '#ffffff', 0.2)) + rect(x, y + 7, w, 8, '#000', 0.3);
  const band = (x, w, c = '#16131d') => rect(x, 116, w, 9, c) + rect(x, 116, w, 2, '#7a6d74', 0.7) + rect(x, 125, w, 8, '#000', 0.3);
  const room = (x, y, w, h, c) => rect(x - 4, y - 4, w + 8, h + 4, '#17121b') + rect(x, y, w, h, mix(c, '#5a2f22', 0.45)) + `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#lampin)"/>`;
  const spill = (x, w, c) => glow(x + w / 2, 300, w * 0.8, 30, c, 0.6);

  // 1 the pawnshop: the bat and coin over the door, a high counter behind bars
  s += wall(0, 190, 26, '#46353f') + win(24, 46, 50, 50, '#f0b45e', who(54, 97, 44, '#4a2a26', '#b0763f', 1, false)) + win(108, 46, 50, 50, null) + cage(108, 46, 50, 50) + ac(75, 88) + band(0, 190);
  s += room(18, 160, 154, 140, '#ffb765') + rect(18, 232, 154, 68, '#5a2c26') + rect(18, 232, 154, 5, '#b9774a') + N(4, (i) => rect(26 + i * 37, 245, 30, 42, '#43201f')) + who(70, 232, 74, '#3a2024', '#c98848', 1, false) + line(N(11, (i) => `M${25 + i * 14} 164v68`), '#241820', 3) + rect(116, 160, 56, 140, '#2a1a20') + `<path d="M116 160h56v140h-56z" fill="#a03037" opacity=".85"/>` + text(144, 238, 38, '#f3c06a', '押') + line('M116 162h56', '#e06a5a', 3) + spill(18, 154, '#ffb765');
  over += glow(95, 143, 110, 42, '#ff4d63', 0.42) + rect(6, 130, 178, 27, '#240d18') + `<rect x="8" y="132" width="174" height="23" fill="none" stroke="#ff4d63" stroke-width="2"/>` + text(95, 152, 20, '#ffd2d2', '大 押 · 24H');
  // 2 the noodle shop: open front, a cook, steam, stools
  s += wall(190, 220, 8, '#33404a') + win(212, 32, 46, 60, null) + cage(212, 32, 46, 60) + win(280, 32, 46, 60, '#ffce78') + win(346, 32, 46, 60, '#7fb8c8') + rect(346, 32, 46, 60, '#4aa0c0', 0.25) + band(190, 220);
  s += line('M268 14v102M272 14v102', '#1d242c', 3) + room(204, 156, 192, 144, '#ffc873') + rect(204, 166, 192, 4, '#6b3d28') + N(5, (i) => rect(214 + i * 24, 172, 17, 24, ['#e8dcc0', '#c84a3c'][i % 2])) + who(255, 246, 88, '#e9dccb', '#ffffff', 1, false) + who(338, 246, 80, '#4a3036', '#e0a058', -1, false) + rect(348, 178, 40, 44, '#7a4a30') + N(3, (i) => rect(350, 188 + i * 13, 36, 2.5, '#3b2320') + N(4, (k) => rect(353 + k * 9, 180 + i * 13, 6, 8, ['#d8c8a8', '#b0523c', '#5b8a78'][(i + k) % 3])));
  s += rect(200, 246, 200, 54, '#6e3c2a') + rect(196, 242, 208, 7, '#d79a5c') + rect(200, 249, 200, 9, '#000', 0.3) + N(8, (i) => rect(204 + i * 25, 262, 19, 34, '#5a2f24')) + `<path d="M284 242q3-22 26-22t26 22z" fill="#9aa2ae"/><path d="M310 220q23 0 26 22h-9q-3-16-17-22z" fill="#e6ebf0"/>` + steam(304, 216, 66, 0.34) + N(3, (i) => rect(222 + i * 62, 280, 26, 5, '#c0453c') + line(`M${226 + i * 62} 285v15M${244 + i * 62} 285v15`, '#2a1a20', 3)) + awning(200, 130, 200, '#d8a72f') + spill(200, 200, '#ffc873');
  // 3 the alley: a ladder of lit windows a long way down it, a wire, a cat
  s += rect(410, 0, 92, 300, '#120f1b') + glow(456, 210, 62, 130, '#ff7a5a', 0.36) + `<path d="M440 40h32v230h-32z" fill="#33202f"/>` + N(9, (i) => rect(444 + (i % 3) * 9, 60 + i * 20, 6, 9, ['#ffc46b', '#5fb0b8', '#e07a5a'][(i * 2) % 3], 0.85)) + `<path d="M410 300V0h24l8 40v232z" fill="#1d1824"/><path d="M502 300V0h-24l-6 40v232z" fill="#251d2a"/><path d="M410 300l30-32h32l30 32z" fill="#3a2b36"/>` + who(458, 279, 50, '#0f0c14', '#c8765a') + line('M410 70q46 26 92 4M410 96q46 20 92-6', '#07060b', 2.5) + N(4, (i) => `<path d="M${424 + i * 18} ${80 + (i % 2) * 5}h14l-1 24h-12z" fill="${['#b8bec9', '#a5505a', '#4f8a92', '#c9a86a'][i]}"/><path d="M${424 + i * 18} ${80 + (i % 2) * 5}h5l-1 24h-3z" fill="#000" opacity=".3"/>`) + rect(484, 252, 18, 48, '#2f4a40') + rect(410, 262, 26, 38, '#39302c') + `<path d="M414 262q0-9 6-9l2-5 3 5q6 1 6 9z" fill="#0a080d"/>`;
  // 4 shut for the night: a roller door, posters, a tag
  s += wall(502, 168, 36, '#3a3547') + win(526, 54, 46, 44, null) + win(598, 54, 46, 44, '#e78a5c') + ac(562, 88) + band(502, 168) + rect(512, 148, 148, 152, '#14121a') + rect(516, 152, 140, 148, '#4b5262') + N(14, (i) => rect(516, 152 + i * 10.6, 140, 3, '#2c313e') + rect(516, 155 + i * 10.6, 140, 1.5, '#7b8496', 0.55)) + rect(516, 152, 140, 148, 'url(#down)', 0.7) + line('M538 262q22-52 40-14t30-24q10-12 26 6', '#e0487c', 7, 0.7) + line('M544 276q34 8 80-6', '#48b8b0', 5, 0.6) + `<g transform="rotate(-3 624 190)">${rect(606, 170, 34, 46, '#c9b48a')}${rect(610, 175, 26, 18, '#9a3a38')}${rect(610, 198, 26, 2.5, '#5a4a3a')}${rect(610, 204, 18, 2.5, '#5a4a3a')}</g>` + rect(524, 192, 26, 34, '#8fa0a4', 0.8) + rect(500, 134, 172, 14, '#201c29');
  // 5 herbal tea: two brass urns, bowls, a green light
  s += wall(670, 176, 16, '#2f4440') + win(694, 40, 54, 54, '#d8d07a', rect(730, 44, 14, 50, '#6a8a4a', 0.6)) + win(774, 40, 54, 54, null) + cage(774, 40, 54, 54) + band(670, 176);
  s += room(684, 158, 148, 142, '#d9d27c') + rect(684, 158, 148, 142, '#3a9a6a', 0.2) + N(3, (r) => rect(692, 184 + r * 22, 62, 3, '#3a2a22') + N(5, (k) => rect(695 + k * 12, 171 + r * 22, 9, 13, ['#c9b684', '#7a4a34', '#4f7a5a'][(r + k) % 3]))) + who(716, 252, 80, '#2f3a36', '#d8d890', 1, false) + N(2, (i) => { const x = 766 + i * 36; return `<path d="M${x - 14} 250v-30q0-14 14-16 14 2 14 16v30z" fill="#a8702c"/><path d="M${x + 3} 204q11 3 11 16v30h-8z" fill="#ffd98a"/><path d="M${x - 14} 250v-30q0-8 4-11v41z" fill="#5a3420"/>${rect(x - 5, 198, 10, 7, '#7a4a20')}${line(`M${x} 240v8`, '#3a2010', 4)}`; }) + rect(680, 250, 156, 50, '#355448') + rect(676, 247, 164, 6, '#a8c890') + N(4, (i) => `<path d="M${692 + i * 13} 247q1-6 5-6t5 6z" fill="#e6ddc4"/>`) + text(758, 284, 22, '#d9e8a8', '廿四味') + steam(766, 198, 40, 0.26) + awning(680, 130, 156, '#4fa06a') + spill(680, 156, '#cfe08a');
  // 6 the tea house: lattice upstairs, everyone in
  s += wall(846, 214, 30, '#4c3230') + rect(862, 48, 182, 60, '#1a1016') + glow(953, 78, 130, 55, '#ff9a4a', 0.36) + rect(866, 52, 174, 52, '#e79a4e') + rect(866, 52, 174, 26, '#ffc873', 0.5) + N(5, (i) => who(886 + i * 34, 106, [40, 46, 38, 44, 40][i], '#4a2420', '#a85a30', i % 2 ? -1 : 1, false)) + line(N(7, (i) => `M${866 + i * 29} 52v52`) + 'M866 66h174M866 92h174', '#2a1418', 3) + line(N(6, (i) => `M${873 + i * 29} 59l15 0M${880 + i * 29} 52v14`), '#2a1418', 2) + band(846, 214, '#3a1a1c') + `<path d="M838 34q8-2 14-12h202q6 10 14 12v5H838z" fill="#7a2a2a"/><path d="M852 22h202" stroke="#e08a5a" stroke-width="2"/>`;
  s += room(860, 152, 186, 148, '#ff9f55') + rect(864, 262, 54, 38, '#5a2a22') + rect(862, 258, 58, 5, '#c98a50') + `<path d="M878 258q-3-16 13-17 15 1 13 17z" fill="#3f6a5a"/><path d="M903 250q9-1 9-8" stroke="#3f6a5a" stroke-width="3.5" fill="none"/>` + steam(884, 238, 30, 0.25) + rect(868, 170, 46, 52, '#8a3a2a') + line('M868 170h46v52h-46z', '#e0a05a', 2) + text(891, 206, 30, '#ffd98a', '茶') + rect(924, 152, 58, 148, '#6a2a26') + rect(928, 158, 50, 142, '#ffbf70', 0.6) + line('M953 158v142M928 200h50M928 246h50', '#4a1c1e', 4) + N(3, (i) => rect(994, 262 - i * 16, 40, 13, '#d8b27a') + rect(994, 262 - i * 16, 40, 4, '#f2d8a4') + line(`M994 ${275 - i * 16}h40`, '#6a4226', 2)) + rect(988, 274, 54, 26, '#54291f') + steam(1008, 226, 60, 0.3) + rect(852, 134, 202, 18, '#3a1418') + text(953, 149, 15, '#ffcf86', '得 閒 茶 樓') + spill(860, 186, '#ff9f55');
  // 7 the repair shop: cold light, fans, cables
  s += wall(1060, 140, 14, '#363a52') + win(1082, 38, 40, 56, '#8a7ad0') + win(1142, 38, 40, 56, null) + ac(1140, 90) + band(1060, 140) + room(1072, 156, 116, 144, '#8f9ad8') + rect(1072, 156, 116, 144, '#3b4a9a', 0.35) + N(2, (i) => rect(1080 + i * 52, 166, 44, 34, '#4b5268') + `<circle cx="${1102 + i * 52}" cy="183" r="13" fill="#1d2233"/>` + line(`M${1102 + i * 52} 172v22M${1091 + i * 52} 183h22`, '#8f9ad8', 3)) + who(1106, 258, 78, '#23263c', '#b0b8f0', 1, false) + rect(1132, 214, 48, 40, '#2a3050') + rect(1136, 218, 40, 26, '#7fe0e0', 0.8) + rect(1068, 254, 124, 46, '#3b3f5e') + rect(1064, 251, 132, 5, '#a0a8e0') + rect(1066, 134, 128, 20, '#1a1630') + line('M1068 136h124v16h-124z', '#a98cff', 2) + text(1130, 150, 14, '#e6dcff', '冷 氣 · 電 器') + spill(1072, 116, '#8f8cf0');
  // everything hung out over the street goes last, so nothing cuts it in half
  over += line('M0 20Q150 46 300 18T600 20T900 14T1200 20', '#08070c', 2.5) + line('M0 34Q200 52 410 26T846 40T1200 34', '#08070c', 2);
  over += sign(411, 24, '麵家', '#f2c541', 26) + sign(672, 34, '涼茶', '#63d98a', 24) + sign(842, 40, '茶樓', '#ff8a4a', 25) + sign(1062, 26, '冷氣', '#a98cff', 23) + sign(500, 46, '藥房', '#3fd8cc', 21);
  over += lantern(868, 172) + lantern(1040, 172);
  return s + rect(0, 0, 1200, 300, 'url(#dusk)') + over + rect(0, 294, 1200, 6, '#2a222c') + rect(0, 293, 1200, 2, '#c89a78', 0.55);
};

const nightMarket = () => {
  let s = '', over = '';
  // the back of the street: shophouses in shadow, mostly signs
  const B = [[0, 150, 30], [150, 110, 8], [260, 170, 38], [430, 120, 16], [550, 160, 34], [710, 130, 6], [840, 170, 30], [1010, 190, 18]];
  B.forEach(([x, w, y], i) => { s += rect(x, y, w, 300 - y, ['#2b1a3c', '#231733', '#301b3a', '#271a3e'][i % 4]) + rect(x + w - 5, y, 5, 300 - y, '#a04a8a', 0.4) + rect(x, y, w, 4, '#6a4078') + N(Math.floor(w / 38), (k) => N(2, (r) => R() < 0.55 ? rect(x + 14 + k * 36, y + 16 + r * 34, 20, 22, ['#e0905a', '#b85a90', '#5a88b0', '#e8b46a'][Math.floor(R(4))], 0.75) + line(`M${x + 24 + k * 36} ${y + 16 + r * 34}v22`, '#1d1230', 2) : rect(x + 14 + k * 36, y + 16 + r * 34, 20, 22, '#150d22'))); });
  s += rect(0, 90, 1200, 210, 'url(#marketglow)');
  // people going by between and behind the stalls
  s += N(17, (i) => who(22 + i * 71 + R(14), 296, 112 + R(18), ['#2a1430', '#331a34', '#241232'][i % 3], ['#ff7a9a', '#ffb06a', '#6ac8c8'][i % 3], i % 2 ? -1 : 1));
  const stall = (x, w, c, lamp, body, front) => {
    s += rect(x + 4, 124, w - 8, 176, '#150a1c', 0.9) + glow(x + w / 2, 190, w * 0.62, 80, lamp, 0.75) + `<clipPath id="k${x}"><rect x="${x + 4}" y="120" width="${w - 8}" height="180"/></clipPath><g clip-path="url(#k${x})">${body}</g>`;
    s += line(`M${x + 5} 116v184M${x + w - 5} 116v184`, '#120b18', 6) + line(`M${x + 8} 130v104M${x + w - 9} 130v104`, mix(lamp, '#120b18', 0.3), 1.5) + rect(x, 238, w, 62, mix(c, '#1a0f22', 0.74)) + rect(x, 238, w, 62, 'url(#down2)') + rect(x - 4, 233, w + 8, 7, mix(c, '#ffe6c0', 0.35)) + rect(x, 240, w, 6, '#000', 0.35) + front + awning(x - 2, 100, w + 4, c, 25) + glow(x + w / 2, 300, w * 0.7, 24, lamp, 0.6);
    over += rect(x + w / 2 - 1, 128, 2, 16, '#0d0812') + glow(x + w / 2, 149, 44, 36, '#ffe2a0', 0.75) + `<circle cx="${x + w / 2}" cy="149" r="5.5" fill="#fff6dc"/>`;
  };
  // 1 skewers over charcoal
  stall(14, 212, '#e2445c', '#ff9a4a', who(86, 236, 92, '#3a1a24', '#ffb068', 1, false) + steam(140, 214, 84, 0.36) + steam(172, 212, 66, 0.26) + N(5, (i) => line(`M${36 + i * 11} 160v42`, '#d8b07a', 2) + N(3, (k) => rect(32 + i * 11, 166 + k * 11, 8, 8, ['#b8482c', '#d8783a', '#8a2f22'][(i + k) % 3]))),
    rect(112, 220, 96, 14, '#2a1a20') + N(12, (i) => rect(115 + i * 7.6, 219, 5, 3, ['#ff6a2a', '#ffc04a'][i % 2])) + N(7, (i) => line(`M${118 + i * 13} 217l9-5`, '#e0b888', 2) + rect(118 + i * 13, 211, 10, 6, '#a8452a')) + glow(160, 216, 62, 20, '#ff6a2a', 0.7) + text(76, 279, 26, '#ffd0a8', '串燒'));
  // 2 seafood: lit tanks
  stall(258, 236, '#2f9a98', '#5fd8d8', who(298, 236, 84, '#143038', '#8ae8e0', 1, false) + N(2, (r) => N(2, (k) => { const x = 336 + k * 74, y = 146 + r * 44; return rect(x, y, 68, 38, '#0d3a48') + rect(x + 2, y + 6, 64, 30, '#2f9cb0') + rect(x + 2, y + 6, 64, 8, '#a8f4ec', 0.7) + N(3, (i) => { const fx = x + 14 + i * 19, fy = y + 20 + ((i + k + r) % 2) * 8, f = ['#ff8a5a', '#f2d8b0', '#e0546a'][(i + k + r) % 3]; return `<path d="M${fx - 7} ${fy}q6-7 13 0l5-4v8l-5-4q-7 7-13 0z" fill="${f}"/>`; }) + line(`M${x} ${y}h68v38h-68z`, '#0a1c26', 3) + line(`M${x + 8} ${y + 34}V${y + 10}`, '#fff', 3, 0.3); })),
    N(4, (i) => `<path d="M${268 + i * 17} 233q2-11 9-11t9 11z" fill="${['#d8643c', '#c04a34'][i % 2]}"/>`) + text(376, 279, 26, '#c8fff4', '生猛海鮮'));
  // 3 a fortune teller: a small table, a curtain, a palm on a board
  stall(528, 158, '#8a5ad8', '#c88cff', rect(532, 124, 150, 110, '#3b1f5c') + N(8, (i) => rect(532 + i * 19, 124, 7, 110, '#582f80')) + who(606, 236, 88, '#1c1030', '#d8a8ff', -1, false) + glow(566, 214, 34, 34, '#7af0e0', 0.8) + rect(632, 154, 36, 50, '#e8d8b0') + `<path d="M640 196v-18l-3-10 4-1 4 9v-14h4v13l1-15h4v15l2-12h4l-1 32z" fill="#a83a3a"/>`,
    `<circle cx="566" cy="221" r="13" fill="#8af0e4"/><circle cx="562" cy="216" r="5" fill="#fff" opacity=".85"/>` + rect(554, 231, 24, 4, '#d8a24a') + text(606, 279, 27, '#ecd6ff', '算命'));
  // 4 chrome and spare hands
  stall(720, 214, '#3a6ae0', '#7ab0ff', rect(724, 124, 206, 110, '#12182e') + N(3, (r) => line(`M728 ${158 + r * 26}h202`, '#3b4a78', 2)) + N(4, (i) => `<g transform="translate(${832 + i * 25} 146)"><path d="M-6 0h12l-2 34h-8z" fill="#98a4b8"/><path d="M1 0h5l-2 34h-3z" fill="#e2ecf8"/><path d="M-5 34h10l2 12-3 1-2-8v12h-3V40l-2 9-3-1z" fill="${['#c2ccd8', '#d8a24a', '#c2ccd8', '#8ad8d8'][i]}"/><circle cy="18" r="3" fill="${['#5ff0e0', '#ff5a6e'][i % 2]}"/></g>`) + who(768, 236, 90, '#0e1428', '#8ac0ff', 1, false),
    N(5, (i) => rect(822 + i * 20, 224, 14, 9, ['#5ff0e0', '#ff5a8a', '#ffc04a'][i % 3])) + text(827, 279, 25, '#cfe2ff', '義肢 維修'));
  // 5 fruit and sugar cane
  stall(968, 200, '#e88a2c', '#ffcf6a', N(7, (i) => line(`M${984 + i * 7} 236l${i * 2 - 6}-96`, i % 2 ? '#8aa84a' : '#6a8a3a', 5)) + who(1062, 236, 86, '#4a2418', '#ffd08a', -1, false) + N(3, (i) => rect(1098, 160 + i * 25, 60, 4, '#4a2a20') + N(5, (k) => `<circle cx="${1104 + k * 12}" cy="${155 + i * 25}" r="6" fill="${['#e8503a', '#f0b03a', '#8ab84a'][i]}"/><circle cx="${1102 + k * 12}" cy="${153 + i * 25}" r="2" fill="#fff" opacity=".5"/>`)),
    N(3, (r) => N(8 - r, (k) => `<circle cx="${1052 + r * 6 + k * 13}" cy="${227 - r * 10}" r="7" fill="${['#f08a2a', '#e0702a'][(k + r) % 2]}"/>`)) + text(1040, 281, 25, '#fff0c8', '鮮榨果汁'));
  // hung over the street: signs on the fronts behind, then the lanterns on their wires
  over = sign(60, 14, '麻雀', '#ff3d7f', 20, 9) + sign(178, 10, '海鮮', '#3de8d8', 22, 9) + sign(300, 14, '按摩', '#a878ff', 19, 9) + sign(420, 10, '夜市', '#ffb84a', 23, 9) + sign(540, 14, '酒吧', '#3de8d8', 19, 9) + sign(660, 14, '算命', '#c07aff', 20, 9) + sign(780, 10, '豪華', '#ff5b45', 22, 9) + sign(900, 14, '電玩', '#4a9aff', 20, 9) + sign(1022, 14, '糖水', '#ff8ac0', 19, 9) + sign(1140, 10, '金行', '#ffc84a', 22, 9) + over
    + line('M0 78Q60 100 120 78T240 78T360 78T480 78T600 78T720 78T840 78T960 78T1080 78T1200 78', '#0a0610', 2) + N(20, (i) => lantern(30 + i * 60, 96, i % 3 === 1 ? '#ffab3d' : '#ff4a3d', i % 2 ? 9 : 11));
  return s + rect(0, 0, 1200, 300, 'url(#dusk)') + over + rect(0, 295, 1200, 5, '#26142c');
};

const docks = () => {
  let s = '', over = '';
  const RED = '#a34238', BLUE = '#2f6a92', TEAL = '#2b8178', RUST = '#b8692f', PLUM = '#66528e', GREY = '#6d7684';
  /** A container side on: ribs with a lit edge, corner castings, rust run down from the top, light from the lamp on `lit` side. */
  const box = (x, y, w, c, name, lit = 1, h = 74) => rect(x, y, w, h, mix(c, '#17131f', 0.2)) + N(Math.floor((w - 16) / 10), (i) => rect(x + 9 + i * 10, y + 8, 4, h - 16, '#000', 0.26) + rect(x + 13 + i * 10, y + 8, 1.6, h - 16, '#fff', 0.13))
    + N(4, () => { const q = x + 14 + R(w - 28); return `<path d="M${q} ${y + 7}h${4 + R(7)}l-3 ${16 + R(30)}z" fill="#4a2018" opacity=".5"/>`; })
    + rect(x, y, w, 7, mix(c, '#ffe0b0', 0.3)) + rect(x, y + 7, w, 3, '#000', 0.35) + rect(x, y + h - 8, w, 8, mix(c, '#0d0a14', 0.55)) + [[x, y], [x + w - 9, y], [x, y + h - 8], [x + w - 9, y + h - 8]].map(([a, b]) => rect(a, b, 9, 8, '#241f2a') + rect(a + 2.5, b + 2.5, 4, 3, '#000')).join('')
    + (name ? rect(x + w * 0.5 - 38, y + 24, 76, 25, mix(c, '#0d0a14', 0.6), 0.85) + text(x + w * 0.5, y + 43, 18, '#efe6d6', name) : '')
    + `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${lit > 0 ? 'right' : 'left'})"/>` + rect(x, y + h - 1.5, w, 3, '#07060b');
  /** The doors end of one: bars, handles, a plate. */
  const doors = (x, y, c, h = 74) => rect(x, y, 78, h, mix(c, '#17131f', 0.34)) + rect(x, y, 78, 6, mix(c, '#ffe0b0', 0.3)) + rect(x + 38, y + 6, 2.5, h - 12, '#0d0a12') + N(4, (i) => line(`M${x + 11 + i * 18.5} ${y + 6}v${h - 12}`, '#b0b6c0', 2.5, 0.75) + rect(x + 8 + i * 18.5, y + 42, 9, 4, '#d8dce2', 0.8)) + rect(x + 46, y + 14, 22, 13, '#e8e0cc', 0.7) + rect(x, y + h - 6, 78, 6, '#0d0a14', 0.6) + rect(x, y + h - 1.5, 78, 3, '#07060b');
  /** A yard lamp: the cone fades out before it lands, the pool lands under it. */
  const lamp = (x, c, dir = 1) => { over += line(`M${x} 300V52q0-14 ${14 * dir}-14h${24 * dir}`, '#0f0e16', 8) + line(`M${x + 2 * dir} 296V54`, mix(c, '#1b1f2b', 0.45), 1.6) + rect(x - 8, 268, 16, 32, '#15141d') + N(3, (i) => rect(x - 8, 272 + i * 9, 16, 4, '#d9a23a', 0.8)); const h = x + 42 * dir;
    over += `<path d="M${h - 15} 48h30l62 252h-154z" fill="url(#cone)"/>` + glow(h, 50, 60, 40, c, 0.9) + `<path d="M${h - 20} 34h40l5 12h-50z" fill="#232735"/>` + rect(h - 17, 46, 34, 4.5, '#fff1c8'); s += glow(h, 300, 105, 26, c, 0.75) + glow(h, 190, 120, 130, c, 0.22); };
  const hard = (x, y, flip = 1) => `<g transform="translate(${x} ${y}) scale(${flip} 1)"><path d="M-11 2q-1-15 11-15t11 13h5v3h-27z" fill="#f0b43a"/><path d="M-11 2q-1-15 11-15-6 4-6 16h-5z" fill="#8a5a1c" opacity=".6"/></g>`; // a hard hat

  // the fence at the back of the gaps: see-through, the harbour shows behind it
  const fence = (x, w) => line(N(Math.floor(w / 11), (i) => `M${x + i * 11} 196l11 104M${x + 11 + i * 11} 196l-11 104`), '#7a8298', 1, 0.42) + line(`M${x} 196h${w}`, '#8a92a6', 3) + line(N(Math.floor(w / 62) + 1, (i) => `M${x + i * 62} 184v116`), '#2a2d3a', 5) + line(N(Math.floor(w / 20), (i) => `M${x + 6 + i * 20} 186q8-12 14 0t-6 4`), '#a0a8ba', 1.4, 0.7);
  s += fence(258, 134) + fence(652, 100) + fence(1068, 134);
  // the first stack, three high, one end-on
  s += box(8, 78, 208, PLUM, 'HLC 88') + box(0, 152, 218, RUST, '海運 21') + box(6, 226, 172, RED, 'AHX 409') + doors(182, 226, TEAL);
  over += sign(238, 84, '海運', '#3de8d8', 24, 10) + line('M218 74h48', '#0c0b12', 4);
  // a man on his break by the lamp, crates under a tarpaulin
  s += who(300, 300, 116, '#1c1a28', '#ffb868') + hard(300, 193);
  s += rect(330, 258, 52, 42, '#6a4a32') + rect(330, 258, 52, 5, '#a87a4c') + line('M330 279h52M348 262v38M365 262v38', '#3a281e', 2.5) + `<path d="M322 262q4-24 20-25 20-5 32 3 13 5 15 24l-7 8-12-5-13 6-13-6-12 5z" fill="#2c6a8a"/><path d="M322 262q4-24 20-25l-7 32-6 3z" fill="#143448"/><path d="M342 237q20-5 32 3" stroke="#8ad0e8" stroke-width="2.5" fill="none"/>`;
  lamp(392, '#ffb04a');
  // the canteen cut out of a container, hatch up, somebody's dinner on
  s += box(436, 86, 214, BLUE, 'LBT 7', -1) + rect(436, 160, 214, 140, '#1f5a62') + N(20, (i) => rect(441 + i * 10.4, 160, 4, 140, '#000', 0.22)) + rect(436, 160, 214, 6, '#6ab8b4') + rect(454, 184, 136, 68, '#ffc873') + `<rect x="454" y="184" width="136" height="68" fill="url(#lampin)"/>`;
  s += rect(454, 184, 136, 3, '#6b3d28') + N(5, (i) => rect(462 + i * 15, 190, 11, 17, ['#e8dcc0', '#c84a3c'][i % 2])) + who(488, 252, 76, '#5a2f2a', '#ffd898', 1, false) + `<path d="M476 199q0-10 12-10t12 10z" fill="#f2ead8"/>` + `<path d="M536 252v-15h36v15z" fill="#8a929e"/><path d="M556 252v-15h16v15z" fill="#d8dee6"/>` + rect(532, 234, 44, 4, '#c4cad4') + steam(548, 230, 46, 0.42) + glow(522, 220, 100, 60, '#ffb765', 0.5);
  s += rect(446, 252, 152, 8, '#d79a5c') + rect(446, 260, 152, 6, '#000', 0.35) + `<path d="M450 184h144l12-22h-168z" fill="#2f7a80"/><path d="M450 184h144l3-6h-150z" fill="#0c2a30" opacity=".7"/>` + line('M438 162h168', '#a8e8e0', 2) + text(522, 180, 16, '#ffe9c0', '碼 頭 茶 檔') + rect(606, 176, 36, 124, '#143a42') + rect(611, 182, 26, 34, '#ffcf80', 0.85) + line('M624 182v34M611 199h26', '#143a42', 3) + rect(612, 246, 4, 12, '#c8d0d4');
  s += N(2, (i) => rect(462 + i * 74, 279, 30, 5, '#c0453c') + line(`M${467 + i * 74} 284v16M${487 + i * 74} 284v16`, '#17141d', 3)) + who(551, 279, 78, '#231f30', '#ffb868', -1, false) + glow(522, 300, 120, 28, '#ffc873', 0.7);
  over += lantern(444, 184, '#ff4a3d', 9) + lantern(601, 184, '#ff4a3d', 9);
  // a robot carrier walking a box through the gap: legs, beam, one eye
  s += rect(668, 34, 10, 250, '#39405a') + rect(812, 34, 10, 250, '#39405a') + rect(668, 34, 3, 250, '#8a96c0') + rect(812, 34, 3, 250, '#8a96c0') + rect(656, 22, 178, 20, '#4a5272') + rect(656, 22, 178, 4, '#a0acd4') + rect(656, 38, 178, 5, '#000', 0.4) + text(745, 38, 13, '#dfe6ff', 'HANG YUEN') + line('M702 42v62M790 42v62', '#aab2c8', 2) + rect(694, 100, 104, 8, '#d9a23a') + box(682, 108, 126, GREY, '', 1, 70)
    + [668, 812].map((x) => rect(x - 9, 262, 28, 16, '#262b3d') + `<circle cx="${x + 5}" cy="286" r="14" fill="#0b0a10"/><circle cx="${x + 5}" cy="286" r="6" fill="#4a5272"/>` + rect(x - 9, 262, 28, 3, '#5ff0e0') + glow(x + 5, 270, 40, 26, '#5ff0e0', 0.6)).join('') + glow(745, 12, 40, 30, '#ff5a4a', 0.9) + rect(740, 12, 10, 10, '#ff8a70') + glow(745, 178, 90, 50, '#5ff0e0', 0.25);
  s += who(752, 300, 104, '#1a1c2c', '#7ae8e0', -1) + hard(752, 204, -1);
  // the second stack, stepped, with a ladder and a tag
  s += box(858, 78, 180, TEAL, '安達', -1) + box(850, 152, 214, RED, 'HLC 88', -1) + doors(846, 226, RUST) + box(926, 226, 168, BLUE, '', -1);
  s += line('M1046 156V300M1062 156V300' + N(10, (i) => `M1046 ${166 + i * 14}h16`), '#c8ccd6', 2.5, 0.75) + line('M944 292q14-34 30-8t26-18q10-9 22 5', '#f05a8a', 5, 0.65);
  over += sign(842, 58, '貨倉', '#ff8a4a', 21, 10) + line('M826 48h34', '#0c0b12', 4);
  lamp(1092, '#ffb04a');
  // the gate: a hut with a light on, the arm across, oil drums
  s += rect(1138, 176, 58, 124, '#3a3547') + rect(1138, 176, 58, 124, 'url(#left)') + rect(1132, 168, 68, 10, '#5a5468') + rect(1132, 168, 68, 3, '#a89cb8') + rect(1144, 190, 46, 44, '#ffce78') + who(1167, 234, 60, '#3a2028', '#fff0c0', 1, false) + line('M1144 212h46M1167 190v44', '#241e2c', 2.5, 0.8) + glow(1167, 214, 60, 50, '#ffce78', 0.5) + rect(1140, 236, 54, 5, '#8a7f98') + text(1167, 262, 18, '#ffd0a0', '關閘');
  s += N(2, (i) => { const x = 1062 + i * 27, y = 262; return rect(x, y, 24, 38, ['#2f7a72', '#8c3b36'][i]) + rect(x + 17, y, 7, 38, '#ffd8a0', 0.3) + rect(x, y, 6, 38, '#000', 0.35) + `<ellipse cx="${x + 12}" cy="${y}" rx="12" ry="3.5" fill="#8a929e"/>` + line(`M${x} ${y + 13}h24M${x} ${y + 26}h24`, '#120f18', 2, 0.6); });
  return s + over + rect(0, 291, 1200, 9, '#c8922f') + N(41, (i) => `<path d="M${i * 30 - 30} 300l12-9h13l-12 9z" fill="#15131a"/>`) + rect(0, 291, 1200, 1.6, '#ffdc90') + `<rect y="291" width="1200" height="9" fill="url(#kerb)"/>`;
};

/** Wet flagstones: joints running to one point far off, and each light's own streak down it. Loops at 600. */
const floor = (a, b, lit, streaks) => rect(0, 0, 600, 120, 'url(#f)').replace('url(#f)', `url(#f)`) + N(5, (i) => line(`M0 ${[7, 20, 40, 68, 104][i]}h600`, '#000', 1 + i * 0.5, 0.3) + line(`M0 ${[8.5, 22, 42.5, 71, 107.5][i]}h600`, lit, 1, 0.1)) + N(5, (r) => { const y = [0, 7, 20, 40, 68, 104, 120]; return N(9, (k) => { const x = k * (600 / 8) + (r % 2) * 37; return line(`M${x} ${y[r]}L${x - 1 - r} ${y[r + 1]}`, '#000', 1 + r * 0.4, 0.26); }); })
  + `<g filter="url(#wet)">${streaks.map(([x, w, c, o]) => [x, x - 600, x + 600].map((q) => `<rect x="${q - w / 2}" y="0" width="${w}" height="104" fill="url(#s${c.slice(1)})" opacity="${o}"/>`).join('')).join('')}</g>`
  + [[120, 62, 74, 5], [352, 88, 96, 7], [520, 50, 54, 4]].map(([x, y, rx, ry], i) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${b}" opacity=".75"/><path d="M${x - rx * 0.8} ${y - ry * 0.55}Q${x} ${y - ry * 1.15} ${x + rx * 0.8} ${y - ry * 0.55}" stroke="${streaks[i][2]}" stroke-width="1.5" fill="none" opacity=".6"/><rect x="${x - 15}" y="${y - ry * 0.4}" width="34" height="1.6" fill="${streaks[i + 1][2]}" opacity=".8"/><rect x="${x - 34}" y="${y + ry * 0.2}" width="26" height="1.6" fill="${streaks[i][2]}" opacity=".7"/>`).join('') + line('M0 1h600', lit, 2, 0.45);
const FLOORS = {
  docks: ['#3a3547', '#120f1a', '#ffb868', [[70, 96, '#ffb04a', 0.55], [175, 24, '#3de8d8', 0.55], [280, 86, '#ffc873', 0.42], [380, 30, '#5ff0e0', 0.45], [465, 90, '#ffb04a', 0.5], [560, 24, '#ff5a4a', 0.5]]],
  oldTown: ['#4a3f49', '#17131c', '#ffc890', [[60, 80, '#ffb765', 0.5], [170, 26, '#ff4d63', 0.5], [270, 90, '#ffc873', 0.45], [385, 24, '#63d98a', 0.5], [470, 84, '#ff9f55', 0.5], [560, 26, '#a98cff', 0.5]]],
  nightMarket: ['#4b2a50', '#160c1e', '#ff9ac0', [[50, 70, '#ff9a4a', 0.55], [150, 30, '#ff3d7f', 0.6], [235, 70, '#5fd8d8', 0.45], [330, 26, '#ffb84a', 0.55], [425, 64, '#c88cff', 0.45], [530, 60, '#ff7a5a', 0.5]]],
};
const defs = (a = '#000', b = '#000', streaks = []) => `<defs>${[...used].map((c) => `<radialGradient id="g${c.slice(1)}"><stop stop-color="${c}" stop-opacity=".85"/><stop offset=".35" stop-color="${c}" stop-opacity=".38"/><stop offset=".7" stop-color="${c}" stop-opacity=".09"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join('')}
${[...new Set(streaks.map((s) => s[2]))].map((c) => `<linearGradient id="s${c.slice(1)}" x2="0" y2="1"><stop stop-color="${c}" stop-opacity=".9"/><stop offset=".45" stop-color="${c}" stop-opacity=".3"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient>`).join('')}
<linearGradient id="f" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>
<linearGradient id="down" x2="0" y2="1"><stop stop-color="#0a0610" stop-opacity=".75"/><stop offset="1" stop-color="#0a0610" stop-opacity="0"/></linearGradient>
<linearGradient id="down2" x2="0" y2="1"><stop stop-color="#0a0610" stop-opacity="0"/><stop offset="1" stop-color="#0a0610" stop-opacity=".6"/></linearGradient>
<linearGradient id="right"><stop stop-color="#0b0914" stop-opacity=".62"/><stop offset=".65" stop-color="#0b0914" stop-opacity=".2"/><stop offset="1" stop-color="#ffb868" stop-opacity=".16"/></linearGradient>
<linearGradient id="left"><stop stop-color="#ffb868" stop-opacity=".16"/><stop offset=".35" stop-color="#0b0914" stop-opacity=".2"/><stop offset="1" stop-color="#0b0914" stop-opacity=".6"/></linearGradient>
<linearGradient id="cone" x2="0" y2="1"><stop stop-color="#ffdc9a" stop-opacity=".34"/><stop offset=".55" stop-color="#ffb868" stop-opacity=".1"/><stop offset="1" stop-color="#ffb868" stop-opacity=".02"/></linearGradient>
<linearGradient id="kerb" x2="0" y2="1"><stop stop-color="#0b0914" stop-opacity=".2"/><stop offset="1" stop-color="#0b0914" stop-opacity=".65"/></linearGradient>
<linearGradient id="wall" x2="0" y2="1"><stop stop-color="#0d0b18" stop-opacity=".62"/><stop offset=".4" stop-color="#0d0b18" stop-opacity=".16"/><stop offset="1" stop-color="#0d0b18" stop-opacity=".3"/></linearGradient>
<radialGradient id="lampin" cx=".5" cy=".12" r=".95"><stop stop-color="#fff0c0" stop-opacity=".7"/><stop offset=".5" stop-color="#ffcf80" stop-opacity=".18"/><stop offset="1" stop-color="#2a1018" stop-opacity=".5"/></radialGradient>
<linearGradient id="marketglow" x2="0" y2="1"><stop stop-color="#ff6a9a" stop-opacity="0"/><stop offset=".5" stop-color="#ff7a7a" stop-opacity=".2"/><stop offset="1" stop-color="#2a1030" stop-opacity=".5"/></linearGradient>
<linearGradient id="dusk" x2="0" y2="1"><stop stop-color="#0d1030" stop-opacity=".0"/><stop offset=".5" stop-color="#140c20" stop-opacity=".1"/><stop offset="1" stop-color="#140c20" stop-opacity=".3"/></linearGradient>
<filter id="soft" x="-1" y="-.3" width="3" height="1.6"><feGaussianBlur stdDeviation="4"/></filter><filter id="wet" x="-.1" y="-.1" width="1.2" height="1.2"><feGaussianBlur stdDeviation="7 1"/></filter></defs>`;
const svg = (w, h, body, d) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${d}${body}</svg>`;
/** Whatever hangs over one end of the tile comes in at the other. */
const loop = (body) => `<g id="t">${body}</g><use href="#t" x="-1200"/><use href="#t" x="1200"/>`;

const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch(); const p = await b.newPage();
const bake = async (name, s, w, h, k) => {
  await p.setViewportSize({ width: Math.round(w * k), height: Math.round(h * k) });
  await p.setContent(`<body style="margin:0;background:transparent;overflow:hidden">${s.replace(/width="\d+" height="\d+"/, `width="${w * k}" height="${h * k}" style="display:block"`)}`);
  const png = (await p.screenshot({ omitBackground: true })).toString('base64');
  const webp = await p.evaluate(async (src) => { const im = new Image(); im.src = `data:image/png;base64,${src}`; await im.decode(); const c = new OffscreenCanvas(im.width, im.height); c.getContext('2d').drawImage(im, 0, 0); const u = new Uint8Array(await (await c.convertToBlob({ type: 'image/webp', quality: 0.84 })).arrayBuffer()); let t = ''; for (const x of u) t += String.fromCharCode(x); return btoa(t); }, png);
  fs.writeFileSync(`${OUT}/${name}.webp`, Buffer.from(webp, 'base64')); console.log(name, Math.round(webp.length * 0.75 / 1024), 'KB');
};
for (const [d, draw] of Object.entries({ docks, oldTown, nightMarket })) {
  used.clear(); const body = loop(draw()); await bake(`mid-${d}`, svg(1200, 300, body, defs()), 1200, 300, 1.25);
  used.clear(); const [a, c, lit, st] = FLOORS[d]; const f = floor(a, c, lit, st); await bake(`floor-${d}`, svg(600, 120, f, defs(a, c, st)), 600, 120, 1.5);
}
await b.close();
