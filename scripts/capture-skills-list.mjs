// Capture (2026-11-19, the skills list): a runner who holds Ricochet, the Frag Grenade and Contagion Vector (three of the five shared
// slots, save v123), at 390 and 360 wide: the list, a payload locked because they carry one opened, the Ready filter, and a runner with
// nothing learned yet.
// Run: node scripts/capture-skills-list.mjs <out dir>
import { createNewGame } from '../src/core/state.js';
import { makeItem } from '../src/core/gear.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const [out] = process.argv.slice(2);
mkdirSync(out, { recursive: true });

const stage = (learned) => {
  const s = createNewGame({ seed: 21, startCrew: 'fresh' });
  s.inbox = [];
  const op = s.crew[0];
  op.stats = { ...op.stats, combat: 12, cool: 9, tech: 7, medical: 8, piloting: 4 };
  op.gear = { armour: null, implants: [], bag: [{ item: makeItem(s, 'pistol', 'standard'), x: 0, y: 0 }] }; // in the armoury's carried list
  op.build = learned ? { moves: ['ricochet', 'fragGrenade'], payload: 'contagion', passives: [] } : null;
  return s;
};

const root = new URL('..', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5197', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 4000));
const b = await chromium.launch();
try {
  for (const w of [390, 360]) {
    for (const learned of [true, false]) {
      const p = await b.newPage({ viewport: { width: w, height: 2600 }, deviceScaleFactor: 2 });
      p.on('pageerror', (e) => console.error('page error', e.message));
      await p.goto('http://localhost:5197/');
      await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, stage(learned));
      await p.reload(); await p.waitForTimeout(600);
      // To their page the way the newer captures go (capture-bow.mjs): the armoury's carried list, then the runner.
      const tap = async (sel) => { await p.locator(sel).filter({ visible: true }).first().click(); await p.waitForTimeout(350); };
      await tap('[data-action="nav"][data-id="tong"]');
      await tap('[data-action="tong-tab"][data-id="armoury"]');
      await tap('[data-action="armoury-tab"][data-id="carried"]');
      await tap(`[data-action="open-op"][data-id="${stage(learned).crew[0].id}"]`);
      const tab = p.locator('[data-action="op-tab"][data-id="skills"]').filter({ visible: true }).first(); // the Skills tab of their page
      if (await tab.count()) { await tab.click(); await p.waitForTimeout(300); }
      // The section alone (heading to the end of the list), on a tall viewport so the fixed bars sit below it.
      const sec = async (name) => {
        const h = await p.locator('h2', { hasText: /^Skills$/ }).boundingBox();
        const l = await p.locator('.skilllist').boundingBox();
        await p.screenshot({ path: `${out}/${name}-${w}.png`, clip: { x: 0, y: Math.max(0, h.y - 12), width: w, height: l.y + l.height - h.y + 24 } });
      };
      const tag = learned ? 'skills' : 'skills-none';
      await sec(`${tag}-list`);
      if (learned) {
        await p.locator('[data-action="skill-open"]').filter({ hasText: 'Cytotoxic' }).click(); await p.waitForTimeout(200);
        await sec('skills-locked-open');
        await p.locator('[data-action="skill-tab"][data-id="ready"]').click(); await p.waitForTimeout(200);
        await sec('skills-ready-filter');
      }
      const overflow = await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      if (overflow) console.error(`horizontal overflow at ${w}`);
      await p.close();
    }
  }
} finally {
  await b.close();
  process.kill(-srv.pid);
}
