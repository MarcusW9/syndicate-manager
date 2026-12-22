// Step 1 of the tutorial (drafts/PROPOSAL-tutorial.md): how Joss teaches, mocked on the live game.
// 1. The new-game choice "Teach me as I play / I know the game" on the founders screen.
// 2. Three looks for a Joss card that points at something, each on three moments:
//    a walkthrough step on the job board (2 of 6), one on the plan (3 of 6), and a first-time tip (the week's bill) on Today.
//    A · the sheet: the page dimmed, the thing lit in a cyan ring, Joss's card docked at the bottom (on the right in landscape).
//    B · the callout: no dimming, the ring, a small card beside the thing with a notch pointing at it.
//    C · on the wire: no dimming, the ring breathing, a slim Joss strip above the tab bar (two lines, Got it).
// Run: node docs/mockups/2026-12-16-tutorial/capture.mjs  (needs the repo's node_modules; plays seed 21 as the screenshot script does)
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';

const repo = new URL('../../..', import.meta.url).pathname.replace(/\/$/, '');
const out = new URL('.', import.meta.url).pathname;

// Copy: the house voice for teaching text (WRITING_GUIDE.md, 2026-12-18); the board line is the owner's, the rest by the writer-reviewer agent.
const STEPS = {
  board: { kind: 'walk', step: 2, of: 6, target: '.jobcard', title: 'The job board',
    text: 'This is where you pick jobs. Each card shows my crew suggestion and my risk read. Hit Next to see my plan for this one.' },
  plan: { kind: 'walk', step: 3, of: 6, target: '.pplan__read', title: 'My risk read',
    text: 'This gauge shows how risky I think the hardest part of the job is with this crew, and the line under it tells you why. Change Who goes or the Approach, and the read updates to match.' },
  bill: { kind: 'tip', target: '.topbar__when', title: 'The weekly bill',
    text: 'This is what you\'ll pay on Sunday for rent and your crew\'s wages. If you can\'t cover it, your cash goes below zero and your crew\'s morale drops every Sunday until your cash is back above zero.' },
};

