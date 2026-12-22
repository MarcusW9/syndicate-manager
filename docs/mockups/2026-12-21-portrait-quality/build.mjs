// Mockup (2026-12-21): today's portraits beside three richer finishes, on the same runners.
//   node docs/mockups/2026-12-21-portrait-quality/build.mjs   (writes index.html, sheet.png and sheet-phone.png beside this file)
// Every picture on the page is baked to WebP here, so the page opens quickly; portrait-next.js draws them as live SVG.
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { portrait } from '../../../src/ui/art.js';
import { portraitNext } from './portrait-next.js';
import { money } from '../../../src/core/money.js';
import { STARTING_CREW } from '../../../src/data/operatives.js';
const here = new URL('.', import.meta.url).pathname;
const LOOKS = [['now', 'Today'], ['cut', 'A · Cut planes'], ['ink', 'B · Ink'], ['paint', 'C · Painted']];
const draw = (look, op, size) => (look === 'now' ? portrait(op, { size, detail: false }) : portraitNext(op, { size, look }));
const extra = [['r0', 'Nia Balogun', 24, 'tech'], ['r6', 'Ada Okoro', 30, 'muscle'], ['r7', 'Linh Tran', 31, 'face'], ['r0', 'Siu Fong Ho', 24, 'driver']].map(([id, name, age, role]) => ({ id, name, age, role, handle: name, condition: {} }));
const people = [...STARTING_CREW, ...extra], by = (h) => people.find((p) => p.handle === h);
const STATES = [['Rested', 'Cherry Tse', {}], ['Light injury', '', { injury: 'light' }], ['Critical injury', '', { injury: 'critical' }], ['Tired', '', { fatigue: 80 }], ['Neural load 85', '', { neuralLoad: 85 }]];

