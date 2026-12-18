// Mockup (2026-12-18): two leftovers from the screen redesign, drawn by adding markup and CSS to the real game (nothing in src/ changes).
//   1. Today's urgent card as a picture card (U1-U4), at 390x844 and 1280x800.
//   2. Past about 1680px wide the page sits centred and stops lining up with the top bar (W1-W3), at 1920x1080 and 2560x1440.
//   node docs/mockups/2026-12-18-redesign-leftovers/build.mjs
import { createNewGame } from '../../../src/core/state.js';
import { addOffer } from '../../../src/core/jobs.js';
import { sendOff } from '../../../src/core/autorun.js';
import { advanceDay } from '../../../src/core/time.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const here = new URL('.', import.meta.url).pathname;
mkdirSync(`${here}shots`, { recursive: true });

let calling = null;
for (let seed = 1; seed < 300 && !calling; seed++) {
  let s = createNewGame({ seed, startCrew: 'fresh' }); s.jobs = [];
  addOffer(s, 'warehouse', { rng: () => 0.5 });
  const job = s.jobs.find((j) => j.templateId === 'warehouse');
  s = sendOff(s, job.id, s.crew.slice(0, 3).map((o) => o.id), 'stealth', 'steady', { callIn: 'every' });
  s = advanceDay(s);
  if (s.inbox.some((m) => m.kind === 'callin' && !m.resolved)) calling = s;
}

// The urgent card's three versions. Each is built in the page from the game's own modules (portraits, district art, the
// progress pips), so the faces and art are the real ones.
const URGENT_CSS = `
/* shared: the picture card's frame, from .chc (the decision card) */
.uq { position: relative; display: grid; width: 100%; margin: 4px 0 12px; background: #121115; border: 1px solid #4a4038; color: var(--text);
  clip-path: polygon(0 0, 100% 0, 100% calc(100% - 12px), calc(100% - 12px) 100%, 0 100%); }
.uq::before { content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 4px; background: var(--dsp-amber, #e2a23f); z-index: 2; }
.uq__art { position: relative; overflow: hidden; background: #0c0d10; display: flex; align-items: center; justify-content: center; gap: 4px; line-height: 0; }
.uq__art > svg:not(.portrait), .uq__art > img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.uq__art .uq__faces { position: relative; display: flex; gap: 4px; align-items: flex-end; }
.uq__cap { position: absolute; left: 0; right: 0; bottom: 0; margin: 0; padding: 18px 12px 8px; background: linear-gradient(transparent, #0a0c0fee);
  font: 600 12px Rajdhani, sans-serif; letter-spacing: .16em; text-transform: uppercase; line-height: 1.25; }
.uq__cap small { display: block; color: var(--faint, #8a828b); font: 400 12px system-ui, sans-serif; letter-spacing: 0; text-transform: none; }
.uq__side { display: flex; flex-direction: column; gap: 6px; padding: 12px 14px 14px 16px; min-width: 0; }
.uq__kick { margin: 0; font: 600 11px Rajdhani, sans-serif; letter-spacing: .18em; text-transform: uppercase; color: var(--dsp-amber, #e2a23f); display: flex; align-items: center; gap: 6px; }
.uq__title { margin: 0; font: 700 18px Rajdhani, sans-serif; letter-spacing: .06em; text-transform: uppercase; line-height: 1.15; }
.uq__line { margin: 0; color: var(--muted, #8a93a6); font-size: 13px; }
.uq__go { display: flex; gap: 8px; margin-top: auto; padding-top: 6px; align-items: stretch; }
.uq__go .btn { min-height: 44px; white-space: nowrap; }
.uq__go .btn--key { flex: 1; }

/* U1 · picture strip: the crew's faces in a strip on the left, the words and the red key beside them (one row on a phone too) */
.uq--strip { grid-template-columns: 210px 1fr; }
.uq--strip .uq__art { border-right: 1px solid #2c2a30; min-height: 140px; }
.uq--strip .uq__faces svg.portrait { width: 60px; height: 60px; }
.uq--strip .uq__faces { margin-bottom: 34px; }
@media (max-width: 560px) {
  /* on a phone the picture is a band across the top: the faces on the left, the job and crew beside them */
  .uq--strip { grid-template-columns: 1fr; }
  .uq--strip .uq__art { min-height: 76px; border-right: 0; border-bottom: 1px solid #2c2a30; justify-content: flex-start; padding: 8px 12px 8px 16px; gap: 12px; }
  .uq--strip .uq__faces { margin: 0; } .uq--strip .uq__faces svg.portrait { width: 52px; height: 52px; }
  .uq--strip .uq__cap { position: static; background: none; padding: 0; }
}

/* U4 · the picture behind: the job's district art fills the card behind the words, darkened; the layout stays as now, so the
   card is no taller (the kicker drops the job's name, which the title already says, so it keeps to one line) */
.uq--back { grid-template-columns: auto 1fr; align-items: center; column-gap: 12px; padding: 12px 14px 12px 16px; isolation: isolate; }
.uq--back .uq__bg { position: absolute; inset: 0; z-index: -1; line-height: 0; }
.uq--back .uq__bg > * { width: 100%; height: 100%; object-fit: cover; }
.uq--back .uq__bg::after { content: ''; position: absolute; inset: 0; background: linear-gradient(90deg, #0a0c0fe6 0%, #0a0c0fb3 50%, #0a0c0f33 100%); }
.uq--back .uq__faces svg.portrait { width: 40px; height: 40px; }
.uq--back .uq__side { padding: 0; gap: 4px; }
.uq--back .uq__go { grid-column: 1 / -1; padding-top: 10px; }
.uq--back .uq__title { font-size: 17px; }


/* U2 · the district behind the crew: the job's district art as the picture, the crew's faces standing in it */
.uq--scene { grid-template-columns: 1.1fr 1fr; }
.uq--scene .uq__art { min-height: 190px; border-right: 1px solid #2c2a30; }
.uq--scene .uq__faces svg.portrait { width: 78px; height: 78px; filter: drop-shadow(0 4px 10px #000c); }
.uq--scene .uq__faces { margin-bottom: 40px; }
@media (max-width: 560px) {
  .uq--scene { grid-template-columns: 1fr; }
  .uq--scene .uq__art { min-height: 150px; border-right: 0; border-bottom: 1px solid #2c2a30; }
  .uq--scene .uq__faces svg.portrait { width: 64px; height: 64px; }
}
`;