const CSS = `
.tt-ring { position: fixed; z-index: 9001; pointer-events: none; border: 2px solid #3de8d8;
  box-shadow: 0 0 0 4px rgba(61,232,216,.16), 0 0 22px rgba(61,232,216,.55); }
.tt-ring--dim { box-shadow: 0 0 0 4px rgba(61,232,216,.16), 0 0 22px rgba(61,232,216,.55), 0 0 0 200vmax rgba(4,5,7,.74); }
.tt-ring--breathe::after { content: ''; position: absolute; inset: -9px; border: 1px solid rgba(61,232,216,.45); }
.tt-card { position: fixed; z-index: 9002; color: #e9ecf1; background: linear-gradient(180deg, #1c1b20, #141317); border: 1px solid #3a3940;
  clip-path: polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 12px 100%, 0 calc(100% - 12px)); box-shadow: 0 10px 40px rgba(0,0,0,.6); }
.tt-card::before { content: ''; position: absolute; left: 0; top: 0; width: 36px; height: 2px; background: #3de8d8; }
.tt-ph { display: flex; align-items: center; gap: 10px; min-height: 40px; padding: 0 14px; background: #0f0e12; border-bottom: 1px solid #363238;
  font: 600 .7rem ui-monospace, 'SF Mono', Menlo, monospace; letter-spacing: .12em; text-transform: uppercase; color: #6fb8b0; }
.tt-ph b { color: #6a6470; font-weight: 600; } .tt-ph span { margin-left: auto; color: #8a93a6; }
.tt-body { display: flex; gap: 12px; padding: 14px 16px 10px; }
.tt-body svg { flex: none; }
.tt-title { margin: 2px 0 6px; font: 700 1.05rem Rajdhani, sans-serif; letter-spacing: .1em; text-transform: uppercase; color: #fff; }
.tt-text { margin: 0; font-size: .95rem; line-height: 1.45; color: #d4d8df; }
.tt-steps { display: flex; gap: 3px; padding: 0 16px 10px 68px; } .tt-steps i { width: 18px; height: 4px; background: #2c2a30; } .tt-steps i.on { background: #3de8d8; }
.tt-foot { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 8px 12px 12px 16px; border-top: 1px dashed #363238; }
.tt-skip { min-height: 44px; display: inline-flex; align-items: center; font: 600 .72rem ui-monospace, Menlo, monospace; letter-spacing: .1em; text-transform: uppercase; color: #6fb8b0; }
.tt-ok { min-height: 44px; min-width: 120px; padding: 0 18px; display: inline-flex; align-items: center; justify-content: center; gap: 10px;
  font: 700 .95rem Rajdhani, sans-serif; letter-spacing: .14em; text-transform: uppercase; color: #3de8d8; background: rgba(61,232,216,.08); border: 1px solid #3de8d8;
  clip-path: polygon(0 0, 100% 0, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0 100%); }
.tt-notch { position: absolute; width: 14px; height: 14px; background: #1c1b20; border-left: 1px solid #3a3940; border-top: 1px solid #3a3940; transform: rotate(45deg); }
/* C: the strip */
.tt-wire { position: fixed; z-index: 9002; left: 0; right: 0; display: flex; align-items: center; gap: 10px; padding: 8px 10px 8px 12px;
  background: #0f0e12; border-top: 1px solid #3de8d8; border-bottom: 1px solid #363238; box-shadow: 0 -6px 24px rgba(0,0,0,.5); color: #d4d8df; }
.tt-wire__t { flex: 1; min-width: 0; font-size: .88rem; line-height: 1.35; }
.tt-wire__t b { display: block; font: 700 .78rem Rajdhani, sans-serif; letter-spacing: .14em; text-transform: uppercase; color: #3de8d8; }
.tt-wire__t b em { font-style: normal; color: #8a93a6; margin-left: 8px; letter-spacing: .1em; }
.tt-wire .tt-ok { min-width: 0; padding: 0 12px; flex: none; }
.tt-wire__a { display: flex; flex-direction: column; align-items: center; flex: none; } .tt-wire__a .tt-skip { min-height: 32px; font-size: .64rem; }
/* the new-game choice */
.tt-ropes { margin: 18px 0 6px; } .tt-ropes__l { display: block; margin-bottom: 8px; font: 700 .8rem Rajdhani, sans-serif; letter-spacing: .18em; text-transform: uppercase; color: #3de8d8; }
.tt-ropes__row { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.tt-ropes__c { min-height: 44px; padding: 12px 12px 12px 14px; text-align: left; background: #141317; border: 1px solid #363238; color: #8a93a6;
  clip-path: polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 0 100%); }
.tt-ropes__c strong { display: block; margin-bottom: 4px; font: 700 .95rem Rajdhani, sans-serif; letter-spacing: .12em; text-transform: uppercase; color: #e9ecf1; }
.tt-ropes__c span { font-size: .84rem; line-height: 1.35; }
.tt-ropes__c.on { border-color: #3de8d8; background: rgba(61,232,216,.07); box-shadow: inset 3px 0 0 #3de8d8; }
.tt-ropes__c.on strong::before { content: '■ '; color: #3de8d8; }
.tt-label { position: fixed; z-index: 9999; left: 4px; bottom: 4px; padding: 3px 10px; background: #000c;
  font: 600 11px Rajdhani, sans-serif; letter-spacing: .14em; text-transform: uppercase; color: #6fb8b0; pointer-events: none; }
`;

