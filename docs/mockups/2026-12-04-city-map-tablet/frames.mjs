// Mockup round 2 (2026-12-04): the map's FRAME, not the map (owner: "its less about the map itself and more about the frame like G
// or like for example on the main page", i.e. Today's Needs you frame). Today's own frame classes (.dsp-needs, .dsp-frame*) round
// the map, recoloured through --dsp-red. Whole page at 1180x820 and 820x1180, the map's own detail (A) off.
//   H1  Needs you's frame in teal               H2  the same in steel, teal only on the tabs and label
//   H3  red while a call or raid waits, teal otherwise (a call is waiting here)
//   H4  the feed's chrome on the map panel: layer dashes in the head, a timer line, ticks along the top
// Run: node docs/mockups/2026-12-04-city-map-tablet/frames.mjs
// (round 1 header follows)
// Mockup (2026-12-04): alternatives for the City map's detail on a tablet (owner: "another embellish on the tablet view", then
// "mockup some alternatives for me to compare"). Loads the real game (crews out, a call waiting) at 1180x820 and 820x1180,
// opens City › Map, and lays each alternative over the real map in the page. Only A is in the game.
//   A  rulers and a scale bar (shipped)       B  harbour soundings: depth contours and numbers in the water
//   C  range rings round the home hall         D  corner readouts: four small data blocks in the map's corners
//   E  a radar sweep from the home hall (still) F  circuit traces under the water, as on the job board
//   G  the dispatcher's frame in teal (tabs, hazard stripes, a channel label)
// Each at both sizes, clipped to the map panel; sheet.png puts the landscape shots side by side.
// Run: node docs/mockups/2026-12-04-city-map-tablet/capture.mjs
import { createNewGame } from '../../../src/core/state.js';
import { addOffer, templateById } from '../../../src/core/jobs.js';
import { sendOff } from '../../../src/core/autorun.js';
import { advanceDay } from '../../../src/core/time.js';
import { sendExpedition } from '../../../src/core/expeditions.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';

const out = new URL('.', import.meta.url).pathname;
let s = createNewGame({ seed: 3, startCrew: 'fresh' });
s.crew.push(...structuredClone(s.crew).map((o, i) => ({ ...o, id: `${o.id}-b`, handle: `${o.handle}${i}` })));
s.jobs = [];
addOffer(s, 'clinic');
s = sendOff(s, s.jobs[0].id, s.crew.slice(0, templateById('clinic').crewSize).map((o) => o.id), 'stealth', 'steady', { callIn: 'every' });
const free = () => s.crew.filter((o) => !o.condition.awayUntil || o.condition.awayUntil <= s.day).map((o) => o.id);
s = sendExpedition(s, { goal: 'weapon', district: 'nightMarket', crewIds: free().slice(0, 2) });
for (let i = 0; i < 3; i++) { s = advanceDay(s); if (s.inbox.some((m) => m.kind === 'callin' && !m.resolved)) break; }

const HIDE_A = `.cx-ruler, .cx-scale, .cx-map__read { display: none !important; } .cx-map__body { padding: 10px 12px 14px !important; }`;
const FRAME_CSS = `${HIDE_A}
  .mkf { --dsp-card: #17161a; margin: -5px -6px 0 -12px; padding: 5px 6px 0 12px; min-width: 0; }
  .mkf .dsp-frame__card { padding: 12px 14px 12px; }
  .mkf .dsp-frame__card::after { background: repeating-linear-gradient(90deg, color-mix(in srgb, var(--mk-tick) 50%, transparent) 0 1px, transparent 1px 8px); }
  .mkf .dsp-frame__side { top: 80px; } .mkf .dsp-frame__hazard { top: 60px; height: 72px; }
  .mkf__h { margin: 0 0 8px; font: 700 1.35rem var(--display); letter-spacing: 0.1em; text-transform: uppercase; color: #f4fbfa; display: flex; align-items: baseline; gap: 12px; }
  .mkf__h small { font: 600 0.62rem ui-monospace, monospace; letter-spacing: 0.12em; color: #6a6470; margin-left: auto; }
  .mkf .cx-map__body { padding: 0 !important; }
  .mkf .dsp-needs__ch { color: color-mix(in srgb, var(--mk-label) 85%, #fff); }`;
