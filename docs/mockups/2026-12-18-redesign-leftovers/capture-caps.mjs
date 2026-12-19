// The page's width cap at a 2000px and a 2560px window (2026-12-18, the owner on the gaps either side of the page): A now (1440), B 1680, C 1920, D none, E pinned left. CSS added to the real game.
//   node docs/mockups/2026-12-18-redesign-leftovers/capture-caps.mjs <out dir>
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
const { chromium } = createRequire('/home/user/syndicate-manager/package.json')('playwright');
const root = '/home/user/syndicate-manager/';
const out = process.argv[2];
const port = 5800 + Math.floor(Math.random() * 90);
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', String(port), '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 4000));
const b = await chromium.launch();
const CAPS = { A: null, B: '1680px', C: '1920px', D: 'none', E: 'left' };
try {
  for (const [w, h] of [[2000, 1100], [2560, 1440]]) for (const [k, cap] of Object.entries(CAPS)) for (const tab of ['inbox', 'jobs']) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.goto(`http://localhost:${port}/?seed=21`); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(800);
    for (let i = 0; i < 3; i++) { const x = p.locator('[data-action="difficulty"], [data-action="pick-start"]').filter({ visible: true }).first(); if (await x.count()) { await x.click(); await p.waitForTimeout(200); } }
    for (let i = 0; i < 3; i++) { const x = p.locator('[data-action="founder-toggle"]:not(.is-on):not([disabled])').filter({ visible: true }).first(); if (await x.count()) await x.click(); }
    const f = p.locator('[data-action="found-crew"]').filter({ visible: true }); if (await f.count()) { await f.click(); await p.waitForTimeout(500); }
    if (cap === 'left') await p.addStyleTag({ content: `main.main--wide { margin-left: 0 !important; }` });
    else if (cap) await p.addStyleTag({ content: `main.main--wide, main.main--wide:has(.dispatch), main.main--wide:has(.jx), main.main--wide:has(.cx-page) { max-width: ${cap} !important; }` });
    if (tab !== 'inbox') await p.locator(`[data-action="nav"][data-id="${tab}"]`).filter({ visible: true }).first().click();
    await p.waitForTimeout(700);
    await p.evaluate(() => window.dispatchEvent(new Event('resize'))); await p.waitForTimeout(200);
    const m = await p.evaluate(() => { const nav = document.querySelector('.nav').getBoundingClientRect(); const main = document.querySelector('main').getBoundingClientRect(); const cs = getComputedStyle(document.querySelector('main'));
      const l = main.left + parseFloat(cs.paddingLeft), r = main.right - parseFloat(cs.paddingRight); return [Math.round(l - nav.right), Math.round(innerWidth - r), Math.round(r - l)]; });
    console.log(`${w} ${k} ${tab}: left gap ${m[0]}, right gap ${m[1]}, page ${m[2]}`);
    await p.screenshot({ path: `${out}/cap-${k}-${tab}-${w}.png` });
    await p.close();
  }
} finally { await b.close(); process.kill(-srv.pid); }
