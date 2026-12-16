// KEEP=1: on version 2 (the card kept) instead, files link2-*.
// The reader's link buttons ("Open the job board"), on version 3: L1 a teal key as wide as its words, with room above; L2 the panel's
// foot link (the instrument panel's own footer row, as on Jobs and City), and no link on a call that waits for an answer.
// Built from capture-scenarios.mjs: versions 2 and 3 of the reader (see capture.mjs) across more messages: a rival offer, a hall offer (one row, not yet affordable), a
// retirement, an expedition's fight call (faces, three rows) and a plain message with no decision. Inbox tab at 1280 wide, Today on a phone.
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { createNewGame } from '../../../src/core/state.js';
const repo = new URL('../../..', import.meta.url).pathname.replace(/\/$/, ''); const out = new URL('.', import.meta.url).pathname;
const s = createNewGame({ seed: 7, startCrew: 'fresh' });
const [a, b, c, d, e] = s.crew;
const base = { type: 'crew', day: s.day, resolved: false, read: false, blocking: false };
s.expeditions = { seq: 1, active: [{ id: 'x1', goal: 'weapon', district: 'docks', crewIds: [c.id, d.id, e.id], startDay: s.day - 3, days: 4, endDay: s.day + 1, progress: 1, prize: null, facts: {}, log: [], finds: [], grew: [], waiting: true }] };
s.inbox.unshift(
  { ...base, id: 'm-retire', kind: 'retirement', subject: `${b.handle} is thinking about getting out`, body: `${b.handle} has been at it a long time. They want to know if there's a reason to stay.`, options: [{ id: 'stay', label: `Stay one more season (¥${b.wage + 200} a week)` }, { id: 'go', label: 'Let them go' }], payload: { opId: b.id, expiresDay: s.day + 7, wage: b.wage + 200 } },
  { ...base, id: 'hall-offer-docks', kind: 'hall-offer', subject: 'A contact has a place for us in the Docks', body: 'They can put us in a place in the Docks. A hall there means people of ours living in the Docks, more rent, and somewhere else to look after.', payload: { district: 'docks' } },
  { ...base, type: 'job', id: 'exp-call-x1', kind: 'expedition', subject: 'A weapon: they are calling in', body: 'The seller brought friends. Four of them, and the crew is backed against the container stacks.', options: [{ id: 'fight', label: 'Watch the fight' }, { id: 'auto', label: 'Let them fight it' }, { id: 'give', label: 'Pull out and come home' }], payload: { expeditionId: 'x1', enemies: 4 } },
  { ...base, id: 'm-poach', kind: 'poach', subject: `A rival tong wants ${a.handle}`, body: `Joss: "They have made ${a.handle} an offer. Match it and they stay, or take the money and wish them well."`, options: [{ id: 'match', label: `Match it (¥${a.wage + 450} a week)` }, { id: 'go', label: 'Let them go (¥6,000 to us)' }], payload: { opId: a.id, tongId: 'x', expiresDay: s.day + 7, pay: a.wage + 450, buyout: 6000 } },
);
const plain = s.inbox.find((m) => /^Welcome/.test(m.subject))?.id;
const SCEN = [['fight', 'exp-call-x1'], ['plain', plain]];
const LINKCSS = `
  .mx-l1 { margin-top: 22px; min-height: 44px; padding: 0 18px 0 20px; gap: 12px; display: inline-flex; align-items: center; background: rgba(111,184,176,.08); color: var(--dsp-teal); border: 1px solid rgba(111,184,176,.55); border-radius: 0;
    font: 600 0.8rem Rajdhani, sans-serif; letter-spacing: .12em; text-transform: uppercase; clip-path: polygon(0 0,100% 0,100% calc(100% - 9px),calc(100% - 9px) 100%,0 100%); }
  .mx-l1::after { content: '›'; font-size: 1rem; }
  .mx-l3 { margin-top: 22px; display: inline-flex; align-items: center; gap: 12px; min-height: 44px; min-width: 160px; padding: 0 22px 0 30px; font: 600 0.85rem Rajdhani, sans-serif; letter-spacing: .1em; text-transform: uppercase; color: #fff4f0; border: 0; border-radius: 0;
    background-color: var(--dsp-red); background-image: repeating-linear-gradient(135deg, #1a1408 0 3px, transparent 3px 7px); background-size: 9px 100%; background-repeat: no-repeat; }
  .mx-l3::after { content: '›'; font-size: 1rem; }
  .mx-l2.jx-foot { margin: 22px -18px -22px; width: calc(100% + 36px); padding: 0 18px 4px; }
  .mx-l2.jx-foot::after { content: '›'; margin-left: auto; font-size: 1rem; }
`;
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
    const card = r.querySelector('.chc'); if (!card) return 'no card'; card.classList.remove('jx-panel'); card.classList.add('mx-flat');
    const when = card.querySelector('.chc__when'); if (when) { const w = document.createElement('span'); w.className = 'mx-when'; w.textContent = when.textContent; right.prepend(w); const d = document.createElement('p'); d.className = 'mx-due'; d.textContent = when.textContent; card.querySelector('.chc__body').before(d); }
  }
  return 'ok';
}
const port = 5960 + Math.floor(Math.random() * 30);
const srv = spawn(`${repo}/node_modules/.bin/vite`, ['--port', String(port), '--strictPort'], { cwd: repo, stdio: 'pipe' });
await new Promise((ok, fail) => { srv.stdout.on('data', (x) => { if (String(x).includes('Local')) ok(); }); setTimeout(() => fail(new Error('timeout')), 30000); });
const br = await chromium.launch();
try {
  for (const [w, h, where] of [[1280, 1300, 'wide'], [390, 844, 'phone']]) {
    for (const [name, id] of SCEN) for (const v of (process.env.ONLY ? process.env.ONLY.split(',') : ['l1', 'l2'])) {
      const p = await br.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
      p.on('pageerror', (x) => console.error('PAGEERR', x.message));
      await p.goto(`http://localhost:${port}/`);
      await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, s);
      await p.reload(); await p.waitForTimeout(800);
      const vis = (sel) => p.locator(sel).filter({ visible: true });
      if (where === 'wide') await vis('[data-action="nav"][data-id="mail"]').first().click();
      const ok = await p.evaluate((mid) => { const el = [...document.querySelectorAll(`[data-action="open-message"][data-id="${mid}"]`)].find((x) => x.getClientRects().length); el?.click(); return !!el; }, id);
      if (!ok) console.log('no row for', name);
      await p.waitForTimeout(400);
      if (name === 'poach') { await vis('.chc__pick').first().click(); await p.waitForTimeout(200); }
      await p.addStyleTag({ content: LINKCSS + CSS + (where === 'phone' ? '.dock,.nav,.bottomnav,.topbar{display:none!important}' : '') });
      console.log(where, name, v, await p.evaluate(rebuild, !process.env.KEEP));
      await p.evaluate((mode) => {
        const r = [...document.querySelectorAll('.dsp-reader')].find((x) => x.getClientRects().length);
        const btn = r.querySelector('.reader__body > .btn[data-action="nav"][data-id="jobs"]'); if (!btn) return;
        const waits = !!r.querySelector('.chc');
        if (mode === 'l1') { btn.className = 'mx-l1'; return; }
        if (mode === 'l3') { if (waits) btn.remove(); else btn.className = 'mx-l3'; return; }
        if (waits) { btn.remove(); return; }
        btn.className = 'jx-foot mx-l2';
      }, v);
      await p.waitForTimeout(200);
      const bb = await vis('.dsp-reader').first().boundingBox();
      await p.screenshot({ path: `${out}/link${process.env.KEEP ? '2' : ''}-${where}-${name}-${v}.png`, fullPage: true, clip: { x: Math.max(0, bb.x - 10), y: Math.max(0, bb.y - 10), width: Math.min(w, bb.width + 20), height: bb.height + 20 } });
      await p.close();
    }
  }
} finally { await br.close(); srv.kill(); }
