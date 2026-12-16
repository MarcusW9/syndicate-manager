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
  'j-teal': ['J · Teal key: the structure colour, outlined, a cut corner', `
    .chc__row.is-on { display: grid; grid-template-columns: 1fr auto; align-items: center; }
    .chc__row.is-on .chc__go { margin: 0 14px 0 0; min-height: 44px; min-width: 150px; padding: 0 20px; font-size: 0; clip-path: none; border-radius: 0; }
    .chc__row.is-on .chc__go::before { content: 'Confirm'; font-size: 0.85rem; white-space: nowrap; }
    .chc__row.is-on .chc__go::after { content: '›'; font-size: 1rem; margin-left: 12px; }
    @media (max-width: 600px) { .chc__row.is-on .chc__go { min-width: 118px; padding: 0 14px; } }
    .chc .chc__row.is-on .chc__go { background: rgba(111,184,176,.1); color: var(--dsp-teal); border: 1px solid var(--dsp-teal); clip-path: polygon(0 0,100% 0,100% calc(100% - 9px),calc(100% - 9px) 100%,0 100%); }`],
  'k-amber': ['K · Sodium hazard key: amber fill, dark words, a striped edge', `
    .chc__row.is-on { display: grid; grid-template-columns: 1fr auto; align-items: center; }
    .chc__row.is-on .chc__go { margin: 0 14px 0 0; min-height: 44px; min-width: 150px; padding: 0 20px; font-size: 0; clip-path: none; border-radius: 0; }
    .chc__row.is-on .chc__go::before { content: 'Confirm'; font-size: 0.85rem; white-space: nowrap; }
    .chc__row.is-on .chc__go::after { content: '›'; font-size: 1rem; margin-left: 12px; }
    @media (max-width: 600px) { .chc__row.is-on .chc__go { min-width: 118px; padding: 0 14px; } }
    .chc .chc__row.is-on .chc__go { background: var(--dsp-amber); color: #1a1408; border: 0; box-shadow: inset 8px 0 0 0 transparent; background-image: repeating-linear-gradient(135deg,#1a1408 0 3px,transparent 3px 7px); background-size: 9px 100%; background-repeat: no-repeat; padding-left: 26px; }
    .chc .chc__row.is-on .chc__go { background-color: var(--dsp-amber); }`],
  'l-chevron': ['L · Chevron: a red key that points the way on', `
    .chc__row.is-on { display: grid; grid-template-columns: 1fr auto; align-items: center; }
    .chc__row.is-on .chc__go { margin: 0 14px 0 0; min-height: 44px; min-width: 150px; padding: 0 20px; font-size: 0; clip-path: none; border-radius: 0; }
    .chc__row.is-on .chc__go::before { content: 'Confirm'; font-size: 0.85rem; white-space: nowrap; }
    .chc__row.is-on .chc__go::after { content: '›'; font-size: 1rem; margin-left: 12px; }
    @media (max-width: 600px) { .chc__row.is-on .chc__go { min-width: 118px; padding: 0 14px; } }
    .chc .chc__row.is-on .chc__go { background: var(--dsp-red); color: #fff4f0; border: 0; padding-right: 32px; clip-path: polygon(0 0,calc(100% - 16px) 0,100% 50%,calc(100% - 16px) 100%,0 100%); }
    .chc__row.is-on .chc__go::after { content: ''; margin: 0; }`],
  'm-brackets': ['M · Brackets: no box, red corner marks round red words (like the risk corner)', `
    .chc__row.is-on { display: grid; grid-template-columns: 1fr auto; align-items: center; }
    .chc__row.is-on .chc__go { margin: 0 14px 0 0; min-height: 44px; min-width: 150px; padding: 0 20px; font-size: 0; clip-path: none; border-radius: 0; }
    .chc__row.is-on .chc__go::before { content: 'Confirm'; font-size: 0.85rem; white-space: nowrap; }
    .chc__row.is-on .chc__go::after { content: '›'; font-size: 1rem; margin-left: 12px; }
    @media (max-width: 600px) { .chc__row.is-on .chc__go { min-width: 118px; padding: 0 14px; } }
    .chc .chc__row.is-on .chc__go { color: #ff8a80; border: 0; background:
      linear-gradient(var(--dsp-red),var(--dsp-red)) top left/12px 2px no-repeat, linear-gradient(var(--dsp-red),var(--dsp-red)) top left/2px 12px no-repeat,
      linear-gradient(var(--dsp-red),var(--dsp-red)) bottom right/12px 2px no-repeat, linear-gradient(var(--dsp-red),var(--dsp-red)) bottom right/2px 12px no-repeat, rgba(207,84,80,.06); }`],
  'n-hold': ['N · Hold to confirm: the bar fills while held (shown half way), for the big calls', `
    .chc__row.is-on { display: grid; grid-template-columns: 1fr auto; align-items: center; }
    .chc__row.is-on .chc__go { margin: 0 14px 0 0; min-height: 44px; min-width: 150px; padding: 0 20px; font-size: 0; clip-path: none; border-radius: 0; }
    .chc__row.is-on .chc__go::before { content: 'Confirm'; font-size: 0.85rem; white-space: nowrap; }
    .chc__row.is-on .chc__go::after { content: '›'; font-size: 1rem; margin-left: 12px; }
    @media (max-width: 600px) { .chc__row.is-on .chc__go { min-width: 118px; padding: 0 14px; } }
    .chc .chc__row.is-on .chc__go { color: var(--text); border: 1px solid var(--dsp-red); background: linear-gradient(90deg, var(--dsp-red) 0 55%, rgba(207,84,80,.12) 55%); }
    .chc__row.is-on .chc__go::before { content: 'Hold to confirm'; }
    .chc__row.is-on .chc__go::after { content: ''; margin: 0; }`],
  'o-split': ['O · Split key: a red tick block, then the word on dark', `
    .chc__row.is-on { display: grid; grid-template-columns: 1fr auto; align-items: center; }
    .chc__row.is-on .chc__go { margin: 0 14px 0 0; min-height: 44px; min-width: 150px; padding: 0 20px; font-size: 0; clip-path: none; border-radius: 0; }
    .chc__row.is-on .chc__go::before { content: 'Confirm'; font-size: 0.85rem; white-space: nowrap; }
    .chc__row.is-on .chc__go::after { content: '›'; font-size: 1rem; margin-left: 12px; }
    @media (max-width: 600px) { .chc__row.is-on .chc__go { min-width: 118px; padding: 0 14px; } }
    .chc .chc__row.is-on .chc__go { color: var(--text); border: 1px solid var(--dsp-red); background: linear-gradient(90deg, var(--dsp-red) 0 40px, #0f0e12 40px); padding-left: 56px; position: relative; }
    .chc__row.is-on .chc__go::after { content: '✓'; position: absolute; left: 0; width: 40px; text-align: center; margin: 0; color: #fff4f0; font-size: 1rem; }`],
  'p-prompt': ['P · Terminal prompt: mono, red, a block cursor, an underline', `
    .chc__row.is-on { display: grid; grid-template-columns: 1fr auto; align-items: center; }
    .chc__row.is-on .chc__go { margin: 0 14px 0 0; min-height: 44px; min-width: 150px; padding: 0 20px; font-size: 0; clip-path: none; border-radius: 0; }
    .chc__row.is-on .chc__go::before { content: 'Confirm'; font-size: 0.85rem; white-space: nowrap; }
    .chc__row.is-on .chc__go::after { content: '›'; font-size: 1rem; margin-left: 12px; }
    @media (max-width: 600px) { .chc__row.is-on .chc__go { min-width: 118px; padding: 0 14px; } }
    .chc .chc__row.is-on .chc__go { color: #ff8a80; border: 0; border-bottom: 2px solid var(--dsp-red); background: rgba(207,84,80,.06); font-family: ui-monospace, Menlo, monospace; }
    .chc__row.is-on .chc__go::before { content: '> confirm'; font-family: ui-monospace, Menlo, monospace; text-transform: lowercase; letter-spacing: .06em; }
    .chc__row.is-on .chc__go::after { content: ''; width: 9px; height: 1.05em; margin-left: 8px; background: #ff8a80; display: inline-block; }`],
  'r-slot': ["R · Slot: the row's right end is the key, full height, red, the arrow big", `
    .chc__row.is-on { display: grid; grid-template-columns: 1fr auto; align-items: center; }
    .chc__row.is-on .chc__go { margin: 0 14px 0 0; min-height: 44px; min-width: 150px; padding: 0 20px; font-size: 0; clip-path: none; border-radius: 0; }
    .chc__row.is-on .chc__go::before { content: 'Confirm'; font-size: 0.85rem; white-space: nowrap; }
    .chc__row.is-on .chc__go::after { content: '›'; font-size: 1rem; margin-left: 12px; }
    @media (max-width: 600px) { .chc__row.is-on .chc__go { min-width: 118px; padding: 0 14px; } }
    .chc__row.is-on { align-items: stretch; }
    .chc__row.is-on .chc__go { margin: 0; min-height: 100%; min-width: 132px; background: var(--dsp-red); color: #fff4f0; border: 0; flex-direction: column; gap: 2px; }
    .chc__row.is-on .chc__go::after { margin: 0; font-size: 1.6rem; line-height: 1; }`],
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
