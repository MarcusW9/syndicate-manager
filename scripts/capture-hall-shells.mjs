// Every hall building from the side, in each district's shell (ui/sideskins.js; 2026-12-27): the three buildings of the five halls
// on a desktop, each main building on a phone, and a raid's day (who stands on the pavement).
//   node scripts/capture-hall-shells.mjs <out dir> [--only=docks,basin]   (one run at a time: Vite allows one server per folder)
// Checks: everyone inside the picture, no page error, one screen on a desktop, no unfilled slot.
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { createNewGame } from '../src/core/state.js';
import { syncHalls } from '../src/core/halls.js';
import { putRoom } from '../src/core/hallrooms.js';

const args = process.argv.slice(2);
const out = (args.find((a) => !a.startsWith('--')) ?? 'docs/screenshots/hall-shells').replace(/\/+$/, '') + '/';
const only = args.find((a) => a.startsWith('--only='))?.slice(7).split(',');
mkdirSync(out, { recursive: true });
const ROOMS = {
  oldTown: ['workboard', 'clinic', 'dorm2', 'dorm0', null, 'lookout'], docks: ['stash', 'canteen', 'dorm1', null, 'lookout', 'dorm0'],
  nightMarket: ['canteen', 'den', null, 'dorm1', 'dorm2', 'workboard'], basin: ['den', 'stash', 'dorm0', 'clinic', 'lookout', null], heights: ['cyberdoc', 'workboard', 'dorm2', 'dorm1', null, 'clinic'],
};
/** A game whose hall is in this district, every building taken: three floors, two and one. */
function save(district, raid) {
  const s = createNewGame({ seed: 11, startCrew: 'fresh' }), h = s.halls[0];
  s.cash = 90000; h.district = district; h.level = 5; h.rooms = []; h.floors = { room: 3 }; h.build = [];
  ROOMS[district].forEach((k, i) => { if (k) putRoom(h, k.replace(/\d/, ''), 'room', i, { ...(/^dorm/.test(k) ? { beds: 4, tier: +k[4] } : {}), day: 1 }); });
  putRoom(h, 'dorm', 'flat', 0, { beds: 4, tier: 0, day: 1 }); putRoom(h, 'dorm', 'kitchen', 0, { beds: 2, tier: 0, day: 1 });
  const more = createNewGame({ seed: 90, startCrew: 'fresh' }).crew.filter((o) => !s.crew.some((x) => x.handle === o.handle));
  s.crew = [...s.crew, ...more].slice(0, 9).map((o, i) => ({ ...structuredClone(o), id: `r${i}`, hall: district }));
  Object.assign(s.crew[0].condition, { injury: 'serious', injuryDays: 5 });
  syncHalls(s);
  s.raidCallSeen = true;
  if (raid) (s.raids ??= []).push({ id: 'r1', district, kind: 'police', day: s.day, threat: 1, seen: true });
  return structuredClone(s);
}
const root = new URL('..', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5196', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 3000));
const b = await chromium.launch();
const problems = [];
const desk = { width: 1440, height: 900 }, phone = { width: 390, height: 844 };
const shot = async (district, part, name, vp, state) => {
  const p = await b.newPage({ viewport: vp, deviceScaleFactor: vp === phone ? 2 : 1 });
  p.on('pageerror', (e) => problems.push(`${name}: ${e.message}`));
  await p.emulateMedia({ reducedMotion: 'reduce' });
  await p.goto('http://localhost:5196/');
  await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, state);
  await p.reload(); await p.waitForTimeout(500);
  const vis = (sel) => p.locator(sel).filter({ visible: true }).first();
  await vis('[data-action="nav"][data-id="tong"]').click();
  await vis(`.tx-tr[data-action="hall-page"][data-id="${district}"]`).click();
  await p.evaluate((id) => document.querySelector(`[data-action="hall-building"][data-id="${id}"]`).click(), part); await p.waitForTimeout(250);
  const r = await p.evaluate(() => {
    const sc = document.querySelector('.sv-scene'), f = sc.getBoundingClientRect();
    return { text: document.querySelector('.hx').innerText, w: Math.round(f.width), h: Math.round(f.height), out: [...sc.querySelectorAll('.pf')].filter((e) => { const y = e.getBoundingClientRect().top; return y < f.top || y > f.bottom; }).length,
      over: Math.max(document.documentElement.scrollHeight, document.body.scrollHeight) - innerHeight, side: document.documentElement.scrollWidth > innerWidth + 1 };
  });
  if (/undefined|NaN|\[object/.test(r.text)) problems.push(`${name}: an unfilled slot`);
  if (r.out) problems.push(`${name}: ${r.out} people outside the picture`);
  if (r.side) problems.push(`${name}: the page scrolls sideways`);
  if (vp === desk && r.over > 1) problems.push(`${name}: runs ${r.over}px past one screen`);
  await p.evaluate(() => document.querySelector('.hx-bph')?.scrollIntoView({ block: 'start' }));
  await p.screenshot({ path: `${out}${name}.png` });
  console.log(`${name}: ${r.w} x ${r.h}`);
  await p.close();
};
try {
  await Promise.all(Object.keys(ROOMS).filter((d) => !only || only.includes(d)).map(async (d) => {
    const s = save(d);
    for (const part of ['room', 'flat', 'kitchen']) await shot(d, part, `${d}-${part}`, desk, s);
    await shot(d, 'room', `${d}-phone`, phone, s);
    await shot(d, 'room', `${d}-raid`, desk, save(d, true));
  }));
} finally { await b.close(); process.kill(-srv.pid); }
console.log(problems.length ? problems.join('\n') : 'no problems found');
