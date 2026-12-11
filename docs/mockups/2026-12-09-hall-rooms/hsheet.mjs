// Mockup H (2026-12-10; owner: "Can I see the chibi prototypes with a bit more cooler look"): the chibi people with a cooler
// look (figure.mjs style 'cool': sharper eyes and brows, a flat mouth, a jaw, techwear with neon piping in their own light, a
// looser stance), beside the chibi as it was, and on a taller chibi build (sd). The same people and face data as F and G.
// Writes H-lineup.png, H-sheet-cool.png, H-sheet-sd.png. Run: node docs/mockups/2026-12-09-hall-rooms/hsheet.mjs
import { createNewGame } from '../../../src/core/state.js';
import { portrait, faceOf } from '../../../src/ui/art.js';
import { chromium } from 'playwright';
import { figure, PF_CSS, PF_RIG, outfitOf } from './figure.mjs';

const out = new URL('./', import.meta.url).pathname;
const state = createNewGame({ seed: 11, startCrew: 'fresh' });
const ops = [...state.crew];
[['Ana Ruiz', 'Brass', 0], ['Kofi Mensah', 'Static', 1], ['Lin Yao', 'Thimble', 2], ['Dev Rao', 'Ledger', 3], ['Mei Ho', 'Kettle', 4], ['Sol Tan', 'Rivet', 0], ['Ari Wong', 'Sparrow', 1]].forEach(([name, handle, i]) => {
  const op = structuredClone(state.crew[i % state.crew.length]); op.id = `mk-${handle.toLowerCase()}`; op.name = name; op.handle = handle; op.age = 22 + i * 4; ops.push(op);
});
const order = ['Mist', 'Gale', 'Valve', 'Static', 'Brass', 'Spool', 'Hex', 'Thimble', 'Ledger', 'Kettle', 'Rivet', 'Sparrow'].map((h) => ops.find((o) => o.handle === h));
const home = order.slice(0, 7);
let k = 0;
const fig = (op, o) => figure(op, { id: `h${k++}`, blanket: '#55407a', ...o });
const page = (body, u) => `<!doctype html><html><head><style>
body { margin: 0; background: #0d1016; color: #e9eef2; font: 13px system-ui, sans-serif; --u: ${u}px; }
.row { display: flex; align-items: stretch; border-bottom: 1px solid #1e232c; }
.who { width: 120px; display: grid; justify-items: center; align-content: center; gap: 2px; padding: 6px; text-align: center; }
.who b { font-weight: 700; letter-spacing: .1em; text-transform: uppercase; } .who small { color: #8a93a6; }
.cell { position: relative; width: calc(130 * var(--u)); height: calc(230 * var(--u)); background: linear-gradient(180deg, #121620, #181d28 92%, #2a2f3a 92%, #20242c); }
.cell.wide { width: calc(250 * var(--u)); } .hd .cell { height: 26px; background: none; } .hd i { position: absolute; left: 8px; bottom: 4px; font-style: normal; color: #8a93a6; }
.cell + .cell { border-left: 1px solid #1e232c; }
${PF_CSS}
</style></head><body>${body}</body></html>`;

const b = await chromium.launch();
try {
  const shot = async (html, file, w) => {
    const p = await b.newPage({ viewport: { width: w, height: 400 }, deviceScaleFactor: 2 });
    await p.setContent(html); await p.addScriptTag({ content: PF_RIG });
    await p.evaluate(() => document.querySelectorAll('.pf').forEach((el, i) => window.PF.set(el.querySelector('svg'), el.dataset.pose, { frozen: 3 + i * 0.37, phase: +el.dataset.ph })));
    await p.waitForTimeout(100);
    await p.screenshot({ path: `${out}${file}`, fullPage: true }); await p.close();
  };
  // the lineup: portraits, then the chibi as it was, the cool chibi, the cool taller chibi
  const faces = `<div class="row"><div class="who"></div>${home.map((op) => `<div class="cell" style="height:auto;display:grid;place-items:center;padding:6px 0;background:none">${portrait(op, { size: 80 })}</div>`).join('')}</div>`;
  const line = (o, name, sub) => `<div class="row"><div class="who"><b>${name}</b><small>${sub}</small></div>${home.map((op) => `<div class="cell"><span class="pf" data-pose="stand" data-ph="0" style="left:50%;top:92%">${fig(op, o)}<b>${op.handle}</b></span></div>`).join('')}</div>`;
  await shot(page(faces + line({ build: 'chibi' }, 'Chibi', 'as in G') + line({ build: 'chibi', style: 'cool' }, 'Cool', 'same shape') + line({ build: 'sd', style: 'cool' }, 'Cool, taller', 'smaller head'), 1.0), 'H-lineup.png', 1080);
  // the sheet: every pose, both cool shapes
  const POSES = [['stand'], ['walk', 0.6], ['walk', 2.2], ['run', 1.2], ['sit'], ['type'], ['lie']];
  const cell = (op, pose, ph, left, o) => `<div class="cell${pose === 'lie' ? ' wide' : ''}"><span class="pf${left ? ' is-left' : ''}${pose === 'lie' ? ' is-shut' : ''}" data-pose="${pose}" data-ph="${ph ?? 0}" style="left:${pose === 'lie' ? 30 : 50}%;top:${pose === 'lie' ? 62 : 92}%">${fig(op, o)}</span></div>`;
  const row = (op, o) => `<div class="row"><div class="who">${portrait(op, { size: 96 })}<b>${op.handle}</b><small>${faceOf(op).monk ? 'robes' : outfitOf(op).kind}</small></div>${POSES.map(([p, ph]) => cell(op, p, ph, false, o)).join('')}${cell(op, 'walk', 0.6, true, o)}</div>`;
  const head = `<div class="row hd"><div class="who"></div>${['Standing', 'Walking', 'Walking', 'Running', 'Sitting', 'At a terminal', 'Asleep', 'Facing left'].map((t) => `<div class="cell${t === 'Asleep' ? ' wide' : ''}"><i>${t}</i></div>`).join('')}</div>`;
  await shot(page(head + order.map((op) => row(op, { build: 'chibi', style: 'cool' })).join(''), 0.62), 'H-sheet-cool.png', 1240);
  await shot(page(head + order.map((op) => row(op, { build: 'sd', style: 'cool' })).join(''), 0.62), 'H-sheet-sd.png', 1240);
} finally { await b.close(); }
console.log('ok');
