// Mockup (2026-12-22): Today's red panel in priority order, drawn by changing the real game's page (nothing in src/ changes).
//   now = the game as it is; a = the new order with the red raid title kept; b = the same with the raid quiet until the day before;
//   planned = A once a raid plan is set. At 1440x900 and 390 wide (drawn 1340 tall, so the whole panel shows above the dock).
//   node docs/mockups/2026-12-22-today-priority/build.mjs
import { createNewGame } from '../../../src/core/state.js';
import { addOffer } from '../../../src/core/jobs.js';
import { advanceDay, isBlocked } from '../../../src/core/time.js';
import { sendOff } from '../../../src/core/autorun.js';
import { availability } from '../../../src/core/crew.js';
import { followHome, setRaidPlan } from '../../../src/core/raids.js';
import { makeItem } from '../../../src/core/gear.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';

const here = new URL('.', import.meta.url).pathname;
const root = new URL('../../../', import.meta.url).pathname;
mkdirSync(`${here}shots`, { recursive: true });

// --- The day in the owner's screenshot: a fight call, a raid in two days, loot, two reports -----------------------------------
let s = createNewGame({ seed: 11, startCrew: 'fresh' });
const extra = structuredClone(createNewGame({ seed: 29, startCrew: 'fresh' }).crew).map((o, i) => ({ ...o, id: `x${i}` })).filter((o) => !s.crew.some((c) => c.handle === o.handle));
for (let d = 0; d < 14; d++) {
  const free = s.crew.filter((o) => availability(s, o).ok);
  if (s.jobs.length && free.length >= 2) s = sendOff(s, s.jobs[0].id, free.slice(0, 2).map((o) => o.id), 'stealth', 'steady', { callIn: 'never' });
  if (d === 13) break;
  s = advanceDay(s);
  if (isBlocked(s)) break;
}
s = structuredClone(s);
s.crew.push(...extra);
addOffer(s, 'paid_at_the_gate', { rng: () => 0.5 });
const job = s.jobs.find((j) => j.templateId === 'paid_at_the_gate');
const four = s.crew.filter((o) => availability(s, o).ok).slice(-4);
s = sendOff(s, job.id, four.map((o) => o.id), 'stealth', 'steady', { callIn: 'every' });
for (let i = 0; i < 8 && !s.inbox.some((m) => m.kind === 'callin' && !m.resolved); i++) s = advanceDay(s);
s = structuredClone(s);
const call = s.inbox.find((m) => m.kind === 'callin' && !m.resolved);
if (!call) throw new Error('no call');
const [a, b, c, d] = four.map((o) => o.handle);
Object.assign(call, { subject: "It's a fight: Paid at the Gate", blocking: false, payload: { ...call.payload, fight: true },
  body: `${a}, ${b}, ${c} and ${d} are about to fight 3 enemies. Watch it and give the orders yourself, or let them fight it on their orders. If you carry on without answering, they fight it anyway.` });
s.inbox = s.inbox.filter((m) => m === call || (m.kind !== 'callin' && !m.blocking));
s.inbox.forEach((m) => { if (m.type === 'report') m.read = true; });
const reports = s.inbox.filter((m) => m.type === 'report' && m.back?.away).slice(0, 2);
[['eyes_on_the_seal', 1500], ['mooring_watch', 4000]].forEach(([templateId, pay], i) => Object.assign(reports[i], { read: false, day: s.day, back: { ...reports[i].back, templateId, pay } }));
for (const [t, tier] of [['vest', 'verified'], ['medkit', 'standard'], ['picks', 'standard']]) { const it = makeItem(s, t, tier); it.unseen = true; it.uid ??= `mock-${t}`; s.stash = [...(s.stash ?? []), it]; }
s.raids = []; s.raidCallSeen = true; s.cashToday = [];
followHome(s, 'oldTown', undefined, 'bad');
s.raids.forEach((r) => { r.day = s.day + 2; });
s.inbox = s.inbox.filter((m) => m.kind !== 'raid-warning');
if (!s.inbox.some((m) => m.subject === 'A clean job' && m.day === s.day)) s.inbox.splice(1, 0, { id: 'mock-clean', type: 'rumour', day: s.day, subject: 'A clean job', body: 'People are talking about the Eyes on the Seal run.', read: false });
const planned = setRaidPlan(s, s.raids[0].id, 'hold');

