// Draws the Lucky Tide's pictures into src/ui/art/tide/ (2026-12-30, ui/luckyTide.js): every room (b- its back wall, s- what stands in it, l- its lamp), floors,
// stairs, the ship's side, decks, sky and water's edge. The drawings are the owner's mockup's (docs/mockups/2026-12-30-lucky-tide/source/art.mjs).
// The flying cars (car-*.webp) come from the car mockup and are not drawn here. Run: node scripts/bake-lucky-tide.mjs [id …] (only those pictures)
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import * as A from '../docs/mockups/2026-12-30-lucky-tide/source/art.mjs';

const { chromium } = createRequire('/')('playwright'), { W, H, ST, D } = A, OUT = new URL('../src/ui/art/tide/', import.meta.url).pathname;
const FONT = `<style>@font-face{font-family:Rajdhani;font-weight:700;src:url(data:font/woff2;base64,${readFileSync(new URL('../node_modules/@fontsource/rajdhani/files/rajdhani-latin-700-normal.woff2', import.meta.url)).toString('base64')})}</style>`;
const jobs = [], svg = (w, h, s, top = 0) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="position:absolute;left:0;top:${top}px;overflow:visible">${s}</svg>`;
const one = (id, w, h, s) => jobs.push([id, w, h, svg(w, h, s)]);
for (const r of Object.values(A.ROOMS).flat()) {
  one(`b-${r.id}`, W, H, A.shell(r.wall, W, H, []) + r.back() + (r.ports ?? []).map((x) => A.port(x, 84)).join('')); one(`s-${r.id}`, W, H, r.set()); one(`l-${r.id}`, 120, 260, A.lamp(r.lamp));
}
for (const [k, r] of Object.entries(A.WIDE)) { one(`b-${k}`, 2 * W, H, A.shell(r.wall, 2 * W) + r.back()); one(`s-${k}`, 2 * W, H, r.set()); one(`l-${k}`, 120, 260, A.lamp(r.lamp)); }
for (const [k, c] of [['hold', '#4c5652'], ['homes', '#6a5440'], ['cabins', '#7a3a3a']]) one(`f-${k}`, W, D, A.floor(c) + A.wet('#2ff3ff'));
// A stairwell nobody is using: a ladder on the wall between two portholes.
const ladder = `<g fill="none" stroke-linecap="round"><path d="M176 290V-10M264 290V-10" stroke="#000" stroke-width="16" opacity=".4"/><path d="M176 290V-10M264 290V-10" stroke="#c9774a" stroke-width="11"/>${Array.from({ length: 8 }, (_, i) => `<path d="M176 ${20 + i * 36}H264" stroke="#e0a070" stroke-width="9"/>`).join('')}</g>`;
one('b-well', W, H, A.shell('#465250', W, H, []) + A.port(80, 110) + A.port(360, 110) + ladder); one('l-well', 120, 260, A.lamp('#ffd090'));
one('ceil', W, D, A.ceil('#3a4442')); one('bulk', D, H, A.bulk()); one('chand', 300, 260, A.chandelier()); one('slab0', W, 60, A.slab(1, '#2ff3ff')); one('slab1', W, 60, A.slab(1, '#ff3fa4'));
one('koi', 1040, 450, A.koi()); one('drone', 240, 410, A.drone());
const long = Math.round(Math.hypot(W, ST));
one('stairwall', W, ST, A.stairWall('#465250')); one('tread', long, D, A.tread(long)); one('stairfront', W, ST, A.stairFront()); jobs.push(['rail', W, ST + 80, svg(W, ST, A.rail(), 80)]);
one('deck', W, 400, A.deck()); A.DECK.forEach((f, i) => one(`d${i}`, W, H, f())); A.ROOF.forEach((f, i) => one(`r${i}`, W, H, f()));
one('funnel', 420, 500, A.funnel()); one('mast', 400, 760, A.mast()); one('derrick', 460, 1000, A.derrick()); one('sling', 420, 1100, A.sling()); jobs.push(['boat', 580, 180, svg(580, 100, A.boat(), 80)]);
one('bow', 1300, 1510, A.bow()); for (const s of [0, 1, 3]) for (const n of [0, 1, 2, 3, 4]) one(`p${s}${n}`, W, 294, A.plate(s, n));
one('shutdoor', D, H, A.shutDoor()); one('stern', W, ST, A.stern()); one('sky', 1600, 800, A.sky());

const ids = process.argv.slice(2); if (ids.length) jobs.splice(0, jobs.length, ...jobs.filter(([id]) => ids.includes(id)));
const all = jobs.length, b = await chromium.launch(); let bytes = 0;
await Promise.all([0, 1, 2, 3].map(async () => {
  const p = await b.newPage({ viewport: { width: 1600, height: 1520 }, deviceScaleFactor: 1.4 });
  while (jobs.length) {
    const [id, w, h, html] = jobs.shift();
    await p.setContent(`${FONT}<body style="margin:0;background:transparent"><b style="font:700 20px Rajdhani;position:absolute;opacity:0">x</b>${html}`); await p.evaluate(() => document.fonts.ready);
    const png = (await p.screenshot({ omitBackground: true, clip: { x: 0, y: 0, width: w, height: h } })).toString('base64');
    const webp = await p.evaluate(async (src) => { const im = new Image(); im.src = `data:image/png;base64,${src}`; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; c.getContext('2d').drawImage(im, 0, 0); return c.toDataURL('image/webp', 0.78); }, png);
    const file = Buffer.from(webp.split(',')[1], 'base64'); bytes += file.length; writeFileSync(`${OUT}${id}.webp`, file);
  }
}));
await b.close(); console.log(all, 'pictures', Math.round(bytes / 1024), 'KB');
