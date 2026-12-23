// The Anchor's top fifty and the runners' grades (2026-12-13; our own runners too since 2026-12-22, on Roster and a runner's page): the list (first band open, then a second band opened), a scouted
// name's page with the letter, the key that opens on a tap, a tong's table with letters on its faces, and the same at 844x390.
// From a staged seed-1234 save with a spread of names scouted. Run: node scripts/capture-top50.mjs <out dir>
import { createNewGame } from '../src/core/state.js';
import { weeklyRivals } from '../src/core/rivals.js';
import { cityRanks, scoutGrade } from '../src/core/reads.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const s = createNewGame({ seed: 1234, startCrew: 'fresh' });
for (let w = 0; w < 30; w++) { s.day = 7 * (w + 1); weeklyRivals(s); }
s.day += 1;
const r = s.rivals;
// Scout one name in four on the list (level 2: so the list's marks show) and a whole tong's table (level 1).
const listed = new Set(r.book.entries.map((e) => e.runnerId));
r.cards.filter((c) => listed.has(c.runnerId ?? c.id)).forEach((c, i) => { if (i % 4 === 0) r.scouted[c.id] = { level: 2, day: s.day - 3, band: 'pro', tongId: c.tongId ?? null }; });
const tong = r.tongs.find((t) => t.status === 'active' && t.division === s.pyramid?.division && r.cards.filter((c) => c.tongId === t.id).length >= 3);
for (const c of r.cards.filter((x) => x.tongId === tong.id)) r.scouted[c.id] = { level: 1, day: s.day - 3, band: 'pro', tongId: c.tongId };
for (const c of r.cards) if (r.scouted[c.id]) r.scouted[c.id].band = undefined; // let the band be read fresh (no "changed since")
const { bandOfCard } = await import('../src/core/reads.js');
for (const c of r.cards) if (r.scouted[c.id]) r.scouted[c.id].band = bandOfCard(c);
const city = cityRanks(s);
const top = r.cards.filter((c) => r.scouted[c.id]).sort((a, b) => b.rating - a.rating)[0];
console.log('tong', tong.name, 'name', top.name, scoutGrade(s, top, city));

const out = process.argv[2]; mkdirSync(out, { recursive: true });
const root = new URL('..', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5188', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((res) => setTimeout(res, 4000));
const b = await chromium.launch();
const slugOf = (n) => n.toLowerCase().replace(/&/g, '').replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '');
try {
  for (const [w, h, tag] of [[390, 844, ''], [844, 390, '-landscape'], [360, 740, '-small'], [1280, 800, '-desktop']]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
    await p.goto('http://localhost:5188/');
    await p.evaluate((st) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(st)); }, s);
    await p.reload(); await p.waitForTimeout(800);
    const go = async (sel) => { // the app redraws its root on every change, so a found element can go stale: try again
      for (let i = 0; i < 4; i++) { try { const l = p.locator(sel).filter({ visible: true }).first(); await l.scrollIntoViewIfNeeded({ timeout: 3000 }); await l.click({ timeout: 3000 }); await p.waitForTimeout(400); return; } catch (e) { if (i === 3) throw e; await p.waitForTimeout(500); } }
    };
    await go('[data-action="nav"][data-id="city"]'); await go('[data-action="city-tab"][data-id="runners"]');
    await p.screenshot({ path: `${out}/01-list${tag}.png`, fullPage: !tag });
    if (!tag) {
      await go('[data-action="book-band"][data-id="11"]');
      await p.screenshot({ path: `${out}/02-list-band-two.png` });
      await go('[data-action="book-filter"][data-id="scouted"]'); await p.evaluate(() => window.scrollTo(0, 0));
      await p.screenshot({ path: `${out}/03-list-scouted.png`, fullPage: true });
      await go('[data-action="book-filter"][data-id="all"]');
    }
    await go(`[data-action="tong-name"][data-id="${slugOf(top.name)}"]`); await p.evaluate(() => window.scrollTo(0, 0));
    await p.screenshot({ path: `${out}/04-name-letter${tag}.png` });
    await go('.cx-read--tap[data-action="scout-key"]'); await p.screenshot({ path: `${out}/05-key${tag}.png` });
    await go('[data-action="close-scout-key"].sheet__x');
    await go('[data-action="nav"][data-id="city"]'); await go('[data-action="city-tab"][data-id="tongs"]');
    await go(`[data-action="tong-page"][data-id="${tong.id}"]`);
    await p.screenshot({ path: `${out}/06-tong-table${tag}.png`, fullPage: !tag });
    await go('[data-action="nav"][data-id="crew"]'); await p.screenshot({ path: `${out}/07-crew${tag}.png` });
    await go('[data-action="crew-pick"]'); await p.screenshot({ path: `${out}/08-runner${tag}.png` });
    const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (over > 0) console.log('sideways scroll', tag, over);
    await p.close();
  }
} finally {
  await b.close();
  process.kill(-srv.pid);
}
