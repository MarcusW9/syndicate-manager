// Mockup (2026-12-04): more colour on a name's profile (owner: "its very flat and mono colour right now and not as visually
// interesting as before ... mockups with more colours perhaps visual interest"). Loads the real game (the save of
// scripts/capture-tong-pages.mjs, the name fully scouted so stats and traits show), opens the name's profile from a watched tong,
// and lays each look over the real page. None of these is in the game.
//   A  Their tong's colour: the seal colour runs through the page (portrait frame and glow, a seal badge, the head wash, accents)
//   B  Stat spectrum: each stat its own hue, a meter under every number, traits and gear tinted
//   C  Dossier: a mugshot on a height chart in their tong's colour, a WATCHED stamp, stats as coloured bars
//   D  Today's frame and a radar: the Needs you frame round the name in their colour, the stats as a radar chart
//   E  Neon banner: a lit band across the top in their colour, the portrait over it, the slate grade as a big sodium letter
// Each at 1440x900 (the two panels) and 390 wide (full page). sheet.png puts the desktop shots together.
// Run: node docs/mockups/2026-12-04-name-profile/capture.mjs
import { createNewGame } from '../../../src/core/state.js';
import { weeklyRivals } from '../../../src/core/rivals.js';
import { unsettledOf, rosterOf } from '../../../src/core/houses.js';
import { SEAL_COLOUR } from '../../../src/ui/seal.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';

const out = new URL('.', import.meta.url).pathname;
const s = createNewGame({ seed: 1234, startCrew: 'fresh' });
for (let w = 0; w < 30; w++) { s.day = 7 * (w + 1); weeklyRivals(s); }
s.day += 1;
const r = s.rivals; const act = r.tongs.filter((t) => t.status === 'active');
const big = act.find((t) => unsettledOf(r, t, s.day).length) ?? act[0];
r.houseRead[big.id] = { level: 2, day: s.day - 7 };
r.scouted = r.scouted ?? {};
for (const c of rosterOf(r, big)) r.scouted[c.id] = 3;
const TONG = SEAL_COLOUR[big.style] ?? '#8a93a6';
const LETTERS = big.name.split(' ').slice(0, 2).map((w) => w[0]).join('').toUpperCase();

// Shared helpers injected into the page.
const HELPERS = `
  window.mk = {
    tong: '${TONG}', letters: '${LETTERS}',
    hues: ['#ff3d5f', '#b48cff', '#3de8d8', '#f2d541', '#5aa7ff', '#5fd38d', '#e2a23f', '#ff7aa8'],
    stats() { return [...document.querySelectorAll('.cx-know .stats > div')].map((d) => ({ el: d, label: d.querySelector('dt').textContent.trim(), v: Number(d.querySelector('dd').textContent) || 0 })); },
    el(html) { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; },
  };`;

