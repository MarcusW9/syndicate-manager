// Mockup (2026-11-30): Today's header without the repeats. Loads the real game on week 30 of a played game (tests/play.js
// playWeeks(30, 3): three jobs end this week, a lead's last day, the bills), then rewrites the header in the page (nothing here
// is in the game):
//   A  as it is now (1440x900 and 390x844)
//   B  the proposal: the week marks only what costs you if ignored (bills with the amount, a raid, a lead's last day by name,
//      crews home); jobs ending come off it; the bills are said once (the Sun cell; tap for wages and rent); the line under the
//      top bar is who's free and the next thing not already on the week; "Ends Friday." goes. B-tap shows the bills cell opened.
// Run: node docs/mockups/2026-11-30-today-header/capture.mjs
import { playWeeks } from '../../../tests/play.js';
import { upcoming } from '../../../src/core/upcoming.js';
import { billDue } from '../../../src/core/week.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';

const out = new URL('.', import.meta.url).pathname;
const { state } = playWeeks(30, 3);
for (const m of state.inbox) m.read = true;
const bill = billDue(state);
const items = upcoming(state).filter((i) => i.day > state.day && i.day < state.day + 7);
// The proposed word for each day: raid > bills > a lead's last day > crews home; jobs ending are left off.
const cell = {};
for (const d of new Set(items.map((i) => i.day))) {
  const on = items.filter((i) => i.day === d);
  const raid = on.find((i) => i.kind === 'raid'), bills = on.find((i) => i.kind === 'bills'), lead = on.find((i) => i.kind === 'lead-last'), back = on.filter((i) => i.kind === 'back');
  cell[d] = raid ? ['Raid', 'danger'] : bills ? [`Bills ¥${bill.total.toLocaleString('en-GB')}`, 'warn', true] : lead ? [`${lead.name} walks`, 'warn'] : back.length ? [back.length === 1 ? `${back[0].name} back` : `${back.length} back`, 'home'] : null;
}
const parts = { wages: bill.wages ?? null, rent: bill.rent ?? null, total: bill.total };

const CSS = `
.mk-billcell { cursor: pointer; }
.mk-billcell .dsp-day__w { text-decoration: underline dotted; text-underline-offset: 3px; }
.dsp-day.is-home .dsp-day__w { color: var(--muted); }
.mk-pop { position: absolute; z-index: 30; top: calc(100% + 6px); left: 50%; transform: translateX(-50%); min-width: 210px; padding: 10px 12px; text-align: left;
  background: #14171c; border: 1px solid var(--dsp-amber); font-size: 0.86rem; color: var(--text); box-shadow: 0 8px 24px rgba(0,0,0,0.5); }
.mk-pop b { display: block; font-family: Rajdhani, sans-serif; letter-spacing: 0.1em; text-transform: uppercase; font-size: 0.74rem; color: var(--dsp-amber); margin-bottom: 4px; }
.mk-pop span { display: flex; justify-content: space-between; gap: 16px; } .mk-pop .mk-sum { border-top: 1px solid var(--dsp-hair); margin-top: 4px; padding-top: 4px; font-weight: 700; }
`;

