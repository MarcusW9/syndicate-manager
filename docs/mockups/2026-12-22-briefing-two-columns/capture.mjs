// The briefing without its middle column (2026-12-22, mockup, not decided): Joss's plan rearranged on the live game.
// now = as shipped; a = the risk, the chance of losing someone and the orders beside Send them; b = the same, the risk gauge in the head bar.
// c = a, with What they'll meet grouped by the skill each event is rolled on (round 2: "just an idea of threat or risk based on the skills").
// Run: node docs/mockups/2026-12-22-briefing-two-columns/capture.mjs [r2]  (r2: c only; about 30 s; needs node_modules)
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createNewGame } from '../../../src/core/state.js';

const out = new URL('.', import.meta.url).pathname;
const repo = new URL('../../..', import.meta.url).pathname;
const PORT = 5196;
const CSS = `
.mk .pplan__col--read { display: none; }
@media (min-width: 700px) { .mk .pplan__cols { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); } .mk .pplan__col--meet { grid-column: auto; } .mk .pplan__col--meet .pmeet { grid-template-columns: 1fr; } }
@media (min-width: 1100px) { .mk .pplan__cols { grid-template-columns: minmax(0, 1fr) minmax(0, 1.35fr); } .mk .pplan__col--meet .pmeet { grid-template-columns: 1fr 1fr; } }
.mk-v { display: flex; flex-wrap: wrap; align-items: center; gap: 2px 18px; margin-top: 14px; padding-top: 8px; border-top: 1px solid var(--dsp-hair); }
.mk-v .prisk { font-size: 1rem; }
.mk-v p { margin: 0; font-size: 0.88rem; color: var(--muted); }
.mk-v .is-loss { color: var(--text); } .mk-v .is-loss b { color: #ff5a6e; }
.mk-v__o { flex: 1 1 100%; order: 3; }
.mk-gap { min-height: 44px; margin-left: auto; padding: 0; border: 0; background: none; color: var(--dsp-amber); font: inherit; font-size: 0.88rem; cursor: pointer; }
.mk .pwarn { flex: 1 1 100%; order: 4; margin: 6px 0 0; }
.mk .pplan__go { margin-top: 10px; padding-top: 0; border-top: 0; }
.mk--b .psec__h { display: flex; align-items: center; } .mk--b .psec__h .prisk { margin-left: auto; font-family: var(--display); }
@media (max-width: 699px) { .mk-v p { flex: 1 1 100%; } .mk-v .mk-gap { order: 2; } :is(.mk--a, .mk--c) .mk-v p.mk-v__l { order: 2; } :is(.mk--a, .mk--c) .mk-v .mk-gap { order: 1; } .mk--b .mk-gap { margin-left: 0; } }
.mk--c .pplan__cols { row-gap: 14px; } @media (min-width: 700px) { .mk--c .pplan__cols { grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); } } .mk--c .pplan__col--meet .pmeet { grid-template-columns: 1fr; }
.mk-sk { padding: 8px 2px 8px 0; min-height: 56px; }
.mk-sk > span:first-child { display: grid; gap: 1px; min-width: 0; }
.mk-sk b { font: 700 0.95rem var(--display, inherit); letter-spacing: 0.08em; text-transform: uppercase; }
.mk-sk b i { margin-left: 10px; font: 400 0.85rem inherit; font-family: var(--body, Inter, system-ui, sans-serif); letter-spacing: 0; text-transform: none; font-style: normal; color: var(--text); }
.mk-sk small { font-size: 0.8rem; color: var(--muted); }
.mk-sk__g { display: flex; align-items: center; gap: 10px; } .mk-sk__g u { text-decoration: none; color: var(--muted); font-size: 0.7rem; }
.mk-ev { list-style: none; margin: 0 0 6px; padding: 0 0 0 12px; border-left: 1px solid var(--dsp-hair); } .mk-ev li { border: 0 !important; } .mk-ev .pmeet__row { padding-right: 20px; }
`;
// c: the rows by skill, from the game's own read (the same planRead the screen draws).
const bySkill = async ({ open }) => {
  const [{ state, V }, { planRead }, { effectiveStat }, { statLabel }, { meetBars }] = await Promise.all(['/src/ui/view.js', '/src/core/squad.js', '/src/core/crew.js', '/src/data/stats.js', '/src/ui/meetpop.js'].map((m) => import(m)));
  const job = state.jobs.find((j) => j.id === V.plan.jobId);
  const op = (id) => state.crew.find((o) => o.id === id) ?? null;
  const RANK = ['low', 'moderate', 'high', 'extreme'];
  const { read, cov } = planRead(state, job, { crew: V.plan.crew.map(op), approach: V.plan.approach, overwatch: op(V.plan.overwatch), kit: V.plan.kit, wheels: op(V.plan.wheels), leader: null, chair: null });
  const events = [...(read.weakest ? [{ name: 'Hardest crisis', level: read.level, op: read.weakest.op, stat: read.weakest.stat }] : []),
    ...cov.rows.map((r) => ({ name: r.name, danger: r.danger, level: r.effective, op: r.handler?.op, stat: r.handler?.stat ?? 'none' }))];
  const groups = Object.values(Object.groupBy(events, (e) => e.stat)).map((ev) => ev.sort((a, b) => RANK.indexOf(b.level) - RANK.indexOf(a.level)));
  groups.sort((a, b) => RANK.indexOf(b[0].level) - RANK.indexOf(a[0].level));
  const mark = (e) => (e.danger ? ' <span class="cover__danger">⚠</span>' : '');
  const low = (t) => t.charAt(0).toLowerCase() + t.slice(1);
  const col = document.querySelector('.pplan__col--meet');
  col.querySelector('.plbl').innerHTML = 'What it tests';
  col.querySelector('.pmeet').innerHTML = groups.map((ev, i) => {
    const [top] = ev; const on = open && i === 0;
    return `<li><button class="pmeet__row mk-sk" aria-expanded="${on}"><span><b>${statLabel(top.stat)}<i>${top.op.handle} ${effectiveStat(top.op, top.stat, { approach: V.plan.approach }).value}</i></b>${on ? '' : `<small>${ev.map((e, k) => (k ? low(e.name) : e.name) + mark(e)).join(', ')}</small>`}</span><span class="mk-sk__g">${meetBars(top.level)}<u>${on ? '▴' : '▾'}</u></span></button>
      ${on ? `<ul class="mk-ev">${ev.map((e) => `<li><div class="pmeet__row"><span>${e.name}${mark(e)}</span>${meetBars(e.level)}</div></li>`).join('')}</ul>` : ''}</li>`;
  }).join('');
  return groups.map((g) => `${g[0].stat}: ${g.map((e) => `${e.name} (${e.op?.handle}, ${e.level})`).join(', ')}`);
};
const arrange = ({ look, open }) => {
  const plan = document.querySelector('.pplan');
  const col = plan.querySelectorAll('.pplan__col')[1];
  col.classList.add('pplan__col--read');
  plan.classList.add('mk', `mk--${look}`);
  const risk = col.querySelector('.prisk').cloneNode(true);
  // Good news ("Static can jam radio calls.") sits in the same list today; only the gaps are counted.
  const gaps = [...col.querySelectorAll('.pwarn li')].map((li) => li.textContent).filter((t) => t.startsWith('No '));
  const pct = /(\d+%)/.exec(col.querySelector('.ploss')?.textContent ?? '')?.[1];
  const v = document.createElement('div');
  v.className = 'mk-v';
  v.innerHTML = `${pct ? `<p class="mk-v__l is-loss"><b>${pct} chance</b> someone is killed or left behind.</p>` : '<p class="mk-v__l">No one is forecast to be killed or left behind.</p>'}
    ${gaps.length ? `<button class="mk-gap" aria-expanded="${open}">${gaps.length} ${gaps.length > 1 ? 'gaps' : 'gap'} in the team ${open ? '▴' : '▾'}</button>` : ''}
    <p class="mk-v__o">They follow Steady orders and call you when it's risky.</p>
    ${open ? `<ul class="pwarn">${gaps.map((g) => `<li>${g}</li>`).join('')}</ul>` : ''}`;
  if (look !== 'b') v.prepend(risk); else plan.querySelector('.psec__h').append(risk);
  plan.querySelector('.pplan__go').before(v);
};