/** In the page: draw look `look` for step `s`. */
async function overlay(p, look, s, label) {
  await p.evaluate(async ({ look, s, label }) => {
    document.querySelectorAll('.tt-x').forEach((n) => n.remove());
    const { jossIcon } = await import('/src/ui/art.js');
    const t = [...document.querySelectorAll(s.target)].find((n) => n.getClientRects().length);
    if (!t) throw new Error(`no target ${s.target}`);
    const land = innerWidth > innerHeight && innerHeight < 500;
    const wide = innerWidth >= 900 && !land;
    const tabbar = [...document.querySelectorAll('.nav')].find((n) => n.getClientRects().length && n.getBoundingClientRect().top > innerHeight / 2);
    const barTop = tabbar ? tabbar.getBoundingClientRect().top : innerHeight;
    // Bring the thing into view: room under it for A's sheet on a phone.
    if (!s.target.startsWith('.topbar')) {
      t.scrollIntoView({ block: look === 'A' && !wide && !land ? 'start' : 'center' });
      if (look === 'A' && !wide && !land) scrollBy(0, -150);
      await new Promise((r) => setTimeout(r, 120));
    }
    const r = t.getBoundingClientRect();
    const add = (html) => { const d = document.createElement('div'); d.innerHTML = html.trim(); const n = d.firstChild; n.classList.add('tt-x'); document.body.append(n); return n; };
    const pad = 6;
    add(`<div class="tt-ring ${look === 'A' ? 'tt-ring--dim' : ''} ${look === 'C' ? 'tt-ring--breathe' : ''}" style="left:${r.left - pad}px;top:${r.top - pad}px;width:${r.width + pad * 2}px;height:${Math.min(r.height, innerHeight) + pad * 2}px"></div>`);
    const head = s.kind === 'walk' ? `Joss <b>//</b> First job<span>${s.step} / ${s.of}</span>` : `Joss <b>//</b> Tip`;
    const steps = s.kind === 'walk' ? `<div class="tt-steps">${Array.from({ length: s.of }, (_, i) => `<i class="${i < s.step ? 'on' : ''}"></i>`).join('')}</div>` : '';
    const skip = s.kind === 'walk' ? 'Skip the walkthrough' : 'Turn tips off';
    const card = (extra = '') => `<div class="tt-card" style="${extra}">
      <div class="tt-ph">${head}</div>
      <div class="tt-body">${jossIcon({ mood: 'happy', size: 40 })}<div><p class="tt-title">${s.title}</p><p class="tt-text">${s.text}</p></div></div>
      ${steps}
      <div class="tt-foot"><span class="tt-skip">${skip}</span><span class="tt-ok">${s.kind === 'walk' ? 'Next ›' : 'Got it'}</span></div></div>`;
    if (look === 'A') {
      if (land) add(card(`top:8px;bottom:8px;right:8px;width:340px;overflow:auto`));
      else if (wide) add(card(`right:24px;bottom:24px;width:440px`));
      else add(card(`left:10px;right:10px;bottom:${innerHeight - barTop + 8}px`));
    } else if (look === 'B') {
      const w = Math.min(340, innerWidth - 24);
      const left = Math.max(12, Math.min(innerWidth - w - 12, r.left + r.width / 2 - w / 2));
      const n = add(card(`left:${left}px;width:${w}px;top:0`));
      const h = n.getBoundingClientRect().height;
      const below = r.bottom + pad + 14;
      const fitsBelow = below + h < barTop - 8;
      const top = fitsBelow ? below : Math.max(8, r.top - pad - 14 - h);
      n.style.top = `${top}px`;
      n.style.clipPath = 'none'; n.style.overflow = 'visible';
      const nx = Math.max(18, Math.min(w - 32, r.left + r.width / 2 - left - 7));
      add(`<i class="tt-notch" style="position:fixed;z-index:9003;left:${left + nx}px;top:${fitsBelow ? top - 7 : top + h - 7}px;${fitsBelow ? '' : 'transform:rotate(225deg)'}"></i>`);
    } else {
      const bottom = land ? 0 : innerHeight - barTop;
      add(`<div class="tt-wire" style="bottom:${bottom}px">${jossIcon({ mood: 'happy', size: 30 })}
        <div class="tt-wire__t"><b>${s.title}<em>${s.kind === 'walk' ? `${s.step} / ${s.of}` : 'tip'}</em></b>${s.text}</div>
        <span class="tt-wire__a"><span class="tt-ok">${s.kind === 'walk' ? 'Next ›' : 'Got it'}</span><span class="tt-skip">${s.kind === 'walk' ? 'Skip all' : 'Tips off'}</span></span></div>`);
    }
    if (label) add(`<div class="tt-label">${label}</div>`);
  }, { look, s, label });
  await p.waitForTimeout(150);
}

