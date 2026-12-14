// Capture (2026-12-11, the second born batch): its nine born traits as badges on five runners' pages ("What they've become"),
// Prima Donna's, Has a Sheet's and Plate Reader's badges tapped open, and a runner's skills list with the Sapper (ready) and the
// Firestarter (locked) opened, at 390 and 360 wide. Staging only: traits, stats and job counts are set on a new game.
// Run: node scripts/capture-born-batch-2.mjs <out dir>
import { createNewGame } from '../src/core/state.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const [out] = process.argv.slice(2);
if (!out) { console.error('Usage: node scripts/capture-born-batch-2.mjs <out dir>'); process.exit(1); }
mkdirSync(out, { recursive: true });

const PAIRS = [['first_through', 'prima_donna'], ['slow_starter', 'by_the_book'], ['has_a_sheet', 'opener'], ['clean_record', 'crowd_fighter'], ['plate_reader', 'hothead']];

const stage = () => {
  const s = createNewGame({ seed: 21, startCrew: 'fresh' });
  s.inbox = [];
  s.crew.slice(0, PAIRS.length).forEach((op, i) => { op.traits = PAIRS[i]; });
  // The first runner: ready for the Sapper (Demolitions, three loud jobs with charges), short of the Firestarter (Shooting, jobs fought with Incendiary).
  const op = s.crew[0];
  op.stats = { ...op.stats, demolitions: 12, combat: 7 };
  op.track = { ...(op.track ?? {}), charges: 3, incendiary: 1 };
  op.spec = null;
  return s;
};

const root = new URL('..', import.meta.url).pathname;
const port = 5600 + Math.floor(Math.random() * 300);
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', String(port), '--strictPort'], { cwd: root, stdio: 'pipe' });
await new Promise((ok) => srv.stdout.on('data', (d) => { if (String(d).includes('Local')) ok(); }));
const b = await chromium.launch();
const problems = [];
const state = stage();
const firstId = state.crew[0].id;
try {
  for (const w of [390, 360]) {
    const p = await b.newPage({ viewport: { width: w, height: 2400 }, deviceScaleFactor: 2 });
    p.on('pageerror', (e) => problems.push(e.message));
    await p.goto(`http://localhost:${port}/`);
    await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, state);
    const clip = async (name, from, to) => {
      const a = await p.locator(from).filter({ visible: true }).first().boundingBox(), z = await p.locator(to).filter({ visible: true }).last().boundingBox();
      await p.screenshot({ path: `${out}/${name}-${w}.png`, clip: { x: 0, y: Math.max(0, a.y - 12), width: w, height: z.y + z.height - a.y + 24 } });
    };
    const openRunner = async (i) => {
      await p.reload(); await p.waitForTimeout(600);
      await p.locator('[data-action="nav"][data-id="crew"]').filter({ visible: true }).first().click(); await p.waitForTimeout(300);
      await p.locator('[data-action="crew-pick"]').filter({ visible: true }).nth(i).click(); await p.waitForTimeout(400); // a narrow screen opens the page (ui/crew.js)
    };
    for (let i = 0; i < PAIRS.length; i++) {
      await openRunner(i);
      await clip(`traits-${i + 1}`, '.opsub:has-text("What they\'ve become")', '.tbadges');
      const open = { 0: 'Prima Donna', 2: 'Has a Sheet', 4: 'Plate Reader' }[i];
      if (open) {
        await p.locator('[data-action="trait-tip"]').filter({ hasText: open }).first().click(); await p.waitForTimeout(250);
        await clip(`${open.toLowerCase().replaceAll(' ', '-')}-open`, '.opsub:has-text("What they\'ve become")', '.tipcard');
      }
    }
    // The first runner's skills list: the Sapper opened (ready), then the Firestarter (locked).
    await openRunner(0);
    await p.locator('[data-action="op-tab"][data-id="skills"]').filter({ visible: true }).first().click(); await p.waitForTimeout(400);
    for (const id of ['sapper', 'firestarter']) {
      const row = p.locator(`[data-action="skill-open"][data-id="${firstId}|${id}"]`).first();
      await row.click(); await p.waitForTimeout(300);
      await clip(`skills-${id}`, `[data-action="skill-open"][data-id="${firstId}|${id}"]`, '.skillrow.is-open');
    }
    const overflow = await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    if (overflow) problems.push(`horizontal overflow at ${w}`);
    await p.close();
  }
} finally {
  await b.close();
  srv.kill();
}
if (problems.length) { console.error('problems:', problems.join('; ')); process.exitCode = 1; }
