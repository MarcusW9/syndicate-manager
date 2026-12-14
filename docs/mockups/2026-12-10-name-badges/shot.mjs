// Mockup (2026-12-10): a name's page (City › Tongs and Crew › Leads, ui/tongs.js knowParts) with its traits as
// badges, three looks against today's chips. Draws the real page, then swaps the Traits block in the browser.
// Run: node docs/mockups/2026-12-10-name-badges/shot.mjs
import { playWeeks } from '../../../tests/play.js';
import { traitArt } from '../../../src/ui/traitart.js';
import { TRAITS } from '../../../src/data/traits.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';

const here = new URL('./', import.meta.url).pathname;
const root = new URL('../../../', import.meta.url).pathname;
const { state: g } = playWeeks(30, 1234, undefined, { startCrew: 'fresh', hireAbove: 3000, pyramid: true });
for (const m of g.inbox ?? []) { m.read = true; m.blocking = false; }

const SEEN = ['cautious', 'silver_tongue'];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const unknownOct = (n) => `<span class="tbadge__oct mk-unknown" style="width:${n}px;height:${n}px"><b>?</b></span>`;

// A: the runner's page, as is (three across, 52px, "Natural"); unseen are dashed octagons, "Not seen".
const optA = (seen) => `<h2>Traits</h2><ul class="tbadges">${seen
  ? SEEN.map((t) => `<li><button class="tbadge tbadge--born"><span class="tbadge__oct">${traitArt(t, 'born', 36, TRAITS[t].icon)}</span><span class="tbadge__name">${esc(TRAITS[t].name)}</span><span class="tbadge__sub">Natural</span></button></li>`).join('')
  : [1, 2].map(() => `<li><span class="tbadge tbadge--born">${unknownOct(52)}<span class="tbadge__name mk-dim">Unknown</span><span class="tbadge__sub">Not seen</span></span></li>`).join('')}</ul>
  ${seen ? '' : '<p class="small muted">A second look shows their traits.</p>'}`;

// A2: A with smaller words under the badges (owner, 2026-12-10: "A with the text smaller").
const optA2 = (seen) => optA(seen).replace('class="tbadges"', 'class="tbadges mk-small"');

// A3: A2, smaller badges set close together (owner, 2026-12-10: "Can they be smaller and closer together?").
const optA3 = (seen) => optA(seen).replace('class="tbadges"', 'class="tbadges mk-small mk-tight"');

// B: compact, one row of small octagons with the name beside, to sit in the dense file panel.
const optB = (seen) => `<h2>Traits</h2><ul class="mk-row">${seen
  ? SEEN.map((t) => `<li class="tbadge--born"><span class="tbadge__oct" style="width:40px;height:40px">${traitArt(t, 'born', 28, TRAITS[t].icon)}</span><span class="tbadge__name">${esc(TRAITS[t].name)}</span></li>`).join('')
  : [1, 2].map(() => `<li class="tbadge--born">${unknownOct(40)}<span class="tbadge__name mk-dim">Not seen</span></li>`).join('')}</ul>
  ${seen ? '' : '<p class="small muted">A second look shows their traits.</p>'}`;

// C: tiles like the stat tiles above (octagon left, name and "Natural" right, two across).
const optC = (seen) => `<h2>Traits</h2><div class="mk-tiles">${seen
  ? SEEN.map((t) => `<div class="mk-tile tbadge--born"><span class="tbadge__oct" style="width:44px;height:44px">${traitArt(t, 'born', 30, TRAITS[t].icon)}</span><span><span class="tbadge__name">${esc(TRAITS[t].name)}</span><span class="tbadge__sub">Natural</span></span></div>`).join('')
  : [1, 2].map(() => `<div class="mk-tile tbadge--born">${unknownOct(44)}<span><span class="tbadge__name mk-dim">Unknown</span><span class="tbadge__sub">Not seen</span></span></div>`).join('')}</div>
  ${seen ? '' : '<p class="small muted">A second look shows their traits.</p>'}`;

