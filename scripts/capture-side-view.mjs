// Capture (2026-12-10, a hall's buildings from the side with their people, ui/sideview.js; building in it, dorm fit-outs and a raid's
// alarm, on main's rooms, core/hallrooms.js): a save with the Old Town hall at level 3 (the Room and the Flat), rooms built on their floors, a floor
// bought on the Room, its first dorm fitted out as Pods and the Flat's as Capsules, eleven people living there: one badly hurt (the
// Clinic), one more hurt (their bunk), two worn out (asleep), two out on a job, one settling in, the rest about the rooms. Inside
// the Room on a desktop, a person tapped (their card), the Flat, an empty room tapped (the rooms to build, ui/hallinside.js
// buildingPanel) and a dorm (its fit-out);
// the Room on a phone and on its side, whole and one room close up (its details on screen without scrolling); then the raid's day: the alarm, on a desktop (after they
// have walked out) and on a phone; + Add a floor on the Flat (asked once, the new floor's left room then picked) and with too little money;
// Wick's cyber eye, close (16-lens). Checks for page errors, unfilled text, short tap targets and sideways scroll of the page. A clip
// of the walking about: <out>/side-walk.webm with --clip.
// Run: node scripts/capture-side-view.mjs <out dir> [--clip] [--only=08,11] (one run at a time: Vite allows one server per folder)
import { createNewGame } from '../src/core/state.js';
import { syncHalls } from '../src/core/halls.js';
import { placePost } from '../src/core/hallbuild.js';
import { putRoom } from '../src/core/hallrooms.js';
import { makeItem, firstFit } from '../src/core/gear.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync, readdirSync, renameSync, rmSync } from 'node:fs';

const args = process.argv.slice(2);
const out = `${args.find((a) => !a.startsWith('--')) ?? 'docs/screenshots/side-view'}/`.replace(/\/+$/, '/');
const clip = args.includes('--clip');
const only = args.find((a) => a.startsWith('--only='))?.slice(7).split(',');
mkdirSync(out, { recursive: true });

let state = createNewGame({ seed: 11, startCrew: 'fresh' });
state.cash = 600000;
const home = state.halls[0];
home.level = 3; home.rooms = []; home.floors = { room: 3 }; // a floor bought on the Room
// the rooms, each in a slot of its building (bottom first, left then right): the Room's dorms are Pods and Bunks, the Flat's Capsules
for (const [kind, part, slot, extra] of [['workboard', 'room', 0], ['clinic', 'room', 1], ['dorm', 'room', 2, { beds: 4, tier: 2 }], ['dorm', 'room', 3, { beds: 4, tier: 0 }], ['lookout', 'room', 5],
  ['canteen', 'flat', 0], ['den', 'flat', 1], ['dorm', 'flat', 2, { beds: 4, tier: 1 }]]) putRoom(home, kind, part, slot, { ...(extra ?? {}), day: 1 });
