// Mockup, round 5 (2026-12-22): the owner's pick, strength 2, with the original mouths and every tattoo and accessory detailed.
//   node docs/mockups/2026-12-21-portrait-quality/build-pick.mjs   (writes pick.html, pick-sheet.png and pick-phone.png)
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { portrait } from '../../../src/ui/art.js';
import { portraitDetail } from './portrait-detail.js';
import { TATTOOS, WORN } from './pick-samples.js';
import { money } from '../../../src/core/money.js';
import { STARTING_CREW } from '../../../src/data/operatives.js';
const here = new URL('.', import.meta.url).pathname;
const LOOKS = [['now', 'Today'], ['pick', 'Detailed']];
const draw = (look, op, size) => (look === 'now' ? portrait(op, { size, detail: false }) : portraitDetail(op, { size, pick: true }));
const zoom = (s) => s.replace(/viewBox="[^"]*"/, 'viewBox="17 25 17 17"'); // the tattooed cheek, close up
const MOODS = [['rest', 'Rested', {}], ['light', 'Light injury', { injury: 'light' }], ['crit', 'Critical injury', { injury: 'critical' }], ['tired', 'Tired', { fatigue: 80 }], ['load', 'Neural load 85', { neuralLoad: 85 }]];

const extra = [['r0', 'Nia Balogun', 24, 'tech'], ['r6', 'Ada Okoro', 30, 'muscle'], ['r7', 'Linh Tran', 31, 'face'], ['r0', 'Siu Fong Ho', 24, 'driver']].map(([id, name, age, role]) => ({ id, name, age, role, handle: name, condition: {} }));
const people = [...STARTING_CREW, ...extra], by = (h) => people.find((p) => p.handle === h);
const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch(), p = await b.newPage();
await p.setContent('<canvas></canvas>');
const bake = (svg, px, grid = 0) => p.evaluate(async ([s, w, grid]) => { // grid: draw that small first, then enlarge with square pixels
  const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')); await im.decode();
  const c = document.createElement('canvas'); c.width = c.height = w; const x = c.getContext('2d'); if (grid) { const t = document.createElement('canvas'); t.width = t.height = grid; t.getContext('2d').drawImage(im, 0, 0, grid, grid); x.imageSmoothingEnabled = false; x.drawImage(t, 0, 0, w, w); } else x.drawImage(im, 0, 0, w, w); return c.toDataURL('image/webp', grid ? 1 : 0.86);
}, [svg, px, grid]);
const paintMs = (svgs) => p.evaluate(async (list) => { // draw each at 208px (a 104px portrait on a 2x phone) and force the pixels
  const out = []; for (const s of list) { const t = performance.now(); const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')); await im.decode(); const c = document.createElement('canvas'); c.width = c.height = 208; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, 208, 208); x.getImageData(0, 0, 1, 1); out.push(performance.now() - t); }
  return out.sort((a, z) => a - z)[Math.floor(out.length / 2)];
}, svgs);

const img = {}, cost = {};
for (const [look] of LOOKS) {
  for (const [i, op] of people.entries()) img[`${look}${i}`] = await bake(draw(look, op, 520), 520);
  for (const [m, , condition] of MOODS) img[`${look}-${m}`] = await bake(draw(look, { ...by('Velvet'), condition }, 300), 300);
  for (const [i, t] of TATTOOS.entries()) { img[`${look}t${i}`] = await bake(zoom(draw(look, t.op, 340)), 340); img[`${look}T${i}`] = await bake(draw(look, t.op, 340), 340); }
  for (const [i, t] of WORN.entries()) img[`${look}w${i}`] = await bake(draw(look, t.op, 340), 340);
  const svgs = people.map((op) => draw(look, op, 208));
  await paintMs(svgs); // warm up
  cost[look] = { kb: svgs.reduce((t, s) => t + s.length, 0) / svgs.length / 1024, ms: await paintMs([...svgs, ...svgs, ...svgs]) };
}
console.log(cost);
const pic = (k, size, alt = '') => `<img src="${img[k]}" width="${size}" height="${size}" alt="${alt}">`;
const NOTES = { now: 'The portraits in the game, untouched.', pick: 'Strength 2, with the mouth exactly as it is today and the tattoos and accessories drawn in full.' };
const pairs = (list, key) => `<div class="pairs">${list.map((t, i) => `<figure>${pic(`now${key}${i}`, 340, `${t.label}, today`)}${pic(`pick${key}${i}`, 340, `${t.label}, detailed`)}<figcaption>${t.label}</figcaption></figure>`).join('')}</div>`;
const card = ([k, name]) => `<section><img data-look="${k}" src="${img[`${k}0`]}" width="520" height="520" alt="${name}"><h3>${name}</h3><p>${NOTES[k]}</p></section>`;
const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Detailed portraits, tattoos and accessories</title>
<meta name="claude:search" content="Before and after pairs of a cyberpunk crew game's runner portraits: today's drawing beside a detailed one that keeps the simple mouths and adds finer tattoos, masks, hats, glasses, earrings and chrome. Pick a runner to see both large. A character art mockup sheet with dark, flat-shaded faces.">
<meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Rajdhani:wght@500;600;700&display=swap">
<style>:root{color-scheme:dark;--bg:#0a0c11;--panel:#12161e;--line:#2a3342;--ink:#e6eaf1;--dim:#9aa5b6;--teal:#6fd6cb}
*{box-sizing:border-box;min-width:0}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 system-ui,sans-serif;overflow-x:clip}
main{max-width:1240px;margin:auto;padding:28px 16px 56px}h1,h2,h3{font-family:Rajdhani,system-ui,sans-serif;line-height:1.08;margin:0}h1{font-size:clamp(32px,5vw,46px)}h2{font-size:28px;margin:52px 0 6px}h3{font-size:21px}
p{margin:6px 0 0;color:var(--dim);max-width:68ch}img{display:block;height:auto;max-width:100%}
.who{display:flex;gap:8px;overflow-x:auto;padding:18px 0 14px}.who button{flex:none;width:76px;padding:0 0 6px;background:var(--panel);color:var(--dim);border:1px solid var(--line);font:600 14px Rajdhani,system-ui,sans-serif;cursor:pointer}.who img{width:100%}
.who button[aria-pressed=true]{border-color:var(--teal);color:var(--ink);box-shadow:inset 0 -3px var(--teal)}button:focus-visible{outline:2px solid var(--teal);outline-offset:2px}
.four{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px 14px}.big{grid-template-columns:repeat(2,minmax(0,1fr));max-width:1060px}.moods{display:grid;grid-template-columns:96px repeat(5,minmax(104px,1fr));gap:8px;min-width:700px;align-items:center;font:600 17px Rajdhani,system-ui,sans-serif}.moods img{width:100%}.team{display:grid;grid-template-columns:repeat(9,minmax(84px,1fr));gap:6px;min-width:800px;margin:8px 0 18px}.team img{width:100%}[data-look=pixel],.px img{image-rendering:pixelated}.four img,.cut{clip-path:polygon(0 0,calc(100% - 11.5%) 0,100% 11.5%,100% 100%,0 100%)}.four h3{margin-top:10px}.four p{font-size:15px}.four img{width:100%}
.sizes{display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end;margin-top:10px}
.row{display:grid;grid-template-columns:52px 1fr auto;gap:12px;align-items:center;padding:8px 12px;border-bottom:1px dashed #263040}.row:last-child{border:0}.row b{display:block;font:600 18px/1.1 Rajdhani,system-ui,sans-serif}.row small{color:var(--dim);font-size:14px;text-transform:capitalize}.row em{font:600 17px Rajdhani,system-ui,sans-serif;color:var(--teal)}
.list{background:var(--panel);border:1px solid var(--line);margin-top:10px}
.scroll{overflow-x:auto;margin-top:14px}.st{display:grid;grid-template-columns:96px repeat(5,minmax(112px,1fr));gap:8px;min-width:720px;align-items:center;font:600 16px Rajdhani,system-ui,sans-serif}.st img{width:100%}
.pairs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px;margin-top:16px}.pairs figure{margin:0;display:grid;grid-template-columns:1fr 1fr;gap:4px}.pairs img{width:100%}.pairs figcaption{grid-column:1/-1;font:600 18px Rajdhani,system-ui,sans-serif}.cost{display:grid;gap:12px;margin-top:16px}.cost div{display:grid;grid-template-columns:120px 1fr;gap:12px;align-items:center}.cost b{font:600 18px Rajdhani,system-ui,sans-serif}.bar{display:flex!important;gap:10px;align-items:center;font-size:15px}.bar i{height:20px;background:var(--teal);flex:none;max-width:60%}
.pick{background:#dfe7ea;color:#10151c;padding:22px;margin-top:52px;clip-path:polygon(0 0,calc(100% - 22px) 0,100% 22px,100% 100%,0 100%)}.pick h2{margin:0 0 8px}.pick p{color:#2b3541}
@media(max-width:760px){.pairs{grid-template-columns:1fr}.big{grid-template-columns:1fr}.four{grid-template-columns:repeat(2,minmax(0,1fr))}.list{display:none}.cost div{grid-template-columns:1fr;gap:4px}}</style></head><body><main>
<h1>Detailed, with the original mouths</h1><p>Strength 2 from the last page. The mouths are back to today's, and the tattoos and accessories now carry detail too. Tap a face to switch.</p>
<div class="who" role="group" aria-label="Runner">${people.map((o, i) => `<button type="button" data-i="${i}" aria-pressed="${i === 0}">${pic(`now${i}`, 76)}${o.handle}</button>`).join('')}</div>
<div class="four big">${LOOKS.map(card).join('')}</div>
<h2>Tattoos, close up</h2><p>All six cheek designs. Today on the left, detailed on the right. Each keeps its shape and its colour.</p>
${pairs(TATTOOS, 't')}
<h2>The same tattoos on the whole face</h2>
${pairs(TATTOOS, 'T')}
<h2>Accessories</h2><p>Today on the left, detailed on the right. These are generated runners who happen to wear each one.</p>
${pairs(WORN, 'w')}
<h2>A whole tong</h2>
<div class="scroll">${LOOKS.map(([k, name]) => `<h3>${name}</h3><div class="team">${people.map((o, i) => pic(`${k}${i}`, 130, o.handle)).join('')}</div>`).join('')}</div>
<h2>Injuries, tiredness and neural load</h2><p>Velvet, with the game's own condition values. These still come from today's drawing.</p>
<div class="scroll"><div class="moods"><span></span>${MOODS.map(([, t]) => `<span>${t}</span>`).join('')}${LOOKS.map(([k, name]) => `<span>${name}</span>${MOODS.map(([m, t]) => pic(`${k}-${m}`, 300, `${name}, ${t}`)).join('')}`).join('')}</div></div>
<h2>At the sizes the game uses</h2><p>104px on a runner's page, 48px in the roster, 32px on job picks.</p>
<div class="four" style="margin-top:14px">${LOOKS.map(([k, name]) => `<section><h3>${name}</h3><div class="sizes">${[104, 48, 32].map((z) => `<img data-look="${k}" src="${img[`${k}0`]}" width="${z}" height="${z}" alt="" style="width:${z}px">`).join('')}</div>
<div class="list">${STARTING_CREW.map((o, i) => `<div class="row"><span class="cut">${pic(`${k}${i}`, 48)}</span><span><b>${o.handle}</b><small>${o.role}</small></span><em>${money(o.wage)}</em></div>`).join('')}</div></section>`).join('')}</div>
<section class="pick"><h2>Before this goes in the game</h2><p>Still drawn as today: the rifle on the back, career scars and enemy uniforms. Monks' robes have only a light touch.</p>
<p>Draw time per portrait on this build machine: ${LOOKS.map(([k, name]) => `${name} ${cost[k].ms.toFixed(1)} ms`).join(', ')}.</p></section>
</main><script>{const I=${JSON.stringify(Object.fromEntries(LOOKS.map(([k]) => [k, people.map((_, i) => img[`${k}${i}`])])))};
document.querySelector('.who').addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;document.querySelectorAll('.who button').forEach(x=>x.setAttribute('aria-pressed',x===t));document.querySelectorAll('[data-look]').forEach(m=>{m.src=I[m.dataset.look][t.dataset.i]})})}</script></body></html>`;
writeFileSync(`${here}pick.html`, html);
for (const [w, name] of [[1280, 'pick-sheet'], [390, 'pick-phone']]) { const q = await b.newPage({ viewport: { width: w, height: 900 } }); q.on('pageerror', (e) => console.log('ERR', e.message)); await q.goto(`file://${here}pick.html`); await q.click('.who button:nth-child(5)'); await q.screenshot({ path: `${here}${name}.png`, fullPage: true }); console.log(w, await q.evaluate(() => document.documentElement.scrollWidth)); }
await b.close();
