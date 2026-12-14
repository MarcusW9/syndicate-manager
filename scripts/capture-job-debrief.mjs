// The report at the end of a job (owner, 2026-12-09: "can this screen be on the mission end before it ends", and the loot there
// too): starts a real job on its own orders, lets it play live to the end, then shoots the end card (with its spoils line) and,
// after "Report", the result card with the spoils and the crew and numbers pages, at 390x844, 844x390 and 1440x900.
// Seed 2 drops a piece, seed 1 only scrap. --two finishes the job before loading and adds a second piece to its report, to see a
// lucky haul as a row (the end card is skipped then). Run: node scripts/capture-job-debrief.mjs <out dir> [--seed 2] [--job delivery] [--two] [--css extra.css]
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';

globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const { createNewGame } = await import('../src/core/state.js');
const M = await import('../src/core/mission.js');
const { addOffer, templateById } = await import('../src/core/jobs.js');
const { autoStep } = await import('../src/core/autorun.js');
const { makeItem } = await import('../src/core/gear.js');

const args = process.argv.slice(2);
const flag = (name, d = null) => { const i = args.indexOf(`--${name}`); if (i < 0) return d; const v = args[i + 1]; args.splice(i, 2); return v; };
const job = flag('job', 'delivery');
const seed = Number(flag('seed', '2'));
const two = args.includes('--two'); if (two) args.splice(args.indexOf('--two'), 1);
const cssFile = flag('css'); // extra styles laid over the page, to preview a look without changing the game
const css = cssFile ? (await import('node:fs')).readFileSync(cssFile, 'utf8') : '';
const repo = resolve(new URL('..', import.meta.url).pathname);
const out = resolve(args[0] ?? '.');
mkdirSync(out, { recursive: true });

let save = createNewGame({ seed, startCrew: 'fresh' });
save.jobs = [];
addOffer(save, job);
save = M.startMission(save, save.jobs[0].id, save.crew.slice(0, templateById(job).crewSize).map((o) => o.id), 'loud', { callIn: 'never', orders: 'steady' });

if (two) {
  for (let i = 0; i < 400 && !save.activeMission.done; i++) save = autoStep(save);
  const item = makeItem(save, 'rifle', 'custom');
  save.stash.push(item);
  save.inbox.find((m) => m.type === 'report').timeline.outcome.push({ tone: 'good', text: 'Gear from the job: a rifle.', tier: item.tier, uid: item.uid });
}

const port = 5900 + Math.floor(Math.random() * 90);
const server = spawn(join(repo, 'node_modules', '.bin', 'vite'), ['--port', String(port), '--strictPort'], { cwd: repo, stdio: 'pipe' });
await new Promise((ok, fail) => { server.stdout.on('data', (d) => { if (String(d).includes('Local')) ok(); }); server.on('exit', (c) => fail(new Error(`vite exited ${c}`))); });
const browser = await chromium.launch();
try {
  for (const [w, h, tag] of [[390, 844, 'phone'], [844, 390, 'landscape'], [1440, 900, 'desktop']]) {
    const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
    page.on('pageerror', (e) => console.error(`page error: ${e.message}`));
    await page.addInitScript(([state]) => {
      if (sessionStorage.getItem('seeded')) return;
      sessionStorage.setItem('seeded', '1');
      localStorage.setItem('syndicate-active-slot', '1');
      localStorage.setItem('syndicate-slot-1', state);
    }, [JSON.stringify(save)]);
    await page.goto(`http://localhost:${port}/`);
    if (css) await page.addStyleTag({ content: css });
    await page.waitForSelector('.watch', { timeout: 15000 });
    if (two) {
      await page.waitForTimeout(1500);
      await page.locator('.resultcard').first().screenshot({ path: `${out}/debrief-${tag}-two.png` });
      await page.close();
      continue;
    }
    await page.locator('[data-action="watch-speed"][data-id="0.25"]').filter({ visible: true }).first().click({ timeout: 3000 }).catch(() => {});
    await page.locator('.finale__go').first().waitFor({ state: 'visible', timeout: 240000 });
    await page.waitForTimeout(3000); // the team pops in
    await page.screenshot({ path: `${out}/debrief-${tag}-1-end-card.png` });
    await page.locator('[data-action="finale-close"]').first().click();
    await page.waitForTimeout(900);
    const card = page.locator('.resultcard').first();
    await card.screenshot({ path: `${out}/debrief-${tag}-2-crew.png` });
    await card.locator('[data-action="report-page"][data-id="1"]').click();
    await page.waitForTimeout(600);
    await page.locator('.resultcard').first().screenshot({ path: `${out}/debrief-${tag}-3-numbers.png` });
    const spoils = await page.locator('.resultcard .spoilrow').count();
    const pages = await page.locator('.resultcard .rpages').count();
    console.log(`${tag}: spoils ${spoils}, pages ${pages}`);
    // Home, then the report on Today, once its loot has dropped in: the spoils card there, in its rarity's colour (2026-12-10).
    await page.evaluate(() => document.querySelector('.resultcard [data-action="close-mission"]')?.click());
    await page.waitForTimeout(800);
    const row = page.locator('[data-action="open-message"]').filter({ hasText: /completed|aborted|died/i }).filter({ visible: true }).first();
    if (await row.count()) {
      await row.click();
      await page.waitForTimeout(2500);
      const card = page.locator('.spoils').filter({ visible: true }).first();
      if (await card.count()) await card.screenshot({ path: `${out}/debrief-${tag}-4-today-spoils.png` });
    }
    await page.close();
  }
} finally { await browser.close(); server.kill(); }
