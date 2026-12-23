// Fights in the Docks yard with its crates joined (2026-12-22, the fight look slice 3): the rows layout, the open one and Container 409,
// watched early in the fight, at 390x844 and 844x390.
//   node scripts/capture-docks-yard.mjs <dir>
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';

globalThis.localStorage ??= { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const { createNewGame } = await import('../src/core/state.js');
const { addOffer, templateById } = await import('../src/core/jobs.js');
const M = await import('../src/core/mission.js');
const { autoStep } = await import('../src/core/autorun.js');
const { pickSite } = await import('../src/data/sites.js');

const dir = process.argv[2] ?? 'docks-yard';
mkdirSync(dir, { recursive: true });
const SHOTS = [['70-yard-rows', 'warehouse', 'stacks', 'inside'], ['72-yard-open', 'warehouse', 'open', 'inside'], ['74-container-409', 'container409', 'stacks', 'target']];

/** The job under way in this layout, with a fight just started in this zone. */
function fightIn(job, cover, zone) {
  for (let seed = 1; seed < 200; seed++) {
    let s = createNewGame({ seed, startCrew: 'fresh' });
    s.inbox = s.inbox.filter((m) => m.id !== 'welcome'); s.jobs = [];
    addOffer(s, job); s.jobs[0].id = `yard-${seed}`;
    if (pickSite('docks', s.jobs[0].id, job).parts.cover !== cover) continue;
    s = M.startMission(s, s.jobs[0].id, s.crew.slice(0, templateById(job).crewSize).map((o) => o.id), 'loud');
    const here = () => s.activeMission.battle?.round <= 1 && !s.activeMission.pending && s.activeMission.battle.spots?.zone === zone;
    for (let g = 0; g < 300 && !s.activeMission.done && !here(); g++) s = autoStep(s, { force: true });
    if (!s.activeMission.done) return s;
  }
  throw new Error(`no fight found for ${job} in ${cover}`);
}

const port = 5300 + Math.floor(Math.random() * 600);
const server = spawn(join(resolve(new URL('..', import.meta.url).pathname), 'node_modules', '.bin', 'vite'), ['--port', String(port), '--strictPort', '--bypass-lock'], { stdio: 'pipe' });
await new Promise((ok, no) => { server.stdout.on('data', (d) => { if (String(d).includes('Local')) ok(); }); server.on('exit', (c) => no(new Error(`vite exited ${c}`))); });
const browser = await chromium.launch();
try {
  for (const [name, job, cover, zone] of SHOTS) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
    const errors = []; page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`http://localhost:${port}/`);
    await page.evaluate((state) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', state); localStorage.setItem('syndicate-pref-fight-watch', '1'); }, JSON.stringify(fightIn(job, cover, zone)));
    await page.reload();
    await page.locator('.siteplan').first().waitFor({ timeout: 20000 });
    const watch = page.locator('[data-action="fs-pace"][data-id="watch"]').first();
    if (await watch.isVisible().catch(() => false)) await watch.click();
    await page.waitForTimeout(1500);
    for (const [suffix, width, height] of [['', 390, 844], ['-landscape', 844, 390]]) {
      await page.setViewportSize({ width, height }); await page.waitForTimeout(600);
      await page.evaluate(() => { const el = document.querySelector('.watch__map'); const bar = document.querySelector('.topbar, header')?.getBoundingClientRect().bottom ?? 0; if (el) window.scrollBy(0, el.getBoundingClientRect().top - bar - 6); });
      await page.screenshot({ path: join(dir, `${name}${suffix}.png`) });
    }
    if (errors.length) throw new Error(`${name}: ${errors[0]}`);
    console.log(`${name} done`);
    await page.close();
  }
} finally { await browser.close(); server.kill(); }
