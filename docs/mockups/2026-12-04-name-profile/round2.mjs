// Mockup round 2 (2026-12-04): owner: "Can I see A left hand and B right hand and also more variations in general". Pieces of
// round 1 (capture.mjs) are reused from pieces.json (A's name panel, B's file panel, D's radar, E's banner). None is in the game.
//   F   A's name panel (their tong's colour) + B's file (stat spectrum)             on Neon Dragon Court (street: yellow)
//   F2  the same on Cleaver Hand (loud: red)       F3  the same on Grey Hour Society (quiet: violet)
//   G   E's neon banner + B's file                  H  A's name panel + a radar in the stats' own hues (wedges)
//   I   Holo card: the name as a collectible card (foil border, big portrait, name across its foot) + B's file
//   J   Neon sign: the name in neon tubing, readouts as LED displays; stats as segment meters, a lit block per point
//   K   Poster: the portrait large behind the name panel in a duotone of their colour + B's file with LED meters
// Run: node docs/mockups/2026-12-04-name-profile/round2.mjs  (writes r2-*.png, sheet-r2.png is made separately)
import { createNewGame } from '../../../src/core/state.js';
import { weeklyRivals } from '../../../src/core/rivals.js';
import { rosterOf } from '../../../src/core/houses.js';
import { SEAL_COLOUR } from '../../../src/ui/seal.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';

const out = new URL('.', import.meta.url).pathname;
const P = JSON.parse(readFileSync(`${out}pieces.json`, 'utf8'));
const s = createNewGame({ seed: 1234, startCrew: 'fresh' });
for (let w = 0; w < 30; w++) { s.day = 7 * (w + 1); weeklyRivals(s); }
s.day += 1;
const r = s.rivals; r.scouted = r.scouted ?? {};
for (const t of r.tongs.filter((x) => x.status === 'active')) { r.houseRead[t.id] = { level: 2, day: s.day - 7 }; for (const c of rosterOf(r, t)) r.scouted[c.id] = 3; }
const tongBy = (id) => r.tongs.find((t) => t.id === id);

const A_L = `.cx-name { --t: var(--mk-tong); } .cx-name .cx-file__body h2 { color: var(--t) !important; }\n${P.A_L}`;
const B_R = P.B_R;
const HUE_RADAR = P.D_JS.replace(`'<polygon points="' + poly + '" fill="' + mk.tong + '33" stroke="' + mk.tong + '" stroke-width="2"/>'`,
  `st.map((s, i) => { const a = pt(i, Math.min(1, s.v / 20)), b2 = pt((i + 1) % n, Math.min(1, st[(i + 1) % n].v / 20)); return '<polygon points="' + cx + ',' + cy + ' ' + a.join(',') + ' ' + b2.join(',') + '" fill="' + mk.hues[i] + '55" stroke="' + mk.hues[i] + '" stroke-width="1.5"/>'; }).join('')`);
const LED = `.mk-led { display: grid; grid-template-columns: repeat(20, 1fr); gap: 2px; margin-top: 6px; }
  .mk-led i { height: 7px; background: #24222a; } .mk-led i.on { background: var(--h); box-shadow: 0 0 6px color-mix(in srgb, var(--h) 70%, transparent); }
  .cx-know .stats { grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)) !important; }
  .cx-know .stats dt { color: var(--h) !important; } .cx-know .stats dd { color: #fff; }`;
const LED_JS = `mk.stats().forEach((s, i) => { s.el.style.setProperty('--h', mk.hues[i]); let g = ''; for (let k = 0; k < 20; k++) g += '<i class="' + (k < s.v ? 'on' : '') + '"></i>'; s.el.querySelector('dd').append(mk.el('<span class="mk-led">' + g + '</span>')); });`;

