// Capture (2026-12-11, plain trait cards): a runner's trait badges tapped open, now that each card says what the trait does in
// plain sentences and then "Things to consider". Staged on a new game: the first runner has Short Fuse (lately) and Known Face in the
// Docks (earned) and was born a Hothead and a Veteran; the second was born Cautious, Curious and a Learner (2026-12-12); the third Superstitious, Greedy and a Plate Reader (2026-12-24). At 390 and 360 wide.
// Run: node scripts/capture-trait-cards.mjs <out dir>
import { createNewGame } from '../src/core/state.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const [out] = process.argv.slice(2);
if (!out) { console.error('Usage: node scripts/capture-trait-cards.mjs <out dir>'); process.exit(1); }
mkdirSync(out, { recursive: true });

const stage = () => {
  const s = createNewGame({ seed: 21, startCrew: 'fresh' });
  s.inbox = [];
  const [a, b, c] = s.crew;
  a.traits = ['hothead', 'veteran'];
  a.earned = [{ id: 'known_face', day: Math.max(1, s.day - 20), district: 'docks' }, { id: 'short_fuse', day: Math.max(1, s.day - 9) }];
  b.traits = ['cautious', 'curious', 'learner'];
  c.traits = ['superstitious', 'greedy', 'plate_reader'];
  return s;
};

const OPEN = [[0, 'Short Fuse'], [0, 'Known Face'], [0, 'Hothead'], [0, 'Veteran'], [1, 'Cautious'], [1, 'Curious'], [1, 'Learner'], [2, 'Superstitious'], [2, 'Greedy'], [2, 'Plate Reader']];

const root = new URL('..', import.meta.url).pathname;
const port = 5600 + Math.floor(Math.random() * 300);
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', String(port), '--strictPort'], { cwd: root, stdio: 'pipe' });
await new Promise((ok) => srv.stdout.on('data', (d) => { if (String(d).includes('Local')) ok(); }));
const browser = await chromium.launch();
const problems = [];
const state = stage();
try {
  for (const w of [390, 360]) {
    const p = await browser.newPage({ viewport: { width: w, height: 2400 }, deviceScaleFactor: 2 });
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
    for (const [i, name] of OPEN) {
      await openRunner(i);
      await p.locator('[data-action="trait-tip"]').filter({ hasText: name }).first().click(); await p.waitForTimeout(250);
      await clip(`${name.toLowerCase().replaceAll(' ', '-')}-open`, '.opsub:has-text("What they\'ve become")', '.tipcard');
    }
    const overflow = await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    if (overflow) problems.push(`horizontal overflow at ${w}`);
    await p.close();
  }
} finally {
  await browser.close();
  srv.kill();
}
if (problems.length) { console.error('problems:', problems.join('; ')); process.exitCode = 1; }
