// Capture (2026-12-01, the stat line's slice 4: the job reads the new stats): the training focus picker with the new job stats (Agility,
// Demolitions, Awareness, Teamwork) at 390 and 360 wide and 844x390; the Armoury shop's tools with breaching charges; and a twist the crew
// saw coming, with the charge choice, a hand lent in the breakdown and "seen coming" in the risk line.
// Run: node scripts/capture-jobstats.mjs <out dir>
import { createNewGame } from '../src/core/state.js';
import { addOffer } from '../src/core/jobs.js';
import * as M from '../src/core/mission.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const [out] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const base = createNewGame({ seed: 21, startCrew: 'fresh' });
base.inbox = [];
base.cash = 20000;

// A crisis: the More guards twist, spotted, with charges on the first runner and a good Teamwork beside them.
let run = structuredClone(base);
run.jobs = []; addOffer(run, 'container409');
const ids = run.crew.slice(0, 3).map((o) => o.id);
run.crew[0].gear = { ...run.crew[0].gear, bag: [...(run.crew[0].gear?.bag ?? []), { item: { uid: 'c1', type: 'charges', tier: 'standard' }, x: 3, y: 1 }] };
run.crew[1].stats.teamwork = 14; run.crew[0].stats.awareness = 30;
run = M.startMission(run, run.jobs[0].id, ids, 'stealth', { callIn: 'every' });
Object.assign(run.activeMission, { queue: [{ type: 'beat', index: 0 }, { type: 'crisis', id: 'twist_more_guards', twist: true }, { type: 'beat', index: 1 }], step: 0 });
run = M.revealBeat(run);
run.crew[0].stats.awareness = base.crew[0].stats.awareness;

const root = new URL('..', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5199', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 4000));
const b = await chromium.launch();
const vis = (p, sel) => p.locator(sel).filter({ visible: true }).first();
const load = async (p, st) => { await p.goto('http://localhost:5199/'); await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, st); await p.reload(); await p.waitForTimeout(600); };
const overflow = async (p, w) => { if (await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)) console.error(`horizontal overflow at ${w}`); };
try {
  for (const [w, h] of [[390, 844], [360, 800], [844, 390]]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
    p.on('pageerror', (e) => console.error('page error', e.message));
    const tag = `${w}x${h}`;
    // The focus picker, two of the new stats picked.
    await load(p, base);
    await vis(p, '[data-action="nav"][data-id="crew"]').click(); await p.waitForTimeout(300);
    await vis(p, '[data-action="open-op"]').click(); await p.waitForTimeout(400);
    await vis(p, '[data-action="focus"][data-id="teamwork"]').click(); await p.waitForTimeout(250);
    await vis(p, '[data-action="focus"][data-id="demolitions"]').click(); await p.waitForTimeout(250);
    await p.locator('.focuspick').evaluate((el) => el.scrollIntoView({ block: 'center' })); await p.waitForTimeout(150);
    await p.screenshot({ path: `${out}/01-focus-${tag}.png` });
    const sizes = await p.locator('[data-action="focus"]').evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().height)));
    console.log(tag, 'focus buttons', sizes.length, 'min height', Math.min(...sizes));
    await overflow(p, w);
    // The shop's tools.
    await vis(p, '[data-action="nav"][data-id="tong"]').click(); await p.waitForTimeout(300);
    await vis(p, '[data-action="tong-tab"][data-id="armoury"]').click(); await p.waitForTimeout(300);
    await vis(p, '[data-action="armoury-tab"][data-id="shop"]').click(); await p.waitForTimeout(300);
    const row = p.locator('li.gearrow--buy', { hasText: 'Breaching charges' });
    await row.evaluate((el) => el.scrollIntoView({ block: 'center' })); await p.waitForTimeout(150);
    await p.screenshot({ path: `${out}/02-shop-tools-${tag}.png` });
    await overflow(p, w);
    // The twist, seen coming, with the charge choice.
    await load(p, run);
    await p.screenshot({ path: `${out}/03-twist-charges-${tag}.png`, fullPage: w < 800 });
    await overflow(p, w);
    await p.close();
  }
} finally {
  await b.close();
  process.kill(-srv.pid);
}