const VARIANTS = {
  F: { css: A_L + B_R, js: P.A_JS + P.B_JS },
  F2: { css: A_L + B_R, js: P.A_JS + P.B_JS, tong: 'cleaver-hand' },
  F3: { css: A_L + B_R, js: P.A_JS + P.B_JS, tong: 'grey-hour-society' },
  G: { css: P.E_L + B_R + '.cx-name__head .cityhead { padding-right: 76px; }', js: P.E_JS + P.B_JS },
  H: { css: A_L + `.mk-radar { display: block; margin: 4px auto 0; width: 100%; max-width: 440px; } .mk-radar text { font: 600 9px ui-monospace, monospace; letter-spacing: 0.08em; fill: #8d8794; } .mk-radar .v { font: 700 12px var(--display); }`, js: P.A_JS + HUE_RADAR },
  I: {
    css: B_R + `.cx-name { --t: var(--mk-tong); position: relative; padding: 3px !important; clip-path: polygon(0 0, calc(100% - 18px) 0, 100% 18px, 100% 100%, 18px 100%, 0 calc(100% - 18px)) !important;
        background: linear-gradient(135deg, var(--t), #3de8d8 35%, #b48cff 65%, var(--t)) !important; }
      .mk-in { background: linear-gradient(115deg, transparent 30%, rgba(255,255,255,0.07) 45%, transparent 60%), radial-gradient(circle at 1px 1px, rgba(255,255,255,0.04) 1px, transparent 1.2px) 0 0 / 12px 12px, #141317; clip-path: polygon(0 0, calc(100% - 16px) 0, 100% 16px, 100% 100%, 16px 100%, 0 calc(100% - 16px)); }
      .cx-name__head { flex-direction: column; align-items: stretch !important; padding: 12px !important; position: relative; }
      .cx-name__head > .face { width: 100% !important; height: 300px !important; border: 1px solid color-mix(in srgb, var(--t) 60%, transparent); background: radial-gradient(circle at 50% 30%, color-mix(in srgb, var(--t) 35%, #141317), #0b0a0d 75%); overflow: hidden; display: grid; place-items: end center; }
      .cx-name__head > .face svg { width: 280px !important; height: 280px !important; }
      .cx-name__head > div { margin-top: -64px; position: relative; padding: 10px 14px; background: linear-gradient(180deg, rgba(10,9,12,0.4), rgba(10,9,12,0.95)); border-top: 2px solid var(--t); }
      .cx-name__head .cityhead { font-size: 1.9rem !important; text-shadow: 0 0 14px color-mix(in srgb, var(--t) 70%, transparent); }
      .mk-rar { position: absolute; top: 22px; left: 22px; padding: 3px 8px; font: 700 0.66rem ui-monospace, monospace; letter-spacing: 0.14em; color: #0b0a0d; background: var(--t); }
      .cx-name .cx-read__v { color: var(--t); }`,
    js: `const p = document.querySelector('.cx-name'); const inner = mk.el('<div class="mk-in"></div>'); while (p.firstChild) inner.append(p.firstChild); p.append(inner);
      document.querySelector('.cx-name__head').append(mk.el('<span class="mk-rar">' + mk.letters + ' // ' + document.querySelector('.cx-read__v').textContent + '</span>'));` + P.B_JS,
  },
  J: {
    css: LED + `.cx-name { --t: var(--mk-tong); background: radial-gradient(ellipse at 30% 20%, color-mix(in srgb, var(--t) 16%, transparent), transparent 60%), repeating-linear-gradient(0deg, #17161a 0 22px, #1b191e 22px 23px), #17161a !important; }
      .cx-name__head .cityhead { color: #fff !important; font-size: 2rem !important; -webkit-text-stroke: 1px var(--t); text-shadow: 0 0 4px var(--t), 0 0 14px var(--t), 0 0 30px var(--t); letter-spacing: 0.12em !important; }
      .cx-name__head .face { border: 2px solid var(--t); box-shadow: 0 0 10px var(--t), inset 0 0 10px var(--t); }
      .cx-name .cx-reads { gap: 8px; padding: 12px 16px; border: 0 !important; }
      .cx-name .cx-read { background: #08080a; border: 1px solid #2c2a30 !important; box-shadow: inset 0 0 12px rgba(0,0,0,0.8); }
      .cx-name .cx-read__v { font-family: ui-monospace, 'SF Mono', Menlo, monospace !important; color: #5fd38d !important; text-shadow: 0 0 8px rgba(95, 211, 141, 0.7); letter-spacing: 0.02em; font-size: 0.82rem !important; overflow-wrap: normal !important; }
      .cx-name .cx-read:nth-child(3) .cx-read__v { color: #e2a23f !important; text-shadow: 0 0 8px rgba(226, 162, 63, 0.7); }
      .cx-name .cx-read:nth-child(4) .cx-read__v { color: var(--t) !important; text-shadow: 0 0 8px var(--t); }
      .cx-name .cx-file__body h2 { color: var(--t) !important; text-shadow: 0 0 8px color-mix(in srgb, var(--t) 60%, transparent); }`,
    js: LED_JS,
  },
  K: {
    css: LED + `.cx-name { --t: var(--mk-tong); position: relative; overflow: hidden; }
      .mk-poster { position: absolute !important; right: -30px; top: 30px; width: 440px; height: 440px; z-index: 0 !important; pointer-events: none; background: radial-gradient(circle at 55% 45%, color-mix(in srgb, var(--t) 40%, transparent), transparent 65%); }
      .mk-poster .face { width: 100% !important; height: 100% !important; opacity: 0.3; filter: grayscale(1) contrast(1.3); -webkit-mask-image: radial-gradient(circle at 50% 45%, #000 35%, transparent 70%); mask-image: radial-gradient(circle at 50% 45%, #000 35%, transparent 70%); }
      .mk-poster svg { width: 100% !important; height: 100% !important; }
      
      .cx-name > :not(.mk-poster) { position: relative; z-index: 1; }
      .cx-name__head .cityhead { font-size: 2.1rem !important; }
      .cx-name .cx-reads { background: rgba(15, 14, 18, 0.7); }
      .cx-name .cx-read__v { color: var(--t); }
      .cx-name .cx-file__body h2 { color: var(--t) !important; }`,
    js: `const p = document.querySelector('.cx-name'); const f = document.querySelector('.cx-name__head .face').cloneNode(true); const w = mk.el('<div class="mk-poster"></div>'); w.append(f); p.prepend(w);` + LED_JS,
  },
};

