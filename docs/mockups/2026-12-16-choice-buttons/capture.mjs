// Button alternatives inside the game's real picture card: the live page and its CSS, one variant's CSS layered on per shot.
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { createNewGame } from '../../../src/core/state.js';
const repo = new URL("../../..", import.meta.url).pathname.replace(/\/$/, ""); const out = new URL(".", import.meta.url).pathname;
const s = createNewGame({ seed: 7, startCrew: 'fresh' });
const op = s.crew[0];
s.inbox.unshift({ id: 'm-poach', type: 'crew', day: s.day, kind: 'poach', subject: `A rival tong wants ${op.handle}`, body: `Joss: "They have made ${op.handle} an offer. Match it and they stay, or take the money and wish them well."`,
  options: [{ id: 'match', label: 'Match it (¥700 a week)' }, { id: 'go', label: 'Let them go (¥6,000 to us)' }], payload: { opId: op.id, tongId: 'x', expiresDay: s.day + 7, pay: 700, buyout: 6000 }, resolved: false, read: false, blocking: false });
const V = {
  'a-solid': ['A · Solid red, as wide as its words (built now)', ''],
  'b-outline': ['B · Outlined red with an arrow, like Advance while a job waits', `
    .chc .chc__go { background: transparent; color: var(--dsp-red); border: 1px solid var(--dsp-red); }
    .chc .chc__go::after { content: '  ›'; white-space: pre; }`],
  'c-inline': ['C · Small, on the row itself: the title left, the button right', `
    .chc__row.is-on { display: grid; grid-template-columns: 1fr auto; align-items: center; }
    .chc__row.is-on .chc__go { margin: 0 12px 0 0; min-height: 40px; padding: 0 14px; font-size: 0.8rem; }
    .chc__row.is-on .chc__go { font-size: 0; } .chc__row.is-on .chc__go::before { content: 'Confirm ›'; font-size: 0.8rem; white-space: nowrap; }`],
  'd-terminal': ['D · Dark terminal key: a red edge and a cut corner, like Give to on Needs you', `
    .chc .chc__go { background: #0f0e12; color: var(--text); border: 1px solid var(--dsp-line); box-shadow: inset 3px 0 0 var(--dsp-red); padding: 0 18px 0 20px; }
    .chc .chc__go::after { content: ' ›'; color: var(--dsp-red); margin-left: 8px; }`],
  'e-link': ['E · A link, like All jobs ›: mono caps in red, no box', `
    .chc .chc__go { background: none; border: 0; clip-path: none; color: var(--dsp-red); padding: 0; margin: 0 12px 6px; font: 600 0.8rem ui-monospace, 'SF Mono', Menlo, monospace; letter-spacing: 0.12em; }
    .chc .chc__go::after { content: ' ›'; }`],
  'f-row': ['F · No button: the lit row says Tap again to confirm, the row is the button', `
    .chc__row.is-on .chc__go { display: none !important; }
    .chc__row.is-on .chc__pick::after { content: 'Tap again to confirm ›'; grid-column: 1 / -1; margin-top: 6px; font: 600 0.75rem ui-monospace, 'SF Mono', Menlo, monospace; letter-spacing: 0.12em; text-transform: uppercase; color: var(--dsp-red); }`],
};
const port = 5930 + Math.floor(Math.random() * 30);
const srv = spawn(`${repo}/node_modules/.bin/vite`, ['--port', String(port), '--strictPort'], { cwd: repo, stdio: 'pipe' });
await new Promise((ok, fail) => { srv.stdout.on('data', (d) => { if (String(d).includes('Local')) ok(); }); setTimeout(() => fail(new Error('timeout')), 30000); });
const br = await chromium.launch();
try {
  for (const [w, h, tag] of [[1280, 800, 'wide'], [390, 844, 'phone']]) {
    const p = await br.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
    await p.goto(`http://localhost:${port}/`);
    await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, s);
    await p.reload(); await p.waitForTimeout(800);
    if (tag === 'wide') await p.locator('[data-action="nav"][data-id="mail"]').filter({ visible: true }).first().click();
    await p.evaluate(() => [...document.querySelectorAll('[data-action="open-message"][data-id="m-poach"]')].find((e) => e.getClientRects().length)?.click());
    await p.waitForTimeout(400);
    await p.locator('.chc__pick').filter({ visible: true }).first().click(); await p.waitForTimeout(200);
    for (const [k, [label, css]] of Object.entries(V)) {
      await p.evaluate(([c, l]) => { let st = document.getElementById('variant'); if (!st) { st = document.createElement('style'); st.id = 'variant'; document.head.append(st); } st.textContent = c;
        let t = document.getElementById('vlabel'); if (!t) { t = document.createElement('p'); t.id = 'vlabel'; t.style.cssText = 'margin:0 0 8px;font:600 13px Rajdhani,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#6fb8b0'; document.querySelector('.chcq').before(t); } t.textContent = l; }, [css, label]);
      await p.waitForTimeout(150);
      const box = await p.locator('#vlabel').boundingBox(); const card = await p.locator('.chcq').boundingBox();
      await p.screenshot({ path: `${out}/${tag}-${k}.png`, clip: { x: card.x - 4, y: box.y - 4, width: card.width + 8, height: card.y + card.height - box.y + 8 } });
    }
    await p.close();
  }
} finally { await br.close(); srv.kill(); }
