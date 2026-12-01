// Mockup (2026-12-01): Jobs › Board brought into Today's dispatcher look (owner: "the today screen has what I consider now
// the optimal UI ... mockup the other screens to bring them in line, one by one"). Loads the real game on a day-15 save
// (seed 11), opens Jobs, and swaps the Board for mockup markup built in the page from the game's own modules (faces, Joss's
// read, pay, street talk, district art). Nothing here is in the game.
//   A  as it is now
//   B  the departure board: one instrument panel, a row per job (job and client, crew, skills, risk, status, pay)
//   C  instrument cards: each job a near-black card with a channel label, a risk gauge and its status
// Both B and C share the page head (sub-tabs drawn like Today's week row) and the side column (street talk as a feed panel,
// runners as rows, the climb). Each at 1440x900, a busy board (four more jobs added to the save), and on a phone.
// Run: node docs/mockups/2026-12-01-jobs-board/capture.mjs
import { createNewGame } from '../../../src/core/state.js';
import { advanceDay, isBlocked } from '../../../src/core/time.js';
import { sendOff } from '../../../src/core/autorun.js';
import { availability } from '../../../src/core/crew.js';
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';

const out = new URL('.', import.meta.url).pathname;
let state = createNewGame({ seed: 11, startCrew: 'fresh' });
for (let d = 0; d < 14; d++) {
  const free = state.crew.filter((o) => availability(state, o).ok);
  if (d < 10 && state.jobs.length && free.length >= 2) state = sendOff(state, state.jobs[0].id, free.slice(0, 2).map((o) => o.id), 'stealth', 'steady', { callIn: 'never' });
  if (isBlocked(state)) break; state = advanceDay(state); if (isBlocked(state)) break;
}
// A busy board: four more jobs, cloned from one on the board with other templates and end days.
const busy = structuredClone(state);
const base = busy.jobs[0];
[['clinic', 0, 1], ['container409', 1, 3], ['chrome', 0, 4], ['cold_chain', 0, 0]].forEach(([templateId, isNew, left], i) => {
  busy.jobs.push({ ...structuredClone(base), id: `mk-${i}`, templateId, clientId: null, hinted: false, offeredDay: isNew ? busy.day : busy.day - 2, expiresDay: busy.day + left });
});

