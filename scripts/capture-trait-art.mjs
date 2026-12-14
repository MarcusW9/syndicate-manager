// Capture (2026-12-08, the trait pictures and Counter's badge): a runner with traits of every kind (born, for good, lately, setbacks,
// one new this week) and Counter learned, at 390 and 360 wide: their page's "What they've become" with All open, a badge tapped, and
// the Skills tab with Counter's badge. Staging only: the traits and the build are set on a new game.
// Run: node scripts/capture-trait-art.mjs <out dir>
import { createNewGame } from '../src/core/state.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const [out] = process.argv.slice(2);
if (!out) { console.error('Usage: node scripts/capture-trait-art.mjs <out dir>'); process.exit(1); }
mkdirSync(out, { recursive: true });

const stage = () => {
  const s = createNewGame({ seed: 21, startCrew: 'fresh' });
  s.inbox = [];
  const op = s.crew[0];
  op.stats = { ...op.stats, combat: 12, closeCombat: 10, agility: 10, cool: 9 };
  op.traits = ['hothead', 'superstitious'];
  op.earned = [
    { id: 'clinic_hands', day: s.day - 40 }, { id: 'ghost_driver', day: s.day - 30 }, { id: 'riding_high', day: s.day - 12 },
    { id: 'shaky', day: s.day - 10 }, { id: 'overconfident', day: s.day - 9 }, { id: 'steady_under_fire', day: s.day - 20 }, { id: 'wirewise', day: s.day },
  ];
  op.build = { move: 'counter', payload: null };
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
    await p.locator('[data-action="crew-pick"]').filter({ visible: true }).first().click(); await p.waitForTimeout(400); // the roster's rows (2026-12-09); a narrow screen opens the page
    const clip = async (name, from, to) => {
      const a = await p.locator(from).filter({ visible: true }).first().boundingBox(), z = await p.locator(to).filter({ visible: true }).first().boundingBox();
      await p.screenshot({ path: `${out}/${name}-${w}.png`, clip: { x: 0, y: Math.max(0, a.y - 12), width: w, height: z.y + z.height - a.y + 24 } });
    };
    await clip('traits', '.opsub:has-text("What they\'ve become")', '.tbadges');
    await p.locator('[data-action="traits-all"]').click(); await p.waitForTimeout(250);
    await p.locator('[data-action="trait-tip"]').filter({ hasText: 'Hothead' }).click(); await p.waitForTimeout(250);
    await clip('traits-all-open', '.opsub:has-text("What they\'ve become")', '.tipcard');
    await p.locator('[data-id="skills"]').filter({ visible: true }).first().click(); await p.waitForTimeout(400);
    await clip('skills-counter', 'h2:has-text("Skills")', '.skilllist');
    const overflow = await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    if (overflow) problems.push(`horizontal overflow at ${w}`);
    await p.close();
  }
} finally {
  await b.close();
  srv.kill();
}
if (problems.length) { console.error('problems:', problems.join('; ')); process.exitCode = 1; }