const CSS = `
.mk-unknown { color: var(--muted) !important; background: transparent !important; }
.mk-unknown::before { opacity: 0.45; }
.mk-unknown b { position: relative; font-family: var(--display, inherit); font-size: 1.2rem; }
.mk-dim { color: var(--muted); }
.mk-row { list-style: none; padding: 0; margin: 0; display: flex; flex-wrap: wrap; gap: 8px 18px; }
.mk-row li { display: flex; align-items: center; gap: 10px; min-height: 44px; }
.mk-tiles { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
.mk-tile { display: flex; align-items: center; gap: 10px; padding: 8px; border: 1px solid var(--line); min-height: 44px; }
.mk-tile > span:last-child { display: grid; gap: 2px; }
.mk-tile .tbadge__name { text-align: left; }
.mk-small .tbadge__name { font-size: 0.6rem; letter-spacing: 0.05em; }
.mk-small .tbadge__sub { font-size: 0.52rem; }
.mk-tight { display: flex; flex-wrap: wrap; gap: 8px 4px; }
.mk-tight li { width: 84px; }
.mk-tight .tbadge__oct { width: 40px !important; height: 40px !important; }
.mk-tight .tbadge__oct .traitart { width: 28px; height: 28px; }
.mk-tight .mk-unknown b { font-size: 1rem; }
.mk-tag { font-family: var(--display, inherit); font-weight: 700; letter-spacing: .1em; color: #ffd23f; text-transform: uppercase; margin: 0 0 6px; }`;

const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5231', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((res) => setTimeout(res, 4000));
const b = await chromium.launch();
try {
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.goto('http://localhost:5231/');
  await p.evaluate((st) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(st)); }, g);
  await p.reload(); await p.waitForTimeout(600);
  await p.evaluate(() => document.querySelectorAll('.buzz').forEach((e) => e.remove()));
  for (const sel of ['[data-action="nav"][data-id="city"]', '[data-action="city-tab"][data-id="tongs"]']) { await p.locator(sel).filter({ visible: true }).first().click(); await p.waitForTimeout(400); }
  await p.locator('[data-action="lead-name"]').filter({ visible: true }).first().click(); await p.waitForTimeout(500);
  await p.addStyleTag({ content: CSS });
  // Swap the Traits block (its h2 up to the next h2) for an option, with a label on top.
  const swap = (html, tag) => p.evaluate(([h, t]) => {
    const box = document.querySelector('.cx-know .nameknow');
    let el = box.querySelector('.mk-swap') ?? [...box.querySelectorAll('h2')].find((x) => /traits/i.test(x.textContent));
    if (el.classList.contains('mk-swap')) { el.outerHTML = `<div class="mk-swap"><p class="mk-tag">${t}</p>${h}</div>`; return; }
    const parts = [el]; let n = el.nextElementSibling; while (n && n.tagName !== 'H2') { parts.push(n); n = n.nextElementSibling; }
    const div = document.createElement('div'); div.className = 'mk-swap'; div.innerHTML = `<p class="mk-tag">${t}</p>${h}`;
    el.before(div); parts.forEach((x) => x.remove());
  }, [html, tag]);
  const cur = (seen) => `<h2>Traits</h2>${seen ? `<ul class="tchips">${SEEN.map((t) => `<li><span class="tchip tchip--born"><span>${esc(TRAITS[t].name)}</span></span></li>`).join('')}</ul>` : '<ul class="tchips"><li><span class="tchip tchip--unknown">?</span></li><li><span class="tchip tchip--unknown">?</span></li></ul><p class="small muted">A second look shows their traits.</p>'}`;
  for (const [key, fn, tag] of [['0-now', cur, 'Now: chips'], ['a', optA, 'A · Runner\'s badges'], ['a2', optA2, 'A2 · Smaller text'], ['a3', optA3, 'A3 · Smaller and closer'], ['b', optB, 'B · Compact row'], ['c', optC, 'C · Tiles like the stats']]) {
    for (const seen of [true, false]) {
      await swap(fn(seen), `${tag} · ${seen ? 'scouted' : 'not scouted yet'}`);
      await p.waitForTimeout(150);
      const box = p.locator('.mk-swap');
      await box.scrollIntoViewIfNeeded();
      await box.screenshot({ path: `${here}${key}-${seen ? 'seen' : 'unseen'}.png` });
      if ((key === 'a2' || key === 'a3') && seen) await p.locator('.cx-know').first().screenshot({ path: `${here}${key}-in-page.png` });
    }
  }
} finally { await b.close(); process.kill(-srv.pid); }
console.log('done');
