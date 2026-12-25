// Playing hurt (2026-12-24, mockup, not decided): a patched-up runner on the plan, the roster, the picker and the orders, drawn on the live game.
// a = a warning over Send; b = the same warning, short, and the button says who goes hurt; c = Send asks once more.
// Round 2 (`two`): C with one and with two runners patched up, each named with their own Replace.
// Run: node docs/mockups/2026-12-24-playing-hurt/capture.mjs [two]   (about 30 s; needs node_modules)
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createNewGame } from '../../../src/core/state.js';

const out = new URL('.', import.meta.url).pathname;
const repo = new URL('../../..', import.meta.url).pathname;
const PORT = 5198;
const CSS = `
:root { --hurt: #ff5a6e; }
.mk-tag { display: inline-flex; align-items: center; gap: 6px; color: var(--hurt) !important; font: 700 0.78rem var(--display) !important; letter-spacing: 0.08em; text-transform: uppercase; }
.mk-tag::before { content: ''; width: 7px; height: 7px; flex: none; background: linear-gradient(90deg, var(--hurt) 50%, #4a4650 50%); }
.mk-w { flex: 1 1 100%; order: 5; display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 4px 12px; margin-top: 10px; padding: 12px; border: 1px solid color-mix(in srgb, var(--hurt) 55%, transparent); border-left: 3px solid var(--hurt); background: color-mix(in srgb, var(--hurt) 9%, transparent); clip-path: polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 0 100%); }
.mk-w h3 { margin: 0 0 4px; font: 700 1rem var(--display); letter-spacing: 0.06em; text-transform: uppercase; color: var(--hurt); }
.mk-w p { margin: 0 !important; color: var(--text) !important; font-size: 0.9rem !important; line-height: 1.4; } .mk-w p + p { margin-top: 4px !important; color: var(--muted) !important; } .mk-w p b { color: var(--hurt); }
.mk-line { flex: 1 1 100%; order: 5; margin-top: 8px !important; padding-left: 10px; border-left: 3px solid var(--hurt); color: var(--text) !important; line-height: 1.4; } .mk-line b { color: var(--hurt); }
.mk-ask { flex: 1 1 100%; display: grid; gap: 10px; } .mk-ask .mk-w { margin: 0; order: 0; } .mk-ask__b { order: 1; } .mk-ask__b { display: flex; gap: 10px; } .mk-ask__b > * { flex: 1; min-width: 0 !important; }
.mk-who { grid-column: 1 / -1; list-style: none; margin: 6px 0 0; padding: 0; }
.mk-who li { display: flex; align-items: center; gap: 12px; min-height: 52px; border-top: 1px solid color-mix(in srgb, var(--hurt) 30%, transparent); }
.mk-who li > span:nth-child(2) { display: grid; flex: 1; } .mk-who b { font: 700 0.95rem var(--display); letter-spacing: 0.08em; text-transform: uppercase; }
.mk-who button { min-height: 44px; min-width: 88px; padding: 0 0 0 12px; border: 0; background: none; color: var(--accent-2); font: 700 0.9rem var(--display); letter-spacing: 0.08em; text-transform: uppercase; text-align: right; }
.mk-two .mk-w { grid-template-columns: minmax(0, 1fr); }
.cand.mk-c { opacity: 1; border: 1px solid var(--line); border-left: 3px solid var(--hurt); cursor: pointer; filter: none; } .cand.mk-c * { opacity: 1; }
.mk-r { color: var(--hurt); }
.mk-lock { opacity: 0.55; border-style: dashed !important; }
.rx-st--patched { color: var(--hurt); white-space: nowrap; } .rx-light--patched { background: linear-gradient(90deg, var(--hurt) 50%, #4a4650 50%); }
`;
const plan = ({ look, asked }) => {
  const $ = (s, r = document) => r.querySelector(s);
  $('.pplan .psec__h').textContent = 'Your plan';
  const li = [...document.querySelectorAll('.pgoes li')].find((l) => $('b', l).textContent === 'Jax');
  const small = $('span > span', li); const tag = document.createElement('span'); tag.className = 'mk-tag'; tag.textContent = 'Patched up'; small.after(tag);
  const face = li.querySelector('.face').outerHTML;
  const odds = 'If Jax goes down in a fight, there is a <b>1 in 4 chance they die</b>, or 1 in 2 if Stitch is down too.';
  const box = `<div class="mk-w">${face}<div><h3>Jax isn't healed</h3><p>${odds}</p><p>If they are hurt again, the wound opens and they are out for 28 days.</p></div></div>`;
  const v = $('.pverdict'); const key = $('.pplan__go .btn--key');
  const rename = (el, from, to) => { const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); while (w.nextNode()) if (w.currentNode.data.includes(from)) { w.currentNode.data = w.currentNode.data.replace(from, to); return; } };
  if (look === 'a') v.insertAdjacentHTML('beforeend', box);
  else v.insertAdjacentHTML('beforeend', `<p class="mk-line"><b>Jax isn't healed.</b> ${odds} If they are hurt again, they are out for 28 days.</p>`);
  if (look === 'b') rename(key, 'Send them', 'Send Jax hurt');
  if (asked) {
    $('.mk-line').remove();
    const go = $('.pplan__go .planbar__go'); const send = key.cloneNode(true); rename(send, 'Send them', 'Send them anyway');
    const other = document.createElement('button'); other.className = 'btn btn--ghost'; other.textContent = 'Replace Jax';
    const ask = document.createElement('div'); ask.className = 'mk-ask'; ask.innerHTML = box; const row = document.createElement('div'); row.className = 'mk-ask__b'; row.append(send, other); ask.append(row);
    go.replaceWith(ask);
  }
};
const planTwo = ({ hurt, asked }) => {
  const $ = (s, r = document) => r.querySelector(s);
  $('.pplan .psec__h').textContent = 'Your plan';
  const names = hurt.map(([n]) => n); const one = names.length === 1;
  const faces = names.map((n) => {
    const li = [...document.querySelectorAll('.pgoes li')].find((l) => $('b', l).textContent === n);
    if (!li) throw new Error(`${n} is not on the squad`);
    const tag = document.createElement('span'); tag.className = 'mk-tag'; tag.textContent = 'Patched up'; $('span > span', li).after(tag);
    return $('.face', li).outerHTML;
  });
  const who = names.join(' and ');
  if (!asked) { $('.pverdict').insertAdjacentHTML('beforeend', `<p class="mk-line"><b>${who} ${one ? "isn't" : "aren't"} healed</b> and could die on this job.</p>`); return; }
  const key = $('.pplan__go .btn--key').cloneNode(true);
  const w = document.createTreeWalker(key, NodeFilter.SHOW_TEXT); while (w.nextNode()) w.currentNode.data = w.currentNode.data.replace('Send them', 'Send them anyway');
  const they = one ? names[0] : 'either of them';
  const ask = document.createElement('div'); ask.className = 'mk-ask mk-two';
  ask.innerHTML = `<div class="mk-w"><div><h3>${who} ${one ? "isn't" : "aren't"} healed</h3>
      <p>If ${they} goes down in a fight, there is a <b>1 in 4 chance they die</b>, or 1 in 2 if Stitch is down too.</p>
      <p>If ${they} is hurt again, they are out for 28 days.</p></div>
    <ul class="mk-who">${hurt.map(([n, d], i) => `<li>${faces[i]}<span><b>${n}</b><span class="mk-tag">${d} days to heal</span></span><button>Replace</button></li>`).join('')}</ul></div>
    <div class="mk-ask__b"><button class="btn btn--ghost">Go back</button></div>`;
  $('.mk-ask__b', ask).prepend(key); $('.pplan__go .planbar__go').replaceWith(ask); $('.pplan__setup').remove();
};
const roster = () => {
  for (const row of document.querySelectorAll('.rx-row')) {
    if (row.dataset.id !== 'jax') continue;
    for (const st of row.querySelectorAll('.rx-st')) { st.className = 'rx-st rx-st--patched'; st.innerHTML = '<i class="rx-light rx-light--patched"></i>Patched up · 6d'; }
  }
};
const picker = () => {
  const c = document.querySelector('.cand[data-id="jax"]'); const li = c.closest('li');
  c.disabled = false; c.className = 'cand mk-c';
  const list = li.parentElement;
  const chip = [...c.querySelectorAll('*')].filter((e) => !e.children.length && /injur/i.test(e.textContent)).at(-1);
  if (chip) chip.outerHTML = '<span class="mk-tag">Patched up · 6d</span>';
  const note = document.createElement('span'); note.className = 'small mk-r'; note.style.display = 'block'; note.textContent = '1 in 4 chance they die if they go down';
  (c.querySelector('.cand__main') ?? c.children[1]).append(note);
  // Their own group, after the runners who are free and before those already going.
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let at = null;
  while (!at && w.nextNode()) if (w.currentNode.data.includes('Already on the squad')) at = w.currentNode.parentElement;
  while (at.nextElementSibling?.tagName !== 'UL') at = at.parentElement;
  const h = at.cloneNode(true); h.innerHTML = '<span class="mk-r">Not healed</span><span class="small muted">they can go, at a risk</span>';
  const ul = list.cloneNode(false); ul.append(li); at.before(h, ul);
  c.scrollIntoView({ block: 'center' });
};
const orders = () => {
  const c = [...document.querySelectorAll('[data-action="orders"][data-id="committed"]')].find((e) => e.offsetParent);
  c.classList.add('mk-lock'); c.disabled = true;
  const p = document.createElement('p'); p.className = 'mk-line small'; p.innerHTML = '<b>Committed is closed.</b> Jax isn\'t healed, and a committed crew fights on with runners down.';
  c.parentElement.after(p); p.scrollIntoView({ block: 'center' });
};

