// The journey screen's stage in the real game, at 390 wide. Run with vite on 5194: node docs/mockups/2026-12-25-street-light/shots.mjs <out prefix>
import { createNewGame } from '../../../src/core/state.js'; import { advanceDay } from '../../../src/core/time.js'; import { sendExpedition } from '../../../src/core/expeditions.js'; import { chromium } from 'playwright';
const out = process.argv[2]; const b = await chromium.launch();
await Promise.all([['docks', 3, 2], ['oldTown', 6, 4], ['nightMarket', 4, 4], ['heights', 5, 4], ['basin', 7, 6]].map(async ([d, seed, n]) => {
  let s = createNewGame({ seed, startCrew: 'fresh' }); s = sendExpedition(s, { goal: 'weapon', district: d, crewIds: s.crew.slice(0, 3).map((o) => o.id) }); for (let i = 0; i < n; i++) s = advanceDay(s);
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }); p.on('pageerror', (e) => { console.error(e); process.exitCode = 1; });
  await p.goto('http://localhost:5194/'); await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, s); await p.reload(); await p.waitForTimeout(500);
  const v = (q) => p.locator(q).filter({ visible: true }).first();
  await v('[data-action="nav"][data-id="jobs"]').click(); await v('[data-action="jobs-tab"][data-id="expeditions"]').click(); await v('[data-action="journey-open"]').click(); await p.waitForTimeout(2600);
  await v('.jny__stage').screenshot({ path: `${out}-${d}-fight.png` });
  await v('[data-journey-skip]').click(); await p.waitForTimeout(3600); await v('.jny__stage').screenshot({ path: `${out}-${d}-road.png` });
}));
await b.close();
