// Capture (2026-12-22, the small details on weapons, ui/gundetail.js): 80-84 each kind of weapon plain and detailed, one a frame; 85 the
// Shop, 86 the stash and 87 a runner's bag with weapons in them at 390 wide, 88 a weapon's sheet; page errors and sideways overflow fail.
// 89-94 are the rest of the armoury the same way: nunchaku, drones, decks and a rifle with no look yet; vests; trauma kits; ghost kits; charges
// and implants; folded bows; 95 the Shop's tools on a phone.
// Run: node scripts/capture-weapon-detail.mjs <out dir>
import { createNewGame } from '../src/core/state.js';
import { makeItem } from '../src/core/gear.js';
import { rollLook } from '../src/core/looks.js';
import { gearArt } from '../src/ui/art.js';
import { TOOL_FRAMES, RIFLE_LOOKS, SIDEARM_LOOKS, SHOTGUN_LOOKS, LINER_LOOKS, BOW_LOOKS } from '../src/data/gearLooks.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const [out] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const s = createNewGame({ seed: 23, startCrew: 'fresh' });
s.inbox = s.inbox.filter((m) => m.id !== 'welcome');
s.cash = 40000;
const op = s.crew[0];
op.gear = { armour: makeItem(s, 'vest', 'standard'), implants: [], bag: [{ item: makeItem(s, 'rifle', 'verified'), x: 0, y: 0 }, { item: makeItem(s, 'pistol', 'standard'), x: 0, y: 1 }] };
s.stash = ['rifle', 'pistol', 'shotgun', 'liner', 'bow'].flatMap((t) => [makeItem(s, t, 'standard'), makeItem(s, t, 'verified')]);