const root = new URL('../../../', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5198', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((res) => setTimeout(res, 4000));
const b = await chromium.launch();
try {
  for (const [size, w, h] of [['desktop', 1440, 900], ['phone', 390, 844]]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
    for (const [k, v] of Object.entries(VARIANTS)) {
      const t = tongBy(v.tong ?? 'neon-dragon-court');
      const colour = SEAL_COLOUR[t.style]; const letters = t.name.split(' ').slice(0, 2).map((x) => x[0]).join('').toUpperCase();
      await p.goto('http://localhost:5198/');
      await p.evaluate((st) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(st)); }, s);
      await p.reload(); await p.waitForTimeout(500);
      for (const sel of ['[data-action="nav"][data-id="city"]', '[data-action="city-tab"][data-id="tongs"]', `[data-action="tong-page"][data-id="${t.id}"]`, '.tile[data-action="tong-name"]']) {
        await p.locator(sel).filter({ visible: true }).first().click(); await p.waitForTimeout(450);
      }
      await p.addStyleTag({ content: `:root { --mk-tong: ${colour}; }` });
      await p.evaluate(`window.mk = { tong: '${colour}', letters: '${letters}', hues: ['#ff3d5f', '#b48cff', '#3de8d8', '#f2d541', '#5aa7ff', '#5fd38d', '#e2a23f', '#ff7aa8'],
        stats() { return [...document.querySelectorAll('.cx-know .stats > div')].map((d) => ({ el: d, label: d.querySelector('dt').textContent.trim(), v: Number(d.querySelector('dd').textContent) || 0 })); },
        el(html) { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; } };`);
      await p.addStyleTag({ content: v.css });
      await p.evaluate(v.js);
      await p.waitForTimeout(200);
      await p.screenshot({ path: `${out}r2-${size}-${k}.png`, fullPage: size === 'phone' });
    }
    await p.close();
  }
} finally {
  await b.close();
  process.kill(-srv.pid);
}
