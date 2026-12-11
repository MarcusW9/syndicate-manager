// Mockups (2026-12-11, owner: "can i see 2-4 mocked up"): three open questions on a runner's and a recruit's page, shown on the real
// game at phone width with each option applied in the page (DOM and CSS only; nothing here is in the game).
//   Q2 the recruit page on a phone: A Terms first (as built), B Terms last, C a Hire strip under the boxes with Terms last.
//   Q3 a runner's Overview on a phone: A as built, B Training focus folded behind a row, C B plus Condition as readout boxes.
//   Q4 the Stats panel's Detail button: A plain text (as built), B outlined, C a Glance | Detail toggle.
// Writes one PNG per option and a board per question. Run: node docs/mockups/2026-12-11-runner-recruit-options/capture.mjs
import { createNewGame } from '../../../src/core/state.js';
import { generateRecruit } from '../../../src/core/recruits.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { writeFileSync, rmSync } from 'node:fs';

const out = fileURLToPath(new URL('.', import.meta.url));
const root = fileURLToPath(new URL('../../../', import.meta.url));
const s = createNewGame({ seed: 23, startCrew: 'fresh' });
s.inbox = s.inbox.filter((m) => m.id !== 'welcome');
const op = s.crew[0];
const rec = generateRecruit(s, { role: 'infiltrator', quality: 'pro' });
s.recruits = [rec];

const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5198', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 4000));
const b = await chromium.launch();
const shots = {};
const page = async (w, h) => {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
  await p.goto('http://localhost:5198/');
  await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, s);
  await p.reload(); await p.waitForTimeout(600);
  return p;
};
const act = (p, action, id) => p.evaluate(([a, i]) => { const el = document.createElement('button'); el.dataset.action = a; if (i) el.dataset.id = i; document.querySelector('.main').append(el); el.click(); }, [action, id]);
/** The whole page in one frame: the viewport made as tall as the page, so the fixed bars stay at the top and bottom. */
const whole = async (p, file) => {
  const h = await p.evaluate(() => document.documentElement.scrollHeight);
  await p.setViewportSize({ width: p.viewportSize().width, height: h });
  await p.waitForTimeout(200);
  await p.screenshot({ path: `${out}${file}` });
  shots[file] = h;
};
const css = (p, text) => p.addStyleTag({ content: text });

