// Mockup (2026-11-30): where Today's Updates should sit, and how a row reads. Loads the real game on the busy day-14 save from
// scripts/capture-dispatch.mjs, then restyles Today in the page (nothing here is in the game):
//   A  as it is now
//   B  Updates under Needs you (left column), rows with a preview line and coloured tags
//   C  Updates on the right under a shorter feed, the same rows; Needs you grows freely on the left
//   D  All news as a view: the right column becomes the news, with filter chips, scrolling on its own
// Each at 1440x900, plus a heavy day (Needs you with three extra cards, cloned in the page) for B and C, and C on a phone.
// Run: node docs/mockups/2026-11-30-today-updates/capture.mjs
import { createNewGame } from '../../../src/core/state.js';
import { advanceDay, isBlocked } from '../../../src/core/time.js';
import { sendOff } from '../../../src/core/autorun.js';
import { availability } from '../../../src/core/crew.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';

const out = new URL('.', import.meta.url).pathname;
let state = createNewGame({ seed: 11, startCrew: 'fresh' });
for (let d = 0; d < 14; d++) {
  const free = state.crew.filter((o) => availability(state, o).ok);
  if (state.jobs.length && free.length >= 2) state = sendOff(state, state.jobs[0].id, free.slice(0, 2).map((o) => o.id), 'stealth', 'steady', { callIn: d === 12 ? 'crisis' : 'never' });
  if (isBlocked(state)) break; state = advanceDay(state); if (isBlocked(state)) break;
}
const preview = Object.fromEntries(state.inbox.map((m) => [m.id, [m.type, m.day, String(m.body ?? '').replace(/\s+/g, ' ').split(/(?<=[.!?])\s/)[0]]]));

const CSS = `
.dsp-row--news { flex-wrap: wrap; align-items: baseline; row-gap: 2px; padding: 8px 8px; }
.dsp-row--news .dsp-row__tag { flex: 0 0 70px; font-family: Rajdhani, sans-serif; font-weight: 700; font-size: 0.72rem; letter-spacing: 0.1em; text-transform: uppercase; }
.dsp-row--news .dsp-row__title { flex: 1 1 0; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.dsp-row--news .mk-prev { flex: 1 0 100%; padding-left: 82px; font-size: 0.82rem; color: var(--dsp-faint); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.dsp-row--news .mk-day { font-size: 0.72rem; color: var(--dsp-faint); }
.mk-t-crew { color: var(--dsp-teal) !important; } .mk-t-rumour { color: var(--dsp-amber) !important; } .mk-t-finance { color: #7fc47a !important; }
.mk-t-job { color: #8fa6c8 !important; } .mk-t-report { color: #d6cfd3 !important; } .mk-t-scout { color: #b79be0 !important; }
.dispatch .dsp-list--grow .dsp-rows > li { display: list-item !important; }
.dispatch .dsp-list--grow .dsp-rows > li:nth-child(n+8) { display: none !important; }
`;
const LEFT = `.mk-left .dispatch__main { display: grid; gap: 18px; align-content: start; }`;
const RIGHT = `.dispatch .dfeed__art { height: 110px !important; } .dispatch .dfeed__art svg, .dispatch .dfeed__art img { object-fit: cover; }
.dispatch .dfeed__title, .dispatch .dfeed h3 { font-size: 1rem; }`;
const ALL = `.dsp-list.is-all .dsp-rows { max-height: none !important; height: calc(100vh - 300px); }
.dispatch .dsp-list--grow .dsp-rows > li:nth-child(n+8) { display: list-item !important; }
.mk-chips { display: flex; gap: 6px; margin: 4px 0 8px; flex-wrap: wrap; }
.mk-chips button { min-height: 36px; padding: 0 12px; background: none; border: 1px solid var(--dsp-line); color: var(--dsp-faint); font: 700 0.78rem Rajdhani, sans-serif; letter-spacing: 0.1em; text-transform: uppercase; }
.mk-chips button.on { border-color: var(--dsp-teal); color: var(--dsp-teal); background: rgba(111,184,176,0.1); }`;