const srv = spawn(`${repo}node_modules/.bin/vite`, ['--port', String(PORT), '--strictPort'], { cwd: repo, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 3000));
const b = await chromium.launch();
const game = createNewGame({ seed: 7 });
const VIEWS = { ipad: { width: 1180, height: 820 }, phone: { width: 390, height: 844 }, landscape: { width: 844, height: 390 } };
const R2 = process.argv[2] === 'r2';
const LOOKS = R2 ? [['c'], ['c-open', 'c', true]] : [['now'], ['a'], ['a-open', 'a', true], ['b', 'b']];
try {
  await Promise.all(Object.entries(VIEWS).map(async ([view, viewport]) => {
    const p = await (await b.newContext({ viewport, deviceScaleFactor: 2 })).newPage();
    p.on('pageerror', (e) => console.log('page error', view, e.message));
    await p.goto(`http://localhost:${PORT}/`);
    await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, game);
    for (const [job, name] of [[1, 'safe'], [0, 'loss']]) {
      for (const [tag, look = tag, open = false] of LOOKS) {
        if (view === 'landscape' && ((tag !== 'a' && tag !== 'c') || job)) continue;
        await p.reload();
        await p.locator('[data-action="nav"][data-id="jobs"]').filter({ visible: true }).first().click();
        await p.locator('[data-action="open-job"]').filter({ visible: true }).nth(job).click();
        await p.locator('.pmeet__row').first().waitFor({ timeout: 15000 });
        await p.waitForTimeout(500);
        await p.addStyleTag({ content: CSS });
        if (look !== 'now') await p.evaluate(arrange, { look, open: look === 'c' ? false : open });
        if (look === 'c') console.log(view, name, await p.evaluate(bySkill, { open }));
        await p.mouse.move(0, 0);
        const m = await p.evaluate(() => { const pl = document.querySelector('.pplan'); return { panel: Math.round(pl.getBoundingClientRect().height), sendBottom: Math.round(pl.querySelector('.pplan__go').getBoundingClientRect().bottom + scrollY), sideways: document.documentElement.scrollWidth > innerWidth }; });
        console.log(view, name, tag, JSON.stringify(m));
        await p.locator('.pplan').screenshot({ path: `${out}${view}-${name}-${tag}.png`, style: '.tabbar, .topbar, nav { visibility: hidden !important; }' });
        if (view === 'ipad' && name === 'safe' && (tag === 'now' || tag === 'a' || tag === 'c')) await p.screenshot({ path: `${out}ipad-screen-${tag}.png` });
      }
    }
  }));
  // The sheets the owner looks at: iPad stacked, phone side by side.
  const p = await b.newPage({ viewport: { width: 1180, height: 800 }, deviceScaleFactor: 1.5 });
  const img = (f) => `data:image/png;base64,${readFileSync(`${out}${f}.png`).toString('base64')}`;
  const sheet = async (file, width, cols, items) => {
    await p.setViewportSize({ width, height: 800 });
    await p.setContent(`<style>body{margin:0;padding:24px;background:#26262b;color:#fff;font:600 17px system-ui;display:grid;grid-template-columns:repeat(${cols},1fr);gap:24px;align-items:start}img{width:100%;display:block;margin-top:8px}</style>${items.map(([t, f]) => `<div>${t}<img src="${img(f)}"></div>`).join('')}`);
    await p.waitForTimeout(200);
    await p.screenshot({ path: `${out}${file}.png`, fullPage: true });
  };
  if (R2) {
    await sheet('sheet-skills-ipad', 1130, 1, [['Now', 'ipad-safe-now'], ['New: grouped by skill', 'ipad-safe-c'], ['When someone could die', 'ipad-loss-c'], ['The same job, Stealth tapped open', 'ipad-loss-c-open']]);
    await sheet('sheet-skills-phone', 1640, 4, [['Now', 'phone-safe-now'], ['New: grouped by skill', 'phone-safe-c'], ['When someone could die', 'phone-loss-c'], ['The same job, Stealth tapped open', 'phone-loss-c-open']]);
  } else {
  await sheet('sheet-ipad', 1130, 1, [['Now', 'ipad-safe-now'], ['A: risk beside Send them', 'ipad-safe-a'], ['A, gaps tapped open', 'ipad-safe-a-open'], ['A, when someone could die', 'ipad-loss-a'], ['B: risk in the head bar', 'ipad-safe-b']]);
  await sheet('sheet-phone', 1640, 4, [['Now', 'phone-safe-now'], ['A: risk beside Send them', 'phone-safe-a'], ['A, when someone could die', 'phone-loss-a'], ['B: risk in the head bar', 'phone-safe-b']]);
  }
} finally { await b.close(); process.kill(-srv.pid); }