const KINDS = [['rifle', RIFLE_LOOKS, ['rifle', 'assault']], ['pistol', SIDEARM_LOOKS, ['pistol']], ['shotgun', SHOTGUN_LOOKS, ['shotgun']], ['liner', LINER_LOOKS, ['liner']], ['bow', BOW_LOOKS, ['bow']]];
const root = new URL('..', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5198', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 4000));
const b = await chromium.launch();
const problems = [];
try {
  let k = 80;
  for (const [kind, looks, types] of KINDS) {
    const rows = [];
    for (const [f, frame] of Object.keys(looks.frames).entries()) for (let i = 0; i < 2000; i++) {
      const type = types[i % types.length]; const tier = looks.frames[frame].tier ?? (f % 2 ? 'verified' : 'standard');
      const { look, name } = rollLook(s, `detail${i}`, tier, type);
      if (look.frame !== frame) continue;
      const item = { uid: `d${i}`, type, tier, look };
      const w = kind === 'pistol' ? 660 : 440;
      rows.push(`<div>${gearArt(item, { width: w, detail: false })}</div><div>${gearArt(item, { width: w })}</div><p>${name}</p>`);
      break;
    }
    const p = await b.newPage({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 2 });
    await p.setContent(`<body style="background:#0a0c0f;color:#c9ced6;font:14px sans-serif;margin:8px"><style>.g{display:grid;grid-template-columns:440px 440px;gap:4px 8px}p{grid-column:1/3;margin:0 0 8px}b{font-size:16px}svg{display:block}</style><div class="g"><b>Before</b><b>After</b>${rows.join('')}</div>`);
    await p.screenshot({ path: `${out}/${k}-${kind}-before-after.png`, fullPage: true });
    await p.close(); k += 1;
  }
  // The rest of the armoury: every frame, Standard and Verified.
  const framesOf = (type) => Object.keys(TOOL_FRAMES[type]).flatMap((frame) => ['standard', 'verified'].map((tier) => ({ item: { uid: `t${frame}`, type, tier, look: { frame } }, name: `${TOOL_FRAMES[type][frame].name}, ${tier}` })));
  const bows = Object.keys(BOW_LOOKS.frames).flatMap((frame) => ['alloy', 'anodised'].map((finish) => ({ item: { uid: `b${frame}`, type: 'bow', tier: 'standard', look: { frame, finish, glow: 'cyan' } }, folded: true, name: `${frame}, folded` })));
  const plain = (type) => ['standard', 'verified'].map((tier) => ({ item: { type, tier }, name: `${type}, ${tier}` }));
  const SETS = [['nunchaku-drones-decks', [...plain('nunchaku'), ...framesOf('drone'), ...framesOf('deck'), ...plain('rifle').map((x) => ({ ...x, name: `${x.name}, no look yet` }))]], ['vests', framesOf('vest')], ['trauma-kits', framesOf('medkit')], ['ghost-kits', framesOf('picks')], ['charges-implants', [...framesOf('charges'), ...framesOf('reflex'), ...framesOf('cortex')]], ['folded-bows', bows]];
  k = 89;
  for (const [name, list] of SETS) {
    const wide = k === 89; const w = wide ? 440 : 330;
    const p = await b.newPage({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 2 });
    await p.setContent(`<body style="background:#0a0c0f;color:#c9ced6;font:14px sans-serif;margin:8px"><style>.g{display:grid;grid-template-columns:${wide ? '440px 440px' : 'repeat(4,216px)'};gap:4px 8px}.c{display:contents}b{font-size:16px}p{margin:0 0 8px}svg{display:block}</style><div class="g">${wide ? '<b>Before</b><b>After</b>' : '<b>Before</b><b>After</b><b>Before</b><b>After</b>'}${list.map((x) => (wide ? `<div>${gearArt(x.item, { width: w, detail: false })}</div><div>${gearArt(x.item, { width: w })}<p>${x.name}</p></div>` : `<div>${gearArt(x.item, { width: w * 0.97, folded: x.folded, detail: false })}<p>${x.name}</p></div><div>${gearArt(x.item, { width: w * 0.97, folded: x.folded })}</div>`)).join('')}</div>`);
    await p.screenshot({ path: `${out}/${k}-${name}-before-after.png`, fullPage: true }); await p.close(); k += 1;
  }
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  p.on('pageerror', (e) => problems.push(e.message));
  const tap = async (sel) => { await p.locator(sel).filter({ visible: true }).first().click(); await p.waitForTimeout(400); };
  const shot = async (name) => { await p.screenshot({ path: `${out}/${name}.png` }); if (await p.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)) problems.push(`${name}: sideways overflow`); };
  await p.goto('http://localhost:5198/');
  await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, s);
  await p.reload(); await p.waitForTimeout(600);
  await tap('[data-action="nav"][data-id="tong"]'); await tap('[data-action="tong-tab"][data-id="armoury"]');
  await tap('[data-action="armoury-tab"][data-id="shop"]');
  await p.evaluate(() => [...document.querySelectorAll('h3.gear__slot, h3.tx-grp')].find((h) => /rifles/i.test(h.textContent))?.scrollIntoView({ block: 'start' }));
  await shot('85-shop-390');
  await p.evaluate(() => [...document.querySelectorAll('h3.gear__slot, h3.tx-grp')].find((h) => /tool|drone|kit/i.test(h.textContent))?.scrollIntoView({ block: 'start' }));
  await shot('95-shop-tools-390');
  await tap('[data-action="armoury-tab"][data-id="stash"]'); await shot('86-stash-390');
  await tap('.stashrow'); await shot('88-weapon-sheet-390'); await tap('.sheet__x[data-action="stash-close"]');
  await tap('[data-action="armoury-tab"][data-id="carried"]'); await tap(`[data-action="open-op"][data-tab="gear"][data-id="${op.id}"]`);
  await p.evaluate(() => document.querySelector('.bag__list, .bag')?.scrollIntoView({ block: 'center' })); await shot('87-runner-bag-390');
  console.log(problems.length ? `PROBLEMS: ${problems.join('; ')}` : 'no overflow, no page errors');
  if (problems.length) process.exitCode = 1;
} finally {
  await b.close();
  process.kill(-srv.pid);
}