const VARIANTS = {
  A: {
    css: `.cx-name, .cx-know { --t: var(--mk-tong); }
      .cx-name { background: linear-gradient(180deg, color-mix(in srgb, var(--t) 14%, transparent), transparent 220px), var(--dsp-card, #17161a); }
      .cx-name .jx-ph { border-bottom: 1px solid color-mix(in srgb, var(--t) 50%, transparent); box-shadow: inset 0 -2px 0 color-mix(in srgb, var(--t) 25%, transparent); }
      .cx-name .jx-ph__t b { color: var(--t) !important; }
      .cx-name__head .face { outline: 2px solid var(--t); outline-offset: 3px; box-shadow: 0 0 28px color-mix(in srgb, var(--t) 45%, transparent); }
      .cx-name__head .cityhead { display: flex; align-items: center; gap: 12px; }
      .mk-seal { display: inline-grid; place-items: center; width: 34px; height: 34px; border: 2px solid var(--t); color: var(--t); font: 700 0.8rem var(--display); letter-spacing: 0.06em; background: color-mix(in srgb, var(--t) 12%, #0f0e12); clip-path: polygon(0 0, calc(100% - 7px) 0, 100% 7px, 100% 100%, 0 100%); }
      .mk-bar { height: 3px; margin: 2px 0 8px; width: 70%; background: linear-gradient(90deg, var(--t), transparent); }
      .cx-name .cx-read:nth-child(3) .cx-read__v { color: #f2d541; } .cx-name .cx-read:nth-child(4) .cx-read__v { color: var(--t); }
      .cx-name .cx-read:nth-child(1) .cx-read__v { color: #6fb8b0; }
      .cx-name .cx-file__body h2, .cx-know .nameknow h2 { color: var(--t) !important; }
      .cx-know .jx-ph { border-bottom: 1px solid color-mix(in srgb, var(--t) 40%, transparent); }
      .cx-know .jx-ph__pre + * , .cx-know .jx-ph__t { color: var(--t) !important; }
      .cx-know .stats > div { border-top: 2px solid var(--t) !important; }
      .cx-know .stats dd { color: #fff; text-shadow: 0 0 12px color-mix(in srgb, var(--t) 60%, transparent); }
      .cx-know .tchip { border-color: color-mix(in srgb, var(--t) 60%, transparent) !important; }
      .cx-know .jx-foot { color: var(--t); }`,
    js: `const h = document.querySelector('.cx-name__head .cityhead'); h.prepend(mk.el('<span class="mk-seal">' + mk.letters + '</span>')); h.after(mk.el('<div class="mk-bar"></div>'));`,
  },
  B: {
    css: `.mk-meter { display: block; height: 4px; margin-top: 6px; background: #2a2830; position: relative; }
      .mk-meter i { position: absolute; inset: 0 auto 0 0; background: var(--h); box-shadow: 0 0 8px var(--h); }
      .cx-know .stats > div { border-color: color-mix(in srgb, var(--h) 45%, #3a373f) !important; background: linear-gradient(180deg, color-mix(in srgb, var(--h) 12%, #1e1c21), #151418) !important; }
      .cx-know .stats dt { color: var(--h) !important; } .cx-know .stats dt svg { color: var(--h); }
      .cx-know .stats dd { color: #fff; }
      .cx-know .tchip { background: rgba(180, 140, 255, 0.12) !important; border: 1px solid rgba(180, 140, 255, 0.55) !important; color: #d7c4ff !important; border-radius: 0; }
      .cx-know .nameslots > div:nth-child(1) { border-color: rgba(111, 184, 176, 0.6) !important; } .cx-know .nameslots > div:nth-child(2) { border-color: rgba(226, 162, 63, 0.6) !important; } .cx-know .nameslots > div:nth-child(3) { border-color: rgba(255, 61, 95, 0.6) !important; }
      .cx-name .cx-read:nth-child(1) .cx-read__v { color: #3de8d8; } .cx-name .cx-read:nth-child(3) .cx-read__v { color: #f2d541; } .cx-name .cx-read:nth-child(4) .cx-read__v { color: var(--mk-tong); }
      .cx-name .cx-read { border-top: 2px solid transparent; } .cx-name .cx-read:nth-child(1) { border-top-color: #3de8d8; } .cx-name .cx-read:nth-child(2) { border-top-color: #b48cff; } .cx-name .cx-read:nth-child(3) { border-top-color: #f2d541; } .cx-name .cx-read:nth-child(4) { border-top-color: var(--mk-tong); }`,
    js: `mk.stats().forEach((s, i) => { s.el.style.setProperty('--h', mk.hues[i]); s.el.querySelector('dd').append(mk.el('<span class="mk-meter"><i style="width:' + Math.min(100, s.v * 5) + '%"></i></span>')); });`,
  },
  C: {
    css: `.cx-name__head { position: relative; }
      .cx-name__head > .face { position: relative; padding: 6px; background: repeating-linear-gradient(180deg, transparent 0 11px, color-mix(in srgb, var(--mk-tong) 45%, transparent) 11px 12px), linear-gradient(180deg, color-mix(in srgb, var(--mk-tong) 30%, #0f0e12), #0f0e12); border: 1px solid color-mix(in srgb, var(--mk-tong) 60%, transparent); }
      .mk-stamp { position: absolute; right: 22px; bottom: 16px; padding: 4px 10px; border: 2px solid #cf5450; color: #cf5450; font: 700 0.9rem var(--display); letter-spacing: 0.2em; transform: rotate(-8deg); opacity: 0.85; }
      .mk-file-no { display: block; font: 600 0.6rem ui-monospace, monospace; letter-spacing: 0.14em; color: var(--mk-tong); margin-bottom: 4px; }
      .cx-know .stats { display: grid !important; grid-template-columns: 1fr !important; gap: 6px !important; }
      .cx-know .stats > div { display: grid; grid-template-columns: 120px 1fr 32px; align-items: center; gap: 10px; padding: 6px 10px !important; clip-path: none !important; background: none !important; border: 0 !important; border-bottom: 1px solid #2c2a30 !important; }
      .cx-know .stats dd { display: contents; }
      .mk-bar2 { height: 8px; background: #24222a; position: relative; } .mk-bar2 i { position: absolute; inset: 0 auto 0 0; background: linear-gradient(90deg, #6fb8b0, var(--c)); }
      .mk-num { font: 700 1.05rem var(--display); color: var(--c); text-align: right; }`,
    js: `const h = document.querySelector('.cx-name__head'); h.append(mk.el('<span class="mk-stamp">WATCHED</span>')); h.querySelector('.cityhead').before(mk.el('<span class="mk-file-no">FILE NO. ' + mk.letters + '-0417 // ' + document.querySelector('.cx-name .jx-ph__t b').textContent + '</span>'));
      mk.stats().forEach((s) => { const c = s.v >= 15 ? '#f2d541' : s.v >= 10 ? '#3de8d8' : '#e2a23f'; const dd = s.el.querySelector('dd'); dd.textContent = ''; dd.append(mk.el('<span class="mk-bar2" style="--c:' + c + '"><i style="width:' + Math.min(100, s.v * 5) + '%"></i></span>')); dd.append(mk.el('<span class="mk-num" style="--c:' + c + '">' + s.v + '</span>')); });`,
  },
  D: {
    css: `.mk-frame { --dsp-red: var(--mk-tong); margin: -5px -6px 0 -12px; padding: 5px 6px 0 12px; min-width: 0; align-self: start; }
      .mk-frame .dsp-frame__card { padding: 12px 0 0; } .mk-frame .dsp-frame__side { top: 90px; } .mk-frame .dsp-frame__hazard { top: 70px; height: 80px; }
      .mk-frame .dsp-needs__ch { color: color-mix(in srgb, var(--mk-tong) 85%, #fff); padding: 0 16px; }
      .mk-frame .cx-name { background: none !important; border: 0 !important; clip-path: none !important; box-shadow: none !important; }
      .mk-frame .cx-name::before, .mk-frame .cx-name::after { display: none !important; }
      .mk-radar { display: block; margin: 4px auto 0; width: 100%; max-width: 440px; }
      .mk-radar text { font: 600 9px ui-monospace, monospace; letter-spacing: 0.08em; fill: #8d8794; text-transform: uppercase; }
      .mk-radar .v { font: 700 12px var(--display); fill: #f4fbfa; }`,
    js: `const p = document.querySelector('.cx-name'); const w = mk.el('<section class="dsp-needs mk-frame"><span class="dsp-frame__tab dsp-frame__tab--a"></span><span class="dsp-frame__tab dsp-frame__tab--b"></span><span class="dsp-frame__side"></span><span class="dsp-frame__hazard"></span><div class="dsp-frame"><div class="dsp-frame__in"><div class="dsp-frame__line"><div class="dsp-frame__card"><p class="dsp-needs__ch">ID.07 // Name // watched this month</p></div></div></div></div></section>');
      p.before(w); w.querySelector('.dsp-frame__card').append(p);
      const st = mk.stats(); const n = st.length, cx = 210, cy = 170, R = 118;
      const pt = (i, f) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return [cx + Math.cos(a) * R * f, cy + Math.sin(a) * R * f]; };
      let g = ''; for (const f of [0.25, 0.5, 0.75, 1]) g += '<polygon points="' + st.map((_, i) => pt(i, f).join(',')).join(' ') + '" fill="none" stroke="#2c2a30"/>';
      st.forEach((_, i) => { const [x, y] = pt(i, 1); g += '<line x1="' + cx + '" y1="' + cy + '" x2="' + x + '" y2="' + y + '" stroke="#2c2a30"/>'; });
      const poly = st.map((s, i) => pt(i, Math.min(1, s.v / 20)).join(',')).join(' ');
      g += '<polygon points="' + poly + '" fill="' + mk.tong + '33" stroke="' + mk.tong + '" stroke-width="2"/>';
      st.forEach((s, i) => { const [x, y] = pt(i, Math.min(1, s.v / 20)); g += '<rect x="' + (x - 3) + '" y="' + (y - 3) + '" width="6" height="6" fill="' + mk.hues[i] + '"/>'; const [lx, ly] = pt(i, 1.24); g += '<text x="' + lx + '" y="' + ly + '" text-anchor="middle">' + s.label + '</text><text class="v" x="' + lx + '" y="' + (ly + 13) + '" text-anchor="middle" fill="' + mk.hues[i] + '">' + s.v + '</text>'; });
      const svg = mk.el('<svg class="mk-radar" viewBox="0 0 420 350">' + g + '</svg>'); const dl = document.querySelector('.cx-know .stats'); dl.replaceWith(svg);`,
  },
  E: {
    css: `.cx-name__head { position: relative; padding-top: 64px !important; overflow: hidden; }
      .mk-banner { position: absolute; inset: 0 0 auto 0; height: 92px; background: repeating-linear-gradient(135deg, rgba(0,0,0,0.18) 0 2px, transparent 2px 7px), linear-gradient(100deg, color-mix(in srgb, var(--mk-tong) 70%, #000) 0%, color-mix(in srgb, var(--mk-tong) 25%, #17161a) 55%, #ff3d5f22 100%); border-bottom: 1px solid var(--mk-tong); }
      .mk-banner::after { content: ''; position: absolute; left: 0; right: 0; bottom: 0; height: 2px; background: var(--mk-tong); box-shadow: 0 0 18px var(--mk-tong); }
      .cx-name__head > :not(.mk-banner):not(.mk-grade) { position: relative; }
      .cx-name__head > .face { box-shadow: 0 0 0 3px #17161a, 0 0 0 5px var(--mk-tong), 0 8px 30px rgba(0,0,0,0.6); }
      .cx-name__head .cityhead { padding-right: 76px; } .cx-name__head .cityhead { text-shadow: 0 0 18px color-mix(in srgb, var(--mk-tong) 60%, transparent); }
      .mk-grade { position: absolute; right: 16px; top: 14px; width: 64px; height: 64px; display: grid; place-items: center; font: 700 2.8rem var(--display); color: #f2d541; background: #0f0e12; border: 1px solid #f2d541; box-shadow: 0 0 20px rgba(242, 213, 65, 0.35); clip-path: polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 0 100%); }
      .mk-grade small { position: absolute; bottom: 3px; font: 600 0.5rem ui-monospace, monospace; letter-spacing: 0.1em; color: #8d8794; }
      .cx-name .cx-reads { display: flex !important; flex-wrap: wrap; gap: 8px; padding: 12px 16px; border: 0 !important; }
      .cx-name .cx-read { border: 1px solid color-mix(in srgb, var(--c) 55%, transparent) !important; background: color-mix(in srgb, var(--c) 10%, transparent); padding: 6px 10px !important; }
      .cx-name .cx-read__v { color: var(--c) !important; }
      .cx-know .stats dd { color: #fff; } .cx-know .stats > div:hover { border-color: var(--mk-tong); }
      .cx-know .stats > div { box-shadow: inset 0 -2px 0 color-mix(in srgb, var(--h) 70%, transparent); }`,
    js: `const h = document.querySelector('.cx-name__head'); h.prepend(mk.el('<div class="mk-banner"></div>'));
      const g = (document.querySelector('.cx-name__head .linkbtn')?.textContent.match(/: ([SABCD])/) ?? [])[1] ?? '?'; h.append(mk.el('<div class="mk-grade">' + g + '<small>SLATE</small></div>'));
      const cs = ['#3de8d8', '#b48cff', '#f2d541', mk.tong]; document.querySelectorAll('.cx-name .cx-read').forEach((d, i) => d.style.setProperty('--c', cs[i]));
      mk.stats().forEach((s, i) => s.el.style.setProperty('--h', mk.hues[i]));`,
  },
};