// --- The proposed screen ---------------------------------------------------------------------------------------------------
const CSS = `
.dispatch .dsp-urgent__bg::after { background: linear-gradient(90deg, #0a0c0ff2 0%, #0a0c0fd9 62%, #0a0c0f59 100%) !important; }
.dsp-urgent--art .dsp-urgent__line { color: #cfc8cc; font-size: .92rem; }
.dsp-urgent__crew { position: relative; }
.mk-more { align-self: center; padding: 0 2px; font: 700 .85rem Rajdhani, sans-serif; color: #cfc8cc; line-height: 1; }
.dispatch .mk-raid { margin: 0 0 8px; }
.mk-raid strong { font-size: 1rem; }
.mk-raid.is-quiet, .mk-raid.is-set { --light: #6b6470; }
.mk-raid.is-quiet { --light: var(--dsp-red); }
.mk-raid.is-quiet strong, .mk-raid.is-set strong { color: var(--text); }
.mk-raid.is-quiet .outnow__light, .mk-raid.is-set .outnow__light { box-shadow: none; animation: none; border-radius: 0; flex-basis: 8px; height: 8px; }
.mk-loot { border-top: 1px solid var(--dsp-hair); min-height: 48px; }
.mk-loot .gearrow__art, .mk-loot .gearrow__icon { width: 44px; height: 26px; overflow: hidden; flex: none; }
.mk-loot .gearrow__art svg { width: 100%; height: 100%; }
.mk-loot .dsp-row__title { font-weight: 400; font-size: .92rem; }
.mk-loot .dsp-row__title b { font-weight: 600; color: var(--muted); }
@media (max-width: 560px) { /* the faces get their own line, so the words have the card's full width */
  .dispatch .dsp-urgent--art { grid-template-columns: 1fr; row-gap: 8px; }
  .dsp-urgent--art .dsp-urgent__crew { order: 1; } .dsp-urgent--art .dsp-urgent__go { order: 2; padding-top: 2px; }
  .dispatch .dsp-urgent__bg::after { background: linear-gradient(180deg, #0a0c0fd9, #0a0c0fb3) !important; }
}
.mk-reports { margin: 16px 0 0; padding: 0 14px; }
`;
const patch = (mode) => {
  const q = (x, el = document) => el.querySelector(x);
  const card = q('.dsp-needs .dsp-frame__card');
  const urgent = q('.dsp-urgent', card); const raid = q('.threatline', card); const gear = q('.newgear', card); const head = q('.dsp-needs__head', card);
  // 1. The fight first, its text shorter, everyone counted.
  head.after(urgent);
  const line = q('.dsp-urgent__line', urgent);
  line.textContent = line.textContent.replace(' are about to fight ', ' against ').replace(/\. Watch it.*$/, '. If you carry on, they fight it on their own orders.');
  q('.dsp-urgent__crew', urgent).insertAdjacentHTML('beforeend', '<span class="mk-more">+1</span>');
  // 2. The raid under it: a decision while there is no plan, a quiet row once there is one.
  urgent.after(raid);
  raid.classList.add('mk-raid');
  const sub = q('.threatline__sub', raid); const go = q('.outnow__go', raid);
  if (mode === 'planned') { raid.classList.add('is-set'); sub.textContent = sub.textContent.replace('plan: hold the hall', 'plan: hold the hall'); go.textContent = 'Change ›'; }
  else { if (mode === 'b') raid.classList.add('is-quiet'); sub.textContent = sub.textContent.replace('no plan: whoever', 'no plan yet: whoever'); go.textContent = 'Set a plan ›'; }
  const joss = q('.dsp-needs__joss > span:last-child', card);
  joss.innerHTML = joss.innerHTML.replace(/(One thing wants|Two things want) you\./, mode === 'planned' ? 'One thing wants you.' : 'Two things want you.');
  if (mode !== 'planned') { // an unplanned raid counts, so the button and the caption say so too
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) if (/Review decisions/i.test(w.currentNode.data) || /^\s*\(1\)/.test(w.currentNode.data)) w.currentNode.data = w.currentNode.data.replace('(1)', '(2)');
    const cap = q('#dispatch-caption'); if (cap) cap.textContent = cap.textContent.replace(/first\.$/, 'first, then the raid.');
  }
  // 3. Loot as one row.
  const text = q('.newgear__text', gear).childNodes; const name = [...text].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').replace(/\.\s*$/, '').trim();
  const best = q('.newgear__sub', gear).textContent.match(/best for ([^,]+)/)?.[1];
  const art = q('.gearrow__art, .gearrow__icon', gear)?.outerHTML ?? '';
  raid.insertAdjacentHTML('afterend', `<button class="dsp-row mk-loot">${art}<span class="dsp-row__text"><span class="dsp-row__title"><b>New loot:</b> ${name}</span>${best ? `<span class="dsp-row__sub">Best for ${best}</span>` : ''}</span><span class="dsp-row__go" aria-hidden="true">›</span></button>`);
  gear.remove();
  // 4. Reports under the frame.
  const h = [...card.querySelectorAll('.dsp-h')].find((x) => x.textContent.startsWith('Reports'));
  const box = document.createElement('section'); box.className = 'mk-reports'; const rows = h.nextElementSibling; box.append(h, rows);
  q('.dsp-needs').after(box);
  // 5. One job, one place: no "Where they went" slide while its reports are on screen, and no "A clean job" rumour beside it.
  const titles = [...document.querySelectorAll('.dfeed__title')]; const i = titles.findIndex((t) => t.textContent.startsWith('Where they went'));
  if (i >= 0) { titles[i].remove(); document.querySelectorAll('.dfeed__slide')[i].remove(); document.querySelectorAll('.dfeed__dot')[i].remove(); }
  [...document.querySelectorAll('.dsp-row--news')].filter((r) => r.textContent.includes('A clean job')).forEach((r) => r.closest('li').remove());
};

