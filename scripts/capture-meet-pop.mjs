// Capture (2026-12-09, by skill since 2026-12-23: Joss's plan's What it tests): a fresh game's first job opened, the skills with their
// lit bars, the skill with the most events and the team's gaps tapped open, then an event tapped and its box open, on a desktop (1440x900), a phone (390x844) and a phone in landscape (844x390).
// Picks the riskiest encounter row (a ⚠ row on a tie; not the crises row, since 2026-12-15) so the box has the most to say.
// Run: node scripts/capture-meet-pop.mjs <out dir>
import { createNewGame } from '../src/core/state.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const [out] = process.argv.slice(2);
if (!out) throw new Error('Usage: node scripts/capture-meet-pop.mjs <out dir>');
mkdirSync(out, { recursive: true });
const root = new URL('..', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5191', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 4000));
const b = await chromium.launch();
const game = createNewGame({ seed: 7 });
const load = async (p) => { await p.goto('http://localhost:5191/'); await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, game); await p.reload(); await p.waitForTimeout(400); };
const RANK = ['low', 'moderate', 'high', 'extreme'];
try {
  for (const [tag, vp, scale] of [['desktop', { width: 1440, height: 900 }, 1], ['phone', { width: 390, height: 844 }, 2], ['landscape', { width: 844, height: 390 }, 2]]) {
    const p = await b.newPage({ viewport: vp, deviceScaleFactor: scale });
    await load(p);
    await p.locator('[data-action="nav"][data-id="jobs"]').filter({ visible: true }).first().click();
    await p.locator('[data-action="open-job"]').filter({ visible: true }).first().click();
    await p.locator('.pskill').first().waitFor({ timeout: 15000 }); await p.waitForTimeout(1500); // Joss's other approaches land and redraw
    await p.locator('.pplan').scrollIntoViewIfNeeded();
    await p.screenshot({ path: `${out}/71-${tag}-rows.png` });
    const most = await p.evaluate(() => [...document.querySelectorAll('.pskill')].sort((a, b) => b.querySelector('small').textContent.length - a.querySelector('small').textContent.length)[0].dataset.id);
    await p.locator(`.pskill[data-id="${most}"]`).click();
    const gaps = p.locator('.pverdict__gaps');
    if (await gaps.count()) await gaps.click();
    await p.locator('.pplan').screenshot({ path: `${out}/71-${tag}-open.png` });
    const pick = await p.evaluate((rank) => {
      const rows = [...document.querySelectorAll('.pmeet__row')].map((el) => ({ id: el.dataset.id, lvl: rank.indexOf([...el.querySelector('.jx-risk').classList].find((c) => c.startsWith('jx-risk--')).slice(9)), danger: !!el.querySelector('.cover__danger') }));
      return rows.filter((r) => r.id !== 'crises').sort((a, b) => b.lvl - a.lvl || b.danger - a.danger)[0].id;
    }, RANK);
    await p.locator(`.pmeet__row[data-id="${pick}"]`).click();
    await p.locator('.pmeetpop').waitFor();
    await p.screenshot({ path: `${out}/71-${tag}-box.png` });
    await p.close();
  }
} finally { await b.close(); process.kill(-srv.pid); }