syncHalls(state);
for (const [piece, slot] of [['nest', 'room-roof'], ['window', 'room-window'], ['gate', 'gate-left']]) state = placePost(state, 'oldTown', piece, slot);
[['Ana Ruiz', 'Brass'], ['Kofi Mensah', 'Static'], ['Lin Yao', 'Thimble'], ['Dev Rao', 'Ledger'], ['Mei Ho', 'Kettle'], ['Sol Tan', 'Rivet'], ['Ari Wong', 'Sparrow'], ['Bo Lam', 'Wick']].forEach(([name, handle], i) => {
  const op = structuredClone(state.crew[i % state.crew.length]);
  op.id = `mk-${handle.toLowerCase()}`; op.name = name; op.handle = handle; op.age = 22 + i * 3; op.gear = structuredClone(op.gear); op.condition = { ...op.condition };
  state.crew.push(op);
});
// Wick wears a cyber eye (this id draws one: ui/art.js faceOf), for the lens in the side view (2026-12-11, ui/figure.js lensOfProfile)
state.crew.find((o) => o.handle === 'Wick').id = 'mk-wick-24';
// a weapon each, for the raid (what they'd carry out: ui/sideview.js weaponToDraw)
state.crew.forEach((op, i) => {
  const item = makeItem(state, ['rifle', 'pistol', 'bow', 'nunchaku'][i % 4], i % 3 ? 'standard' : 'verified');
  const at = firstFit(op, item);
  if (at) op.gear.bag.push({ item, ...at });
});
syncHalls(state);
const c = (i) => state.crew[i].condition;
Object.assign(c(0), { injury: 'serious', injuryDays: 5 });
Object.assign(c(3), { injury: 'critical', injuryDays: 3 });
Object.assign(c(1), { fatigue: 90 }); Object.assign(c(4), { fatigue: 72 });
c(2).awayUntil = state.day + 3; c(5).awayUntil = state.day + 3;
state.crew[6].settlingDay = state.day;
state = structuredClone(state);
// the raid's day: the police at the front gate, today
const raidDay = structuredClone(state);
raidDay.raids = [{ id: 'raid-oldTown-cap', district: 'oldTown', by: 'police', warnedDay: raidDay.day - 3, day: raidDay.day, answer: null, outcome: null, done: false, followed: null, plan: 'ask', posts: {}, called: true }];

