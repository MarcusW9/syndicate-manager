// Capture (2026-12-09, Lone Wolf): a runner born a Lone Wolf (with Hothead and two earned traits), at 390 and 360 wide: their
// page's "What they've become", and Lone Wolf's badge tapped open. Staging only: the traits are set on a new game.
// Run: node scripts/capture-lone-wolf.mjs <out dir>
import { createNewGame } from '../src/core/state.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const [out] = process.argv.slice(2);
if (!out) { console.error('Usage: node scripts/capture-lone-wolf.mjs <out dir>'); process.exit(1); }
mkdirSync(out, { recursive: true });

const stage = () => {
  const s = createNewGame({ seed: 21, startCrew: 'fresh' });
  s.inbox = [];
  const op = s.crew[0];
  op.stats = { ...op.stats, combat: 12, closeCombat: 10, agility: 10, cool: 9 };
  op.traits = ['lone_wolf', 'hothead'];
  op.earned = [{ id: 'light_fingered', day: s.day - 30 }, { id: 'riding_high', day: s.day - 12 }];
  return s;
};

const root = new URL('..', import.meta.url).pathname;
const port = 5600 + Math.floor(Math.random() * 300);
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', String(port), '--strictPort'], { cwd: root, stdio: 'pipe' });
await new Promise((ok) => srv.stdout.on('data', (d) => { if (String(d).includes('Local')) ok(); }));
const b = await chromium.launch();
const problems = [];
try {
  for (const w of [390, 360]) {
    const p = await b.newPage({ viewport: { width: w, height: 2400 }, deviceScaleFactor: 2 });
    p.on('pageerror', (e) => problems.push(e.message));
    await p.goto(`http://localhost:${port}/`);
    await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, stage());
    await p.reload(); await p.waitForTimeout(600);
    await p.locator('[data-action="nav"][data-id="crew"]').filter({ visible: true }).first().click(); await p.waitForTimeout(300);
    await p.locator('[data-action="crew-pick"]').filter({ visible: true }).first().click(); await p.waitForTimeout(400); // a narrow screen opens the page (ui/crew.js)
    const clip = async (name, from, to) => {
      const a = await p.locator(from).filter({ visible: true }).first().boundingBox(), z = await p.locator(to).filter({ visible: true }).first().boundingBox();
      await p.screenshot({ path: `${out}/${name}-${w}.png`, clip: { x: 0, y: Math.max(0, a.y - 12), width: w, height: z.y + z.height - a.y + 24 } });
    };
    await clip('traits', '.opsub:has-text("What they\'ve become")', '.tbadges');
    await p.locator('[data-action="trait-tip"]').filter({ hasText: 'Lone Wolf' }).first().click(); await p.waitForTimeout(250);
    await clip('lone-wolf-open', '.opsub:has-text("What they\'ve become")', '.tipcard');
    const overflow = await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    if (overflow) problems.push(`horizontal overflow at ${w}`);
    await p.close();
  }
} finally {
  await b.close();
  srv.kill();
}
if (problems.length) { console.error('problems:', problems.join('; ')); process.exitCode = 1; }
