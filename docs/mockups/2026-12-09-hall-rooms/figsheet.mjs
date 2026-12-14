// Mockup (2026-12-09): the profile figures up close, beside each person's portrait, so who-is-who can be judged: standing,
// a walk cycle, sitting, asleep. The twelve runners of the hall mockup's save (capture.mjs). Writes F-sheet.png and F-walk.png.
// Run: node docs/mockups/2026-12-09-hall-rooms/figsheet.mjs
import { createNewGame } from '../../../src/core/state.js';
import { portrait, faceOf } from '../../../src/ui/art.js';
import { chromium } from 'playwright';
import { figure, PF_CSS, PF_RIG, outfitOf } from './figure.mjs';
import { makeItem } from '../../../src/core/gear.js';

const out = new URL('./', import.meta.url).pathname;
const state = createNewGame({ seed: 11, startCrew: 'fresh' });
const ops = [...state.crew];
[['Ana Ruiz', 'Brass', 0], ['Kofi Mensah', 'Static', 1], ['Lin Yao', 'Thimble', 2], ['Dev Rao', 'Ledger', 3], ['Mei Ho', 'Kettle', 4], ['Sol Tan', 'Rivet', 0], ['Ari Wong', 'Sparrow', 1]].forEach(([name, handle, i]) => {
  const op = structuredClone(state.crew[i % state.crew.length]); op.id = `mk-${handle.toLowerCase()}`; op.name = name; op.handle = handle; op.age = 22 + i * 4; ops.push(op);
});
ops.find((o) => o.id === 'mk-kettle').age = 41; ops.find((o) => o.id === 'mk-ledger').age = 39;

