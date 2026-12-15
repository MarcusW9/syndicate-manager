// Capture (2026-12-15, help arrives in a raid): a big raid on a Docks hall with two at home, the rest at the home hall. On a phone
// (390x844): the fight with Send for help, the round after (who is on the way), and the round they come in (the door's light, then
// after). The Watch pace, so the stage plays its beats; frames are timed, so a frame can fall a little either side of the light.
//   node scripts/capture-raid-help.mjs <out dir>
import { createNewGame } from '../src/core/state.js';
import { advanceDay } from '../src/core/time.js';
import { setHeat } from '../src/core/heat.js';
import { openRaids } from '../src/core/raids.js';
import { syncHalls } from '../src/core/halls.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const [out] = process.argv.slice(2);
if (!out) { console.error('Usage: node scripts/capture-raid-help.mjs <out dir>'); process.exit(1); }
mkdirSync(out, { recursive: true });

let st = null;
for (let seed = 1; seed < 30 && !st; seed++) {
  let s = createNewGame({ seed, startCrew: 'fresh' });
  s.inbox = s.inbox.filter((m) => m.id !== 'welcome');
  s.halls.push({ district: 'docks', beds: 2, rent: 1200, level: 1, opened: 1 }); syncHalls(s);
  s.crew[0].hall = 'docks'; s.crew[1].hall = 'docks'; s.cash = 20000;
  const keep = (x) => { setHeat(x, 'docks', 9); for (const r of openRaids(x)) r.plan = 'ask'; };
  keep(s);
  for (let i = 0; i < 80 && !s.inbox.some((m) => m.kind === 'raid' && !m.resolved); i++) { s = advanceDay(s); keep(s); }
  for (const m of s.inbox) if (m.blocking && m.kind !== 'raid') { m.blocking = false; m.resolved = true; }
  if (openRaids(s).find((r) => r.district === 'docks')?.waves) st = s;
}
if (!st) { console.error('no big raid found'); process.exit(1); }

const root = new URL('..', import.meta.url).pathname;
const port = 5400 + Math.floor(Math.random() * 400);
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', String(port), '--strictPort'], { cwd: root, stdio: 'pipe', detached: true });
await new Promise((ok) => srv.stdout.on('data', (d) => { if (String(d).includes('Local')) ok(); }));
const b = await chromium.launch();
const tap = (p, sel) => p.locator(sel).filter({ visible: true }).first().click();
try {
  // VIEW=844x390 for a phone on its side (only 01 and 02 are worth keeping there).
  const [vw, vh] = (process.env.VIEW ?? '390x844').split('x').map(Number);
  const p = await b.newPage({ viewport: { width: vw, height: vh }, deviceScaleFactor: 2 });
  p.on('pageerror', (e) => console.error('page error', e.message));
  await p.goto(`http://localhost:${port}/`);
  await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); localStorage.setItem('syndicate-pref-fight-watch', 'true'); }, st);
  await p.reload(); await p.waitForTimeout(600);
  await p.getByRole('button', { name: /^decide ›?$/i }).filter({ visible: true }).first().click(); await p.waitForTimeout(400);
  await tap(p, '[data-action="decide"][data-option="hold"]'); await p.waitForTimeout(1800);
  await tap(p, '[data-action="fs-pace"][data-id="watch"]').catch(() => {}); await p.waitForTimeout(300);
  await p.locator('.fs-helpbtn').scrollIntoViewIfNeeded();
  await p.screenshot({ path: `${out}/01-send-for-help.png` });
  await tap(p, '[data-action="fs-help"]'); await p.waitForTimeout(400);
  await tap(p, '[data-action="fs-next"]'); await p.waitForTimeout(6000);
  await p.locator('.fs-helpline').scrollIntoViewIfNeeded().catch(() => {});
  await p.screenshot({ path: `${out}/02-on-the-way.png` });
  // They are drawn in the round before the one that plays their entrance (the threats are drawn ahead): once the line has gone, the next
  // Next round plays the door.
  for (let k = 0; k < 5 && (await p.locator('.fs-helpline').count()); k++) { await tap(p, '[data-action="fs-next"]').catch(() => {}); await p.waitForTimeout(6500); }
  await p.locator('.watch__map, svg.sp').first().scrollIntoViewIfNeeded().catch(() => {});
  await tap(p, '[data-action="fs-next"]').catch(() => {});
  // The entrance plays after the round's start lines: frames every 300 ms, the door's light among them (03-door-NN).
  for (let k = 0; k < 30; k++) { await p.waitForTimeout(300); await p.screenshot({ path: `${out}/03-door-${String(k).padStart(2, '0')}.png`, clip: { x: 0, y: 80, width: 390, height: 440 } }); }
  await p.waitForTimeout(4000);
  await p.screenshot({ path: `${out}/04-after.png` });
} finally {
  await b.close();
  process.kill(-srv.pid);
}
