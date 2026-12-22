// Capture (2026-12-22): Today in priority order (ui/dispatch.js needsPanel): a fight call, a raid in two days, loot and two reports on one
// day, then the same day with a raid plan set. Phone, phone on its side, tablets and a desktop, 1x (SCALE=2 for sharper).
// Run: node scripts/capture-today-priority.mjs <out dir>
import { createNewGame } from '../src/core/state.js';
import { addOffer } from '../src/core/jobs.js';
import { advanceDay, isBlocked } from '../src/core/time.js';
import { sendOff } from '../src/core/autorun.js';
import { availability } from '../src/core/crew.js';
import { followHome, setRaidPlan } from '../src/core/raids.js';
import { makeItem } from '../src/core/gear.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const [out] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
// --- The day in the owner's screenshot: a fight call, a raid in two days, loot, two reports -----------------------------------
let s = createNewGame({ seed: 11, startCrew: 'fresh' });
const extra = structuredClone(createNewGame({ seed: 29, startCrew: 'fresh' }).crew).map((o, i) => ({ ...o, id: `x${i}` })).filter((o) => !s.crew.some((c) => c.handle === o.handle));
for (let d = 0; d < 14; d++) {
  const free = s.crew.filter((o) => availability(s, o).ok);
  if (s.jobs.length && free.length >= 2) s = sendOff(s, s.jobs[0].id, free.slice(0, 2).map((o) => o.id), 'stealth', 'steady', { callIn: 'never' });
  if (d === 13) break;
  s = advanceDay(s);
  if (isBlocked(s)) break;
}
s = structuredClone(s);
s.crew.push(...extra);
addOffer(s, 'paid_at_the_gate', { rng: () => 0.5 });
const job = s.jobs.find((j) => j.templateId === 'paid_at_the_gate');
const four = s.crew.filter((o) => availability(s, o).ok).slice(-4);
s = sendOff(s, job.id, four.map((o) => o.id), 'stealth', 'steady', { callIn: 'every' });
for (let i = 0; i < 8 && !s.inbox.some((m) => m.kind === 'callin' && !m.resolved); i++) s = advanceDay(s);
s = structuredClone(s);
const call = s.inbox.find((m) => m.kind === 'callin' && !m.resolved);
if (!call) throw new Error('no call');
const [a, b, c, d] = four.map((o) => o.handle);
Object.assign(call, { subject: "It's a fight: Paid at the Gate", blocking: false, payload: { ...call.payload, fight: true },
  body: `${a}, ${b}, ${c} and ${d} are about to fight 3 enemies. Watch it and give the orders yourself, or let them fight it on their orders. If you carry on without answering, they fight it anyway.` });
s.inbox = s.inbox.filter((m) => m === call || (m.kind !== 'callin' && !m.blocking));
s.inbox.forEach((m) => { if (m.type === 'report') m.read = true; });
const reports = s.inbox.filter((m) => m.type === 'report' && m.back?.away).slice(0, 2);
[['eyes_on_the_seal', 1500], ['mooring_watch', 4000]].forEach(([templateId, pay], i) => Object.assign(reports[i], { read: false, day: s.day, back: { ...reports[i].back, templateId, pay } }));
for (const [t, tier] of [['vest', 'verified'], ['medkit', 'standard'], ['picks', 'standard']]) { const it = makeItem(s, t, tier); it.unseen = true; it.uid ??= `mock-${t}`; s.stash = [...(s.stash ?? []), it]; }
s.raids = []; s.raidCallSeen = true; s.cashToday = [];
followHome(s, 'oldTown', undefined, 'bad');
s.raids.forEach((r) => { r.day = s.day + 2; });
s.awayJobs[0].mission.battle = { ...(s.awayJobs[0].mission.battle ?? {}), enemies: [{ id: 'e1' }, { id: 'e2' }, { id: 'e3' }] };
s.inbox = s.inbox.filter((m) => m.subject !== 'A clean job');
s.inbox.splice(1, 0, { id: 'talk-mock', type: 'rumour', day: s.day, subject: 'A clean job', body: 'People are talking about the Eyes on the Seal run.', read: false });
const planned = setRaidPlan(s, s.raids[0].id, 'hold');

const root = new URL('..', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5195', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 3000));
const br = await chromium.launch();
try {
  const p = await br.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: Number(process.env.SCALE ?? 1) });
  p.on('pageerror', (e) => console.log('page error', e.message.slice(0, 300)));
  await p.emulateMedia({ reducedMotion: 'reduce' });
  await p.goto('http://localhost:5195/');
  let n = 80;
  for (const [name, st, sizes] of [['', s, [['desktop', 1440, 900], ['tablet', 1180, 820], ['tablet-small', 1000, 690], ['landscape', 844, 390], ['phone', 390, 844], ['phone-small', 360, 740]]], ['-planned', planned, [['desktop', 1440, 900], ['phone', 390, 844]]]]) {
    await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, st);
    await p.reload(); await p.waitForSelector('.dsp-urgent');
    for (const [tag, width, height] of sizes) {
      await p.setViewportSize({ width, height }); await p.waitForTimeout(400);
      await p.evaluate(() => window.scrollTo(0, 0));
      const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      const small = await p.evaluate(() => [...document.querySelectorAll('.dsp-needs button, .dsp-reports button')].filter((e) => { const r = e.getBoundingClientRect(); return r.height && r.height < 43.5; }).map((e) => e.className));
      console.log(tag + name, 'overflow', over, 'small taps', small.length ? small : 'none');
      if (tag.startsWith('phone')) await p.setViewportSize({ width, height: 1340 }); // tall, so the panel clears the dock
      await p.waitForTimeout(100);
      await p.screenshot({ path: `${out}/${n++}-today-${tag}${name}.png`, fullPage: tag === 'landscape' });
    }
  }
} finally { await br.close(); process.kill(-srv.pid); }
