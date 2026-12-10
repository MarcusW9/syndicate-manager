// Capture (2026-12-10, a hall's building from the side with its people, ui/sideview.js): a save with the Old Town hall at level 2
// (the Hall and the Flat), rooms built in both, eleven people living there: one badly hurt (the Clinic), one more hurt (their
// bunk), two worn out (asleep), two out on a job, one settling in, the rest about the rooms. Inside the Hall on a desktop, a
// person tapped (their card), the Flat, the Plan switch; the Hall on a phone (and scrolled to the fire escape) and on its side.
// Checks for page errors, unfilled text, short tap targets and sideways scroll of the page. A clip of the walking about:
// <out>/side-walk.webm with --clip.
// Run: node scripts/capture-side-view.mjs <out dir> [--clip]
import { createNewGame } from '../src/core/state.js';
import { syncHalls } from '../src/core/halls.js';
import { canPlace, placePiece, hallMap, partAt } from '../src/core/hallbuild.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync, readdirSync, renameSync, rmSync } from 'node:fs';

const args = process.argv.slice(2);
const out = `${args.find((a) => !a.startsWith('--')) ?? 'docs/screenshots/side-view'}/`.replace(/\/+$/, '/');
const clip = args.includes('--clip');
mkdirSync(out, { recursive: true });

let state = createNewGame({ seed: 11, startCrew: 'fresh' });
state.cash = 400000;
const home = state.halls[0];
home.level = 2; home.beds = 12;
// rooms, each where the rules let it go (the first free cell that takes it), in a given building
const site = hallMap('oldTown');
const put = (piece, part) => {
  for (let y = 0; y < 12; y++) for (let x = 0; x < 12; x++) for (const rot of [0, 1]) {
    if (partAt(site, x, y)?.id !== part) continue;
    if (canPlace(state, 'oldTown', piece, x, y, rot).ok) { state = placePiece(state, 'oldTown', piece, x, y, rot); return true; }
  }
  return false;
};
const built = [['clinic', 'room'], ['workboard', 'room'], ['canteen', 'flat'], ['den', 'flat'], ['stash', 'room'], ['lookout', 'flat']].filter(([p, part]) => put(p, part)).map(([p, part]) => `${p}@${part}`);
console.log('built:', built.join(' '));
[['Ana Ruiz', 'Brass'], ['Kofi Mensah', 'Static'], ['Lin Yao', 'Thimble'], ['Dev Rao', 'Ledger'], ['Mei Ho', 'Kettle'], ['Sol Tan', 'Rivet'], ['Ari Wong', 'Sparrow'], ['Bo Lam', 'Wick']].forEach(([name, handle], i) => {
  const op = structuredClone(state.crew[i % state.crew.length]);
  op.id = `mk-${handle.toLowerCase()}`; op.name = name; op.handle = handle; op.age = 22 + i * 3; op.gear = { ...op.gear }; op.condition = { ...op.condition };
  state.crew.push(op);
});
syncHalls(state);
const c = (i) => state.crew[i].condition;
Object.assign(c(0), { injury: 'serious', injuryDays: 5 });
Object.assign(c(3), { injury: 'critical', injuryDays: 3 });
Object.assign(c(1), { fatigue: 90 }); Object.assign(c(4), { fatigue: 72 });
c(2).awayUntil = state.day + 3; c(5).awayUntil = state.day + 3;
state.crew[6].settlingDay = state.day;
state = structuredClone(state);

const root = new URL('..', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5197', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 4000));
const b = await chromium.launch();
const problems = [];
const vis = (p, sel) => p.locator(sel).filter({ visible: true }).first();
const open = async (p, building = 'room') => {
  await p.goto('http://localhost:5197/');
  await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, state);
  await p.reload(); await p.waitForTimeout(800);
  await vis(p, '[data-action="nav"][data-id="tong"]').click();
  await vis(p, '[data-action="hall-page"][data-id="oldTown"]').click(); await p.waitForTimeout(300);
  await vis(p, `[data-action="hall-building"][data-id="${building}"]`).click(); await p.waitForTimeout(500);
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
  const shot = async (vp, name, then = async () => {}, { building = 'room', motion = false, full = false } = {}) => {
    const p = await b.newPage({ viewport: vp, deviceScaleFactor: 2 });
    p.on('pageerror', (e) => problems.push(`${name}: ${e.message}`));
    await p.emulateMedia({ reducedMotion: motion ? 'no-preference' : 'reduce' });
    await open(p, building);
    await then(p);
    await p.waitForTimeout(motion ? 1200 : 300);
    const n = await check(p, name, vp);
    console.log(`${name}: ${n} people in the picture`);
    await p.screenshot({ path: `${out}${name}.png`, fullPage: full }); await p.close();
  };
  const desk = { width: 1440, height: 900 }; const phone = { width: 390, height: 844 }; const land = { width: 844, height: 390 };
  await shot(desk, '01-hall-side', async () => {}, { motion: true });
  await shot(desk, '02-card', async (p) => { await p.locator('.pf.is-idle .pf-hit').first().click(); });
  await shot(desk, '03-flat-side', async () => {}, { building: 'flat', motion: true });
  await shot(desk, '04-plan', async (p) => { await vis(p, '[data-action="hall-view"][data-id="plan"]').click(); });
  await shot(phone, '05-phone', async (p) => { await p.evaluate(() => document.querySelector('.sv-wrap').scrollIntoView({ block: 'start' })); await p.evaluate(() => scrollBy(0, -60)); }, { motion: true });
  await shot(phone, '06-phone-escape', async (p) => { await p.evaluate(() => { const w = document.querySelector('.sv-wrap'); w.scrollLeft = w.scrollWidth; w.scrollIntoView({ block: 'start' }); scrollBy(0, -60); }); }, { motion: true });
  await shot(phone, '07-phone-full', async () => {}, { full: true });
  await shot(land, '08-landscape', async () => {}, { motion: true });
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