const root = new URL('../../../', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5197', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((res) => setTimeout(res, 4000));
const b = await chromium.launch();
try {
  for (const [size, w, h] of [['desktop', 1440, 900], ['phone', 390, 844]]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
    const open = async () => {
      await p.goto('http://localhost:5197/');
      await p.evaluate((st) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(st)); }, s);
      await p.reload(); await p.waitForTimeout(500);
      for (const sel of ['[data-action="nav"][data-id="city"]', '[data-action="city-tab"][data-id="tongs"]', `[data-action="tong-page"][data-id="${big.id}"]`, '.tile[data-action="tong-name"]']) {
        await p.locator(sel).filter({ visible: true }).first().click(); await p.waitForTimeout(500);
      }
      await p.addStyleTag({ content: `:root { --mk-tong: ${TONG}; }` });
      await p.evaluate(HELPERS);
    };
    await open();
    await p.screenshot({ path: `${out}${size}-0-now.png`, fullPage: size === 'phone' });
    for (const [k, v] of Object.entries(VARIANTS)) {
      await open();
      await p.addStyleTag({ content: v.css });
      await p.evaluate(v.js);
      await p.waitForTimeout(200);
      await p.screenshot({ path: `${out}${size}-${k}.png`, fullPage: size === 'phone' });
    }
    await p.close();
  }
} finally {
  await b.close();
  process.kill(-srv.pid);
}