const frame = (red, tick, label, ch, sub) => ({ css: `${FRAME_CSS} .mkf { --dsp-red: ${red}; --mk-tick: ${tick}; --mk-label: ${label}; }`, ch, sub });
const VARIANTS = {
  H1: frame('#6fb8b0', '#6fb8b0', '#6fb8b0', 'CH.03 // City grid // Joss watching', 'Lantern Bay tonight'),
  H2: { ...frame('#55505c', '#6fb8b0', '#6fb8b0', 'CH.03 // City grid // Joss watching', 'Lantern Bay tonight'), extra: '.mkf .dsp-frame__tab, .mkf .dsp-frame__side { background: #6fb8b0; } .mkf .dsp-frame__hazard { background: repeating-linear-gradient(135deg, #55505c 0 2px, transparent 2px 6px); }' },
  H3: frame('#cf5450', '#cf5450', '#cf5450', 'CH.03 // City grid // 1 calling', 'Lantern Bay tonight'),
  H4: { css: `${HIDE_A}
    .mkd { display: flex; gap: 0; margin-left: auto; } .mkd span { width: 32px; display: flex; flex-direction: column; align-items: center; gap: 5px; font: 600 0.5rem ui-monospace, monospace; letter-spacing: 0.1em; color: #6a6470; text-transform: uppercase; }
    .mkd span i { display: block; width: 8px; height: 4px; background: #5a535c; } .mkd span.on i { width: 18px; background: #6fb8b0; } .mkd span.on { color: #6fb8b0; }
    .cx-map .jx-ph { position: relative; } .mkt { position: absolute; left: 0; bottom: -1px; height: 2px; width: 62%; background: #6fb8b0; opacity: 0.75; }
    .mkticks { height: 5px; margin: 0 14px; background: repeating-linear-gradient(90deg, rgba(111, 184, 176, 0.4) 0 1px, transparent 1px 8px); }`, h4: true },
};

const root = new URL('../../../', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5195', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 4000));
const b = await chromium.launch();
try {
  for (const [w, h, size] of [[1180, 820, 'landscape'], [820, 1180, 'portrait']]) {
    for (const [k, v] of Object.entries(VARIANTS)) {
      const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
      await p.goto('http://localhost:5195/');
      await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, s);
      await p.reload(); await p.waitForTimeout(500);
      await p.locator('[data-action="nav"][data-id="city"]').filter({ visible: true }).first().click();
      await p.waitForTimeout(800);
      await p.addStyleTag({ content: v.css + (v.extra ?? '') });
      await p.evaluate(({ ch, sub, h4 }) => {
        const panel = document.querySelector('section.cx-map');
        if (h4) {
          panel.querySelector('.jx-ph').insertAdjacentHTML('beforeend', '<span class="mkd" aria-hidden="true"><span class="on"><i></i>Map</span><span><i></i>Heat</span><span><i></i>Crews</span></span><span class="mkt"></span>');
          panel.querySelector('.jx-ph').insertAdjacentHTML('afterend', '<div class="mkticks"></div>');
          return;
        }
        const bodyEl = panel.querySelector('.cx-map__body');
        const wrap = document.createElement('section');
        wrap.className = 'dsp-needs mkf';
        wrap.innerHTML = `<span class="dsp-frame__tab dsp-frame__tab--a"></span><span class="dsp-frame__tab dsp-frame__tab--b"></span><span class="dsp-frame__side"></span><span class="dsp-frame__hazard"></span>
          <div class="dsp-frame"><div class="dsp-frame__in"><div class="dsp-frame__line"><div class="dsp-frame__card"><p class="dsp-needs__ch">${ch}</p><h2 class="mkf__h">The map <small>${sub}</small></h2></div></div></div></div>`;
        wrap.querySelector('.dsp-frame__card').append(bodyEl);
        panel.replaceWith(wrap);
      }, { ch: v.ch, sub: v.sub, h4: !!v.h4 });
      await p.waitForTimeout(300);
      await p.screenshot({ path: `${out}${k}-${size}.png` });
      await p.close();
    }
  }
  const CAP = { H1: "H1 · Needs you's frame in teal", H2: 'H2 · The same frame in steel, teal tabs and label', H3: 'H3 · Red while a call or raid waits (as here), teal otherwise', H4: "H4 · The feed's chrome: layer dashes, a timer line, ticks" };
  const html = `<body style="margin:0;padding:24px;background:#050607;color:#c9ced8;font:15px system-ui;display:grid;grid-template-columns:1fr 1fr;gap:22px 24px">
  ${Object.keys(VARIANTS).map((k) => `<figure style="margin:0"><figcaption style="margin:0 0 8px;font-weight:600">${CAP[k]}</figcaption><img src="data:image/png;base64,${readFileSync(`${out}${k}-landscape.png`).toString('base64')}" style="width:100%;display:block;border:1px solid #222"></figure>`).join('')}</body>`;
  const p = await b.newPage({ viewport: { width: 1500, height: 900 }, deviceScaleFactor: 1 });
  await p.setContent(html); await p.waitForTimeout(500);
  await p.screenshot({ path: `${out}frames-sheet.png`, fullPage: true });
} finally {
  await b.close();
  process.kill(-srv.pid);
}