const LOOKS = { A: 'A · the sheet (page dimmed)', B: 'B · the callout', C: 'C · on the wire' };
const SIZES = [['phone', 390, 844], ['wide', 1280, 800], ['landscape', 844, 390]];

const port = 6010 + Math.floor(Math.random() * 30);
const srv = spawn(`${repo}/node_modules/.bin/vite`, ['--port', String(port), '--strictPort'], { cwd: repo, stdio: 'pipe' });
await new Promise((ok, fail) => { srv.stdout.on('data', (x) => { if (String(x).includes('Local')) ok(); }); setTimeout(() => fail(new Error('vite did not start')), 30000); });
const br = await chromium.launch();
try {
  for (const [size, w, h] of SIZES) {
    const p = await br.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
    const vis = (sel) => p.locator(sel).filter({ visible: true });
    const click = async (sel) => { const el = vis(sel).first(); if (!(await el.count())) return false; await el.click(); await p.waitForTimeout(250); return true; };
    await p.goto(`http://localhost:${port}/?seed=21`);
    await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForSelector('#app *');
    await p.addStyleTag({ content: CSS });
    for (let i = 0; i < 3 && await click('[data-action="difficulty"], [data-action="pick-start"]'); i++);

    // 1. The new-game choice, under the tong's name.
    if (size !== 'landscape') {
      await p.evaluate(() => {
        const at = document.querySelector('.tongname');
        const d = document.createElement('div');
        d.className = 'tt-ropes';
        d.innerHTML = `<span class="tt-ropes__l">Tips from Joss</span><div class="tt-ropes__row">
          <button class="tt-ropes__c on"><strong>Teach me as I play</strong><span>Joss walks you through your first job, then pops up to explain each new thing the first time you see it.</span></button>
          <button class="tt-ropes__c"><strong>I know the game</strong><span>Jump straight in with no walkthrough and no tips, and switch tips on any time from ☰ Save in the top bar.</span></button></div>`;
        at.after(d);
        d.scrollIntoView({ block: 'center' });
      });
      await p.addStyleTag({ content: CSS }); // the page re-renders on load; keep the styles
      await p.waitForTimeout(200);
      await p.screenshot({ path: `${out}/ropes-${size}.png` });
      await p.evaluate(() => document.querySelector('.tt-ropes')?.remove());
    }

    // Found the crew.
    for (let i = 0; i < 3; i++) await click('[data-action="founder-toggle"]:not(.is-on):not([disabled])');
    await click('[data-action="found-crew"]');
    await p.waitForTimeout(500);
    await p.addStyleTag({ content: CSS });

    // 2. The tip on Today (the week's bill).
    await click('[data-action="nav"][data-id="inbox"]');
    for (const look of Object.keys(LOOKS)) {
      await p.evaluate(() => scrollTo(0, 0));
      await overlay(p, look, STEPS.bill, `${LOOKS[look]} · first-time tip`);
      await p.screenshot({ path: `${out}/bill-${look}-${size}.png` });
    }
    await p.evaluate(() => document.querySelectorAll('.tt-x').forEach((n) => n.remove()));

    // 3. The board (walkthrough 2 of 6).
    await click('[data-action="nav"][data-id="jobs"]');
    await p.waitForTimeout(400);
    for (const look of Object.keys(LOOKS)) {
      await p.evaluate(() => scrollTo(0, 0));
      await overlay(p, look, STEPS.board, `${LOOKS[look]} · walkthrough`);
      await p.screenshot({ path: `${out}/board-${look}-${size}.png` });
    }
    await p.evaluate(() => document.querySelectorAll('.tt-x').forEach((n) => n.remove()));

    // 4. The plan (walkthrough 3 of 6).
    await click('[data-action="open-job"]');
    await p.waitForTimeout(1800); // Joss's read
    for (const look of Object.keys(LOOKS)) {
      await p.evaluate(() => scrollTo(0, 0));
      await overlay(p, look, STEPS.plan, `${LOOKS[look]} · walkthrough`);
      await p.screenshot({ path: `${out}/plan-${look}-${size}.png` });
    }
    await p.close();
  }
} finally { await br.close(); srv.kill(); }
console.log('done');
