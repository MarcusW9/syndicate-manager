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

const MONO = "600 0.6rem ui-monospace, 'SF Mono', Menlo, Consolas, monospace";
// Every alternative but A hides A's rulers, scale and head readout first.
const HIDE_A = `.cx-ruler, .cx-scale, .cx-map__read { display: none !important; } .cx-map__body { padding: 10px 12px 14px !important; }`;

// In-page builders: each gets the map's svg, its view box and the home hall's spot (map units), and draws.
const VARIANTS = {
  A: { css: '', run: () => {} },
  B: { css: `${HIDE_A}
    .mk-depth path { fill: none; stroke: #6fb8b0; stroke-width: 0.5; stroke-dasharray: 2 2.5; }
    .mk-depth path:nth-child(odd) { stroke-opacity: 0.22; } .mk-depth path:nth-child(even) { stroke-opacity: 0.12; }
    .mk-depth text { fill: #6a6470; font: 600 5px ui-monospace, monospace; letter-spacing: 0.4px; }
    .mk-depth .mk-depth__k { fill: #4f7a76; }`,
  run: ({ svg }) => {
    // Contours: rings round the island and the mainland shore, drawn under the land so only the water shows them.
    const rings = [];
    for (let i = 0; i < 9; i++) rings.push(`<path d="M ${-20} ${232 + i * 7} C 80 ${215 + i * 6}, 200 ${250 + i * 5}, 380 ${222 + i * 7}" />`);
    for (let i = 0; i < 7; i++) { const r = 150 + i * 14; rings.push(`<path d="M ${195 - r} 150 a ${r} ${r * 0.62} 0 1 0 ${r * 2} 0 a ${r} ${r * 0.62} 0 1 0 ${-r * 2} 0" />`); }
    const sound = [[30, 40, '42'], [40, 120, '38'], [28, 200, '27'], [96, 226, '14'], [168, 214, '11'], [300, 196, '19'], [334, 110, '33'], [326, 30, '47'], [250, 26, '51'], [120, 30, '45']];
    const g = `<g class="mk-depth">${rings.join('')}${sound.map(([x, y, t]) => `<text x="${x}" y="${y}">${t}</text>`).join('')}<text class="mk-depth__k" x="20" y="296">DEPTHS IN M · CHART LB-07</text></g>`;
    svg.querySelector('.cm-sea').insertAdjacentHTML('afterend', g);
  } },
  C: { css: `${HIDE_A}
    .mk-rings circle { fill: none; stroke: #6fb8b0; stroke-width: 0.6; stroke-dasharray: 1.5 3; stroke-opacity: 0.4; }
    .mk-rings circle:first-child { stroke-dasharray: none; stroke-opacity: 0.5; }
    .mk-rings line { stroke: #6fb8b0; stroke-width: 0.5; stroke-opacity: 0.25; }
    .mk-rings text { fill: #6fb8b0; fill-opacity: 0.7; font: 600 5px ui-monospace, monospace; letter-spacing: 0.4px; }`,
  run: ({ svg, home }) => {
    const [x, y] = home;
    const rings = [30, 70, 115, 165].map((r) => `<circle cx="${x}" cy="${y}" r="${r}" />`).join('');
    const labels = [[70, '1 KM'], [115, '2 KM'], [165, '3 KM']].map(([r, t]) => `<text x="${x + r * 0.71 + 2}" y="${y - r * 0.71 - 2}">${t}</text>`).join('');
    const g = `<g class="mk-rings">${rings}<line x1="${x - 175}" y1="${y}" x2="${x + 175}" y2="${y}" /><line x1="${x}" y1="${y - 175}" x2="${x}" y2="${y + 175}" />${labels}</g>`;
    svg.querySelector('.cm-transit').insertAdjacentHTML('beforebegin', g);
  } },
  D: { css: `${HIDE_A}
    .mk-hud { position: absolute; z-index: 2; pointer-events: none; display: grid; gap: 2px; padding: 6px 8px; background: rgba(10, 9, 12, 0.72); border: 1px solid #2c2a30;
      font: ${MONO}; letter-spacing: 0.12em; text-transform: uppercase; color: #6a6470; }
    .mk-hud b { color: #6fb8b0; font-weight: 600; } .mk-hud em { font-style: normal; color: #e2a23f; }
    .mk-hud--tl { top: 10px; left: 10px; } .mk-hud--tr { top: 10px; right: 10px; text-align: right; } .mk-hud--bl { bottom: 10px; left: 10px; } .mk-hud--br { bottom: 10px; right: 10px; text-align: right; }
    .mk-bars { letter-spacing: 1px; color: #6fb8b0; }`,
  run: ({ view }) => {
    view.insertAdjacentHTML('beforeend', `
      <div class="mk-hud mk-hud--tl"><span>Sector // <b>Lantern Bay</b></span><span>Tue 22:40 local</span></div>
      <div class="mk-hud mk-hud--tr"><span>Crews out <b>2</b></span><span>Calls <em>1</em></span></div>
      <div class="mk-hud mk-hud--bl"><span>Heat <b>0</b> / 5 districts</span><span>Tide <b>+1.4 m</b></span></div>
      <div class="mk-hud mk-hud--br"><span>Link <span class="mk-bars">▮▮▮▮▯</span></span><span>Encrypted</span></div>`);
  } },
  E: { css: `${HIDE_A}
    .mk-sweep { position: absolute; inset: 0; z-index: 1; pointer-events: none; overflow: hidden; }
    .mk-sweep::before { content: ''; position: absolute; width: 260%; aspect-ratio: 1; left: var(--hx); top: var(--hy); transform: translate(-50%, -50%) rotate(38deg); border-radius: 50%;
      background: conic-gradient(from 0deg, rgba(111, 184, 176, 0.16) 0deg, rgba(111, 184, 176, 0.05) 28deg, transparent 42deg, transparent 360deg); }
    .mk-sweep::after { content: ''; position: absolute; left: var(--hx); top: var(--hy); width: 130%; height: 1px; transform-origin: 0 50%; transform: rotate(-52deg); background: linear-gradient(90deg, rgba(111, 184, 176, 0.55), transparent); }
    .mk-blip { position: absolute; z-index: 1; width: 5px; height: 5px; background: #6fb8b0; opacity: 0.6; transform: translate(-50%, -50%); }`,
  run: ({ view, homePct }) => {
    view.insertAdjacentHTML('beforeend', `<div class="mk-sweep" style="--hx:${homePct[0]}%;--hy:${homePct[1]}%"></div>
      <span class="mk-blip" style="left:${homePct[0] + 22}%;top:${homePct[1] - 20}%"></span><span class="mk-blip" style="left:${homePct[0] + 34}%;top:${homePct[1] - 34}%;opacity:.35"></span>`);
  } },
  F: { css: `${HIDE_A}
    .citymap__view { background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cg fill='none' stroke='%236fb8b0' stroke-opacity='0.22' stroke-width='1'%3E%3Cpath d='M0 22h30l9 9h38l6-6h37'/%3E%3Cpath d='M15 120v-30l10-10v-30'/%3E%3Cpath d='M120 75h-27l-8 8h-30l-8-8H30'/%3E%3Cpath d='M90 0v18l8 8v27'/%3E%3C/g%3E%3Cg fill='%236fb8b0' fill-opacity='0.4'%3E%3Ccircle cx='39' cy='31' r='2'/%3E%3Ccircle cx='25' cy='80' r='2'/%3E%3Ccircle cx='85' cy='83' r='2'/%3E%3Ccircle cx='98' cy='53' r='2'/%3E%3C/g%3E%3C/svg%3E") 0 0 / 120px 120px; }`,
  run: () => {} },
  G: { css: `${HIDE_A}
    .cx-map__body { padding: 22px 22px 18px 30px !important; position: relative; }
    .cx-map .mapframe { border-color: color-mix(in srgb, #6fb8b0 45%, transparent) !important; }
    .mk-frame-tabs { position: absolute; top: 18px; left: 70px; display: flex; gap: 10px; z-index: 3; }
    .mk-frame-tabs i { display: block; height: 5px; background: #6fb8b0; } .mk-frame-tabs i:first-child { width: 52px; } .mk-frame-tabs i:last-child { width: 20px; }
    .mk-frame-side { position: absolute; right: 18px; top: 38%; width: 5px; height: 28px; background: #6fb8b0; z-index: 3; }
    .mk-frame-haz { position: absolute; left: 12px; top: 60px; width: 10px; height: 120px; background: repeating-linear-gradient(135deg, rgba(111, 184, 176, 0.7) 0 2px, transparent 2px 6px); }
    .mk-frame-ch { position: absolute; top: 2px; left: 30px; font: ${MONO}; letter-spacing: 0.12em; text-transform: uppercase; color: rgba(111, 184, 176, 0.8); }`,
  run: ({ body }) => {
    body.insertAdjacentHTML('afterbegin', '<span class="mk-frame-ch">CH.03 // City grid // Joss watching</span><span class="mk-frame-tabs"><i></i><i></i></span><span class="mk-frame-side"></span><span class="mk-frame-haz"></span>');
  } },
};