const CSS = `
.main--wide:has(.mk-jobs) { max-width: 1440px; }
.mk-jobs { display: grid; gap: 14px; }
/* The head: sub-tabs drawn like Today's week row (cells between hairlines, the open one a teal bar and teal words), the crew line on the right. */
.mk-head { display: flex; align-items: flex-end; gap: 18px; flex-wrap: wrap; }
.mk-tabs { display: flex; border-top: 1px solid var(--dsp-hair); border-bottom: 1px solid var(--dsp-hair); }
.mk-tabs button { position: relative; min-height: 48px; min-width: 112px; padding: 0 16px; background: none; border: 0; border-right: 1px solid var(--dsp-hair);
  color: var(--muted); font: 600 0.9rem var(--display); letter-spacing: 0.14em; text-transform: uppercase; cursor: pointer; }
.mk-tabs button:first-child { border-left: 1px solid var(--dsp-hair); }
.mk-tabs button.on { color: var(--dsp-teal); background: rgba(111, 184, 176, 0.06); }
.mk-tabs button.on::before { content: ''; position: absolute; left: 0; right: 0; top: -1px; height: 3px; background: var(--dsp-teal); }
.mk-tabs small { margin-left: 6px; font: 600 0.72rem var(--display); color: var(--dsp-faint); letter-spacing: 0.04em; }
.mk-tabs .on small { color: var(--dsp-teal); opacity: 0.8; }
.mk-status { margin: 0 0 0 auto; color: var(--muted); font-size: 0.95rem; padding-bottom: 12px; }
.mk-status b { color: var(--text); font-weight: 600; }
.mk-cols { display: grid; grid-template-columns: minmax(0, 1.55fr) minmax(0, 1fr); gap: 20px; align-items: start; }
.mk-side { display: grid; gap: 14px; position: sticky; top: 12px; }
/* The instrument panel: the feed's ground and edge, cut at two opposite corners, each cut drawn back as a hairline. */
.mk-panel { position: relative; background: linear-gradient(180deg, #1c1b20, #141317); border: 1px solid var(--dsp-panel);
  clip-path: polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 12px 100%, 0 calc(100% - 12px)); }
.mk-panel::after { content: ''; position: absolute; inset: -1px; z-index: 3; pointer-events: none; background:
  linear-gradient(225deg, transparent 7.9px, var(--dsp-panel) 7.9px 9.3px, transparent 9.3px) top right / 14px 14px no-repeat,
  linear-gradient(45deg, transparent 7.9px, var(--dsp-panel) 7.9px 9.3px, transparent 9.3px) bottom left / 14px 14px no-repeat; }
.mk-panel::before { content: ''; position: absolute; left: 14px; right: 14px; bottom: 0; height: 4px; z-index: 2; pointer-events: none;
  background: repeating-linear-gradient(90deg, rgba(111, 184, 176, 0.4) 0 1px, transparent 1px 8px); }
.mk-ph { display: flex; align-items: center; gap: 12px; min-height: 44px; padding: 0 16px; background: #0f0e12; border-bottom: 1px solid var(--dsp-hair); }
.mk-ph__t { margin: 0; font: 600 0.72rem ui-monospace, 'SF Mono', Menlo, Consolas, monospace; letter-spacing: 0.12em; text-transform: uppercase; color: var(--dsp-teal); }
.mk-ph__t i { font-style: normal; color: #6a6470; }
.mk-ph__r { margin-left: auto; display: flex; align-items: center; gap: 10px; font-size: 0.8rem; color: var(--muted); }
.mk-foot { display: flex; align-items: center; min-height: 44px; padding: 0 16px 4px; border-top: 1px dashed var(--dsp-hair);
  font: 600 0.75rem ui-monospace, 'SF Mono', Menlo, Consolas, monospace; letter-spacing: 0.12em; text-transform: uppercase; color: var(--dsp-teal); }
.mk-foot span { color: var(--dsp-faint); letter-spacing: 0.04em; text-transform: none; font-family: inherit; margin-left: auto; }
/* Tags, gauges, skills */
.mk-tag { font: 600 0.66rem var(--display); letter-spacing: 0.14em; text-transform: uppercase; padding: 1px 6px; border: 1px solid currentColor; white-space: nowrap; }
.mk-tag--new { color: var(--dsp-teal); } .mk-tag--warn { color: var(--dsp-amber); } .mk-tag--dim { color: #6d7787; } .mk-tag--bad { color: #e8766b; } .mk-tag--info { color: #8fa6c8; }
.mk-risk { display: inline-flex; align-items: center; gap: 8px; font: 600 0.74rem var(--display); letter-spacing: 0.12em; text-transform: uppercase; color: var(--rc); white-space: nowrap; }
.mk-gauge { display: inline-flex; gap: 1px; } .mk-gauge i { width: 5px; height: 12px; background: #2c2a30; } .mk-gauge i.on { background: var(--rc); }
.mk-r-low { --rc: #86c9a2; } .mk-r-moderate { --rc: #d9b84a; } .mk-r-high { --rc: #e08a4f; } .mk-r-extreme { --rc: #e8766b; }
.mk-skills { display: inline-flex; flex-wrap: wrap; gap: 2px 10px; font-size: 0.78rem; color: var(--muted); }
.mk-skills .keyglyph { display: inline-flex; align-items: center; gap: 4px; } .mk-skills svg { width: 14px; height: 14px; }
.mk-pay { font: 700 1.05rem var(--display); font-variant-numeric: tabular-nums; letter-spacing: 0.06em; color: #e2b257; text-align: right; white-space: nowrap; }
.mk-crew { display: inline-flex; align-items: center; gap: 12px; font-size: 0.8rem; color: var(--muted); white-space: nowrap; }
.mk-crew .dsp-faces .face { box-shadow: 0 0 0 1px #17161a; }
/* B: the departure board */
.mk-board { position: relative; }
.mk-board__head, .mk-board__row { display: grid; grid-template-columns: minmax(0, 1fr) 84px 96px 92px 84px; align-items: center; gap: 14px; }
.mk-board__head { padding: 10px 16px 8px; font: 600 0.64rem var(--display); letter-spacing: 0.18em; text-transform: uppercase; color: #5f7a77; border-bottom: 1px solid #222a2e; }
.mk-board__head span:last-child { text-align: right; }
.mk-board ul { list-style: none; margin: 0; padding: 0; }
.mk-board__row { width: 100%; min-height: 72px; padding: 10px 16px; border: 0; border-bottom: 1px dashed #24282d; background: none; color: var(--text); font: inherit; text-align: left; cursor: pointer; }
.mk-board li:last-child .mk-board__row { border-bottom: 0; }
.mk-board__row:hover { background: rgba(111, 184, 176, 0.06); }
.mk-board__row.is-open { background: rgba(111, 184, 176, 0.12); box-shadow: inset 3px 0 0 var(--dsp-teal); }
.mk-board__row.is-short { opacity: 0.62; }
.mk-name { display: block; font: 700 1rem var(--display); letter-spacing: 0.08em; text-transform: uppercase; color: #d9e6e4; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.mk-sub { display: flex; flex-wrap: wrap; align-items: center; gap: 3px 8px; margin-top: 2px; font-size: 0.8rem; color: var(--muted); }
.mk-sub .mk-tag { font-size: 0.6rem; padding: 0 5px; }
.mk-jobcell { min-width: 0; } .mk-sub + .mk-sub { margin-top: 5px; gap: 4px 14px; }
.mk-tag { max-width: 100%; overflow: hidden; text-overflow: ellipsis; }
.mk-joss { margin: 0; padding: 10px 16px 12px; border-top: 1px solid var(--dsp-hair); font-size: 0.85rem; color: var(--muted); }
.mk-joss b { color: var(--dsp-teal); font-weight: 400; }
/* C: instrument cards */
.mk-cards { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; padding: 14px 14px 18px; list-style: none; margin: 0; }
.mk-card { position: relative; display: grid; gap: 10px; width: 100%; padding: 12px 14px 12px; text-align: left; color: var(--text); font: inherit; cursor: pointer;
  background: radial-gradient(circle at 1px 1px, rgba(255, 255, 255, 0.035) 1px, transparent 1.2px) 0 0 / 12px 12px, linear-gradient(180deg, #1e1c21, #151418);
  border: 1px solid #2c2a30; clip-path: polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 0 100%); }
.mk-card::before { content: ''; position: absolute; left: 12px; right: 26px; top: 0; height: 4px; background: repeating-linear-gradient(90deg, rgba(111, 184, 176, 0.35) 0 1px, transparent 1px 8px); }
.mk-card::after { content: ''; position: absolute; inset: -1px; pointer-events: none; background: linear-gradient(225deg, transparent 6.4px, #2c2a30 6.4px 7.8px, transparent 7.8px) top right / 12px 12px no-repeat; }
.mk-card.is-short { opacity: 0.62; }
.mk-card { grid-template-columns: minmax(0, 1fr); } .mk-card > * { min-width: 0; } .mk-cards > li { min-width: 0; }
.mk-card.is-open { border-color: color-mix(in srgb, var(--dsp-teal) 60%, #2c2a30); box-shadow: inset 3px 0 0 var(--dsp-teal); }
.mk-card__ch { margin: 0; font: 600 0.6rem ui-monospace, 'SF Mono', Menlo, Consolas, monospace; letter-spacing: 0.12em; text-transform: uppercase; color: #6a6470; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.mk-card__ch b { color: color-mix(in srgb, var(--dsp-teal) 80%, #fff); font-weight: 600; }
.mk-card__top { display: flex; align-items: baseline; gap: 10px; } .mk-card__top .mk-name { flex: 1; font-size: 1.15rem; }
.mk-card__mid { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 16px; }
.mk-card__bot { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; padding-top: 9px; border-top: 1px solid #2a282e; }
.mk-card__bot .mk-tag:first-of-type { margin-left: auto; }
/* The side column */
.mk-side .dfeed__art { height: 150px; overflow: hidden; } .mk-side .dfeed__art > * { width: 100%; height: 100%; object-fit: cover; }
.mk-side .dfeed__word { padding: 12px 16px 4px; font-size: 1.15rem; }
.mk-side .mk-talk { margin: 0; padding: 0 16px 12px; font-size: 0.86rem; color: var(--muted); }
.mk-side .dfeed__open { cursor: pointer; }
.mk-side .dsp-h { margin-top: 4px; }
.mk-runners .dsp-row { min-height: 50px; cursor: pointer; }
.mk-runners .dsp-row__stamp.is-free { color: var(--dsp-teal); }
.mk-climb { display: flex; align-items: center; gap: 12px; padding: 12px 2px 4px; border-top: 1px solid var(--dsp-hair); }
.mk-climb__l { font: 600 0.78rem var(--display); letter-spacing: 0.14em; text-transform: uppercase; color: var(--muted); }
.mk-climb .mk-gauge i { width: 7px; } .mk-climb .mk-gauge i.on { background: var(--dsp-teal); }
.mk-climb b { font: 700 1rem var(--display); }
.mk-climb span:last-child { margin-left: auto; font-size: 0.8rem; color: var(--dsp-faint); }
/* Phone */
@media (max-width: 699px) {
  .mk-head { gap: 6px; } .mk-status { margin: 0; padding: 0; order: -1; font-size: 0.88rem; }
  .mk-tabs { width: 100%; overflow-x: auto; } .mk-tabs button { min-width: 0; flex: 1 0 auto; padding: 0 12px; font-size: 0.8rem; letter-spacing: 0.1em; }
  .mk-tabs small { display: none; }
  .mk-cols { grid-template-columns: minmax(0, 1fr); } .mk-side { position: static; }
  .mk-board__head { display: none; }
  .mk-board__row { grid-template-columns: minmax(0, 1fr) auto; grid-template-areas: 'job pay' 'meta meta'; gap: 6px 10px; padding: 10px 14px; }
  .mk-board__row > :nth-child(1) { grid-area: job; } .mk-board__row > .mk-pay { grid-area: pay; align-self: start; }
  .mk-board__row > .mk-meta { grid-area: meta; display: flex; flex-wrap: wrap; align-items: center; gap: 6px 14px; }
  .mk-board__row > .mk-crew, .mk-board__row > .mk-risk, .mk-board__row > .mk-st { display: none; }
  .mk-cards { grid-template-columns: minmax(0, 1fr); padding: 10px; }
  .mk-ph__r .dsp-faces { display: none; }
  .mk-side .dfeed__art { height: 110px; }
  .mk-foot span { display: none; }
}
@media (min-width: 700px) { .mk-board__row > .mk-meta { display: none; } }
`;