const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5196', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 4000));
const br = await chromium.launch();
try {
  const draw = async (tag, vp, mode) => {
    const p = await br.newPage({ viewport: vp, deviceScaleFactor: 2 });
    p.setDefaultTimeout(20000);
    p.on('pageerror', (e) => console.log('page error', e.message.slice(0, 300)));
    await p.goto('http://localhost:5196/');
    await p.emulateMedia({ reducedMotion: 'reduce' });
    await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, mode === 'planned' ? planned : s);
    await p.reload(); await p.waitForTimeout(800);
    if (mode === 'now') { // the feed's slide in the owner's screenshot
      const i = await p.locator('.dfeed__title').evaluateAll((els) => els.findIndex((t) => t.textContent.startsWith('Where they went')));
      if (i >= 0) await p.locator('.dfeed__dot').nth(i).click();
    } else { await p.addStyleTag({ content: CSS }); 
      // The game may redraw itself just after loading, which wipes the mockup: put it back until it holds.
      for (let k = 0; k < 6; k++) { if (!(await p.locator('.mk-loot').count())) await p.evaluate(patch, mode); await p.waitForTimeout(200); } }
    await p.waitForTimeout(250);
    await p.screenshot({ path: `${here}shots/${tag}-${mode}.png` });
    const box = await p.locator('.dsp-urgent').boundingBox(); if (mode !== 'now' && !(await p.locator('.mk-loot').count())) throw new Error(`${tag} ${mode}: the page redrew over the mockup, run again`); const wide = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    console.log(tag, mode, 'fight card top', Math.round(box.y), 'height', Math.round(box.height), 'overflow', wide);
    await p.close();
  };
  await draw('desktop', { width: 1440, height: 900 }, 'now'); // the first load warms vite; the rest go two at a time
  const rest = [...['a', 'b', 'planned'].map((m) => ['desktop', { width: 1440, height: 900 }, m]), ...['now', 'a', 'b', 'planned'].map((m) => ['phone', { width: 390, height: 1340 }, m])];
  await Promise.all([0, 1].map(async (k) => { for (let i = k; i < rest.length; i += 2) await draw(...rest[i]); })); // two at a time
  const cell = (src, cap, st) => `<figure><figcaption>${cap}</figcaption><div style="${st}"><img src="data:image/png;base64,${readFileSync(`${here}shots/${src}.png`).toString('base64')}"></div></figure>`;
  const CAPS = [['now', 'Now'], ['a', 'A · New order, raid stays red'], ['b', 'B · New order, raid quiet until the day before'], ['planned', 'Either one, once a raid plan is set']];
  for (const [tag, w, h, img] of [['desktop', 660, 740, 'width:1440px;margin:-160px 0 0 -205px'], ['phone', 390, 1340, 'width:390px']]) {
    const p = await br.newPage({ viewport: { width: (w + 24) * (tag === 'phone' ? 4 : 2) + 24, height: 600 }, deviceScaleFactor: 2 });
    await p.setContent(`<style>body{margin:0;padding:24px;background:#050608;color:#e8e4e6;font:600 18px system-ui;display:grid;grid-template-columns:repeat(${tag === 'phone' ? 4 : 2},${w}px);gap:24px}figure{margin:0}figcaption{margin:0 0 10px}div{height:${h}px;overflow:hidden}img{display:block;${img}}</style>${CAPS.map(([m, c]) => cell(`${tag}-${m}`, c, '')).join('')}`);
    await p.screenshot({ path: `${here}sheet-${tag}.png`, fullPage: true });
  }
} finally { await br.close(); process.kill(-srv.pid); }