const root = new URL('..', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5197', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 4000));
const b = await chromium.launch();
const problems = [];
const vis = (p, sel) => p.locator(sel).filter({ visible: true }).first();
const open = async (p, building = 'room', save = state) => {
  await p.goto('http://localhost:5197/');
  await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, save);
  await p.reload(); await p.waitForTimeout(800);
  await vis(p, '[data-action="nav"][data-id="tong"]').click();
  await vis(p, '.tx-tr[data-action="hall-page"][data-id="oldTown"]').click(); await p.waitForTimeout(300);
  await p.evaluate((id) => document.querySelector(`[data-action="hall-building"][data-id="${id}"]`).click(), building); await p.waitForTimeout(500);
};
// a room tapped on a small screen (2026-12-27): it fills the frame, and its details (`want`: the first thing to tap there) are on
// screen without scrolling, clear of the top bar and the dock
const near = async (p, name, id, want = '.hallpage__side p') => {
  await vis(p, `[data-action="room-pick"][data-id="${id}"]`).click(); await p.waitForTimeout(400);
  const r = await p.evaluate((sel) => {
    const b = (q) => document.querySelector(q)?.getBoundingClientRect(), dock = b('.dock');
    const w = b('.sv-wrap'), k = b('.sv-pick'), t = [...document.querySelectorAll(sel)].map((e) => e.getBoundingClientRect())[0];
    return { full: k && k.width / w.width, tall: k && k.height / w.height, off: k && Math.abs(k.top - w.top - (w.height - k.height) / 2), top: t?.top, bottom: t?.bottom, floor: dock?.height ? dock.top : innerHeight };
  }, want);
  if (!(r.full > 0.9 && r.full < 1)) problems.push(`${name}: the room fills ${r.full} of the frame`);
  if (!(r.tall > 0.85 && r.tall < 1 && r.off < 3)) problems.push(`${name}: the room is ${r.tall} of the frame's height, ${r.off}px off its middle`);
  if (!(r.top > 0 && r.bottom <= r.floor)) problems.push(`${name}: ${want} is at ${Math.round(r.top)}-${Math.round(r.bottom)}, off a screen that ends at ${Math.round(r.floor)}`);
};
const check = async (p, name, vp) => {
  const text = await p.evaluate(() => document.querySelector('.hx')?.innerText ?? '');
  if (!text) problems.push(`${name}: no hall page`);
  if (/undefined|NaN|\[object|\{\w+\}/.test(text)) problems.push(`${name}: an unfilled slot`);
  const short = await p.evaluate(() => [...document.querySelectorAll('.hx button')].filter((el) => el.offsetParent !== null && el.getClientRects().length && el.getBoundingClientRect().height < 43.5 && !el.classList.contains('infobtn') && !el.closest('.bplan')).map((el) => `${(el.textContent.trim() || el.getAttribute('aria-label') || '').slice(0, 24)} ${Math.round(el.getBoundingClientRect().height)}px`));
  if (short.length) problems.push(`${name}: short tap targets: ${short.join(', ')}`);
  if (await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) problems.push(`${name}: the page scrolls sideways`);
  if (vp.width >= 1100) {
    const over = await p.evaluate(() => Math.max(document.documentElement.scrollHeight, document.body.scrollHeight) - window.innerHeight);
    if (over > 1) problems.push(`${name}: runs ${over}px past one screen`);
  }
  const n = await p.evaluate(() => document.querySelectorAll('.sv-scene .pf').length);
  return n;
};
try {
  const shot = async (vp, name, then = async () => {}, { building = 'room', motion = false, full = false, save = state, wait = 0 } = {}) => {
    if (only && !only.includes(name.split('-')[0])) return;
    const p = await b.newPage({ viewport: vp, deviceScaleFactor: 2 });
    p.on('pageerror', (e) => problems.push(`${name}: ${e.message}`));
    await p.emulateMedia({ reducedMotion: motion ? 'no-preference' : 'reduce' });
    await open(p, building, save);
    await then(p);
    await p.waitForTimeout(wait || (motion ? 1200 : 300));
    const n = await check(p, name, vp);
    console.log(`${name}: ${n} people in the picture`);
    await p.screenshot({ path: `${out}${name}.png`, fullPage: full }); await p.close();
  };
  const desk = { width: 1440, height: 900 }; const phone = { width: 390, height: 844 }; const land = { width: 844, height: 390 };
  await shot(desk, '01-hall-side', async () => {}, { motion: true });
  await shot(desk, '02-card', async (p) => { await p.locator('.pf.is-idle .pf-hit').first().click(); });
  await shot(desk, '03-flat-side', async () => {}, { building: 'flat', motion: true });
  await shot(desk, '04-empty-room', async (p) => { await vis(p, '.sv-room.is-empty').click(); });
  await shot(desk, '05-dorm', async (p) => { await vis(p, '[data-action="room-pick"][data-id="room|3"]').click(); });
  await shot(desk, '06-raid', async () => {}, { motion: true, save: raidDay, wait: 20000 });
  await shot(desk, '07-raid-still', async () => {}, { save: raidDay });
  await shot(phone, '08-phone', async (p) => { await p.evaluate(() => document.querySelector('.sv-wrap').scrollIntoView({ block: 'start' })); await p.evaluate(() => scrollBy(0, -60)); }, { motion: true });
  await shot(phone, '09-phone-clinic', async (p) => { await near(p, '09-phone-clinic', 'room|1'); await p.locator('.sv-wrap .pf.is-hurt:not(.is-else) .pf-hit').first().click(); }, { motion: true });
  await shot(phone, '10-phone-full', async () => {}, { full: true });
  await shot(phone, '11-phone-build', async (p) => { await near(p, '11-phone-build', 'room|4', '.hi-opt .tx-btn'); await p.locator('.sv-out').click(); await p.waitForTimeout(200); if (await p.locator('.sv-wrap.is-in').count()) problems.push('11-phone-build: no way back to the whole building'); await near(p, '11-phone-build', 'room|4', '.hi-opt .tx-btn'); });
  await shot(phone, '12-phone-raid', async (p) => { await p.evaluate(() => document.querySelector('.sv-wrap').scrollIntoView({ block: 'start' })); await p.evaluate(() => scrollBy(0, -60)); }, { save: raidDay });
  await shot(land, '13-landscape', async () => {}, { motion: true });
  await shot(land, '13b-landscape-build', async (p) => { await near(p, '13b-landscape-build', 'room|4', '.hi-opt .tx-btn'); });
  await shot({ width: 360, height: 700 }, '13c-small-dorm', async (p) => { await near(p, '13c-small-dorm', 'room|2'); await p.locator('.sv-wrap .pf.is-lie:not(.is-else) .pf-hit').first().click(); });
  await shot({ width: 834, height: 1194 }, '13d-tablet-build', async (p) => { await vis(p, '[data-action="room-pick"][data-id="room|4"]').click(); });
  // + Add a floor (2026-12-11): one button over the Flat (two of three floors), asked once as Expand is; the new floor's left room
  // is then picked. Short of money: the button is off and says why. Then Wick's cyber eye, close.
  await shot(desk, '14-add-floor', async (p) => {
    p.once('dialog', (d) => { console.log(`asked: ${d.message()}`); d.accept(); });
    const before = await p.evaluate(() => document.querySelector('.sv-scene').dataset.floors);
    await vis(p, '[data-action="floor-add"]').click(); await p.waitForTimeout(400);
    const after = await p.evaluate(() => ({ floors: document.querySelector('.sv-scene').dataset.floors, side: document.querySelector('.hallpage__side h2')?.textContent, two: document.querySelectorAll('[data-action="floor-add"]').length }));
    if (+after.floors !== +before + 1) problems.push(`14-add-floor: floors ${before} > ${after.floors}`);
    if (after.side !== 'This room') problems.push(`14-add-floor: the side column says ${after.side}, not the new room`);
    if (after.two) problems.push('14-add-floor: an Add a floor button is still there at the top floor');
  }, { building: 'flat' });
  const broke = structuredClone(state); broke.cash = 5000;
  await shot(desk, '15-floor-short', async (p) => {
    if (!(await p.locator('[data-action="floor-add"][disabled]').count())) problems.push('15-floor-short: the button is not off');
    if (await p.locator('[data-action="floor-add"][data-id="room"]').count()) problems.push('15-floor-short: the Room is as high as it goes, yet offers a floor');
  }, { building: 'flat', save: broke });
  if (!only || only.includes('16')) {
    const p = await b.newPage({ viewport: desk, deviceScaleFactor: 3 });
    p.on('pageerror', (e) => problems.push(`16-lens: ${e.message}`));
    await p.emulateMedia({ reducedMotion: 'reduce' });
    let el = null;
    for (const bld of ['room', 'flat']) { // wherever Wick is today
      await open(p, bld); await p.waitForTimeout(300);
      if (await p.locator('.pf[data-op="mk-wick-24"] > .pf-svg').count()) { el = p.locator('.pf[data-op="mk-wick-24"] > .pf-svg'); break; }
    }
    if (el) {
      const r = await p.locator('.pf[data-op="mk-wick-24"] > .pf-svg .pf-face').boundingBox(); // the face, with some head round it
      await p.screenshot({ path: `${out}16-lens.png`, clip: { x: r.x - r.width * 0.6, y: r.y - r.height * 0.5, width: r.width * 2.2, height: r.height * 2 } });
    } else problems.push('16-lens: Wick is in neither building today');
    await p.close();
  }
  if (clip) {
    const vdir = `${out}.video/`; rmSync(vdir, { recursive: true, force: true }); mkdirSync(vdir, { recursive: true });
    const ctx = await b.newContext({ viewport: desk, recordVideo: { dir: vdir, size: desk } });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => problems.push(`clip: ${e.message}`));
    await open(p, 'room');
    // who moved: everyone's place now and then, for 40 seconds
    const where = () => p.evaluate(() => [...document.querySelectorAll('.sv-scene .pf')].map((el) => `${el.dataset.op}@${el.dataset.spot}`));
    const seen = new Set(await where());
    for (let t = 0; t < 20; t++) { await p.waitForTimeout(2000); (await where()).forEach((w) => seen.add(w)); }
    const moved = [...seen].length - (await p.evaluate(() => document.querySelectorAll('.sv-scene .pf').length));
    console.log(`walking about: ${moved} moves in 40s`);
    if (!moved) problems.push('clip: nobody walked');
    await ctx.close();
    renameSync(`${vdir}${readdirSync(vdir).find((f) => f.endsWith('.webm'))}`, `${out}side-walk.webm`); rmSync(vdir, { recursive: true, force: true });
  }
} finally { await b.close(); process.kill(-srv.pid); }
console.log(problems.length ? problems.join('\n') : 'no problems found');
