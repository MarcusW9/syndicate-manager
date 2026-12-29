// Capture (2026-12-09, a hall's own page in the instrument look, B of docs/mockups/2026-12-08-hall-page/): the filled save of
// scripts/capture-tong.mjs with a police raid warned on Old Town. Status with the raid, the Night Market's Status (reached with the
// switcher), Crew, Grow, Build and inside a building on a wide screen; Status and Crew on a phone (full page); Status on a phone on
// its side. Checks the text for unfilled slots, every button for a 44px tap target, and sideways scroll.
// Run: node scripts/capture-hall-page.mjs <out dir>
import { createNewGame } from '../src/core/state.js';
import { advanceDay, isBlocked } from '../src/core/time.js';
import { sendOff } from '../src/core/autorun.js';
import { availability } from '../src/core/crew.js';
import { syncHalls } from '../src/core/halls.js';
import { makeItem, makeApex, equip } from '../src/core/gear.js';
import { takeSeat } from '../src/core/backroom.js';
import { followHome } from '../src/core/raids.js';
import { APEX_GEAR } from '../src/data/apexGear.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { putRoom, setBeds, dormsOf } from '../src/core/hallrooms.js';

const [outArg] = process.argv.slice(2);
const out = `${outArg ?? 'docs/screenshots/hall-page'}/`.replace(/\/+$/, '/');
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
dormsOf(state.halls[1]).forEach((d, i) => { d.tier = [2, 1][i] ?? 0; }); // the Night Market's dorms: pods and capsules (2026-12-10)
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

state.raidCallSeen = true;
followHome(state, 'oldTown', 'police', 1);

const root = new URL('..', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5199', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 4000));
const b = await chromium.launch();
const problems = [];
const vis = (p, sel) => p.locator(sel).filter({ visible: true }).first();
try {
  const shot = async (vp, name, steps, full = false) => {
    const p = await b.newPage({ viewport: vp, deviceScaleFactor: 2 });
    p.on('pageerror', (e) => problems.push(`${name}: ${e.message}`));
    await p.goto('http://localhost:5199/');
    await p.emulateMedia({ reducedMotion: 'reduce' });
    await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, state);
    await p.reload(); await p.waitForTimeout(800);
    await vis(p, '[data-action="nav"][data-id="tong"]').click();
    await vis(p, '.tx-tr[data-action="hall-page"][data-id="oldTown"]').click(); await p.waitForTimeout(300);
    for (const sel of steps) { await vis(p, sel).click(); await p.waitForTimeout(300); }
    await p.mouse.move(1, 1);
    const text = await p.evaluate(() => document.querySelector('.hx')?.innerText ?? '');
    if (!text) problems.push(`${name}: no hall page`);
    if (/undefined|NaN|\[object|\{\w+\}/.test(text)) problems.push(`${name}: an unfilled slot`);
    const short = await p.evaluate(() => [...document.querySelectorAll('.hx button')].filter((el) => el.offsetParent && el.getBoundingClientRect().height < 43.5 && !el.classList.contains('infobtn') && !el.closest('.bplan')).map((el) => `${el.textContent.trim().slice(0, 24)} ${Math.round(el.getBoundingClientRect().height)}px`));
    if (short.length) problems.push(`${name}: short tap targets: ${short.join(', ')}`);
    if (await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) problems.push(`${name}: the page scrolls sideways`);
    // Desktop rule (owner, 2026-12-09): the page fits one screen, as in Football Manager; long lists scroll inside their own panel.
    if (vp.width >= 1100) {
      const over = await p.evaluate(() => Math.max(document.documentElement.scrollHeight, document.body.scrollHeight) - window.innerHeight);
      if (over > 1) problems.push(`${name}: runs ${over}px past one screen`);
    }
    await p.screenshot({ path: `${out}${name}.png`, fullPage: full }); await p.close();
  };
  // Tong's front page (2026-12-28): how we stand and the halls' pictures, then every line tapped and Back again.
  const front = async (vp, name) => {
    const p = await b.newPage({ viewport: vp, deviceScaleFactor: 2 });
    p.on('pageerror', (e) => problems.push(`${name}: ${e.message}`));
    await p.goto('http://localhost:5199/'); await p.emulateMedia({ reducedMotion: 'reduce' });
    await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, state);
    await p.reload(); await p.waitForTimeout(800);
    await vis(p, '[data-action="nav"][data-id="tong"]').click(); await p.waitForTimeout(400);
    const pics = await p.evaluate(() => [...document.querySelectorAll('.ts-pic')].map((i) => i.complete && i.naturalWidth > 0));
    if (pics.length !== 2 || !pics.every(Boolean)) problems.push(`${name}: a hall's picture did not load (${pics})`);
    await p.screenshot({ path: `${out}${name}.png`, fullPage: vp.width < 1100 });
    for (const [sel, want] of [['roster-open', '.rx-row'], ['leads-open', '.jx'], ['hall-page', '.hx-build']]) {
      await vis(p, `.ts [data-action="${sel}"]`).click(); await p.waitForTimeout(250);
      if (await p.locator('.ts').count() || !await p.locator(want).count()) problems.push(`${name}: ${sel} did not open its page`);
      await vis(p, '[data-action="back"]').click(); await p.waitForTimeout(250);
      if (!await p.locator('.ts').count()) problems.push(`${name}: Back from ${sel} did not return to Tong`);
    }
    await p.close();
  };
  const desk = { width: 1440, height: 900 }; const phone = { width: 390, height: 844 }; const land = { width: 844, height: 390 };
  const tab = (id) => `[data-action="hall-tab"][data-id="${id}"]`; const sw = '[data-action="hall-switch"][data-id="nightMarket"]';
  await front(desk, '00-front'); await front(phone, '00-phone-front'); await front(land, '00-landscape-front');
  await shot(desk, '01-status-raid', []);
  await shot(desk, '02-status', [sw]);
  await shot(desk, '03-crew', [sw, tab('crew')]);
  await shot(desk, '04-next', [sw, '.hx [data-action="build-part"]']);
  await shot(desk, '05-build', [sw, tab('build')]);
  await shot(desk, '06-inside', [sw, '[data-action="hall-building"]']);
  await shot(desk, '06b-inside-pick', [sw, '[data-action="hall-building"]', '.sv-room.is-empty']);
  await shot(desk, '06c-inside-home', ['[data-action="hall-building"]']);
  await shot({ width: 1280, height: 720 }, '06d-small-desk-inside', ['[data-action="hall-building"]']);
  await shot(desk, '06e-inside-dorm', ['[data-action="hall-building"]', '.sv-room[aria-label^="Dorm"]']); // a dorm picked: its tier, the next one up
  await shot(desk, '07-crew-full', [tab('crew')]);
  await shot(desk, '08-next-home', ['.hx [data-action="build-part"]']);
  await shot(desk, '09-build-home', [tab('build')]);
  await shot({ width: 1280, height: 720 }, '10-small-desk-status', []);
  await shot(phone, '11-phone-status', [], true);
  await shot(phone, '12-phone-crew', [sw, tab('crew')], true);
  await shot(phone, '13-phone-inside', [sw, '[data-action="hall-building"]'], true);
  await shot(phone, '14-phone-next', ['.hx [data-action="build-part"]']);
  await shot(phone, '15-phone-status-calm', [sw], true);
  await shot(land, '21-landscape-status', [sw]);
  await shot(land, '22-landscape-inside', [sw, '[data-action="hall-building"]']);
} finally { await b.close(); process.kill(-srv.pid); }
console.log(problems.length ? problems.join('\n') : 'no problems found');
