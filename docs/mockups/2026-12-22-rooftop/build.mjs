// Builds the rooftop mockup's two made parts (2026-12-22): cast.js, the runners drawn by the game's own ui/figure.js and ui/art.js,
// and city.webp / roof.webp, the painted backdrop. Run: node docs/mockups/2026-12-22-rooftop/build.mjs (needs Playwright).
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { figure } from '../../../src/ui/figure.js';
import { portrait, gearArt, lightOf, faceOf } from '../../../src/ui/art.js';
const here = fileURLToPath(new URL('.', import.meta.url));
const { chromium } = createRequire('/')('playwright');

// ---- the cast
const op = (id, name, handle, o = {}) => ({ id, name, handle, role: 'combat', traits: [], stats: {}, gear: {}, age: 27, condition: { injury: 'healthy', fatigue: 0, morale: 70, neuralLoad: 0, burnout: 0 }, ...o });
let monk = null;
for (let i = 0; i < 4000 && !monk; i++) { const m = op(`mk${i}`, 'Suen Kai-ming', 'Incense', { background: 'monk' }); if (faceOf(m).monk === 'shaolin' && lightOf(m) === '#3de8d8') monk = m; }
const gun = op('rt5', 'Imani Okafor', 'Bluebird');
const watchers = [['rt15', 'Ho Tin-yau'], ['rt18', 'Ma Sze-wai'], ['rt20', 'Leung Sum'], ['rt19', 'Chow Yat-long'], ['rt26', 'Rafi Das'], ['rt11', 'Priya Nair'], ['rt28', 'Lo Wai'], ['rt27', 'Ip Tsz-ching']].map(([id, name]) => op(id, name, name));
const fig = (o, id) => figure(o, { id, build: 'sd', style: 'cool' });
const inner = (s) => s.slice(s.indexOf('>') + 1, s.lastIndexOf('</svg>'));
const cast = {
  nun: { handle: monk.handle, name: monk.name, light: lightOf(monk), svg: fig(monk, 'fn'), face: portrait(monk, { size: 96 }) },
  gun: { handle: gun.handle, name: gun.name, light: lightOf(gun), svg: fig(gun, 'fg'), face: portrait(gun, { size: 96 }) },
  shotgun: inner(gearArt({ type: 'shotgun' }, { carrier: gun, bare: true })),
  crowd: watchers.map((w, i) => fig(w, `cw${i}`)),
};
fs.writeFileSync(`${here}cast.js`, `// Made by build.mjs from the game's own art; don't edit.\nwindow.CAST = ${JSON.stringify(cast)};\n`);