const root = new URL('../../../', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5198', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 4000));
const b = await chromium.launch();
try {
  const page = async (vp) => {
    const p = await b.newPage({ viewport: vp, deviceScaleFactor: 2 });
    p.on('pageerror', (e) => console.error('page error', e.message));
    await p.goto('http://localhost:5198/');
    await p.emulateMedia({ reducedMotion: 'reduce' });
    await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); localStorage.setItem('syndicate-backup-day', String(x.day)); }, state);
    await p.reload(); await p.waitForTimeout(900);
    await p.evaluate(() => document.querySelector('.banner')?.remove());
    return p;
  };
  const propose = (p, tap) => p.evaluate(([cell, parts, day, css, tap]) => {
    document.head.insertAdjacentHTML('beforeend', `<style>${css}</style>`);
    // The week, in the top bar and on the page: only what costs you if ignored.
    document.querySelectorAll('.dsp-days').forEach((ol) => [...ol.children].forEach((li, k) => {
      if (k === 0) return;
      const c = cell[day + k]; const w = li.querySelector('.dsp-day__w');
      li.classList.remove('is-warn', 'is-danger');
      if (!c) { w.textContent = ''; return; }
      li.classList.add(`is-${c[1]}`); w.innerHTML = `${c[1] === 'home' ? '' : '<span aria-hidden="true">◆ </span>'}${c[0]}`;
      if (c[2]) { li.classList.add('mk-billcell'); if (tap && ol.closest('.topbar__dspweek, .dsp-week:not([hidden])') && !document.querySelector('.mk-pop') && li.offsetParent) li.insertAdjacentHTML('beforeend', `<div class="mk-pop"><b>Sunday's bills</b>${parts.wages != null ? `<span>Wages <em>¥${parts.wages.toLocaleString('en-GB')}</em></span>` : ''}${parts.rent != null ? `<span>Rent <em>¥${parts.rent.toLocaleString('en-GB')}</em></span>` : ''}<span class="mk-sum">Total <em>¥${parts.total.toLocaleString('en-GB')}</em></span><span class="muted">Covered: cash on hand is enough.</span></div>`); }
    }));
    // Bills said once: the top bar's "… due Sun" goes (it would stay, in red, when short).
    document.querySelectorAll('.week__note').forEach((n) => { n.style.display = 'none'; });
    // The line under the top bar: who's free, plus the next thing the week doesn't already show (none here). "Ends …" goes.
    document.querySelectorAll('.dsp-head__next').forEach((n) => { n.style.display = 'none'; });
    document.querySelectorAll('.dsp-head__caption').forEach((n) => { if (/^Ends /.test(n.textContent.trim())) n.style.display = 'none'; });
  }, [cell, parts, state.day, CSS, tap]);

  for (const [vp, tag] of [[{ width: 1440, height: 900 }, ''], [{ width: 390, height: 844 }, '-phone']]) {
    let p = await page(vp); await p.screenshot({ path: `${out}A-now${tag}.png`, clip: { x: 0, y: 0, width: vp.width, height: tag ? 420 : 300 } }); 
    await propose(p, false); await p.screenshot({ path: `${out}B-proposed${tag}.png`, clip: { x: 0, y: 0, width: vp.width, height: tag ? 420 : 300 } });
    await p.close();
    p = await page(vp); await propose(p, true); await p.screenshot({ path: `${out}B-tap-bills${tag}.png`, clip: { x: 0, y: 0, width: vp.width, height: tag ? 520 : 300 } }); await p.close();
  }
  // C (phone only): no week row on the page; one line says what is coming that costs you, then who's free.
  {
    const p = await page({ width: 390, height: 844 }); await propose(p, false);
    const line = Object.entries(cell).filter(([, c]) => c && c[1] !== 'home').map(([d, c]) => [Number(d), c]);
    await p.evaluate(([line, day]) => {
      const wk = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const today = document.querySelector('.dsp-day.is-today .dsp-day__d')?.textContent.trim().split(' ')[0];
      const at = wk.indexOf(today);
      const bits = line.map(([d, c]) => `<span style="color:var(--dsp-amber)">◆ ${c[0]} <span style="color:var(--muted)">${wk[(at + d - day) % 7]}</span></span>`).join(' <span class="muted">·</span> ');
      document.querySelectorAll('.dsp-week').forEach((w) => { w.style.display = 'none'; });
      const crew = document.querySelector('.dsp-status__crew');
      crew?.closest('.dsp-status')?.insertAdjacentHTML('beforebegin', `<p class="mk-cline" style="margin:0 0 2px;font-size:0.95rem">${bits}</p>`);
    }, [line, state.day]);
    await p.screenshot({ path: `${out}C-line-phone.png`, clip: { x: 0, y: 0, width: 390, height: 420 } }); await p.close();
  }
  console.log('day', state.day, 'cells', JSON.stringify(cell), 'bill', JSON.stringify(parts));
} finally { await b.close(); process.kill(-srv.pid); }