const root = new URL('../../../', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5199', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 4000));
const b = await chromium.launch();
try {
  const page = async (vp) => {
    const p = await b.newPage({ viewport: vp, deviceScaleFactor: 2 });
    await p.goto('http://localhost:5199/');
    await p.emulateMedia({ reducedMotion: 'reduce' });
    await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, state);
    await p.reload(); await p.waitForTimeout(800);
    return p;
  };
  const rows = (p, all = false) => p.evaluate(([prev, all]) => {
    document.querySelectorAll('.dsp-row--news').forEach((r) => {
      const [type, day, text] = prev[r.dataset.id] ?? ['', 0, ''];
      const tag = r.querySelector('.dsp-row__tag');
      tag.textContent = type; tag.className = `dsp-row__tag mk-t-${type}`;
      if (all && !r.querySelector('.mk-day')) r.querySelector('.dsp-row__title').insertAdjacentHTML('afterend', `<span class="mk-day">Day ${day}</span>`);
      if (!r.querySelector('.mk-prev') && text) r.insertAdjacentHTML('beforeend', `<span class="mk-prev">${text}</span>`);
    });
  }, [preview, all]);
  const heavy = (p) => p.evaluate(() => {
    const card = document.querySelector('.dsp-needs [class*="urgent"], .dsp-needs article, .dsp-needs .deskcard');
    const box = card?.parentElement; if (!box) return;
    for (const t of ['A raid warning: the Docks hall', 'Renewal: the Ferryman wants an answer', 'A name wants in: "Fog"']) {
      const c = card.cloneNode(true); const h = c.querySelector('h3, strong, [class*="title"]'); if (h) h.textContent = t; box.insertBefore(c, card.nextSibling);
    }
  });
  const moveLeft = (p) => p.evaluate(() => { document.querySelector('.dispatch__main').appendChild(document.querySelector('.dsp-list--grow')); document.querySelector('.dispatch').classList.add('mk-left'); });

  const wide = { width: 1440, height: 900 };
  let p = await page(wide); await p.screenshot({ path: `${out}A-now.png` }); await p.close();

  for (const isHeavy of [false, true]) {
    p = await page(wide); await p.addStyleTag({ content: CSS + LEFT }); await moveLeft(p); await rows(p); if (isHeavy) await heavy(p);
    await p.screenshot({ path: `${out}B-under-needs-you${isHeavy ? '-heavy' : ''}.png` }); await p.close();
    p = await page(wide); await p.addStyleTag({ content: CSS + RIGHT }); await rows(p); if (isHeavy) await heavy(p);
    await p.screenshot({ path: `${out}C-right-shorter-feed${isHeavy ? '-heavy' : ''}.png` }); await p.close();
  }

  p = await page(wide); await p.addStyleTag({ content: CSS + ALL }); await p.click('[data-action="desk-news-all"]'); await p.waitForTimeout(300);
  await p.addStyleTag({ content: CSS + ALL });
  await rows(p, true);
  await p.evaluate(() => {
    const side = document.querySelector('.dispatch__side'); const list = document.querySelector('.dsp-list--grow');
    side.querySelectorAll(':scope > *').forEach((e) => { if (e !== list) e.style.display = 'none'; });
    list.querySelector('.dsp-h').insertAdjacentHTML('afterend', '<div class="mk-chips"><button class="on">All</button><button>Crew</button><button>Street</button><button>Money</button><button>Jobs</button><button>Reports</button></div>');
    list.querySelector('.dsp-h').insertAdjacentHTML('afterbegin', '<span style="color:var(--dsp-teal);margin-right:10px">‹ Back</span>');
  });
  await p.screenshot({ path: `${out}D-all-news-view.png` }); await p.close();

  p = await page({ width: 390, height: 844 }); await p.addStyleTag({ content: CSS + RIGHT }); await rows(p);
  await p.screenshot({ path: `${out}C-phone.png`, fullPage: true }); await p.close();
} finally { await b.close(); process.kill(-srv.pid); }
