// Stages two hall raids by the police at the Docks (seed 1: a riot officer and two officers; seed 21: a riot officer, an officer and a spotter)
// and captures the call and the fight at phone, landscape and desktop. Usage: node scripts/capture-riot-raid.mjs
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
const R = new URL('../', import.meta.url).pathname;
globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const { chromium } = createRequire(import.meta.url)('playwright');
const { createNewGame } = await import(R + 'src/core/state.js');
const { setHeat } = await import(R + 'src/core/heat.js');
const { advanceDay } = await import(R + 'src/core/time.js');
const { openRaids, raidKinds, raidThreat } = await import(R + 'src/core/raids.js');
const { syncHalls } = await import(R + 'src/core/halls.js');
const { resolveDecision } = await import(R + 'src/core/decisions.js');
const out = R + 'docs/screenshots/2026-12-11-riot-raid';
const { mkdirSync } = await import('node:fs'); mkdirSync(out, { recursive: true });

function atCall(seed) {
  let s = createNewGame({ seed, startCrew: 'fresh' });
  s.inbox = s.inbox.filter((m) => m.id !== 'welcome');
  s.halls.push({ district: 'docks', beds: 3, rent: 1200, level: 1, opened: 1 });
  syncHalls(s);
  for (const i of [0, 1, 2]) s.crew[i].hall = 'docks';
  s.cash = 14000;
  for (let i = 0; i < 60 && !openRaids(s).length; i++) { setHeat(s, 'docks', 9); s = advanceDay(s); setHeat(s, 'docks', 9); for (const r of openRaids(s)) r.plan = 'ask'; }
  for (let i = 0; i < 8 && !s.inbox.some((m) => m.kind === 'raid' && !m.resolved); i++) { setHeat(s, 'docks', 10); s = advanceDay(s); setHeat(s, 'docks', 9); }
  for (const m of s.inbox) if (m.blocking && m.kind !== 'raid') { m.blocking = false; m.resolved = true; }
  const call = s.inbox.find((m) => m.kind === 'raid' && !m.resolved);
  if (!call) return null;
  const raid = openRaids(s).find((r) => r.id === call.payload.raidId);
  return { s, call, kinds: raid.kinds };
}
const found = {};
for (let seed = 1; seed < 80 && !(found.riot && found.spotter); seed++) {
  const c = atCall(seed); if (!c || !c.kinds.includes('riotPolice')) continue;
  const k = c.kinds.includes('policeDrone') ? 'spotter' : 'riot';
  if (!found[k]) { found[k] = c; console.log(k, seed, c.kinds.join(', '), '|', c.call.body); }
}
const root = R;
const port = 5600 + Math.floor(Math.random() * 300);
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', String(port), '--strictPort'], { cwd: root, stdio: 'pipe', detached: true });
await new Promise((ok) => srv.stdout.on('data', (d) => { if (String(d).includes('Local')) ok(); }));
const b = await chromium.launch();
try {
  for (const [name, c] of Object.entries(found)) {
    const fight = resolveDecision(structuredClone(c.s), c.call.id, 'hold');
    const page = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
    page.on('pageerror', (e) => console.error('page error', e.message));
    const load = async (st) => { await page.goto(`http://localhost:${port}/`); await page.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', x); localStorage.setItem('syndicate-pref-fight-watch', '1'); }, JSON.stringify(st)); await page.reload(); await page.waitForTimeout(2500); };
    if (name === 'riot') {
      await load(c.s);
      const open = page.locator('[data-action="raid-answer"], [data-action="open-message"]').filter({ visible: true }).first();
      if (await open.count()) { await open.click(); await page.waitForTimeout(500); }
      await page.screenshot({ path: `${out}/01-the-call.png` });
    }
    await load(fight);
    await page.screenshot({ path: `${out}/${name}-phone.png` });
    await page.setViewportSize({ width: 844, height: 390 }); await page.waitForTimeout(800);
    await page.screenshot({ path: `${out}/${name}-landscape.png` });
    await page.setViewportSize({ width: 1280, height: 800 }); await page.waitForTimeout(800);
    await page.screenshot({ path: `${out}/${name}-desktop.png` });
    await page.close();
  }
} finally { await b.close(); process.kill(-srv.pid); }