// Built in the page from the game's own modules (Vite serves the same instances the app runs on).
async function build(variant) {
  const [VW, UJ, CJ, SH, IC, MO, CR, RU, DA, WK] = await Promise.all(['/src/ui/view.js', '/src/ui/jobs.js', '/src/core/jobs.js', '/src/ui/shared.js', '/src/ui/icons.js',
    '/src/core/money.js', '/src/core/crew.js', '/src/core/rumours.js', '/src/ui/districtArt.js', '/src/core/week.js'].map((u) => import(u)));
  const st = VW.state; const { esc, face, cityName } = SH;
  const people = st.crew.filter((o) => !o.freelance).map((op) => ({ op, a: CR.availability(st, op) })).sort((x, y) => Number(y.a.ok) - Number(x.a.ok));
  const freeOps = people.filter((x) => x.a.ok).map((x) => x.op);
  const faces = (ops) => (ops.length ? `<span class="dsp-faces">${ops.slice(0, 4).map((op) => face(op, 'sm')).join('')}</span>` : '');
  const LV = { low: 1, moderate: 2, high: 3, extreme: 4 };
  const risk = (lvl) => `<span class="mk-risk mk-r-${lvl}"><span class="mk-gauge">${[1, 2, 3, 4].map((i) => `<i class="${i <= LV[lvl] ? 'on' : ''}"></i>`).join('')}</span>${esc(SH.riskWord(lvl))}</span>`;
  const jobs = [...st.jobs].sort((a, b) => a.expiresDay - b.expiresDay);
  const rows = jobs.map((j, idx) => {
    const v = CJ.jobView(st, j); const t = v.tpl; const r = UJ.boardRead(j);
    const size = r.size || t.crewSize; const short = r.short || (freeOps.length < size);
    const st8 = j.expiresDay <= st.day ? ['Last day', 'warn'] : j.expiresDay === st.day + 1 ? ['Ends tmrw', 'warn'] : short ? [`Wants ${size}`, 'dim'] : j.offeredDay === st.day ? ['New', 'new'] : [`${j.expiresDay - st.day} days`, 'dim'];
    const flags = [];
    if (v.hinted) flags.push(['bad', 'Intel unreliable']);
    if (v.rumour) flags.push([v.threatDelta > 0 ? 'warn' : 'info', `Street talk: ${v.rumour.tag}`]);
    if (v.days > 1) flags.push(['info', `${v.days}-day job`]);
    const skills = `<span class="mk-skills">${t.keyStats.map((k) => `<span class="keyglyph">${IC.statGlyph(k)}<span>${esc(SH.statName(k).toLowerCase())}</span></span>`).join('')}</span>`;
    return { j, v, t, r, size, short, st8, flags, skills, open: idx === 1, client: v.client?.name ?? 'Walk-in', where: cityName(t.district), standard: WK.crewStandard(v.threat).label };
  });
  const body = variant === 'B' ? `
      <div class="mk-board">
        <div class="mk-board__head"><span>Job</span><span>Crew</span><span>Risk</span><span>Status</span><span>Pay</span></div>
        <ul>${rows.map((x) => `<li><button class="mk-board__row ${x.short ? 'is-short' : ''} ${x.open ? 'is-open' : ''}">
          <span class="mk-jobcell"><span class="mk-name">${esc(x.t.name)}</span><span class="mk-sub">${esc(x.client)} · ${esc(x.where)} · ${esc(x.standard)}</span><span class="mk-sub">${x.skills}${x.flags.map(([c, w]) => `<span class="mk-tag mk-tag--${c}">${esc(w)}</span>`).join('')}</span></span>
          <span class="mk-crew">${faces(x.r.crew)}<span>${x.size}</span></span>
          ${risk(x.r.level)}
          <span class="mk-st"><span class="mk-tag mk-tag--${x.st8[1]}">${esc(x.st8[0])}</span></span>
          <span class="mk-pay">${MO.money(x.v.pay)}</span>
          <span class="mk-meta"><span class="mk-crew">${faces(x.r.crew)}<span>${x.size}</span></span>${risk(x.r.level)}<span class="mk-tag mk-tag--${x.st8[1]}">${esc(x.st8[0])}</span></span>
        </button></li>`).join('')}</ul>
      </div>` : `
      <ul class="mk-cards">${rows.map((x, i) => `<li><button class="mk-card ${x.short ? 'is-short' : ''} ${x.open ? 'is-open' : ''}">
        <p class="mk-card__ch">JOB.${String(i + 1).padStart(2, '0')} // <b>${esc(x.where)}</b> // ${esc(x.client)}</p>
        <span class="mk-card__top"><span class="mk-name">${esc(x.t.name)}</span><span class="mk-pay">${MO.money(x.v.pay)}</span></span>
        <span class="mk-card__mid"><span class="mk-crew">${faces(x.r.crew)}<span>${x.size} runners · ${esc(x.standard)}</span></span>${x.skills}</span>
        <span class="mk-card__bot">${risk(x.r.level)}${x.flags.map(([c, w]) => `<span class="mk-tag mk-tag--${c}">${esc(w)}</span>`).join('')}<span class="mk-tag mk-tag--${x.st8[1]}" ${x.flags.length ? 'style="margin-left:0"' : ''}>${esc(x.st8[0])}</span></span>
      </button></li>`).join('')}</ul>`;
  const rum = RU.activeRumour(st);
  const next = CJ.nextUnlock(st); const rep = Math.floor(st.reputation ?? 0);
  const word = (a) => (a.ok ? (a.reason === 'fatigued' ? 'Tired' : a.reason === 'light injury' ? 'Hurt' : 'Free') : a.reason[0].toUpperCase() + a.reason.slice(1));
  const side = `
    <aside class="mk-side">
      ${rum ? `<section class="dfeed mk-panel" style="border:1px solid var(--dsp-panel)"><div class="dfeed__head mk-ph" style="padding:0 16px"><p class="mk-ph__t"><i>Street // </i>${esc(cityName(rum.district))}</p></div>
        <div class="dfeed__art">${DA.districtArt(rum.district) ?? ''}</div>
        <p class="dfeed__word">${esc(rum.tag ?? 'Street talk')}</p><p class="mk-talk">${esc(rum.text)}</p>
        <button class="dfeed__open linkbtn">Open ${esc(cityName(rum.district).replace(/^The /, ''))} ›</button></section>` : ''}
      <section class="mk-runners">
        <h2 class="dsp-h">Runners <span class="dsp-h__n">${freeOps.length} of ${people.length} free</span></h2>
        <ul class="dsp-rows">${people.map(({ op, a }) => `<li><button class="dsp-row">${face(op, 'sm')}<span class="dsp-row__text"><span class="dsp-row__title">${esc(op.handle)}</span><span class="dsp-row__sub">${esc(op.role ?? '')}${op.level ? ` · level ${op.level}` : ''}</span></span><span class="dsp-row__stamp ${a.ok ? 'is-free' : ''}">${esc(word(a))}</span></button></li>`).join('')}</ul>
      </section>
      ${next ? `<div class="mk-climb"><span class="mk-climb__l">Rep</span><span class="mk-gauge">${Array.from({ length: next.rep }, (_, i) => `<i class="${i < rep ? 'on' : ''}"></i>`).join('')}</span><b>${rep}/${next.rep}</b><span>Bigger work at ${next.rep}</span></div>` : ''}
    </aside>`;
  const html = `
    <div class="dispatch mk-jobs">
      <div class="mk-head">
        <nav class="mk-tabs" aria-label="Jobs sections"><button class="on">Board<small>${st.jobs.length}</small></button><button>Heists</button><button>Side</button><button>Trips</button><button>Clients</button></nav>
        <p class="mk-status">Crew <b>${freeOps.length} of ${people.length}</b> free</p>
      </div>
      <div class="mk-cols">
        <section class="mk-panel">
          <div class="mk-ph"><p class="mk-ph__t"><i>Board // </i>${st.jobs.length} open</p><span class="mk-ph__r">${faces(freeOps)}<span>${freeOps.length} free today</span></span></div>
          ${body}
          <p class="mk-joss"><b>Joss:</b> The read is mine: who I'd send, and how it looks with them. Grey rows want more hands than are free.</p>
          <div class="mk-foot">Side work ›<span>Quick jobs for whoever is free</span></div>
        </section>
        ${side}
      </div>
    </div>`;
  document.querySelector('.panel.jobsboard').outerHTML = html;
}

