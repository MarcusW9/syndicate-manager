// Neutral lit row (no red wash or red edge), so the button is the only red: C2, L, O and K, plus the red row before. inside the game's real picture card: the live page and its CSS, one variant's CSS layered on per shot.
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { createNewGame } from '../../../src/core/state.js';
const repo = new URL("../../..", import.meta.url).pathname.replace(/\/$/, ""); const out = new URL(".", import.meta.url).pathname;
const s = createNewGame({ seed: 7, startCrew: 'fresh' });
const op = s.crew[0];
s.inbox.unshift({ id: 'm-poach', type: 'crew', day: s.day, kind: 'poach', subject: `A rival tong wants ${op.handle}`, body: `Joss: "They have made ${op.handle} an offer. Match it and they stay, or take the money and wish them well."`,
  options: [{ id: 'match', label: 'Match it (¥700 a week)' }, { id: 'go', label: 'Let them go (¥6,000 to us)' }], payload: { opId: op.id, tongId: 'x', expiresDay: s.day + 7, pay: 700, buyout: 6000 }, resolved: false, read: false, blocking: false });
const V = {
  "q0-red-row": ["Before \u00b7 C2 on today's red row (red on red)", `
    .chc__row.is-on { display: grid; grid-template-columns: 1fr auto; align-items: center; }
    .chc__row.is-on .chc__go { margin: 0 14px 0 0; min-height: 44px; min-width: 160px; padding: 0 22px; font-size: 0; clip-path: none; border-radius: 0; }
    .chc__row.is-on .chc__go::before { content: 'Confirm'; font-size: 0.85rem; white-space: nowrap; }
    .chc__row.is-on .chc__go::after { content: '›'; font-size: 1rem; margin-left: 12px; }
    @media (max-width: 600px) { .chc__row.is-on .chc__go { min-width: 124px; padding: 0 16px; } }
    .chc .chc__row.is-on .chc__go { clip-path: polygon(0 0,100% 0,100% calc(100% - 10px),calc(100% - 10px) 100%,0 100%); }`],
  "q1-c2": ["Neutral row \u00b7 C2: solid red key, cut corner", `
    .chc__row.is-on { display: grid; grid-template-columns: 1fr auto; align-items: center; }
    .chc__row.is-on .chc__go { margin: 0 14px 0 0; min-height: 44px; min-width: 160px; padding: 0 22px; font-size: 0; clip-path: none; border-radius: 0; }
    .chc__row.is-on .chc__go::before { content: 'Confirm'; font-size: 0.85rem; white-space: nowrap; }
    .chc__row.is-on .chc__go::after { content: '›'; font-size: 1rem; margin-left: 12px; }
    @media (max-width: 600px) { .chc__row.is-on .chc__go { min-width: 124px; padding: 0 16px; } }
    .chc .chc__row.is-on { background: rgba(236,228,232,0.055); box-shadow: inset 2px 0 0 #d9d2d6; }
    .chc .chc__row.is-on .chc__t { color: #fff; }
    .chc .chc__row.is-on .chc__go { clip-path: polygon(0 0,100% 0,100% calc(100% - 10px),calc(100% - 10px) 100%,0 100%); }`],
  "q2-l": ["Neutral row \u00b7 L: red chevron key", `
    .chc__row.is-on { display: grid; grid-template-columns: 1fr auto; align-items: center; }
    .chc__row.is-on .chc__go { margin: 0 14px 0 0; min-height: 44px; min-width: 160px; padding: 0 22px; font-size: 0; clip-path: none; border-radius: 0; }
    .chc__row.is-on .chc__go::before { content: 'Confirm'; font-size: 0.85rem; white-space: nowrap; }
    .chc__row.is-on .chc__go::after { content: '›'; font-size: 1rem; margin-left: 12px; }
    @media (max-width: 600px) { .chc__row.is-on .chc__go { min-width: 124px; padding: 0 16px; } }
    .chc .chc__row.is-on { background: rgba(236,228,232,0.055); box-shadow: inset 2px 0 0 #d9d2d6; }
    .chc .chc__row.is-on .chc__t { color: #fff; }
    .chc .chc__row.is-on .chc__go { background: var(--dsp-red); color: #fff4f0; border: 0; padding-right: 32px; clip-path: polygon(0 0,calc(100% - 16px) 0,100% 50%,calc(100% - 16px) 100%,0 100%); }
    .chc__row.is-on .chc__go::after { content: ''; margin: 0; }`],
  "q3-o": ["Neutral row \u00b7 O: red tick block, word on dark", `
    .chc__row.is-on { display: grid; grid-template-columns: 1fr auto; align-items: center; }
    .chc__row.is-on .chc__go { margin: 0 14px 0 0; min-height: 44px; min-width: 160px; padding: 0 22px; font-size: 0; clip-path: none; border-radius: 0; }
    .chc__row.is-on .chc__go::before { content: 'Confirm'; font-size: 0.85rem; white-space: nowrap; }
    .chc__row.is-on .chc__go::after { content: '›'; font-size: 1rem; margin-left: 12px; }
    @media (max-width: 600px) { .chc__row.is-on .chc__go { min-width: 124px; padding: 0 16px; } }
    .chc .chc__row.is-on { background: rgba(236,228,232,0.055); box-shadow: inset 2px 0 0 #d9d2d6; }
    .chc .chc__row.is-on .chc__t { color: #fff; }
    .chc .chc__row.is-on .chc__go { color: var(--text); border: 1px solid var(--dsp-red); background: linear-gradient(90deg, var(--dsp-red) 0 40px, #0f0e12 40px); padding-left: 56px; position: relative; }
    .chc__row.is-on .chc__go::after { content: '✓'; position: absolute; left: 0; width: 40px; text-align: center; margin: 0; color: #fff4f0; font-size: 1rem; }`],
  "q4-k": ["Neutral row \u00b7 K: amber hazard key (for risky calls only)", `
    .chc__row.is-on { display: grid; grid-template-columns: 1fr auto; align-items: center; }
    .chc__row.is-on .chc__go { margin: 0 14px 0 0; min-height: 44px; min-width: 160px; padding: 0 22px; font-size: 0; clip-path: none; border-radius: 0; }
    .chc__row.is-on .chc__go::before { content: 'Confirm'; font-size: 0.85rem; white-space: nowrap; }
    .chc__row.is-on .chc__go::after { content: '›'; font-size: 1rem; margin-left: 12px; }
    @media (max-width: 600px) { .chc__row.is-on .chc__go { min-width: 124px; padding: 0 16px; } }
    .chc .chc__row.is-on { background: rgba(236,228,232,0.055); box-shadow: inset 2px 0 0 #d9d2d6; }
    .chc .chc__row.is-on .chc__t { color: #fff; }
    .chc .chc__row.is-on .chc__go { color: #1a1408; border: 0; background-color: var(--dsp-amber); background-image: repeating-linear-gradient(135deg,#1a1408 0 3px,transparent 3px 7px); background-size: 9px 100%; background-repeat: no-repeat; padding-left: 26px; }`],
  "q5-k-red": ["Neutral row · K in red: red key, dark hazard stripe, light words", `
    .chc__row.is-on { display: grid; grid-template-columns: 1fr auto; align-items: center; }
    .chc__row.is-on .chc__go { margin: 0 14px 0 0; min-height: 44px; min-width: 160px; padding: 0 22px; font-size: 0; clip-path: none; border-radius: 0; }
    .chc__row.is-on .chc__go::before { content: 'Confirm'; font-size: 0.85rem; white-space: nowrap; }
    .chc__row.is-on .chc__go::after { content: '›'; font-size: 1rem; margin-left: 12px; }
    @media (max-width: 600px) { .chc__row.is-on .chc__go { min-width: 124px; padding: 0 16px; } }
    .chc .chc__row.is-on { background: rgba(236,228,232,0.055); box-shadow: inset 2px 0 0 #d9d2d6; }
    .chc .chc__row.is-on .chc__t { color: #fff; }
    
    .chc .chc__row.is-on .chc__go { color: #fff4f0; border: 0; background-color: var(--dsp-red); background-image: repeating-linear-gradient(135deg,#1a1408 0 3px,transparent 3px 7px); background-size: 9px 100%; background-repeat: no-repeat; padding-left: 26px; }`],
  "q6-k-red-dark": ["Neutral row · K in red: red key, dark hazard stripe, dark words", `
    .chc__row.is-on { display: grid; grid-template-columns: 1fr auto; align-items: center; }
    .chc__row.is-on .chc__go { margin: 0 14px 0 0; min-height: 44px; min-width: 160px; padding: 0 22px; font-size: 0; clip-path: none; border-radius: 0; }
    .chc__row.is-on .chc__go::before { content: 'Confirm'; font-size: 0.85rem; white-space: nowrap; }
    .chc__row.is-on .chc__go::after { content: '›'; font-size: 1rem; margin-left: 12px; }
    @media (max-width: 600px) { .chc__row.is-on .chc__go { min-width: 124px; padding: 0 16px; } }
    .chc .chc__row.is-on { background: rgba(236,228,232,0.055); box-shadow: inset 2px 0 0 #d9d2d6; }
    .chc .chc__row.is-on .chc__t { color: #fff; }
    
    .chc .chc__row.is-on .chc__go { color: #1a0d0c; border: 0; background-color: var(--dsp-red); background-image: repeating-linear-gradient(135deg,#1a0d0c 0 3px,transparent 3px 7px); background-size: 9px 100%; background-repeat: no-repeat; padding-left: 26px; }`],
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
