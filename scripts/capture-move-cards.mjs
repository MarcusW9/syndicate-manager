// Capture (2026-12-23, the reworded ability cards): the Skills tab with a card open and a status word's box under it, for the longest cards.
// Run: node scripts/capture-move-cards.mjs <out dir> [batch2]
import { createNewGame } from '../src/core/state.js';
import { makeItem } from '../src/core/gear.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const [out] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
// `batch2` as the second argument: the moves of 2026-12-24 and the abilities changed with them; otherwise the longest cards of 2026-12-23.
const CARDS = process.argv[3] === 'batch2'
  ? [['payback', 'Payback', null], ['got-you', 'I’ve Got You', null], ['stare-down', 'Stare Down', 'pinned'], ['breacher', 'Breacher', 'exposed'], ['adrenaline-rush', 'Adrenaline Rush', null], ['overcharge', 'Overcharge', null], ['spike', 'Spike', null], ['corrosive', 'Corrosive', null], ['chain-reaction', 'Chain Reaction', null], ['surge-arrow', 'Surge Arrow', null]]
  : [['ricochet', 'Ricochet', null], ['spike', 'Spike', 'status'], ['corrosive', 'Corrosive', 'exposed'], ['breacher', 'Breacher', 'marked'], ['contagion', 'Contagion', 'infected'], ['knocked-back', 'Knocked Back', null]];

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
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5198', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 4000));
const b = await chromium.launch();
try {
  for (const w of [390, 360, 844]) {
    for (const learned of [true]) {
      const p = await b.newPage({ viewport: { width: w, height: 2600 }, deviceScaleFactor: 2 });
      p.on('pageerror', (e) => console.error('page error', e.message));
      await p.goto('http://localhost:5198/');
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
        const h = await p.locator('.skillfive').boundingBox(); // from the five ability slots (2026-12-12)
        const l = await p.locator('.skillcols').boundingBox();
        await p.screenshot({ path: `${out}/${name}-${w}.png`, clip: { x: 0, y: Math.max(0, h.y - 12), width: w, height: l.y + l.height - h.y + 24 } });
      };
      let n = 80;
      for (const [name, id, term] of CARDS) {
        const row = p.locator('.skillrow').filter({ has: p.locator('strong', { hasText: new RegExp(`^${id}`) }) }).filter({ visible: true }).first();
        await row.locator('[data-action="skill-open"]').click(); await p.waitForTimeout(200);
        if (term) { await row.locator(`[data-action="skill-term"][data-id="${term}"]`).first().click(); await p.waitForTimeout(200); }
        await p.locator('.skillrow').filter({ has: p.locator('strong', { hasText: new RegExp(`^${id}`) }) }).filter({ visible: true }).first().screenshot({ path: `${out}/${n++}-card-${name}-${w}.png` });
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
