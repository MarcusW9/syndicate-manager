// Capture (2026-12-15, raids in waves): a big raid by each force (the police, Veridian-Apex security in Glass Heights, the Red Lanterns,
// the Silver Fan) against three at home. For each: the call at the door (how many waves, and who comes with the last), then the hall's
// fight with the boss on the stage. Staging, said here: the boss's wave is moved to the front so the boss is on the first screen (in
// play it comes with the last wave, rounds later). The Silver Fan's raid also at phone landscape (844x390).
//   node scripts/capture-raid-waves.mjs <out dir>
import { createNewGame } from '../src/core/state.js';
import { advanceDay } from '../src/core/time.js';
import { setHeat } from '../src/core/heat.js';
import { openRaids } from '../src/core/raids.js';
import { syncHalls } from '../src/core/halls.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const [out] = process.argv.slice(2);
if (!out) { console.error('Usage: node scripts/capture-raid-waves.mjs <out dir>'); process.exit(1); }
mkdirSync(out, { recursive: true });

/** A game with a hall in `district` and three people in it, moved on to the day a big raid by `gang` (or the law) is at the door. */
function calling(district, gang) {
  let s = createNewGame({ seed: 21, startCrew: 'fresh' });
  s.inbox = s.inbox.filter((m) => m.id !== 'welcome');
  s.halls.push({ district, beds: 3, rent: 1000, level: 1, opened: 1 });
  syncHalls(s);
  for (const o of s.crew.slice(0, 3)) o.hall = district;
  s.cash = 14000;
  const keep = (st) => { if (gang) st.grudges = { [gang]: 9 }; else setHeat(st, district, 9); for (const r of openRaids(st)) r.plan = 'ask'; };
  keep(s);
  for (let i = 0; i < 60 && !s.inbox.some((m) => m.kind === 'raid' && !m.resolved); i++) { s = advanceDay(s); keep(s); }
  for (const m of s.inbox) if (m.blocking && m.kind !== 'raid') { m.blocking = false; m.resolved = true; }
  const raid = openRaids(s).find((r) => r.district === district);
  if (!raid?.waves) throw new Error(`no big raid in ${district} (${gang ?? 'the law'})`);
  return s;
}
/** The same state with the boss's wave moved to the front (staging: the boss on the first screen). */
function bossFirst(s) {
  const st = structuredClone(s);
  const raid = openRaids(st)[0];
  raid.waves.left.unshift(raid.waves.left.pop());
  raid.kinds = [...raid.waves.left[0].kinds];
  return st;
}

const forces = [
  ['police', calling('oldTown', null)],
  ['security', calling('heights', null)],
  ['red-lanterns', calling('docks', 'redLanterns')],
  ['silver-fan', calling('nightMarket', 'silverFan')],
];

const root = new URL('..', import.meta.url).pathname;
const port = 5400 + Math.floor(Math.random() * 400);
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', String(port), '--strictPort'], { cwd: root, stdio: 'pipe', detached: true });
await new Promise((ok) => srv.stdout.on('data', (d) => { if (String(d).includes('Local')) ok(); }));
const b = await chromium.launch();
const load = async (p, st) => { await p.goto(`http://localhost:${port}/`); await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, st); await p.reload(); await p.waitForTimeout(500); };
const tap = (p, sel) => p.locator(sel).filter({ visible: true }).first().click();
/** Open the raid's call and hold the hall; `shot` before holding, then the fight. */
async function holdIt(p, st, call, fight) {
  await load(p, st);
  if (call) await p.screenshot({ path: call });
  await p.getByRole('button', { name: /^decide ›?$/i }).filter({ visible: true }).first().click(); await p.waitForTimeout(400);
  await tap(p, '[data-action="decide"][data-option="hold"]'); await p.waitForTimeout(1500);
  await p.screenshot({ path: fight });
}
try {
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  p.on('pageerror', (e) => console.error('page error', e.message));
  let n = 1;
  for (const [name, st] of forces) {
    const at = String(n).padStart(2, '0');
    await holdIt(p, st, `${out}/${at}-${name}-the-call.png`, `${out}/${at}-${name}-first-wave.png`);
    await holdIt(p, bossFirst(st), null, `${out}/${String(n + 1).padStart(2, '0')}-${name}-boss.png`);
    n += 2;
  }
  const land = await b.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2 });
  await holdIt(land, bossFirst(forces[3][1]), null, `${out}/${String(n).padStart(2, '0')}-silver-fan-boss-landscape.png`);
} finally {
  await b.close();
  process.kill(-srv.pid);
}