const urgentMarkup = async (version) => {
  const { state } = await import('/src/ui/view.js');
  const { crewsOut } = await import('/src/core/away.js');
  const { portrait } = await import('/src/ui/art.js');
  const { districtArt } = await import('/src/ui/districtArt.js');
  const { callProgress } = await import('/src/ui/today.js');
  const { choiceCard, faceArt } = await import('/src/ui/choicecard.js');
  const { districtName } = await import('/src/ui/shared.js');
  const msg = state.inbox.find((m) => m.kind === 'callin' && !m.resolved);
  const out = crewsOut(state).find((c) => c.jobId === msg.payload.jobId);
  const ops = out.crewIds.map((id) => state.crew.find((o) => o.id === id));
  const faces = (size) => `<span class="uq__faces">${ops.map((o) => portrait(o, { size })).join('')}</span>`;
  const warn = document.querySelector('.dsp-urgent__kick svg')?.outerHTML ?? '';
  const where = districtName(out.district);
  const keys = `<div class="uq__go">
      <button class="btn btn--key">Take the call<span class="btn__arr" aria-hidden="true">›</span></button>
      <button class="btn btn--ghost">Read it</button></div>`;
  const side = `<div class="uq__side">
      <p class="uq__kick">${warn}Urgent · Call-in</p>
      <p class="uq__title">${msg.subject}</p>
      ${callProgress(msg)}
      ${keys}</div>`;
  if (version === 'U1') return `<div class="uq uq--strip"><div class="uq__art">${faces(58)}<p class="uq__cap">${out.name}<small>${out.crew}</small></p></div>${side}</div>`;
  if (version === 'U2') return `<div class="uq uq--scene"><div class="uq__art">${districtArt(out.district) ?? ''}${faces(78)}<p class="uq__cap">${out.name}<small>${where} · ${out.crew}</small></p></div>${side}</div>`;
  if (version === 'U4') return `<div class="uq uq--back"><div class="uq__bg">${districtArt(out.district) ?? ''}</div>${faces(40)}<div class="uq__side">
      <p class="uq__kick">${warn}Urgent · Call-in</p>
      <p class="uq__title">${msg.subject}</p>
      ${callProgress(msg)}</div>${keys}</div>`;
  // U3: the decision card itself (ui/choicecard.js), its rows the call's two answers, Take the call lit from the start: one tap still
  // takes the call; Read it is a tap to light it and one on Confirm.
  return choiceCard({ key: msg.id, art: faceArt(ops), faces: true, cap: out.name, sub: out.crew, when: 'Day 2 of 5',
    start: 'take',
    rows: [
      { id: 'take', title: 'Take the call', line: 'Open the job where they stopped and make the choice.', go: 'data-action="noop"' },
      { id: 'read', title: 'Read it first', line: 'The whole message, the choice still waiting.', go: 'data-action="noop"' },
    ] });
};