const root = new URL('../../../', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5194', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 4000));
const b = await chromium.launch();
try {
  for (const [w, h, size] of [[1180, 820, 'landscape'], [820, 1180, 'portrait']]) {
    for (const [k, v] of Object.entries(VARIANTS)) {
      const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
      await p.goto('http://localhost:5194/');
      await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, s);
      await p.reload(); await p.waitForTimeout(500);
      await p.locator('[data-action="nav"][data-id="city"]').filter({ visible: true }).first().click();
      await p.waitForTimeout(800);
      if (v.css) await p.addStyleTag({ content: v.css });
      await p.evaluate(([key, src]) => {
        const svg = document.querySelector('.cx-map svg.citymap');
        const view = document.querySelector('.cx-map .citymap__view');
        const body = document.querySelector('.cx-map__body');
        const lab = document.querySelector('.cm-label[data-id="oldTown"]');
        const vb = svg.getAttribute('viewBox').split(' ').map(Number);
        const home = [+lab.dataset.x - 22, +lab.dataset.y + 14]; // the crew token sits just off the label
        const homePct = [(home[0] - vb[0]) / vb[2] * 100, (home[1] - vb[1]) / vb[3] * 100];
        // eslint-disable-next-line no-new-func
        new Function('ctx', `(${src})(ctx)`)({ svg, view, body, home, homePct });
      }, [k, v.run.toString()]);
      await p.waitForTimeout(300);
      await p.locator('.cx-map').screenshot({ path: `${out}${k}-${size}.png` });
      await p.close();
    }
  }
  const CAP = { A: 'A · Rulers A–H / 1–6 and a scale bar (in the game now)', B: 'B · Harbour soundings: depth contours and numbers in the water', C: 'C · Range rings round the home hall',
    D: 'D · Corner readouts: sector and time, crews out, heat and tide, link', E: 'E · A radar sweep from the home hall (moves slowly; still here)', F: 'F · Circuit traces under the water, as on the job board',
    G: "G · The dispatcher's frame in teal: tabs, hazard stripes, a channel label" };
  const html = `<body style="margin:0;padding:24px;background:#050607;color:#c9ced8;font:15px system-ui;display:grid;grid-template-columns:1fr 1fr;gap:22px 24px">
  ${Object.keys(VARIANTS).map((k) => `<figure style="margin:0"><figcaption style="margin:0 0 8px;font-weight:600">${CAP[k]}</figcaption><img src="data:image/png;base64,${readFileSync(`${out}${k}-landscape.png`).toString('base64')}" style="width:100%;display:block;border:1px solid #222"></figure>`).join('')}</body>`;
  const p = await b.newPage({ viewport: { width: 1500, height: 900 }, deviceScaleFactor: 1 });
  await p.setContent(html); await p.waitForTimeout(500);
  await p.screenshot({ path: `${out}sheet.png`, fullPage: true });
} finally {
  await b.close();
  process.kill(-srv.pid);
}
