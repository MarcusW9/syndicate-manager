// The pictures on Save › Look's choices (ui/lookpreviews.js, 2026-12-27): the game itself in each look, the same game and the same moment for
// every choice. Writes src/ui/art/look/look-<kind>-<id>.webp. Run it when a look changes: node scripts/bake-look-previews.mjs
import { createNewGame } from '../src/core/state.js';
import { advanceDay } from '../src/core/time.js';
import { sendExpedition, expeditionById } from '../src/core/expeditions.js';
import { LOOKS, LOOK_SIZE } from '../src/ui/lookpreviews.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';

const OUT = new URL('../src/ui/art/look/', import.meta.url).pathname, root = new URL('..', import.meta.url).pathname, [W, H] = LOOK_SIZE;
mkdirSync(OUT, { recursive: true });
const PREFS = { colours: { cyan: {}, red: { 'theme-red': 1 } }, today: { dispatch: {}, desk: { 'today-desk': 1 }, classic: { 'today-classic': 1 } }, fights: { old: { 'fight-look': 0 }, new: { 'fight-look': 1 } } };
const start = createNewGame({ seed: 5, startCrew: 'fresh' });
const out = sendExpedition(start, { goal: 'cash', district: 'docks', crewIds: start.crew.slice(0, 3).map((o) => o.id) });
let fight = out; while (!expeditionById(fight, out.expeditions.active[0].id).waiting) fight = advanceDay(fight);

const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5194', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
const b = await chromium.launch(), done = [];
try {
  for (let i = 0; i < 40; i++) { if (await fetch('http://localhost:5194/').then((r) => r.ok, () => false)) break; await new Promise((r) => setTimeout(r, 250)); }
  await Promise.all(Object.entries(LOOKS).flatMap(([kind, { options }]) => options.map(async ([id]) => {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 }), p = await c.newPage();
    const nav = async (sel) => { await p.evaluate((q) => document.querySelector(q).click(), sel); await p.waitForTimeout(400); };
    await p.goto('http://localhost:5194/');
    await p.evaluate(([x, prefs]) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); for (const k in prefs) localStorage.setItem(`syndicate-pref-${k}`, String(prefs[k])); }, [fight, PREFS[kind][id]]);
    await p.reload(); await p.waitForTimeout(1500);
    let clip = { x: 0, y: 82, width: 390, height: 487.5 };
    if (kind === 'colours') { // a journey's plan: headings, a picked choice and lines together
      await nav('[data-action="nav"][data-id="jobs"]'); await nav('[data-action="jobs-tab"][data-id="expeditions"]'); await nav('[data-action="exp-open"][data-id="cash"]');
      await p.evaluate(() => { const y = document.querySelector('.expwhere').getBoundingClientRect().top; window.scrollBy(0, y - 150); }); await p.waitForTimeout(300);
    }
    if (kind === 'fights') {
      await nav('[data-action="nav"][data-id="jobs"]'); await nav('[data-action="jobs-tab"][data-id="expeditions"]'); await nav('[data-action="journey-open"]');
      await p.locator('button', { hasText: 'Go in and watch' }).first().click(); await p.locator('button:visible', { hasText: 'Confirm' }).first().click(); await p.waitForTimeout(6500);
      const m = await p.locator('.watch__map').boundingBox(), h = 400, w = h * W / H;
      clip = { x: m.x + (m.width - w) / 2, y: m.y + (m.height - h) / 2, width: w, height: h };
    }
    const png = (await p.screenshot({ clip })).toString('base64');
    const webp = await p.evaluate(async ([src, w, h]) => {
      const im = new Image(); im.src = `data:image/png;base64,${src}`; await im.decode();
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, w, h);
      return cv.toDataURL('image/webp', 0.82).split(',')[1];
    }, [png, W, H]);
    done.push([`${OUT}look-${kind}-${id}.webp`, webp]); await c.close();
  })));
  for (const [file, webp] of done) writeFileSync(file, Buffer.from(webp, 'base64')); // at the end: the dev server reloads its pages when a picture changes
} finally { await b.close(); try { process.kill(-srv.pid); } catch { /* already gone */ } }