// The wide-screen page. Now: .main--wide is capped at 1440px and centred in the space right of the rail, the top bar runs the full
// window, so past about 1680px the bar's Review decisions sits far right of the page's edge.
const WIDE = {
  // W1: the top bar's inside follows the page: its right end lines up with the page's right edge at any width.
  W1: `@media (min-width: 1680px) { .topbar { padding-right: calc((100vw - var(--rail-w, 200px) - 1440px) / 2 + 0px); } }`,
  // W2: the page pins left beside the rail (no centring); the top bar's right end lines up with the page's right edge.
  W2: `@media (min-width: 1680px) { .main--wide { margin-left: 0 !important; margin-right: auto !important; }
        .topbar { padding-right: calc(100vw - var(--rail-w, 200px) - 1440px); } }`,
  // W3: the page grows with the window, up to 1920px of page, so it fills a 1920 screen edge to edge as the top bar does; on a wider screen the bar follows it, as W1.
  W3: `@media (min-width: 1680px) { .main--wide, .main--wide:has(.dispatch), .main--wide:has(.jx), .main--wide:has(.mail), .main--wide:has(.cx-page) { max-width: 1920px !important; } .topbar { padding-right: max(24px, calc((100vw - 200px - 1920px) / 2)); } }`,
};

const root = new URL('../../../', import.meta.url).pathname;
const port = 5800 + Math.floor(Math.random() * 90);
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', String(port), '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 4000));
const b = await chromium.launch();
const open = async (w, h) => {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
  p.on('pageerror', (e) => console.error(`page error: ${e.message}`));
  await p.goto(`http://localhost:${port}/`);
  await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, calling);
  await p.reload(); await p.waitForTimeout(900);
  return p;
};
try {
  // 1. The urgent card.
  for (const [w, h] of [[390, 844], [1280, 800]]) {
    for (const v of (process.env.ONLY ? process.env.ONLY.split(',') : ['now', 'U1', 'U2', 'U3', 'U4'])) {
      const p = await open(w, h);
      if (v !== 'now') {
        await p.addStyleTag({ content: URGENT_CSS });
        await p.evaluate(urgentMarkup, v); await p.waitForTimeout(1500); const html = await p.evaluate(urgentMarkup, v);
        await p.evaluate((x) => { const el = document.querySelector('.dsp-urgent'); el.outerHTML = x; }, html);
        await p.waitForTimeout(300);
      }
      const box = await p.evaluate(() => { const e = document.querySelector('.dsp-urgent, .uq, .chcq'); const r = e.getBoundingClientRect(); return { y: r.top, h: r.height }; });
      console.log(`${w} ${v}: card ${Math.round(box.h)}px tall, top at ${Math.round(box.y)}`);
      await p.screenshot({ path: `${here}shots/urgent-${v}-${w}.png` });
      await p.close();
    }
  }
  // 2. The wide page, on Today and on Jobs.
  for (const [w, h] of (process.env.ONLY ? [] : [[1920, 1080], [2560, 1440]])) {
    for (const v of ['now', 'W1', 'W2', 'W3']) {
      for (const tab of ['inbox', 'jobs']) {
        const p = await open(w, h);
        if (tab !== 'inbox') { await p.locator(`[data-action="nav"][data-id="${tab}"]`).filter({ visible: true }).first().click(); await p.waitForTimeout(700); }
        if (v !== 'now') await p.addStyleTag({ content: WIDE[v] });
        await p.waitForTimeout(250);
        const m = await p.evaluate(() => {
          const r = (s) => [...document.querySelectorAll(s)].find((x) => x.offsetWidth)?.getBoundingClientRect();
          const main = r('main'); const key = r('.topbar__continue, .topbar .btn:last-of-type');
          return { pageRight: Math.round(main.right), keyRight: Math.round(key?.right ?? 0), pageLeft: Math.round(main.left), pageW: Math.round(main.width) };
        });
        console.log(`${w} ${v} ${tab}: page ${m.pageLeft}-${m.pageRight} (${m.pageW}), top bar key ends ${m.keyRight}, off by ${m.keyRight - m.pageRight}px`);
        await p.screenshot({ path: `${here}shots/wide-${v}-${tab}-${w}.png` });
        await p.close();
      }
    }
  }
} finally { await b.close(); process.kill(-srv.pid); }