try {
  // Q2: the recruit page.
  for (const v of ['A', 'B', 'C']) {
    const p = await page(390, 844);
    await act(p, 'nav', 'crew'); await p.waitForTimeout(200);
    await act(p, 'open-recruit', rec.id); await p.waitForTimeout(400);
    if (v !== 'A') {
      await p.evaluate((variant) => {
        const cols = document.querySelector('.opx--recruit .jx-cols');
        const get = (l) => cols.querySelector(`section[aria-label="${l}"]`);
        const one = document.createElement('div'); one.className = 'jx-side';
        one.append(get('Who they are'), get('Traits'), get('Stats'), get("Scout's view"), get('Terms'));
        cols.replaceChildren(one);
        if (variant === 'C') {
          const hire = get('Terms').querySelector('[data-action="hire"]');
          const strip = document.createElement('div'); strip.className = 'mock-hire';
          strip.append(hire);
          const pass = document.createElement('p'); pass.className = 'muted small'; pass.textContent = 'Haggle or pass at the foot of the page.';
          strip.append(pass);
          document.querySelector('.opx-id .jx-pb').append(strip);
        }
      }, v);
      await css(p, '.mock-hire { display: grid; gap: 6px; margin-top: 12px; } .mock-hire p { margin: 0; text-align: center; }');
    }
    await whole(p, `Q2-${v}-recruit-${{ A: 'terms-first', B: 'terms-last', C: 'hire-strip' }[v]}.png`);
    await p.close();
  }
  // Q3: a runner's Overview.
  for (const v of ['A', 'B', 'C']) {
    const p = await page(390, 844);
    await act(p, 'nav', 'crew'); await p.waitForTimeout(200);
    await act(p, 'open-op', op.id); await p.waitForTimeout(300);
    await act(p, 'op-tab', 'overview'); await p.waitForTimeout(400);
    if (v !== 'A') {
      await p.evaluate((variant) => {
        const head = document.querySelector('.focuspick__head');
        const pick = document.querySelector('.focuspick');
        const note = pick.nextElementSibling;
        const row = document.createElement('button');
        row.className = 'skillsline';
        row.innerHTML = '<span class="skillsline__text">Training focus: none · pick up to 2</span><span class="skillsline__go" aria-hidden="true">›</span>';
        head.replaceWith(row); pick.remove(); note.remove();
        if (variant === 'C') {
          const cond = document.querySelector('section[aria-label="Condition"] .jx-pb');
          const n = (label) => [...cond.querySelectorAll('.meter')].find((m) => m.textContent.includes(label))?.querySelector('.meter__value')?.textContent ?? '0';
          cond.innerHTML = `<dl class="opx-reads" style="--n:4;margin:0">${[['Fatigue', n('Fatigue')], ['Morale', n('Morale')], ['Neural', n('Neural load')], ['Burnout', n('Burnout')]].map(([l, x]) => `<div class="opx-read"><dt class="opx-read__l">${l}</dt><dd class="opx-read__v">${x}</dd></div>`).join('')}</dl>`;
        }
      }, v);
    }
    await whole(p, `Q3-${v}-overview-${{ A: 'as-built', B: 'focus-folded', C: 'focus-folded-condition-boxes' }[v]}.png`);
    await p.close();
  }
  // Q4: the Detail button, on a phone and a desktop.
  for (const [w, h, size] of [[390, 844, 'phone'], [1280, 900, 'wide']]) {
    for (const v of ['A', 'B', 'C']) {
      const p = await page(w, h);
      await act(p, 'nav', 'crew'); await p.waitForTimeout(200);
      await act(p, 'open-op', op.id); await p.waitForTimeout(300);
      await act(p, 'op-tab', 'overview'); await p.waitForTimeout(400);
      if (v === 'B') await css(p, '.jx-ph .statshead__btn { min-height: 32px; padding: 0 12px; border: 1px solid #34313a; background: #0f0e12; }');
      if (v === 'C') {
        await p.evaluate(() => {
          const btn = document.querySelector('.jx-ph .statshead__btn');
          const seg = document.createElement('span'); seg.className = 'mock-seg';
          seg.innerHTML = '<button class="is-on">Glance</button><button>Detail</button>';
          btn.replaceWith(seg);
        });
        await css(p, `.mock-seg { display: inline-flex; border: 1px solid #34313a; }
          .mock-seg button { min-height: 32px; padding: 0 10px; border: 0; border-left: 1px solid #34313a; background: none; color: var(--muted); font: 600 0.68rem var(--display); letter-spacing: 0.12em; text-transform: uppercase; }
          .mock-seg button:first-child { border-left: 0; } .mock-seg button.is-on { color: #6fb8b0; background: rgba(111, 184, 176, 0.1); box-shadow: inset 0 2px 0 #6fb8b0; }`);
      }
      const panel = p.locator('section[aria-label="Stats"]');
      await panel.scrollIntoViewIfNeeded();
      const box = await panel.boundingBox();
      await p.screenshot({ path: `${out}Q4-${v}-detail-${{ A: 'plain', B: 'outlined', C: 'toggle' }[v]}-${size}.png`, clip: { x: box.x - 8, y: box.y - 8, width: box.width + 16, height: Math.min(box.height, 150) + 8 } });
      await p.close();
    }
  }
  // A board per question: the options side by side, labelled, at 1x.
  const boards = [
    ['Q2-board.png', 'Q2 · The recruit page on a phone', ['Q2-A-recruit-terms-first.png', 'A · Terms first (as built)'], ['Q2-B-recruit-terms-last.png', 'B · Terms last (as before)'], ['Q2-C-recruit-hire-strip.png', 'C · Hire under the boxes, Terms last'], 300],
    ['Q3-board.png', "Q3 · A runner's Overview on a phone", ['Q3-A-overview-as-built.png', 'A · As built'], ['Q3-B-overview-focus-folded.png', 'B · Training focus folded'], ['Q3-C-overview-focus-folded-condition-boxes.png', 'C · B + Condition as boxes'], 300],
    ['Q4-board.png', "Q4 · The Stats panel's Detail button", ['Q4-A-detail-plain-wide.png', 'A · Plain text (as built)', 'Q4-A-detail-plain-phone.png'], ['Q4-B-detail-outlined-wide.png', 'B · Outlined', 'Q4-B-detail-outlined-phone.png'], ['Q4-C-detail-toggle-wide.png', 'C · Glance | Detail toggle', 'Q4-C-detail-toggle-phone.png'], 520],
  ];
  const bp = await b.newPage({ viewport: { width: 1400, height: 400 }, deviceScaleFactor: 1 });
  for (const [file, title, ...rest] of boards) {
    const width = rest.pop();
    const cols = rest.map(([img, label, img2]) => `<figure><figcaption>${label}</figcaption><img src="${img}" style="width:${width}px">${img2 ? `<img src="${img2}" style="width:${Math.round(width * 0.62)}px">` : ''}</figure>`).join('');
    const html = `${out}board.tmp.html`;
    writeFileSync(html, `<html><head><style>body{margin:0;padding:24px;background:#0a0c0f;color:#d9e6e4;font:16px system-ui}h1{font:700 20px system-ui;letter-spacing:.04em;margin:0 0 16px}main{display:flex;gap:28px;align-items:flex-start}figure{margin:0;display:grid;gap:10px}figcaption{font:600 15px system-ui;color:#6fb8b0}img{display:block;border:1px solid #2c2a30}</style></head><body><h1>${title}</h1><main>${cols}</main></body></html>`);
    await bp.goto(`file://${html}`);
    await bp.waitForLoadState('load'); await bp.waitForTimeout(300);
    await bp.screenshot({ path: `${out}${file}`, fullPage: true });
    rmSync(html);
  }
  console.log('done', Object.keys(shots).length, 'full pages');
} finally {
  await b.close();
  process.kill(-srv.pid);
}
