// Capture (2026-12-08, Tong in the instrument look): Tong › Halls, Armoury (Stash, Carried, Shop, sell mode) and the Elders' Table on a
// tong a few weeks on (the day-15 save, seed 11, filled out as in docs/mockups/2026-12-07-tong/: a second hall, eleven runners, a
// stash, one seat taken, one runner old enough for a seat), on a wide screen, a phone and a phone on its side. Checks the text for
// unfilled slots and every button for a 44px tap target.
// Run: node scripts/capture-tong.mjs <out dir>
import { createNewGame } from '../src/core/state.js';
import { advanceDay, isBlocked } from '../src/core/time.js';
import { sendOff } from '../src/core/autorun.js';
import { availability } from '../src/core/crew.js';
import { syncHalls } from '../src/core/halls.js';
import { makeItem, makeApex, equip } from '../src/core/gear.js';
import { takeSeat } from '../src/core/backroom.js';
import { APEX_GEAR } from '../src/data/apexGear.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { putRoom, setBeds } from '../src/core/hallrooms.js';

const [outArg] = process.argv.slice(2);
const out = `${outArg ?? 'docs/screenshots/tong'}/`.replace(/\/+$/, '/');
mkdirSync(out, { recursive: true });

let state = createNewGame({ seed: 11, startCrew: 'fresh' });
for (let d = 0; d < 14; d++) {
  const free = state.crew.filter((o) => availability(state, o).ok);
  if (d < 10 && state.jobs.length && free.length >= 2) state = sendOff(state, state.jobs[0].id, free.slice(0, 2).map((o) => o.id), 'stealth', 'steady', { callIn: 'never' });
  if (isBlocked(state)) break; state = advanceDay(state); if (isBlocked(state)) break;
}
state = structuredClone(state);
state.tongName = 'Dark Legion';
state.cash = Math.max(state.cash, 24000);
const home = state.halls[0];
home.rent = 1500;
putRoom(home, 'workboard', 'room', 2, { day: 1 }); // rooms are slots since save v117
state.halls.push(setBeds({ district: 'nightMarket', rent: 1500, level: 2, opened: state.day - 9, owned: false, rooms: [], extraBeds: true,
  build: [{ piece: 'window', x: 0, y: 0, rot: 0 }, { piece: 'gate', x: 4, y: 0, rot: 0 }] }, 6));
[['Ana Ruiz', 'Brass', 0], ['Kofi Mensah', 'Static', 1], ['Lin Yao', 'Thimble', 2], ['Dev Rao', 'Ledger', 3], ['Mei Ho', 'Kettle', 4], ['Sol Tan', 'Rivet', 0], ['Ari Wong', 'Sparrow', 1]].forEach(([name, handle, i]) => {
  const op = structuredClone(state.crew[i % state.crew.length]);
  op.id = `mk-${handle.toLowerCase()}`; op.name = name; op.handle = handle; op.age = 22 + i * 4; op.gear = { ...op.gear };
  if (['Thimble', 'Ledger', 'Rivet', 'Sparrow'].includes(handle)) op.hall = 'nightMarket';
  state.crew.push(op);
});
state.crew.find((o) => o.id === 'mk-kettle').age = 41;
state.crew.find((o) => o.id === 'mk-ledger').age = 39;
syncHalls(state);
state = takeSeat(state, 'mk-kettle', 'medic');
for (const [type, tier] of [['rifle', 'custom'], ['pistol', 'verified'], ['pistol', 'standard'], ['vest', 'premium'], ['drone', 'verified'], ['deck', 'standard'], ['medkit', 'standard']]) {
  const item = makeItem(state, type, tier); if (tier !== 'standard') item.unseen = true; (state.stash ??= []).push(item);
}
const apex = makeApex(state, Object.keys(APEX_GEAR)[0]); apex.unseen = true; state.stash.push(apex);
(state.heatBy ??= {}).oldTown = 2;
// Two runners carry something, so Carried has rows.
for (const [type, tier, who] of [['vest', 'verified', 0], ['rifle', 'standard', 1], ['medkit', 'standard', 1]]) {
  const item = makeItem(state, type, tier); state.stash.push(item); state = equip(state, item.uid, state.crew[who].id);
}

const root = new URL('..', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5197', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 4000));
const b = await chromium.launch();
const problems = [];
try {
  const shot = async (vp, name, steps = [], small = 44) => {
    const p = await b.newPage({ viewport: vp, deviceScaleFactor: 2 });
    p.on('pageerror', (e) => problems.push(`${name}: ${e.message}`));
    await p.goto('http://localhost:5197/');
    await p.emulateMedia({ reducedMotion: 'reduce' });
    await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, state);
    await p.reload(); await p.waitForTimeout(800);
    await p.click('[data-action="nav"][data-id="tong"]'); await p.waitForTimeout(300);
    for (const sel of steps) { await p.click(sel); await p.waitForTimeout(300); }
    const text = await p.evaluate(() => document.querySelector('.tx')?.innerText ?? '');
    if (/undefined|NaN|\[object|\{\w+\}/.test(text)) problems.push(`${name}: an unfilled slot`);
    const short = await p.evaluate((min) => [...document.querySelectorAll('.tx button')].filter((el) => el.offsetParent && el.getBoundingClientRect().height < min - 0.5 && !el.classList.contains('infobtn')).map((el) => `${el.textContent.trim().slice(0, 24)} ${Math.round(el.getBoundingClientRect().height)}px`), small);
    if (short.length) problems.push(`${name}: short tap targets: ${short.join(', ')}`);
    const wide = await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    if (wide) problems.push(`${name}: the page scrolls sideways`);
    await p.screenshot({ path: `${out}${name}.png` }); await p.close();
  };
  const desk = { width: 1440, height: 900 }; const phone = { width: 390, height: 844 }; const land = { width: 844, height: 390 }; const tablet = { width: 1180, height: 820 };
  const tab = (id) => `[data-action="tong-tab"][data-id="${id}"]`; const arm = (id) => `[data-action="armoury-tab"][data-id="${id}"]`;
  await shot(desk, '01-halls');
  await shot(desk, '02-armoury-stash', [tab('armoury')]);
  await shot(desk, '03-armoury-sell', [tab('armoury'), '[data-action="sell-mode"]']);
  await shot(desk, '04-armoury-carried', [tab('armoury'), arm('carried')]);
  await shot(desk, '05-armoury-shop', [tab('armoury'), arm('shop')]);
  await shot(desk, '06-elders', [tab('office')]);
  await shot(desk, '07-rename', ['[data-action="tong-rename"]']);
  await shot(phone, '11-phone-halls', []);
  await shot(phone, '12-phone-armoury', [tab('armoury')]);
  await shot(phone, '13-phone-elders', [tab('office')]);
  await shot(tablet, '31-tablet-halls');
  await shot(land, '21-landscape-halls');
  await shot(land, '22-landscape-armoury', [tab('armoury')]);
  await shot(land, '23-landscape-elders', [tab('office')]);
} finally { await b.close(); process.kill(-srv.pid); }
console.log(problems.length ? problems.join('\n') : 'no problems found');
