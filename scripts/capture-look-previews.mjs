// Capture (2026-12-27, ui/lookpreviews.js): Save › Look with a picture on each choice, and the bigger pictures' sheet, at 390x844, 360x740,
// 844x390 and 1280x800. Taps through the sheet on the way and prints anything wrong. Run: node scripts/capture-look-previews.mjs <out dir>
import { createNewGame } from '../src/core/state.js';
import { LOOKS } from '../src/ui/lookpreviews.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const [out] = process.argv.slice(2); mkdirSync(out, { recursive: true });
const root = new URL('..', import.meta.url).pathname, s = createNewGame({ seed: 5, startCrew: 'fresh' });
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5195', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
const b = await chromium.launch(), bad = [];
try {
  for (let i = 0; i < 40; i++) { if (await fetch('http://localhost:5195/').then((r) => r.ok, () => false)) break; await new Promise((r) => setTimeout(r, 250)); }
  await Promise.all([[390, 844], [360, 740], [844, 390], [1280, 800]].map(async ([width, height]) => {
    const size = `${width}x${height}`, p = await (await b.newContext({ viewport: { width, height }, deviceScaleFactor: 2 })).newPage(), say = (m) => bad.push(`${size}: ${m}`);
    const shot = (n) => p.screenshot({ path: `${out}/${n}-${size}.png` }), at = (sel) => p.locator(sel).filter({ visible: true }).first();
    p.on('pageerror', (e) => say(e.message));
    await p.goto('http://localhost:5195/');
    await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, s);
    await p.reload(); await p.waitForTimeout(600); await at('[data-action="nav"][data-id="settings"]').click(); await p.waitForTimeout(300);
    let n = 50;
    for (const [kind, { options }] of Object.entries(LOOKS)) {
      await p.evaluate((k) => document.querySelector(`[data-action="look-open"][data-id="${k}"]`).closest('.riskcard').scrollIntoView({ block: 'center' }), kind); await p.waitForTimeout(300);
      await shot(`${n}-${kind}`);
      await at(`[data-action="look-open"][data-id="${kind}"]`).click(); await p.waitForTimeout(400); const y = await p.evaluate(() => window.scrollY);
      const last = options.at(-1)[0]; await at(`[data-action="look-show"][data-id="${last}"]`).click(); await p.waitForTimeout(250); await shot(`${n + 1}-${kind}-sheet`); n += 2;
      const f = await p.evaluate(() => { const q = document.querySelector('.looksheet'), k = [...q.querySelectorAll('button')].map((e) => [e.textContent.trim().slice(0, 20), e.getBoundingClientRect()]); return { over: q.scrollHeight - q.clientHeight, wide: document.documentElement.scrollWidth - innerWidth, small: k.filter(([, r]) => r.height < 44 || r.width < 44).map(([t]) => t), img: [...document.querySelectorAll('.lookpic')].filter((i) => !i.complete || !i.naturalWidth).length, focus: q.contains(document.activeElement) }; });
      if (f.over > 1 || f.wide > 0 || f.small.length || f.img || !f.focus) say(`${kind} sheet ${JSON.stringify(f)}`);
      await p.keyboard.press('Escape'); await p.waitForTimeout(150); if (await p.$('.looksheet')) say(`${kind}: Escape leaves it open`);
      if (!(await p.locator(`[data-id="${options[0][0]}"][aria-pressed="true"]`).count())) say(`${kind}: looking changed the choice`);
      await at(`[data-action="look-open"][data-id="${kind}"]`).click(); await at(`[data-action="look-show"][data-id="${last}"]`).click(); await at('[data-action="look-use"]').click(); await p.waitForTimeout(200);
      if (await p.$('.looksheet') || !(await p.locator(`.lookpick [data-id="${last}"][aria-pressed="true"]`).count())) say(`${kind}: Use this one did not pick it`);
      if (Math.abs(await p.evaluate(() => window.scrollY) - y) > 60) say(`${kind}: the page jumped from ${y} to ${await p.evaluate(() => window.scrollY)}`);
      await at(`.lookpick [data-id="${options[0][0]}"]`).click(); await p.waitForTimeout(150);
    }
  }));
} finally { await b.close(); try { process.kill(-srv.pid); } catch { /* already gone */ } }
console.log(bad.length ? bad.join('\n') : 'All sizes fine');