// ---- the backdrop: the city (far, moves less) and the roof (1600 x 900 both)
let seed = 11; const R = (a = 1, b = 0) => { seed = (seed * 16807) % 2147483647; return b + (seed / 2147483647) * (a - b); };
const pick = (a) => a[Math.floor(R() * a.length)];
const CJK = `font-family="WenQuanYi Zen Hei" font-weight="700"`;
function tower(x, w, top, base, face, side, win, dens) {
  let s = `<path d="M${x} ${top}h${w}V${base}h${-w}z" fill="${face}"/><path d="M${x} ${top}h${w * 0.3}V${base}h${-w * 0.3}z" fill="${side}"/><path d="M${x + w - 2} ${top}h2V${base}h-2z" fill="#fff" opacity=".10"/>`;
  const gx = 13, gy = 17; let d = {};
  for (let y = top + 16; y < base - 12; y += gy) for (let i = x + 9; i < x + w - 9; i += gx) if (R() < dens) { const c = pick(win); d[c] = (d[c] ?? '') + `M${i.toFixed(0)} ${y}h6v8h-6z`; }
  for (const c in d) s += `<path d="${d[c]}" fill="${c}"/>`;
  if (R() < 0.5) s += `<path d="M${x + w * 0.5} ${top}v-${R(46, 14).toFixed(0)}" stroke="${face}" stroke-width="3"/>`;
  return s;
}
const row = (n, tops, base, face, side, win, dens, wR) => { let s = '', x = -30; while (x < 1640) { const w = R(wR[1], wR[0]); s += tower(Math.round(x), Math.round(w), Math.round(R(tops[1], tops[0])), base, pick(face), side, win, dens); x += w + R(n, -4); } return s; };
const sign = (x, y, text, col, size = 34) => { const h = text.length * (size + 8) + 16, w = size + 18; return `<g><rect x="${x - 10}" y="${y - 10}" width="${w + 20}" height="${h + 20}" fill="${col}" opacity=".35" filter="url(#b18)"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#150d1c" stroke="${col}" stroke-width="3"/>${[...text].map((c, i) => `<text x="${x + w / 2}" y="${y + 8 + size * 0.88 + i * (size + 8)}" font-size="${size}" text-anchor="middle" fill="${col}" ${CJK}>${c}</text>`).join('')}<rect x="${x + 4}" y="${y + 4}" width="${w - 8}" height="${h - 8}" fill="none" stroke="#fff" stroke-width="1" opacity=".45"/></g>`; };
const defs = `<defs><filter id="b18" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="18"/></filter><filter id="b6" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="6"/></filter><filter id="b40" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="40"/></filter>
<linearGradient id="sky" x2="0" y2="1"><stop offset="0" stop-color="#0c1233"/><stop offset=".45" stop-color="#2d2a62"/><stop offset=".78" stop-color="#8a3f78"/><stop offset="1" stop-color="#e2775f"/></linearGradient>
<linearGradient id="floor" x2="0" y2="1"><stop offset="0" stop-color="#4a4c74"/><stop offset=".5" stop-color="#3a3d62"/><stop offset="1" stop-color="#23264a"/></linearGradient>
<radialGradient id="pool"><stop offset="0" stop-color="#ffd9a0" stop-opacity=".5"/><stop offset=".6" stop-color="#ff9a7a" stop-opacity=".16"/><stop offset="1" stop-color="#ff9a7a" stop-opacity="0"/></radialGradient></defs>`;
const city = `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900">${defs}<rect width="1600" height="900" fill="url(#sky)"/>
<ellipse cx="500" cy="640" rx="620" ry="200" fill="#ff9f6e" opacity=".34" filter="url(#b40)"/><ellipse cx="1250" cy="600" rx="420" ry="180" fill="#ff5f8f" opacity=".28" filter="url(#b40)"/>
${row(22, [330, 470], 760, ['#6d4781', '#7a4a80'], '#5f3f78', ['#ffc7a0', '#ffdfb8'], 0.1, [46, 96])}
<rect y="420" width="1600" height="340" fill="#d5647a" opacity=".16"/>
${row(40, [270, 450], 800, ['#3f3468', '#47386d'], '#352c5c', ['#ffd590', '#8fe9e4', '#ffb0b8'], 0.16, [80, 150])}
<rect y="500" width="1600" height="300" fill="#a84a78" opacity=".15"/>
${row(150, [330, 480], 900, ['#231f49', '#29234f'], '#1b1a3f', ['#ffd37a', '#ffe9b8', '#6fe6dc', '#ff8fa6'], 0.2, [130, 230])}
${sign(214, 300, '大押', '#ff3d5f', 44)}${sign(520, 340, '麵家', '#f2d541', 38)}${sign(930, 268, '酒店', '#3de8d8', 46)}${sign(1310, 320, '涼茶', '#ff8a4a', 40)}${sign(1482, 250, '冷氣', '#b48cff', 38)}${sign(36, 360, '藥房', '#5fe39a', 36)}
</svg>`;

