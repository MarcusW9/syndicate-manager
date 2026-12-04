// Capture (2026-12-03): the right-hand reader on Today after the polish: a raid warning open, a report open (The crew, The numbers). Run: node scripts/capture-reader-polish.mjs <out dir> (W, H set the window).
import { createNewGame } from '../src/core/state.js';
import { advanceDay, isBlocked } from '../src/core/time.js';
import { sendOff } from '../src/core/autorun.js';
import { availability } from '../src/core/crew.js';
import { followHome } from '../src/core/raids.js';
import { makeItem } from '../src/core/gear.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
const [out] = process.argv.slice(2); mkdirSync(out, { recursive: true });
let state = createNewGame({ seed: 11, startCrew: 'fresh' });
for (let d = 0; d < 14; d++) {
  const free = state.crew.filter((o) => availability(state, o).ok);
  if (state.jobs.length && free.length >= 2) state = sendOff(state, state.jobs[0].id, free.slice(0, 2).map((o) => o.id), 'stealth', 'steady', { callIn: 'never' });
  if (isBlocked(state)) break; state = advanceDay(state); if (isBlocked(state)) break;
}
const s = structuredClone(state); s.raidCallSeen = true;
const item = makeItem(s, 'vest', 'premium'); item.unseen = true; s.stash = [...(s.stash ?? []), item];
const rep = s.inbox.find((m) => m.type === 'report' && m.timeline?.orders); rep.read = false; rep.timeline.outcome = [...(rep.timeline.outcome ?? []), { tone: 'good', text: 'Gear', tier: item.tier, uid: item.uid }];
const hall = s.halls?.[0]?.district ?? Object.keys(s.halls ?? {})[0];
followHome(s, hall, undefined, 'bad');
const root = new URL('..', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5201', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 4000));
const b = await chromium.launch();
try {
  const p = await b.newPage({ viewport: { width: Number(process.env.W ?? 1180), height: Number(process.env.H ?? 820) }, deviceScaleFactor: 1 });
  p.on('pageerror', (e) => console.log('ERR', e.message.slice(0, 300)));
  await p.goto('http://localhost:5201/'); await p.emulateMedia({ reducedMotion: 'reduce' });
  await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, s);
  await p.reload(); await p.waitForTimeout(800);
  const open = async (re) => { const r = p.locator('[data-action="open-message"]', { hasText: re }).first(); if (await r.count()) { await r.click(); await p.waitForTimeout(500); return true; } return false; };
  await p.screenshot({ path: `${out}/a-today.png` });
  if (await open(/raid/i)) await p.screenshot({ path: `${out}/b-raid.png` });
  await p.reload(); await p.waitForTimeout(800); // a phone's reader replaces the page
  if (await open(/back|report/i)) { await p.screenshot({ path: `${out}/c-report.png` });
    const tab = p.locator('[data-action="report-page"]').nth(1); if (await tab.count()) { await tab.click(); await p.waitForTimeout(400); await p.screenshot({ path: `${out}/d-numbers.png` }); } }
} finally { await b.close(); process.kill(-srv.pid); }