const POSES = [['stand'], ['walk', 0.6], ['walk', 2.2], ['run', 1.2], ['sit'], ['type'], ['lie']];
let k = 0;
const cell = (op, pose, ph, left = false, build = 'real') => `<div class="cell${pose === 'lie' ? ' wide' : ''}"><span class="pf${left ? ' is-left' : ''}${pose === 'lie' ? ' is-shut' : ''}" data-pose="${pose}" data-ph="${ph ?? 0}" style="left:${pose === 'lie' ? 30 : 50}%;top:${pose === 'lie' ? 62 : 92}%">${figure(op, { id: `f${k++}`, blanket: '#55407a', build })}</span></div>`;
const row = (op, build = 'real') => `<div class="row"><div class="who">${portrait(op, { size: 96 })}<b>${op.handle}</b><small>${faceOf(op).monk ? 'robes' : outfitOf(op).kind}</small></div>${POSES.map(([p, ph]) => cell(op, p, ph, false, build)).join('')}${cell(op, 'walk', 0.6, true, build)}</div>`;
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
  await shot(page(head + order.map((op) => row(op)).join(''), 0.62), 'F-sheet.png', 1240);
  // a walk cycle, eight frames, large: Static
  const st = ops.find((o) => o.handle === 'Static');
  const frames = Array.from({ length: 8 }, (_, i) => `<div class="cell"><span class="pf" data-pose="walk" data-ph="${(i / 8) * Math.PI * 2}" style="left:50%;top:92%">${figure(st, { id: `w${i}` })}</span></div>`).join('');
  const runs = Array.from({ length: 8 }, (_, i) => `<div class="cell"><span class="pf" data-pose="run" data-ph="${(i / 8) * Math.PI * 2}" style="left:50%;top:92%">${figure(st, { id: `r${i}` })}</span></div>`).join('');
  await shot(page(`<div class="row">${frames}</div><div class="row">${runs}</div>`, 1.2), 'F-walk.png', 1300);
  // G (2026-12-10): the same people in the other body shapes
  for (const build of ['stocky', 'chibi']) await shot(page(head + order.map((op) => row(op, build)).join(''), 0.62), `G-sheet-${build}.png`, 1240);
  const home = order.slice(0, 5).concat(order.slice(5, 7));
  const line = (build, name) => `<div class="row"><div class="who"><b>${name}</b></div>${home.map((op) => `<div class="cell"><span class="pf" data-pose="stand" data-ph="0" style="left:50%;top:92%">${figure(op, { id: `l${k++}`, build })}<b>${op.handle}</b></span></div>`).join('')}</div>`;
  const faces = `<div class="row"><div class="who"></div>${home.map((op) => `<div class="cell" style="height:auto;display:grid;place-items:center;padding:6px 0;background:none">${portrait(op, { size: 80 })}</div>`).join('')}</div>`;
  await shot(page(faces + line('real', 'As built') + line('stocky', 'Stocky') + line('chibi', 'Chibi'), 1.0), 'G-lineup.png', 1080);
  const strip = (build, pose) => `<div class="row"><div class="who"><b>${build}</b><small>${pose}</small></div>${Array.from({ length: 8 }, (_, i) => `<div class="cell"><span class="pf" data-pose="${pose}" data-ph="${(i / 8) * Math.PI * 2}" style="left:50%;top:92%">${figure(st, { id: `g${k++}`, build })}</span></div>`).join('')}</div>`;
  await shot(page(['stocky', 'chibi'].flatMap((bd) => [strip(bd, 'walk'), strip(bd, 'run')]).join(''), 0.9), 'G-walk.png', 1200);
  // G, armour and weapons (2026-12-10): everyone in street plate with a weapon of the game's own (its drawing from ui/art.js gearArt)
  const ARMS = { Mist: ['rifle', 'custom'], Gale: ['bow', 'standard'], Valve: ['nunchaku', 'standard'], Static: ['pistol', 'verified'], Brass: ['rifle', 'standard'], Spool: ['pistol', 'standard'], Hex: ['rifle', 'premium'] };
  const kitOf = (op) => { const [t, tier] = ARMS[op.handle]; return makeItem(state, t, tier); };
  const items = Object.fromEntries(home.map((op) => [op.handle, kitOf(op)]));
  const kcell = (op, pose, ph, build, left = false) => `<div class="cell"><span class="pf${left ? ' is-left' : ''}" data-pose="${pose}" data-ph="${ph}" style="left:${pose === 'aim' ? 40 : 50}%;top:92%">${figure(op, { id: `k${k++}`, build, kit: 'armour', weapon: items[op.handle] })}</span></div>`;
  const KP = [['stand', 0], ['walk', 0.6], ['run', 1.2], ['aim', 0]];
  const khead = `<div class="row hd"><div class="who"></div>${['Standing', 'Walking', 'Running', 'Weapon up', 'Facing left'].map((t) => `<div class="cell"><i>${t}</i></div>`).join('')}</div>`;
  for (const build of ['real', 'stocky', 'chibi']) {
    const rows = home.map((op) => `<div class="row"><div class="who">${portrait(op, { size: 96 })}<b>${op.handle}</b><small>${items[op.handle].type === 'pistol' ? 'sidearm' : items[op.handle].type}</small></div>${KP.map(([p, ph]) => kcell(op, p, ph, build)).join('')}${kcell(op, 'aim', 0, build, true)}</div>`).join('');
    await shot(page(khead + rows, 0.75), `G-armour-${build}.png`, 920);
  }
  const kline = (build, name) => `<div class="row"><div class="who"><b>${name}</b></div>${home.map((op) => `<div class="cell"><span class="pf" data-pose="aim" data-ph="0" style="left:40%;top:92%">${figure(op, { id: `q${k++}`, build, kit: 'armour', weapon: items[op.handle] })}<b>${op.handle}</b></span></div>`).join('')}</div>`;
  await shot(page(faces + kline('real', 'As built') + kline('stocky', 'Stocky') + kline('chibi', 'Chibi'), 1.0), 'G-armour-lineup.png', 1080);
} finally { await b.close(); }
console.log('ok');