const Y0 = 566; // the foot of the back wall
const seam = (d, o = 0.35) => `<path d="${d}" stroke="#171a38" stroke-width="2.4" fill="none" opacity="${o}"/><path d="${d}" transform="translate(0 2.4)" stroke="#8b8fc0" stroke-width="1" fill="none" opacity="${o * 0.6}"/>`;
const puddle = (x, y, w, h, col) => { const p = `M${x - w} ${y}C${x - w * 0.9} ${y - h} ${x - w * 0.3} ${y - h * 0.7} ${x} ${y - h}S${x + w * 0.8} ${y - h * 0.9} ${x + w} ${y - h * 0.1}S${x + w * 0.3} ${y + h * 0.6} ${x + w * 0.1} ${y + h}S${x - w * 0.95} ${y + h * 0.9} ${x - w} ${y}Z`; return `<path d="${p}" fill="#20244f"/><path d="M${x - w * 0.86} ${y}C${x - w * 0.6} ${y - h * 0.8} ${x + w * 0.5} ${y - h * 0.9} ${x + w * 0.9} ${y - h * 0.1}" stroke="#8d86c4" stroke-width="2" fill="none" opacity=".7"/>${[[-0.45, 0.3], [-0.05, 0.42], [0.3, 0.22]].map(([a, b], i) => `<path d="M${x + w * a} ${y - h * (0.45 - i * 0.1)}h${w * b}M${x + w * (a + 0.05)} ${y + h * (0.05 + i * 0.05)}h${w * b * 0.7}" stroke="${col}" stroke-width="${h * 0.24}" stroke-linecap="round" opacity=".7"/>`).join('')}`; };
const shirt = (x, y, c, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-20 0L20 0L38 18L28 30L20 22L22 66L-22 66L-20 22L-28 30L-38 18Z" fill="${c}"/><path d="M-20 0L-4 0L-6 66L-22 66L-20 22L-28 30L-38 18Z" fill="#12153a" opacity=".34"/><path d="M20 0L38 18L28 30" stroke="#ffd9b0" stroke-width="2" fill="none" opacity=".6"/></g>`;
const sheet = (x, y, w, h, c) => `<g transform="translate(${x} ${y})"><path d="M0 0H${w}V${h}Q${w * 0.75} ${h - 8} ${w / 2} ${h}T0 ${h}Z" fill="${c}"/><path d="M${w * 0.2} 0V${h}M${w * 0.52} 0V${h - 3}M${w * 0.8} 0V${h - 4}" stroke="#12153a" stroke-width="7" opacity=".2"/></g>`;
const peg = (a) => a.map(([x, y]) => `<rect x="${x - 2}" y="${y - 6}" width="4" height="10" fill="#f2d541"/>`).join('');
const tank = (x, y, w, h, t) => `<g transform="translate(${x} ${y})"><path d="M14 ${h}V${h + 70}M${w - 14} ${h}V${h + 70}M14 ${h + 60}L${w - 14} ${h + 8}M14 ${h + 8}L${w - 14} ${h + 60}" stroke="#1b1c3e" stroke-width="8"/><path d="M0 14Q${w / 2} -14 ${w} 14V${h}H0Z" fill="#5a5f96"/><path d="M0 14Q${w * 0.2} 0 ${w * 0.34} -1V${h}H0Z" fill="#363a6b"/><path d="M${w - 9} 6L${w} 14V${h}H${w - 9}Z" fill="#ffb39a" opacity=".75"/><path d="M0 40H${w}M0 ${h - 22}H${w}" stroke="#262953" stroke-width="4"/><text x="${w * 0.6}" y="${h * 0.66}" font-size="44" text-anchor="middle" fill="#cfd3ff" opacity=".8" ${CJK}>${t}</text></g>`;
const ac = (x, y) => `<g transform="translate(${x} ${y})"><path d="M0 0H92V62H0Z" fill="#7d82b4"/><path d="M0 0H30V62H0Z" fill="#4a4e80"/><path d="M0 0H92V6H0Z" fill="#b8bce6"/><circle cx="58" cy="34" r="22" fill="#23264d"/><path d="M58 34m-18 0a18 18 0 0 1 14 -17M58 34m18 0a18 18 0 0 1 -14 17" stroke="#6a6fa4" stroke-width="7" fill="none"/><circle cx="58" cy="34" r="4" fill="#b8bce6"/></g>`;
const bulbs = (x0, y0, x1, y1, sag, n) => { let s = `<path d="M${x0} ${y0}Q${(x0 + x1) / 2} ${(y0 + y1) / 2 + sag * 2} ${x1} ${y1}" stroke="#14163a" stroke-width="3" fill="none"/>`; for (let i = 1; i < n; i++) { const t = i / n, q = 1 - t, x = q * q * x0 + 2 * q * t * (x0 + x1) / 2 + t * t * x1, y = q * q * y0 + 2 * q * t * ((y0 + y1) / 2 + sag * 2) + t * t * y1; const c = ['#ffd37a', '#ff8f6a', '#ff5f7f'][i % 3]; s += `<circle cx="${x}" cy="${y + 11}" r="17" fill="${c}" opacity=".4" filter="url(#b6)"/><path d="M${x} ${y}v6" stroke="#14163a" stroke-width="4"/><circle cx="${x}" cy="${y + 11}" r="6.5" fill="${c}"/><circle cx="${x - 1.5}" cy="${y + 9}" r="2.4" fill="#fff"/>`; } return s; };
const P = (x, z) => [x, Y0 + z]; void P;
const vp = [800, 120]; const ray = (xb) => { const t = (Y0 - vp[1]) / (900 - vp[1]); const x0 = vp[0] + (xb - vp[0]) * t; return `M${x0.toFixed(1)} ${Y0}L${xb} 900`; };
const roof = `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900">${defs}
${tank(1190, 268, 176, 160, '水')}
<path d="M0 ${Y0 - 48}H1600V${Y0 + 4}H0Z" fill="#4b4a7c"/><path d="M0 ${Y0 - 58}H1600V${Y0 - 44}H0Z" fill="#8f86ba"/><path d="M0 ${Y0 - 58}H1600V${Y0 - 54}H0Z" fill="#ffc2a4"/><path d="M0 ${Y0 - 44}H1600V${Y0 - 36}H0Z" fill="#2a2a58"/>
${[90, 270, 450, 640, 820, 1010, 1190, 1400, 1560].map((x) => `<path d="M${x} ${Y0 - 36}V${Y0}" stroke="#34335f" stroke-width="3"/>`).join('')}
<path d="M0 ${Y0}H1600V900H0Z" fill="url(#floor)"/><path d="M0 ${Y0}H1600V${Y0 + 16}H0Z" fill="#1c1e44" opacity=".6"/>
<ellipse cx="800" cy="716" rx="640" ry="150" fill="url(#pool)"/>
${[-900, -300, 260, 800, 1340, 1900, 2500].map((x) => seam(ray(x))).join('')}${[612, 676, 764].map((y) => seam(`M0 ${y}H1600`)).join('')}
${seam('M300 640l40 14l22 -6l50 22', 0.5)}${seam('M1210 800l-46 -12l-20 10l-60 -16', 0.5)}
<ellipse cx="800" cy="716" rx="440" ry="112" fill="none" stroke="#f4ecd8" stroke-width="7" opacity=".5" stroke-dasharray="120 6 60 4 200 9"/><ellipse cx="803" cy="718" rx="436" ry="110" fill="none" stroke="#f4ecd8" stroke-width="2" opacity=".4"/>
${puddle(560, 838, 120, 16, '#ff5f7f')}${puddle(1130, 632, 90, 10, '#3de8d8')}${puddle(1290, 812, 150, 20, '#ff9a5a')}${puddle(330, 690, 84, 11, '#f2d541')}
<g><path d="M-10 330H210V${Y0 + 26}H-10Z" fill="#3b3a6c"/><path d="M210 330L250 346V${Y0 + 6}L210 ${Y0 + 26}Z" fill="#7d5c8a"/><path d="M-10 318H222L258 336V350L214 334H-10Z" fill="#8f86ba"/><path d="M-10 318H222L258 336" stroke="#ffc2a4" stroke-width="4" fill="none"/><path d="M80 402H170V${Y0 + 26}H80Z" fill="#20224a"/><path d="M88 410H162V${Y0 + 26}H88Z" fill="#b4513f"/><path d="M88 410H112V${Y0 + 26}H88Z" fill="#7c3440"/><circle cx="152" cy="500" r="5" fill="#ffd37a"/><circle cx="125" cy="380" r="40" fill="#ffd37a" opacity=".5" filter="url(#b18)"/><path d="M110 372H140L134 390H116Z" fill="#ffe9b8"/></g>
<path d="M286 262V${Y0 + 2}M742 250V${Y0 - 40}" stroke="#1b1c3e" stroke-width="9"/><path d="M262 276H310M718 264H766" stroke="#1b1c3e" stroke-width="7"/><path d="M286 278Q520 320 742 266" stroke="#d8daf5" stroke-width="2.5" fill="none"/>
${sheet(322, 288, 92, 122, '#e9dcd2')}${shirt(468, 299, '#e2566a', 1.05)}${shirt(556, 299, '#f2c24a', 1)}${sheet(618, 291, 76, 92, '#5fb8c4')}${peg([[330, 288], [406, 294], [452, 298], [484, 299], [542, 298], [570, 297], [626, 292], [686, 283]])}
${ac(842, Y0 - 62)}${ac(946, Y0 - 62)}
<path d="M1430 ${Y0 + 4}V250" stroke="#1b1c3e" stroke-width="7"/><path d="M1392 262H1468M1400 290H1460M1410 318H1450" stroke="#1b1c3e" stroke-width="4"/>
<g transform="translate(1500 ${Y0 - 44})"><path d="M0 48V10" stroke="#1b1c3e" stroke-width="8"/><path d="M-44 -30Q-10 30 44 22Z" fill="#b8bce6"/><path d="M-44 -30Q-10 30 44 22L20 18Q-10 10 -44 -30Z" fill="#6a6fa4"/><path d="M0 -4L22 -34" stroke="#1b1c3e" stroke-width="4"/></g>
${bulbs(214, 330, 760, 236, 38, 13)}${bulbs(742, 254, 1200, 290, 40, 11)}${bulbs(1360, 300, 1640, 220, 26, 7)}
${[[1290, 600], [1356, 606]].map(([x, y]) => `<g transform="translate(${x} ${y})"><path d="M0 -40H58V10H0Z" fill="#c4483f"/><path d="M0 -40H20V10H0Z" fill="#8a2f3c"/><path d="M6 -30H52M6 -18H52M6 -6H52" stroke="#6d2433" stroke-width="4"/><path d="M0 -40H58V-35H0Z" fill="#ff9a7a"/></g>`).join('')}
<path d="M0 884H1600V900H0Z" fill="#0f1130"/><path d="M0 882H1600V886H0Z" fill="#7d76ab"/></svg>`;
const b = await chromium.launch(); const p = await b.newPage();
for (const [name, svg, q] of [['city', city, 0.82], ['roof', roof, 0.88]]) {
  const url = await p.evaluate(async ([svg, q]) => { const im = new Image(); im.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svg))); await im.decode(); const c = document.createElement('canvas'); c.width = 2240; c.height = 1260; c.getContext('2d').drawImage(im, 0, 0, 2240, 1260); return c.toDataURL('image/webp', q); }, [svg, q]);
  fs.writeFileSync(`${here}${name}.webp`, Buffer.from(url.split(',')[1], 'base64'));
}
await p.setContent(`<body style="margin:0;background:#000"><div style="position:relative;width:1600px;height:900px">${['city', 'roof'].map((n) => `<img style="position:absolute;left:0;top:0;width:1600px" src="data:image/webp;base64,${fs.readFileSync(`${here}${n}.webp`).toString('base64')}">`).join('')}</div>`);
await p.setViewportSize({ width: 1600, height: 900 });
if (process.argv[2]) await p.screenshot({ path: process.argv[2] });
await b.close();
console.log('monk', monk?.id, fs.readdirSync(here).map((f) => `${f} ${fs.statSync(here + f).size}`).join(', '));
