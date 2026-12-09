// Mockup (2026-12-09): the profile figures up close, beside each person's portrait, so who-is-who can be judged: standing,
// a walk cycle, sitting, asleep. The twelve runners of the hall mockup's save (capture.mjs). Writes F-sheet.png and F-walk.png.
// Run: node docs/mockups/2026-12-09-hall-rooms/figsheet.mjs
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
ops.find((o) => o.id === 'mk-kettle').age = 41; ops.find((o) => o.id === 'mk-ledger').age = 39;

const POSES = [['stand'], ['walk', 0.6], ['walk', 2.2], ['run', 1.2], ['sit'], ['type'], ['lie']];
let k = 0;
const cell = (op, pose, ph, left = false) => `<div class="cell${pose === 'lie' ? ' wide' : ''}"><span class="pf${left ? ' is-left' : ''}${pose === 'lie' ? ' is-shut' : ''}" data-pose="${pose}" data-ph="${ph ?? 0}" style="left:${pose === 'lie' ? 30 : 50}%;top:${pose === 'lie' ? 62 : 92}%">${figure(op, { id: `f${k++}`, blanket: '#55407a' })}</span></div>`;
const row = (op) => `<div class="row"><div class="who">${portrait(op, { size: 96 })}<b>${op.handle}</b><small>${faceOf(op).monk ? 'robes' : outfitOf(op).kind}</small></div>${POSES.map(([p, ph]) => cell(op, p, ph)).join('')}${cell(op, 'walk', 0.6, true)}</div>`;
const head = `<div class="row hd"><div class="who"></div>${['Standing', 'Walking', 'Walking', 'Running', 'Sitting', 'At a terminal', 'Asleep', 'Facing left'].map((t) => `<div class="cell${t === 'Asleep' ? ' wide' : ''}"><i>${t}</i></div>`).join('')}</div>`;
const page = (body, u) => `<!doctype html><html><head><style>
body { margin: 0; background: #0d1016; color: #e9eef2; font: 13px system-ui, sans-serif; --u: ${u}px; }
.row { display: flex; align-items: stretch; border-bottom: 1px solid #1e232c; }
.who { width: 120px; display: grid; justify-items: center; align-content: center; gap: 2px; padding: 6px; }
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
  // the people in the side view first (Mist, Gale, Valve, Static, Brass), then the rest
  const order = ['Mist', 'Gale', 'Valve', 'Static', 'Brass', 'Spool', 'Hex', 'Thimble', 'Ledger', 'Kettle', 'Rivet', 'Sparrow'].map((h) => ops.find((o) => o.handle === h));
  await shot(page(head + order.map(row).join(''), 0.62), 'F-sheet.png', 1240);
  // a walk cycle, eight frames, large: Static
  const st = ops.find((o) => o.handle === 'Static');
  const frames = Array.from({ length: 8 }, (_, i) => `<div class="cell"><span class="pf" data-pose="walk" data-ph="${(i / 8) * Math.PI * 2}" style="left:50%;top:92%">${figure(st, { id: `w${i}` })}</span></div>`).join('');
  const runs = Array.from({ length: 8 }, (_, i) => `<div class="cell"><span class="pf" data-pose="run" data-ph="${(i / 8) * Math.PI * 2}" style="left:50%;top:92%">${figure(st, { id: `r${i}` })}</span></div>`).join('');
  await shot(page(`<div class="row">${frames}</div><div class="row">${runs}</div>`, 1.2), 'F-walk.png', 1300);
} finally { await b.close(); }
console.log('ok');
