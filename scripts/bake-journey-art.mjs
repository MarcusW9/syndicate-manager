// The journey screen's streets (ui/journey.js, 2026-12-25): for each district the far picture (ui/districtScenes.js, made to loop), and in
// front of it the street's sections and what passes close by (scripts/journey-sections.mjs; ui/journeyStreet.js picks a trip's), and the
// pavement, drawn here. Writes src/ui/art/journey/: far-<district>, floor-<district>, street-<district>-<section>, front-<district>-<n> (.webp). Run: node scripts/bake-journey-art.mjs
import fs from 'node:fs';
import { chromium } from 'playwright';
import { sceneSvg } from '../src/ui/districtScenes.js';
import { SECTIONS, CLOSE } from './journey-sections.mjs';
import { EXPEDITION_DISTRICTS as DISTRICTS } from '../src/data/expeditions.js';

const OUT = new URL('../src/ui/art/journey/', import.meta.url).pathname;
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true }); // everything in it is made here
const svg = (w, h, body, extra = '') => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${extra}${body}</svg>`;
const FLOOR = { docks: ['#3a2f3c', '#1a1620', '#ff9a5a'], oldTown: ['#4b4148', '#201b24', '#ffc46b'], nightMarket: ['#4a2c52', '#1d1226', '#ff5fa0'], heights: ['#1d4048', '#0a171c', '#54f0dc'], basin: ['#6a4c33', '#2a1c14', '#ffce86'] };
const floor = ([a, b, c]) => svg(600, 120, `<defs><linearGradient id="f" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="600" height="120" fill="url(#f)"/><path d="M0 1h600" stroke="${c}" stroke-opacity=".5" stroke-width="2"/><path d="M0 34h600M0 78h600" stroke="#000" stroke-opacity=".25" stroke-width="2"/><path d="M80 0L40 34M280 0L255 34M480 0L470 34M170 34L110 78M390 34L360 78M60 78L0 120M560 78L540 120M300 78L262 120" stroke="#000" stroke-opacity=".25" stroke-width="2"/><ellipse cx="180" cy="58" rx="70" ry="8" fill="${c}" opacity=".2"/><ellipse cx="455" cy="98" rx="90" ry="9" fill="${c}" opacity=".16"/>`);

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
  for (const x of SECTIONS[d]) await bake(`street-${d}-${x.id}`, svg(600, 300, x.draw()), 1.25);
  await bake(`floor-${d}`, floor(FLOOR[d]), 1.5);
  for (const [i, x] of CLOSE[d].entries()) await bake(`front-${d}-${i}`, svg(550, 200, `<g fill="#07070c" opacity=".92">${x}</g>`), 1);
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
