// The top bar's "Review decisions" beside the decision card's red Confirm: A now (both solid red), B the bar button as the red outline
// (the dock's quiet look), C the outline with a faint red fill. The live page with the crafted save of the reader-panel mockups.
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

const V = {
  a: ['A · Now: Review decisions solid red, beside the solid Confirm', ''],
  b: ['B · Review decisions as the red outline (the dock\'s quiet look): Confirm the only solid red', `
    html.dispatch .continue--dispatch.btn--primary { background: #121015; border: 1px solid var(--dsp-red); color: #ff8a80; }
    html.dispatch .continue--dispatch.btn--primary:hover { background: rgba(207,84,80,.1); }`],
  c: ['C · The outline with a faint red fill', `
    html.dispatch .continue--dispatch.btn--primary { background: rgba(207,84,80,.12); border: 1px solid var(--dsp-red); color: #ffb3ac; }`],
};
const port = 5960 + Math.floor(Math.random() * 30);
const srv = spawn(`${repo}/node_modules/.bin/vite`, ['--port', String(port), '--strictPort'], { cwd: repo, stdio: 'pipe' });
await new Promise((ok, fail) => { srv.stdout.on('data', (x) => { if (String(x).includes('Local')) ok(); }); setTimeout(() => fail(new Error('timeout')), 30000); });
const br = await chromium.launch();
try {
  for (const [w, h, where] of [[1280, 800, 'inbox'], [1280, 800, 'today'], [390, 844, 'phone']]) {
    for (const [k, [label, css]] of Object.entries(V)) {
      const p = await br.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
      await p.goto(`http://localhost:${port}/`);
      await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, s);
      await p.reload(); await p.waitForTimeout(800);
      const vis = (sel) => p.locator(sel).filter({ visible: true });
      if (where === 'inbox') await vis('[data-action="nav"][data-id="mail"]').first().click();
      await p.evaluate(() => [...document.querySelectorAll('[data-action="open-message"][data-id="m-poach"]')].find((x) => x.getClientRects().length)?.click());
      await p.waitForTimeout(400);
      await vis('.chc__pick').first().click(); await p.waitForTimeout(200);
      if (where === 'phone') await p.evaluate(() => document.querySelector('.chc__row.is-on')?.scrollIntoView({ block: 'center' }));
      if (css) await p.addStyleTag({ content: css });
      await p.evaluate((l) => { const t = document.createElement('div'); t.textContent = l; t.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:' + (innerWidth < 600 ? '190px' : '6px') + ';z-index:999;padding:4px 10px;background:#000c;font:600 12px Rajdhani,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#6fb8b0'; document.body.append(t); }, label);
      await p.waitForTimeout(200);
      await p.screenshot({ path: `${out}/${where}-${k}.png` });
      await p.close();
    }
  }
} finally { await br.close(); srv.kill(); }
