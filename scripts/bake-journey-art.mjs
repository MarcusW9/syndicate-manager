// The journey screen's streets (ui/journey.js, 2026-12-25): for each district the far picture (ui/districtScenes.js, made to loop), and in
// front of it the street, the pavement and what passes close by, drawn here. All of them loop. From docs/mockups/2026-12-25-journey-screen/.
// Writes src/ui/art/journey/{far,mid,floor,front}-<district>.webp. Run: node scripts/bake-journey-art.mjs
import fs from 'node:fs';
import { chromium } from 'playwright';
import { sceneSvg } from '../src/ui/districtScenes.js';
import { EXPEDITION_DISTRICTS as DISTRICTS } from '../src/data/expeditions.js';

const OUT = new URL('../src/ui/art/journey/', import.meta.url).pathname;
fs.mkdirSync(OUT, { recursive: true });
// ---- the street in front, a tile 1200 wide standing on y 300
let sd = 7; const R = (a = 1, b = 0) => { sd = (sd * 16807) % 2147483647; return b + (sd / 2147483647) * (a - b); }; const pick = (a) => a[Math.floor(R() * a.length)];
const cjk = (x, y, t, c, z = 26) => `<g><rect x="${x - z * 0.7}" y="${y - z}" width="${z * 1.4}" height="${t.length * z * 1.12 + 10}" rx="2" fill="#0b0d14" stroke="${c}" stroke-width="2.5"/>${[...t].map((k, i) => `<text x="${x}" y="${y + i * z * 1.12 + 2}" text-anchor="middle" font-size="${z}" font-weight="700" font-family="WenQuanYi Zen Hei,PingFang HK,Noto Sans CJK TC,sans-serif" fill="${c}">${k}</text>`).join('')}</g>`;
const glow = (x, y, r, c, o = 0.35) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#g${c.slice(1)})" opacity="${o}"/>`;
const lamp = (x, c) => `<path d="M${x} 300V70q0-14 16-14h18" stroke="#1b1f2b" stroke-width="7" fill="none"/><path d="M${x + 1.5} 300V72" stroke="#4a5268" stroke-width="1.5"/><path d="M${x + 26} 52h26l5 9h-36z" fill="#2a3042"/><path d="M${x + 24} 61h30l44 239h-118z" fill="${c}" opacity=".09"/><rect x="${x + 24}" y="60" width="30" height="4" fill="${c}"/>`;
const STREET = {
  docks() {
    let s = ''; const C = ['#8c3b36', '#2f5f86', '#2f7a72', '#a8632f', '#5b4a82'];
    const box = (x, y, w, c) => `<g><rect x="${x}" y="${y}" width="${w}" height="74" fill="${c}"/><path d="${Array.from({ length: Math.floor(w / 11) - 1 }, (_, i) => `M${x + 11 + i * 11} ${y + 7}v60`).join('')}" stroke="#000" stroke-opacity=".28" stroke-width="4"/><path d="M${x} ${y}h${w}v5h${-w}z" fill="#fff" opacity=".2"/><path d="M${x} ${y + 68}h${w}v6h${-w}z" fill="#000" opacity=".45"/><rect x="${x + w * 0.36}" y="${y + 24}" width="${w * 0.3}" height="22" fill="#000" opacity=".35"/><text x="${x + w * 0.51}" y="${y + 40}" font-size="15" font-weight="700" text-anchor="middle" fill="#e8e2d4" opacity=".85" font-family="Rajdhani,sans-serif">${pick(['AHX 409', '海運 21', 'HLC 88', 'LBT 7'])}</text></g>`;
    for (const [x, w, n] of [[20, 210, 3], [236, 170, 1], [520, 220, 2], [748, 200, 3], [1010, 160, 1]]) for (let i = 0; i < n; i++) s += box(x + (i % 2) * 8, 226 - i * 74, w, C[(x + i * 3) % 5]);
    return s + lamp(440, '#ffcf6b') + lamp(965, '#ffcf6b') + `<path d="M0 292h1200v8H0z" fill="#d9a23a"/><path d="${Array.from({ length: 40 }, (_, i) => `M${i * 30} 300l12-8h12l-12 8z`).join('')}" fill="#15131a"/>`;
  },
  oldTown() {
    let s = ''; const T = [['大押', '#ff4d63'], ['麵家', '#f2d541'], ['涼茶', '#7fe08a'], ['藥房', '#3de8d8'], ['茶樓', '#ff9a4a'], ['冷氣', '#b48cff']];
    for (let i = 0; i < 6; i++) {
      const x = i * 200; const wall = ['#3b2f3f', '#2f3645', '#40332f'][i % 3]; const [t, c] = T[i]; const shut = i % 3 === 1;
      s += `<rect x="${x}" y="20" width="200" height="280" fill="${wall}"/><path d="M${x} 20v280" stroke="#14121b" stroke-width="7"/><path d="M${x} 112h200v7H${x}z" fill="#14121b"/>`;
      for (const wx of [22, 112]) s += `<rect x="${x + wx}" y="40" width="58" height="56" fill="${R() < 0.6 ? '#e9b45c' : '#1b1e2c'}"/><path d="M${x + wx + 29} 40v56M${x + wx} 68h58" stroke="#191622" stroke-width="4"/>`;
      s += `<rect x="${x + 80}" y="78" width="27" height="19" fill="#8b909c"/><path d="M${x + 84} 83h19M${x + 84} 88h19M${x + 84} 93h19" stroke="#4d525f" stroke-width="2"/>`;
      s += shut ? `<rect x="${x + 14}" y="150" width="172" height="150" fill="#59606c"/><path d="${Array.from({ length: 11 }, (_, k) => `M${x + 14} ${160 + k * 13}h172`).join('')}" stroke="#363b46" stroke-width="3"/><path d="M${x + 60} 245q20-34 44-6t40-14" stroke="#c4567a" stroke-width="7" fill="none" opacity=".7"/>`
        : `<rect x="${x + 14}" y="150" width="172" height="150" fill="#ffca75"/><rect x="${x + 14}" y="150" width="172" height="150" fill="${c}" opacity=".18"/><path d="M${x + 24} 188h86M${x + 24} 220h86" stroke="#5a3a26" stroke-width="5"/>${[0, 1, 2, 3, 4].map((k) => `<rect x="${x + 28 + k * 16}" y="${172 + (k % 2) * 32}" width="10" height="16" fill="${pick(['#8c3b36', '#3e6b5b', '#7a5aa0'])}"/>`).join('')}<path d="M${x + 24} 250h92v50h-92z" fill="#6b4530"/><rect x="${x + 128}" y="172" width="48" height="128" fill="#3a2a2e"/>`;
      s += `<path d="M${x + 6} 128h188l10 30h-208z" fill="${c}"/><path d="${[0, 2, 4, 6].map((k) => `M${x + 6 + k * 23.5} 128h23.5l2 30h-26z`).join('')}" fill="#12101a" opacity=".38"/>` + cjk(x + 196, 42, t, c, 24);
    }
    return s + `<path d="M0 30Q150 58 300 30T600 30T900 30T1200 30" stroke="#0d0c12" stroke-width="2" fill="none"/>${[90, 420, 700, 1030].map((x) => `<path d="M${x} 40l20-3 5 26h-30z" fill="${pick(['#c9d0dc', '#d06a72', '#5aa0a8'])}"/>`).join('')}`;
  },
  nightMarket() {
    let s = `<rect y="0" width="1200" height="300" fill="#21122f"/>`; const C = ['#ff3d7f', '#3de8d8', '#ffb84a', '#a46bff', '#ff5b45'];
    s += Array.from({ length: 12 }, (_, i) => cjk(60 + i * 100, 30 + (i % 3) * 8, pick(['串燒', '海鮮', '麻雀', '按摩', '豪華', '夜市', '算命']), C[i % 5], 22)).join('');
    for (let i = 0; i < 5; i++) {
      const x = i * 240 + 10; const c = C[i];
      s += `<rect x="${x + 8}" y="140" width="204" height="160" fill="#ffc676"/><rect x="${x + 8}" y="140" width="204" height="90" fill="#7a2f3a" opacity=".55"/>`;
      s += [0, 1, 2, 3, 4, 5].map((k) => `<path d="M${x + 26 + k * 32} 150v16" stroke="#3a1c22" stroke-width="2"/><ellipse cx="${x + 26 + k * 32}" cy="180" rx="8" ry="15" fill="${['#c65a34', '#e09a4a', '#8d3a2a'][(i + k) % 3]}"/>`).join('');
      s += `<rect x="${x}" y="226" width="220" height="74" fill="#3a2140"/><path d="M${x} 226h220v8h-220z" fill="${c}"/><path d="M${x + 20} 226q18-26 36 0M${x + 150} 226q20-30 42 0" fill="#c9cdd8"/>`;
      s += `<path d="M${x - 8} 108h236l10 34h-256z" fill="${c}"/><path d="${[0, 2, 4, 6].map((k) => `M${x - 8 + k * 29.5} 108h29.5l1 34h-32z`).join('')}" fill="#fff4dc" opacity=".85"/>`;
      s += `<path d="M${x + 60} 204q-10-20 2-34t-2-30" stroke="#fff" stroke-width="7" opacity=".14" fill="none"/>`;
    }
    return s + `<path d="M0 92Q60 112 120 92T240 92T360 92T480 92T600 92T720 92T840 92T960 92T1080 92T1200 92" stroke="#0d0812" stroke-width="2" fill="none"/>${Array.from({ length: 20 }, (_, i) => `<ellipse cx="${30 + i * 60}" cy="106" rx="11" ry="13" fill="${i % 2 ? '#ff4a3d' : '#ffb23d'}"/><path d="M${22 + i * 60} 106h16" stroke="#fff" stroke-opacity=".35" stroke-width="2"/>`).join('')}`;
  },
  heights() {
    let s = '';
    for (let i = 0; i < 4; i++) {
      const x = i * 300;
      s += `<path d="M${x} 0h34v300h-34z" fill="#0c1b22"/><path d="M${x + 34} 0h5v300h-5z" fill="#54f0dc"/><rect x="${x + 39}" y="0" width="261" height="300" fill="#0f2a33" opacity=".72"/><path d="M${x + 70} 0L${x + 180} 0L${x + 70} 300H${x + 39}V90z" fill="#bff8f2" opacity=".07"/><path d="M${x + 169} 0v300M${x + 39} 120h261" stroke="#2f6d74" stroke-width="3"/>`;
      s += i % 2 ? `<rect x="${x + 70}" y="150" width="78" height="150" fill="#071116"/><path d="M${x + 109} 150v150" stroke="#54f0dc" stroke-width="2"/><path d="M${x + 88} 132h42" stroke="#ff5a6e" stroke-width="5"/>`
        : `<rect x="${x + 190}" y="36" width="92" height="62" fill="#061015" stroke="#54f0dc" stroke-width="2"/><path d="M${x + 218} 52l18 30 18-30" stroke="#54f0dc" stroke-width="7" fill="none"/>`;
      s += `<path d="M${x + 205} 258h78l-8 42h-62z" fill="#d6e6e6"/><path d="M${x + 205} 258h30l-4 42h-18z" fill="#91a9ab"/><path d="M${x + 244} 258q-34-20-36-56q26 14 36 56q-6-48 14-74q12 38-14 74q12-34 40-40q-6 32-40 40" fill="#3fa07c"/>`;
    }
    return s + `<path d="M0 294h1200v6H0z" fill="#54f0dc" opacity=".75"/>`;
  },
  basin() {
    let s = `<path d="M0 176h1200v90H0z" fill="#1f5a40"/><path d="${Array.from({ length: 10 }, (_, i) => `M${i * 120} 176h60l-30 90h-60z`).join('')}" fill="#287050"/>`;
    s += Array.from({ length: 8 }, (_, i) => `<g transform="translate(${i * 150} 118)"><rect width="146" height="58" fill="${['#7a2336', '#14584f', '#8a5a1c', '#2c3d75'][i % 4]}"/><path d="M0 0h146v4H0z" fill="#fff" opacity=".35"/><text x="73" y="38" text-anchor="middle" font-size="${i % 2 ? 24 : 27}" font-weight="700" fill="#fbeecb" font-family="Rajdhani,WenQuanYi Zen Hei,PingFang HK,sans-serif">${['RACE NIGHT', '金龍酒家', '馬場 1891', 'TOTE'][i % 4]}</text></g>`).join('');
    s += [150, 750].map((x) => `<path d="M${x} 118V-10M${x + 26} 118V-10" stroke="#3b3a3c" stroke-width="5"/><path d="M${x} 110l26-26l-26-26l26-26l-26-26l26-26" stroke="#3b3a3c" stroke-width="3" fill="none"/>`).join('');
    s += `<path d="M0 222h1200" stroke="#f4efe2" stroke-width="10"/><path d="M0 227h1200" stroke="#9f9a90" stroke-width="3"/>${Array.from({ length: 12 }, (_, i) => `<path d="M${i * 100 + 40} 224q-2 34-16 48" stroke="#e2dccd" stroke-width="7" fill="none"/>`).join('')}`;
    return s + `<path d="M0 266h1200v34H0z" fill="#5b3f2a"/><path d="M0 266h1200v5H0z" fill="#8a6140"/>`;
  },
};
const svg = (w, h, body, extra = '') => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${extra}${body}</svg>`;
const FLOOR = { docks: ['#3a2f3c', '#1a1620', '#ff9a5a'], oldTown: ['#4b4148', '#201b24', '#ffc46b'], nightMarket: ['#4a2c52', '#1d1226', '#ff5fa0'], heights: ['#1d4048', '#0a171c', '#54f0dc'], basin: ['#6a4c33', '#2a1c14', '#ffce86'] };
const floor = ([a, b, c]) => svg(600, 120, `<defs><linearGradient id="f" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="600" height="120" fill="url(#f)"/><path d="M0 1h600" stroke="${c}" stroke-opacity=".5" stroke-width="2"/><path d="M0 34h600M0 78h600" stroke="#000" stroke-opacity=".25" stroke-width="2"/><path d="M80 0L40 34M280 0L255 34M480 0L470 34M170 34L110 78M390 34L360 78M60 78L0 120M560 78L540 120M300 78L262 120" stroke="#000" stroke-opacity=".25" stroke-width="2"/><ellipse cx="180" cy="58" rx="70" ry="8" fill="${c}" opacity=".2"/><ellipse cx="455" cy="98" rx="90" ry="9" fill="${c}" opacity=".16"/>`);
const FRONT = { docks: '<path d="M80 200v-60q0-14 18-14t18 14v60zM74 138h48v11H74z"/>', oldTown: '<path d="M90 200V0h11v200zM80 150h31v50H80z"/>', nightMarket: '<path d="M90 200V0h8v200z"/><path d="M660 200v-60h-14v-10h76v10h-14v60h-8v-54h-32v54z"/>', heights: '<path d="M90 200V0h16v200z"/>', basin: '<path d="M60 200v-60h8v18h104v-18h8v60h-8v-28H68v28z"/>' };

const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1600, height: 800 } });
/** A drawing as a picture, `k` times its size, see-through where nothing is drawn. */
const bake = async (name, s, k) => {
  const [, w, h] = /width="(\d+)" height="(\d+)"/.exec(s);
  await p.setContent(`<body style="margin:0;background:transparent;overflow:hidden">${s.replace(/width="\d+" height="\d+"/, `width="${w * k}" height="${h * k}" style="display:block"`)}`);
  await p.setViewportSize({ width: Math.round(w * k), height: Math.round(h * k) });
  const png = (await p.screenshot({ omitBackground: true })).toString('base64');
  const webp = await p.evaluate(async (src) => {
    const im = new Image(); im.src = `data:image/png;base64,${src}`; await im.decode();
    const c = new OffscreenCanvas(im.width, im.height); c.getContext('2d').drawImage(im, 0, 0);
    const o = new Uint8Array(await (await c.convertToBlob({ type: 'image/webp', quality: 0.82 })).arrayBuffer()); let t = ''; for (const x of o) t += String.fromCharCode(x);
    return btoa(t);
  }, png);
  fs.writeFileSync(`${OUT}${name}.webp`, Buffer.from(webp, 'base64'));
};
for (const d of DISTRICTS) {
  await bake(`mid-${d}`, svg(1200, 300, STREET[d]()), 1.25);
  await bake(`floor-${d}`, floor(FLOOR[d]), 1.5);
  await bake(`front-${d}`, svg(1100, 200, `<g fill="#07070c" opacity=".92">${FRONT[d]}</g>`), 1);
  await p.setViewportSize({ width: 1600, height: 800 });
  await p.setContent(`<body style="margin:0;background:#07070c">${sceneSvg(d).replace('<svg', '<svg style="width:1600px;height:800px;display:block;overflow:hidden"')}`);
  await p.waitForTimeout(150);
  const png = (await p.screenshot()).toString('base64');
  const far = await p.evaluate(async (src) => {
    const im = new Image(); im.src = `data:image/png;base64,${src}`; await im.decode();
    const F = 220, X = 30, W = 1540 - F, H = 660, c = new OffscreenCanvas(W, H), g = c.getContext('2d'); // the picture's sides are darkened: X leaves them out
    g.drawImage(im, X, 0, W, H, 0, 0, W, H);
    const e = new OffscreenCanvas(F, H), k = e.getContext('2d'); k.drawImage(im, X + W, 0, F, H, 0, 0, F, H);
    const m = k.createLinearGradient(0, 0, F, 0); m.addColorStop(0, '#000'); m.addColorStop(1, '#0000'); k.globalCompositeOperation = 'destination-in'; k.fillStyle = m; k.fillRect(0, 0, F, H);
    g.drawImage(e, 0, 0);
    const out = new Uint8Array(await (await c.convertToBlob({ type: 'image/webp', quality: 0.8 })).arrayBuffer()); let s = ''; for (const x of out) s += String.fromCharCode(x);
    return btoa(s);
  }, png);
  fs.writeFileSync(`${OUT}far-${d}.webp`, Buffer.from(far, 'base64'));
}
await b.close();
console.log(fs.readdirSync(OUT).map((f) => `${f} ${Math.round(fs.statSync(OUT + f).size / 1024)} KB`).join('\n'));