const root = new URL('../../../', import.meta.url).pathname;
const srv = spawn(`${root}node_modules/.bin/vite`, ['--port', '5199', '--strictPort'], { cwd: root, stdio: 'ignore', detached: true });
await new Promise((r) => setTimeout(r, 4000));
const b = await chromium.launch();
try {
  const shot = async (save, vp, name, variant, full = false) => {
    const p = await b.newPage({ viewport: vp, deviceScaleFactor: 2 });
    await p.goto('http://localhost:5199/');
    await p.emulateMedia({ reducedMotion: 'reduce' });
    await p.evaluate((x) => { localStorage.clear(); localStorage.setItem('syndicate-active-slot', '1'); localStorage.setItem('syndicate-slot-1', JSON.stringify(x)); }, save);
    await p.reload(); await p.waitForTimeout(800);
    await p.click('[data-action="nav"][data-id="jobs"]'); await p.waitForTimeout(1200);
    if (variant) { await p.addStyleTag({ content: CSS }); await p.evaluate(build, variant); await p.waitForTimeout(300); }
    await p.screenshot({ path: `${out}${name}.png`, fullPage: full }); await p.close();
  };
  const wide = { width: 1440, height: 900 }; const phone = { width: 390, height: 844 };
  await shot(state, wide, 'A-now', null);
  await shot(busy, wide, 'A-now-busy', null);
  for (const v of ['B', 'C']) {
    const tag = v === 'B' ? 'B-departure-board' : 'C-instrument-cards';
    await shot(state, wide, tag, v);
    await shot(busy, wide, `${tag}-busy`, v);
    await shot(busy, phone, `${tag}-phone`, v);
  }
} finally { await b.close(); process.kill(-srv.pid); }