const srv = spawn(`${repo}node_modules/.bin/vite`, ['--port', String(PORT), '--strictPort'], { cwd: repo, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 3000));
const b = await chromium.launch();
const game = (hurt) => { const g = createNewGame({ seed: 7 }); for (const [id, injury, injuryDays] of hurt) Object.assign(g.crew.find((o) => o.id === id).condition, { injury, injuryDays }); return g; };
const ON = game([['jax', 'light', 6]]); // light so the live plan takes them; the rule isn't in the game
const OFF = game([['jax', 'serious', 6]]);
const TWO = game([['jax', 'light', 6], ['teo', 'light', 3]]);
const R2 = process.argv[2] === 'two';
const MIX = game([['jax', 'serious', 6], ['wing', 'light', 2], ['teo', 'serious', 22]]);
const VIEWS = { phone: { width: 390, height: 844 }, ipad: { width: 1180, height: 820 }, landscape: { width: 844, height: 390 } };
const hide = { style: '.tabbar, .topbar, nav, .advance, .advancebar { visibility: hidden !important; }' };
try {
  await Promise.all(Object.entries(VIEWS).map(async ([view, viewport]) => {
    const p = await (await b.newContext({ viewport, deviceScaleFactor: 2 })).newPage();
    p.on('pageerror', (e) => console.log('page error', view, e.message));
    await p.goto(`http://localhost:${PORT}/`);
    const load = async (g, tab) => {
      await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, g);
      await p.reload();
      await p.locator(`[data-action="nav"][data-id="${tab}"]`).filter({ visible: true }).first().click();
    };
    const job = async (g) => { await load(g, 'jobs'); await p.locator('[data-action="open-job"]').filter({ visible: true }).first().click(); await p.locator('.pgoes li').first().waitFor({ timeout: 15000 }); await p.waitForTimeout(500); await p.addStyleTag({ content: CSS }); };
    const check = async (tag) => { const m = await p.evaluate(() => ({ sideways: document.documentElement.scrollWidth > innerWidth, small: [...document.querySelectorAll('.mk-ask button')].filter((e) => e.offsetHeight < 44).length })); console.log(view, tag, JSON.stringify(m)); };
    if (R2) {
      const J = [['Jax', 6]]; const JV = [...J, ['Wheels', 3]];
      for (const [tag, g, hurt, asked] of [['one', ON, J, true], ['two-before', TWO, JV, false], ['two', TWO, JV, true]]) {
        await job(g); await p.evaluate(planTwo, { hurt, asked }); await check(tag);
        await p.locator('.pplan').screenshot({ path: `${out}${view}-r2-${tag}.png`, ...hide });
      }
      return;
    }
    for (const [tag, look, asked] of [['a', 'a'], ['b', 'b'], ['c', 'c'], ['c-asked', 'c', true]]) {
      if (view === 'landscape' && tag !== 'b') continue;
      await job(ON); await p.evaluate(plan, { look, asked: !!asked }); await check(tag);
      await p.locator('.pplan').screenshot({ path: `${out}${view}-plan-${tag}.png`, ...hide });
    }
    if (view === 'landscape') return;
    await load(MIX, 'crew'); await p.waitForTimeout(400); await p.addStyleTag({ content: CSS }); await p.evaluate(roster); await check('roster'); await p.screenshot({ path: `${out}${view}-roster.png` });
    await job(OFF); await p.locator('.pplan__setup').click(); await p.waitForTimeout(400);
    await p.locator('[data-action="pick-slot"]').filter({ visible: true }).last().waitFor();
    await p.locator('[data-action="pick-slot"][data-id^="in:"]').filter({ visible: true }).last().click(); await p.waitForTimeout(400);
    await p.evaluate(picker); await check('picker'); await p.screenshot({ path: `${out}${view}-picker.png` });
    await job(ON); await p.locator('.pplan__setup').click(); await p.waitForTimeout(400);
    if (!(await p.locator('[data-action="orders"][data-id="committed"]').filter({ visible: true }).count())) await p.locator('[data-action="toggle-orders"]').filter({ visible: true }).first().click();
    await p.waitForTimeout(300); await p.evaluate(orders); await check('orders'); await p.screenshot({ path: `${out}${view}-orders.png` });
  }));
  const p = await b.newPage({ viewport: { width: 1180, height: 800 }, deviceScaleFactor: 1.5 });
  const img = (f) => `data:image/png;base64,${readFileSync(`${out}${f}.png`).toString('base64')}`;
  const sheet = async (file, width, cols, items) => {
    await p.setViewportSize({ width, height: 800 });
    await p.setContent(`<style>body{margin:0;padding:24px;background:#26262b;color:#fff;font:600 17px system-ui;display:grid;grid-template-columns:repeat(${cols},1fr);gap:24px;align-items:start}img{width:100%;display:block;margin-top:8px}</style>${items.map(([t, f]) => `<div>${t}<img src="${img(f)}"></div>`).join('')}`);
    await p.waitForTimeout(200); await p.screenshot({ path: `${out}${file}.png`, fullPage: true });
  };
  if (R2) await sheet('sheet-two-phone', 1240, 3, [['Two hurt: before you tap Send', 'phone-r2-two-before'], ['Two hurt: after', 'phone-r2-two'], ['One hurt: after', 'phone-r2-one']]);
  else {
  await sheet('sheet-plan-phone', 1640, 4, [['A: a warning over Send', 'phone-plan-a'], ['B: the button says it', 'phone-plan-b'], ['C: before you tap Send', 'phone-plan-c'], ['C: after you tap Send', 'phone-plan-c-asked']]);
  await sheet('sheet-plan-ipad', 1130, 1, [['A: a warning over Send', 'ipad-plan-a'], ['B: the button says it', 'ipad-plan-b'], ['C: after you tap Send', 'ipad-plan-c-asked']]);
  await sheet('sheet-rest-phone', 1240, 3, [['Roster', 'phone-roster'], ['Picking a runner', 'phone-picker'], ['Orders', 'phone-orders']]);
  }
} finally { await b.close(); process.kill(-srv.pid); }
