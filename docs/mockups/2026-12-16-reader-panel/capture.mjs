// The message reader as an instrument panel: the live game page, the reader rebuilt in the browser per variant (nothing in src changes).
// 1 now; 2 the reader a .jx-panel with a header strip ("Crew // Day 1"), the decision card kept; 3 as 2 with the card's own frame and
// header dropped (its deadline moves to the reader's header). Inbox tab and Today at 1280x800, Today on a phone at 390x844.
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { createNewGame } from '../../../src/core/state.js';
const repo = new URL('../../..', import.meta.url).pathname.replace(/\/$/, ''); const out = new URL('.', import.meta.url).pathname;
const s = createNewGame({ seed: 7, startCrew: 'fresh' });
const op = s.crew[0];
s.inbox.unshift({ id: 'm-poach', type: 'crew', day: s.day, kind: 'poach', subject: `A rival tong wants ${op.handle}`, body: `Joss: "They have made ${op.handle} an offer. Match it and they stay, or take the money and wish them well."`,
  options: [{ id: 'match', label: 'Match it (¥700 a week)' }, { id: 'go', label: 'Let them go (¥6,000 to us)' }], payload: { opId: op.id, tongId: 'x', expiresDay: s.day + 7, pay: 700, buyout: 6000 }, resolved: false, read: false, blocking: false });
const CSS = `
  .mx-reader.panel { padding: 0; border-radius: 0; }
  .mx-reader.panel::before { top: auto; width: auto; height: 4px; }
  .mx-reader.panel::after { width: auto; height: auto; opacity: 1; }
  .mx-reader > .jx-ph { position: relative; z-index: 1; }
  .mx-reader .mx-head { padding: 0 8px 0 16px; border-bottom: 1px solid var(--dsp-hair); background: #0f0e12; }
  .mx-reader .mx-head .jx-ph__r { gap: 6px; }
  .mx-reader .mx-head .reader__btn { border-color: var(--dsp-line); }
  .mx-reader .mx-when { color: var(--dsp-amber); font-size: 0.8rem; margin-right: 6px; }
  .mx-reader .reader__body { padding: 16px 18px 22px; }
  .mx-due { display: none; margin: 0; padding: 10px 18px; border-bottom: 1px solid var(--dsp-hair); color: var(--dsp-amber); font-size: 0.8rem; text-align: right; }
  @media (max-width: 479px) { .mx-reader .mx-when { display: none; } .mx-due { display: block; } }
  .mx-reader .rhead h1 { margin-top: 0; }
  /* 3: the card unframed */
  .mx-flat.chc { border: 0; background: none; clip-path: none; margin: 18px -18px 0; border-top: 1px solid var(--dsp-hair); }
  .mx-flat.chc::before, .mx-flat.chc::after { display: none; }
  .mx-flat .chc__ph { display: none; }
  .mx-flat .chc__art { border-bottom: 1px solid var(--dsp-hair); }
  .mx-flat .chc__side { padding: 4px 0 0; }
  .mx-flat .chc__row.is-on .chc__go { margin-right: 18px; }
  .mx-flat .chc__pick { padding-left: 18px; }
  .mx-reader .mx-flat ~ .chc__foot, .mx-reader .chcq + .chc__foot { margin-top: 10px; }
`;
function rebuild(unframe) {
  const vis = (el) => el && el.getClientRects().length;
  const r = [...document.querySelectorAll('.dsp-reader')].find(vis); if (!r) return 'no reader';
  r.classList.add('jx-panel', 'mx-reader');
  const kick = r.querySelector('.rhead__kick'); const [a, b] = (kick?.textContent ?? 'Message · ').split(' · '); if (kick) kick.style.display = 'none';
  let head = r.querySelector('.reader__head');
  if (!head) { head = document.createElement('div'); head.className = 'reader__head'; r.prepend(head); }
  head.classList.add('jx-ph', 'mx-head'); head.querySelector('.reader__where')?.remove();
  const right = document.createElement('span'); right.className = 'jx-ph__r'; head.querySelectorAll('.reader__btn').forEach((x) => right.append(x));
  const t = document.createElement('h3'); t.className = 'jx-ph__t'; t.innerHTML = `<span class="jx-ph__pre">${a} // </span>${b}`;
  head.append(t, right);
  if (unframe) {
    const card = r.querySelector('.chc'); card.classList.remove('jx-panel'); card.classList.add('mx-flat');
    const when = card.querySelector('.chc__when'); if (when) { const w = document.createElement('span'); w.className = 'mx-when'; w.textContent = when.textContent; right.prepend(w); const d = document.createElement('p'); d.className = 'mx-due'; d.textContent = when.textContent; card.querySelector('.chc__body').before(d); }
  }
  return 'ok';
}
const port = 5960 + Math.floor(Math.random() * 30);
const srv = spawn(`${repo}/node_modules/.bin/vite`, ['--port', String(port), '--strictPort'], { cwd: repo, stdio: 'pipe' });
await new Promise((ok, fail) => { srv.stdout.on('data', (d) => { if (String(d).includes('Local')) ok(); }); setTimeout(() => fail(new Error('timeout')), 30000); });
const br = await chromium.launch();
try {
  for (const [w, h, where] of [[1280, 800, 'inbox'], [1280, 800, 'today'], [390, 844, 'phone']]) {
    for (const v of [1, 2, 3]) {
      const p = await br.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
      p.on('pageerror', (e) => console.error('PAGEERR', e.message));
      await p.goto(`http://localhost:${port}/`);
      await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, s);
      await p.reload(); await p.waitForTimeout(800);
      const vis = (sel) => p.locator(sel).filter({ visible: true });
      if (where === 'inbox') await vis('[data-action="nav"][data-id="mail"]').first().click();
      await p.evaluate(() => [...document.querySelectorAll('[data-action="open-message"][data-id="m-poach"]')].find((e) => e.getClientRects().length)?.click());
      await p.waitForTimeout(400);
      await vis('.chc__pick').first().click(); await p.waitForTimeout(200);
      await p.addStyleTag({ content: CSS + (where === 'phone' ? '.dock,.nav,.bottomnav,.topbar{display:none!important}' : '') });
      if (v > 1) console.log(where, v, await p.evaluate(rebuild, v === 3));
      await p.waitForTimeout(200);
      const name = `${where}-${v}`;
      if (where === 'phone') { const bb = await vis('.dsp-reader').first().boundingBox(); await p.screenshot({ path: `${out}/${name}.png`, fullPage: true, clip: { x: 0, y: Math.max(0, bb.y - 10), width: w, height: bb.height + 20 } }); }
      else await p.screenshot({ path: `${out}/${name}.png` });
      await p.close();
    }
  }
} finally { await br.close(); srv.kill(); }