const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch(), p = await b.newPage();
await p.setContent('<canvas></canvas>');
const bake = (svg, px) => p.evaluate(async ([s, w]) => {
  const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')); await im.decode();
  const c = document.createElement('canvas'); c.width = c.height = w; c.getContext('2d').drawImage(im, 0, 0, w, w); return c.toDataURL('image/webp', 0.86);
}, [svg, px]);
const paintMs = (svgs) => p.evaluate(async (list) => { // draw each at 208px (a 104px portrait on a 2x phone) and force the pixels
  const out = []; for (const s of list) { const t = performance.now(); const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')); await im.decode(); const c = document.createElement('canvas'); c.width = c.height = 208; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, 208, 208); x.getImageData(0, 0, 1, 1); out.push(performance.now() - t); }
  return out.sort((a, z) => a - z)[Math.floor(out.length / 2)];
}, svgs);

const img = {}, cost = {};
for (const [look] of LOOKS) {
  for (const [i, op] of people.entries()) img[`${look}${i}`] = await bake(draw(look, op, 520), 520);
  for (const [i, s] of STATES.entries()) img[`${look}s${i}`] = await bake(draw(look, { ...by('Velvet'), condition: s[2] }, 300), 300);
  const svgs = people.map((op) => draw(look, op, 208));
  await paintMs(svgs); // warm up
  cost[look] = { kb: svgs.reduce((t, s) => t + s.length, 0) / svgs.length / 1024, ms: await paintMs([...svgs, ...svgs, ...svgs]) };
}
console.log(cost);
const pic = (k, size, alt = '') => `<img src="${img[k]}" width="${size}" height="${size}" alt="${alt}">`;
const base = cost.now.ms;
const NOTES = {
  now: 'About five flat planes a face. Hair is one shape, the neck is a post, every runner wears the same shirt.',
  cut: 'The same flat, hard-edged style with about four times the planes: brow, socket, cheekbone, jaw. Real eyes, hair in locks, a jacket that says the role.',
  ink: 'A comic panel: black contour, solid shadow, halftone, one block of city light. The boldest, and the furthest from the rest of the game.',
  paint: 'Soft light instead of hard edges, single strands of hair, skin grain, the street out of focus. The richest up close.',
};
const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Runner portrait options</title>
<meta name="claude:search" content="Compares today's runner portraits in a cyberpunk crew game with three more detailed versions: cut planes, ink and painted. Pick a runner to see all four large, then see them at in-game sizes, in a roster and when injured or tired. Dark street-terminal look. An art direction comparison or portrait mockup sheet.">
<meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Rajdhani:wght@500;600;700&display=swap">
<style>:root{color-scheme:dark;--bg:#0a0c11;--panel:#12161e;--line:#2a3342;--ink:#e6eaf1;--dim:#9aa5b6;--teal:#6fd6cb}
*{box-sizing:border-box;min-width:0}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 system-ui,sans-serif;overflow-x:clip}
main{max-width:1240px;margin:auto;padding:28px 16px 56px}h1,h2,h3{font-family:Rajdhani,system-ui,sans-serif;line-height:1.08;margin:0}h1{font-size:clamp(32px,5vw,46px)}h2{font-size:28px;margin:52px 0 6px}h3{font-size:21px}
p{margin:6px 0 0;color:var(--dim);max-width:68ch}img{display:block;height:auto;max-width:100%}
.who{display:flex;gap:8px;overflow-x:auto;padding:18px 0 14px}.who button{flex:none;width:76px;padding:0 0 6px;background:var(--panel);color:var(--dim);border:1px solid var(--line);font:600 14px Rajdhani,system-ui,sans-serif;cursor:pointer}.who img{width:100%}
.who button[aria-pressed=true]{border-color:var(--teal);color:var(--ink);box-shadow:inset 0 -3px var(--teal)}button:focus-visible{outline:2px solid var(--teal);outline-offset:2px}
.four{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}.four img,.cut{clip-path:polygon(0 0,calc(100% - 11.5%) 0,100% 11.5%,100% 100%,0 100%)}.four h3{margin-top:10px}.four p{font-size:15px}.four img{width:100%}
.sizes{display:flex;flex-wrap:wrap;gap:10px;align-items:flex-end;margin-top:10px}
.row{display:grid;grid-template-columns:52px 1fr auto;gap:12px;align-items:center;padding:8px 12px;border-bottom:1px dashed #263040}.row:last-child{border:0}.row b{display:block;font:600 18px/1.1 Rajdhani,system-ui,sans-serif}.row small{color:var(--dim);font-size:14px;text-transform:capitalize}.row em{font:600 17px Rajdhani,system-ui,sans-serif;color:var(--teal)}
.list{background:var(--panel);border:1px solid var(--line);margin-top:10px}
.scroll{overflow-x:auto;margin-top:14px}.st{display:grid;grid-template-columns:96px repeat(5,minmax(112px,1fr));gap:8px;min-width:720px;align-items:center;font:600 16px Rajdhani,system-ui,sans-serif}.st img{width:100%}
.cost{display:grid;gap:12px;margin-top:16px}.cost div{display:grid;grid-template-columns:120px 1fr;gap:12px;align-items:center}.cost b{font:600 18px Rajdhani,system-ui,sans-serif}.bar{display:flex!important;gap:10px;align-items:center;font-size:15px}.bar i{height:20px;background:var(--teal);flex:none;max-width:60%}
.pick{background:#dfe7ea;color:#10151c;padding:22px;margin-top:52px;clip-path:polygon(0 0,calc(100% - 22px) 0,100% 22px,100% 100%,0 100%)}.pick h2{margin:0 0 8px}.pick p{color:#2b3541}
@media(max-width:760px){.four{grid-template-columns:repeat(2,minmax(0,1fr))}.cost div{grid-template-columns:1fr;gap:4px}}</style></head><body><main>
<h1>Runner portraits: today and three richer versions</h1><p>Same runner in every column. Skin, hair, face shape, chrome and scars all come from the game's own seeds; only the drawing changes. Tap a face to switch.</p>
<div class="who" role="group" aria-label="Runner">${people.map((o, i) => `<button type="button" data-i="${i}" aria-pressed="${i === 0}">${pic(`cut${i}`, 76)}${o.handle}</button>`).join('')}</div>
<div class="four">${LOOKS.map(([k, name]) => `<section><img data-look="${k}" src="${img[`${k}0`]}" width="520" height="520" alt="${name}"><h3>${name}</h3><p>${NOTES[k]}</p></section>`).join('')}</div>
<h2>At the sizes the game uses</h2><p>104px on a runner's page, 48px in the roster, 32px on job picks.</p>
<div class="four" style="margin-top:14px">${LOOKS.map(([k, name]) => `<section><h3>${name}</h3><div class="sizes">${[104, 48, 32].map((s) => `<img data-look="${k}" src="${img[`${k}0`]}" width="${s}" height="${s}" alt="" style="width:${s}px">`).join('')}</div>
<div class="list">${STARTING_CREW.map((o, i) => `<div class="row"><span class="cut">${pic(`${k}${i}`, 48)}</span><span><b>${o.handle}</b><small>${o.role}</small></span><em>${money(o.wage)}</em></div>`).join('')}</div></section>`).join('')}</div>
<h2>Condition still shows on the face</h2><p>Velvet, with the game's own condition values.</p>
<div class="scroll"><div class="st"><span></span>${STATES.map((s) => `<span>${s[0]}</span>`).join('')}${LOOKS.map(([k, name]) => `<span>${name}</span>${STATES.map((_, i) => pic(`${k}s${i}`, 300, `${name}, ${STATES[i][0]}`)).join('')}`).join('')}</div></div>
<h2>What each costs to draw</h2><p>Median time for one portrait at 104px on a 2x screen, measured on this build machine; a phone is slower. The size is the drawing's code, made on the device and never downloaded.</p>
<div class="cost">${LOOKS.map(([k, name]) => `<div><b>${name}</b><span class="bar"><i style="width:${((cost[k].ms / Math.max(...LOOKS.map(([q]) => cost[q].ms))) * 60).toFixed(1)}%"></i>${cost[k].ms.toFixed(1)} ms${k === 'now' ? '' : ` (${(cost[k].ms / base).toFixed(1)}×)`}, ${cost[k].kb.toFixed(0)} KB</span></div>`).join('')}</div>
<section class="pick"><h2>Recommendation: A everywhere</h2><p>It fixes what looks unfinished today and stays inside the art rules (flat planes, hard light, no outlines), so it sits next to the district scenes, gear and enemy portraits. C could follow for the large portrait on a runner's page, drawn once and kept as an image. B breaks the no-outlines rule, so choosing it means restyling the other art too.</p>
<p>Not drawn yet in any version: hats, monks' robes, glasses, the respirator, jaw plate and full masks, the rifle on the back, career scars and the enemy uniforms.</p></section>
</main><script>{const I=${JSON.stringify(Object.fromEntries(LOOKS.map(([k]) => [k, people.map((_, i) => img[`${k}${i}`])])))};
document.querySelector('.who').addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;document.querySelectorAll('.who button').forEach(x=>x.setAttribute('aria-pressed',x===t));document.querySelectorAll('[data-look]').forEach(m=>{m.src=I[m.dataset.look][t.dataset.i]})})}</script></body></html>`;
writeFileSync(`${here}index.html`, html);
for (const [w, name] of [[1280, 'sheet'], [390, 'sheet-phone']]) { const q = await b.newPage({ viewport: { width: w, height: 900 } }); q.on('pageerror', (e) => console.log('ERR', e.message)); await q.goto(`file://${here}index.html`); await q.click('.who button:nth-child(5)'); await q.screenshot({ path: `${here}${name}.png`, fullPage: true }); console.log(w, await q.evaluate(() => document.documentElement.scrollWidth)); }
await b.close();
