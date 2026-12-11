// The looks: [file name, css, the variant BUILD lays out ('' for the page as it is), the tab to open first].
// BUILD runs in the page: it takes the game's own pieces of the runner page (header lines, bio, home, traits, partners, skills,
// stats, development) and moves them into instrument panels (`.jx-panel`, `.jx-ph`, `.cx-read`, `.rx-g`), so the content is real.
export async function BUILD(v) {
  const imp = (u) => import(u);
  const [VW, SH, CR, MO, HL, FM, TM, DA] = await Promise.all(['/src/ui/view.js', '/src/ui/shared.js', '/src/core/crew.js', '/src/core/money.js',
    '/src/core/halls.js', '/src/core/fame.js', '/src/core/time.js', '/src/ui/districtArt.js'].map(imp));
  const st = VW.state; const op = st.crew.find((o) => o.id === VW.V.openOperativeId);
  const { esc, face, cityName } = SH;
  const page = document.querySelector('.ophead').closest('section.panel');
  const q = (sel) => page.querySelector(sel);
  const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  // the game's pieces
  const tabs = q('.subtabs');
  const who = q('.ophead__who');
  const oath = who.querySelector('.ophead__oath'); const oathNote = oath?.nextElementSibling;
  const lines = [...who.querySelectorAll('p.muted.small')].filter((p) => p !== oathNote);
  const sections = (box) => { // split a column at its headings: [{ title, more, nodes }]
    const out = [{ title: '', more: null, nodes: [] }];
    for (const n of [...box.children]) {
      if (n.tagName === 'H2' || n.classList.contains('h2row') || n.classList.contains('statshead')) {
        const h = n.tagName === 'H2' ? n : n.querySelector('h2');
        out.push({ title: h.textContent.trim(), more: n.querySelector('button'), nodes: [] });
      } else out.at(-1).nodes.push(n);
    }
    return out;
  };
  const about = sections(q('.opgrid__about')); const statsS = sections(q('.opgrid__stats')); const dev = sections(q('.opgrid__dev'));
  const sec = (list, t) => list.find((x) => x.title === t);
  // the numbers
  const a = CR.availability(st, op);
  const s = a.ok ? (a.reason === 'fatigued' ? ['worn', 'Tired'] : ['free', 'Free']) : /injur/.test(a.reason) ? ['hurt', a.reason] : ['out', a.reason[0].toUpperCase() + a.reason.slice(1)];
  const home = HL.homeOf(st, op)?.district ?? op.hall ?? 'oldTown';
  const fame = FM.fameOf(op); const fameWord = fame === 'unknown' ? 'Unknown' : FM.fameName(fame);
  const g = (label, val, k, bad) => `<span class="rx-g rx-g--${k} ${bad ? 'is-bad' : ''}"><span class="rx-g__l">${label} <b>${val}</b></span><span class="jx-gauge">${Array.from({ length: 10 }, (_, i) => `<i class="${i < Math.round(val / 10) ? 'on' : ''}"></i>`).join('')}</span></span>`;
  const c = op.condition;
  const gauges = `${g('Fatigue', c.fatigue, 'fatigue', c.fatigue >= 60)}${g('Morale', c.morale, 'morale', c.morale < 45)}`;
  const deep = `${g('Neural load', c.neuralLoad ?? 0, 'fatigue', (c.neuralLoad ?? 0) >= 60)}${g('Burnout', c.burnout ?? 0, 'fatigue', (c.burnout ?? 0) >= 60)}`;
  const read = (l, val) => `<div class="cx-read"><span class="cx-read__l">${esc(l)}</span><span class="cx-read__v">${val}</span></div>`;
  const reads = [read('Status', `<span class="rx-st rx-st--${s[0]}"><i class="rx-light rx-light--${s[0]}"></i>${esc(s[1])}</span>`), read('Wage', `${esc(MO.money(op.wage))}<small>/wk</small>`),
    read('Home', esc(cityName(home))), read('Jobs', String(op.record?.jobs ?? 0))].join('');
  const panel = (pre, title, nodes, { more = null, cls = '' } = {}) => {
    const p = el(`<section class="jx-panel mk-p ${cls}"><div class="jx-ph"><h2 class="jx-ph__t"><span class="jx-ph__pre">${esc(pre)} // </span>${esc(title)}</h2></div><div class="mk-p__b"></div></section>`);
    if (more) { more.classList.add('mk-more'); p.querySelector('.jx-ph').append(more); }
    p.querySelector('.mk-p__b').append(...nodes.filter(Boolean));
    return p;
  };
  const head = el(`<div class="jx-head mk-head"><button class="mk-back" data-action="back">‹ Roster</button></div>`);
  head.append(tabs);
  head.append(el(`<p class="jx-status"><i class="rx-light rx-light--${s[0]}"></i> ${esc(s[1])} · ${esc(cityName(home))} hall</p>`));
  const handle = `<p class="mk-handle">${esc(op.handle)}</p><p class="mk-sub">${esc(op.name)} · ${esc(op.tier ?? '')} ${esc(op.role)} · ${op.age}</p>`;
  const file = el(`<section class="jx-panel mk-file mk-file--${v}">
      <div class="jx-ph"><p class="jx-ph__t"><i class="rx-light rx-light--${s[0]}"></i><span class="jx-ph__pre">Runner // </span>${esc(op.role)} // ${esc(cityName(home))}</p><span class="jx-ph__r mk-fame mk-fame--${fame}">${esc(fameWord)}</span></div>
      ${v === 'C' ? `<div class="mk-banner">${DA.districtArt(home) ?? ''}</div>` : ''}
      <div class="mk-file__body">
        <div class="mk-face">${face(op, v === 'A' ? 'md' : 'lg')}</div>
        <div class="mk-who">${handle}</div>
        <div class="mk-reads">${reads}</div>
        <div class="mk-gs">${gauges}${v === 'B' ? deep : ''}</div>
        <div class="mk-lines"></div>
        <div class="mk-act"></div>
      </div></section>`);
  file.querySelector('.mk-lines').append(...lines);
  if (oath) { oath.className = 'tx-btn mk-oath'; file.querySelector('.mk-act').append(oath, oathNote); }
  const intro = about[0].nodes; const homeS = sec(about, 'Home'); const traits = sec(about, 'What they\'ve become'); const partners = sec(about, 'Partners');
  const skills = about.flatMap((x) => x.nodes).find((n) => n.classList?.contains('skillsline'));
  if (skills && partners) partners.nodes = partners.nodes.filter((n) => n !== skills);
  const homeNodes = homeS ? homeS.nodes.filter((n) => n !== skills) : [];
  const aboutP = panel('About', op.handle, [...intro.filter((n) => n !== skills), ...homeNodes]);
  const traitP = traits ? panel('Traits', `${traits.nodes[0]?.children?.length ?? ''} held`, [...traits.nodes, ...(partners ? [el('<h3 class="mk-h3">Partners</h3>'), ...partners.nodes] : []), skills], { more: traits.more }) : null;
  const st2 = statsS.find((x) => x.title === 'Stats');
  const statP = panel('Stats', 'eighteen, by group', st2 ? st2.nodes : [], { more: st2?.more });
  const devS = sec(dev, 'Development'); const conS = sec(dev, 'Condition');
  const devP = panel('Development', 'how they grow', devS ? devS.nodes : []);
  const conP = v === 'B' ? null : panel('Condition', 'today', [el(`<div class="mk-gs mk-gs--four">${gauges}${deep}</div>`)]);
  const wrap = el(`<div class="jx mk-rp mk-rp--${v}"></div>`);
  wrap.append(head);
  if (v === 'B') {
    const cols = el('<div class="mk-dos"><aside class="mk-dos__file"></aside><div class="mk-dos__main"></div></div>');
    cols.querySelector('.mk-dos__file').append(file);
    cols.querySelector('.mk-dos__main').append(...[aboutP, traitP, statP, devP].filter(Boolean));
    wrap.append(cols);
  } else {
    wrap.append(file);
    const cols = el('<div class="mk-cols"><div class="mk-col"></div><div class="mk-col"></div></div>');
    cols.children[0].append(...[aboutP, traitP].filter(Boolean));
    cols.children[1].append(...[statP, devP, conP].filter(Boolean));
    wrap.append(cols);
  }
  page.replaceWith(wrap);
}

const CSS = `
.mk-rp { display: grid; gap: 14px; }
.mk-head { align-items: stretch; }
.mk-back { min-height: 48px; padding: 0 14px 0 0; background: none; border: 0; color: var(--dsp-teal); font: 600 0.74rem ui-monospace, 'SF Mono', Menlo, Consolas, monospace; letter-spacing: 0.14em; text-transform: uppercase; cursor: pointer; }
.mk-head .subtabs { flex: 0 1 auto; }
.mk-head .jx-status { margin-left: auto; align-self: center; display: flex; align-items: center; gap: 6px; }
.mk-p__b { padding: 12px 16px 16px; }
.mk-p__b > h2:first-child, .mk-p__b > .h2row:first-child { margin-top: 0; }
.mk-p .riskcard { background: none; border: 0; padding: 0; margin: 0; }
.mk-more { margin-left: auto; min-height: 36px; padding: 0 12px; background: none; border: 1px solid var(--dsp-hair); color: var(--dsp-teal); font: 600 0.66rem var(--display); letter-spacing: 0.14em; text-transform: uppercase; cursor: pointer; }
.mk-h3 { margin: 16px 0 8px; font: 600 0.66rem ui-monospace, 'SF Mono', Menlo, Consolas, monospace; letter-spacing: 0.14em; text-transform: uppercase; color: var(--dsp-faint); }
.mk-p .skillsline { background: #0f0e12; border-color: var(--dsp-hair); }
.mk-p .body { margin: 0 0 10px; }
/* the file */
.mk-file__body { display: grid; grid-template-columns: auto minmax(0, 1fr) minmax(0, 1.4fr) auto; grid-template-areas: 'f w r g' 'f l l a'; gap: 10px 22px; align-items: center; padding: 16px; }
.mk-face { grid-area: f; align-self: start; } .mk-who { grid-area: w; min-width: 0; } .mk-reads { grid-area: r; } .mk-gs { grid-area: g; display: grid; gap: 8px; }
.mk-lines { grid-area: l; } .mk-act { grid-area: a; display: grid; justify-items: end; gap: 4px; max-width: 320px; }
.mk-lines p { margin: 2px 0 0; }
.mk-act p { margin: 0; text-align: right; font-size: 0.78rem; color: var(--muted); }
.mk-handle { margin: 0; font: 700 1.9rem/1 var(--display); letter-spacing: 0.1em; text-transform: uppercase; color: #e3eeec; }
.mk-sub { margin: 6px 0 0; color: var(--muted); }
.mk-reads { display: grid; grid-template-columns: auto auto minmax(0, 1fr) auto; border: 1px solid var(--dsp-hair); background: #0f0e12; }
.mk-reads .cx-read { min-width: 0; }
.mk-reads .cx-read__v { font: 700 1.05rem/1.15 var(--display); color: var(--text); white-space: normal; overflow-wrap: anywhere; }
.mk-reads .cx-read:not(:nth-child(3)) .cx-read__v { white-space: nowrap; overflow: visible; }
.mk-reads .cx-read__v small { white-space: nowrap; }
.mk-reads .cx-read__v small { font-size: 0.72rem; color: var(--dsp-faint); }
.mk-reads .rx-st { font: 600 0.92rem var(--display); }
.mk-gs .rx-g .jx-gauge i { width: 9px; height: 11px; }
.mk-gs--four { grid-template-columns: 1fr 1fr; gap: 12px 24px; }
.mk-fame { font: 600 0.66rem var(--display); letter-spacing: 0.16em; text-transform: uppercase; color: #8a91a0; }
.mk-fame--elite, .mk-fame--legend { color: #e2b257; }
.mk-oath { white-space: nowrap; }
.mk-cols { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 14px; align-items: start; }
.mk-col { display: grid; gap: 14px; }
/* C: the home district's picture across the file */
.mk-banner { position: relative; height: 150px; overflow: hidden; display: flex; align-items: center; line-height: 0; border-bottom: 1px solid var(--dsp-hair); }
.mk-banner .scene { display: block; width: 100%; height: auto; max-width: none; }
.mk-banner::after { content: ''; position: absolute; inset: 0; pointer-events: none; background: repeating-linear-gradient(0deg, rgba(0, 0, 0, 0.18) 0 1px, transparent 1px 3px), linear-gradient(180deg, transparent 45%, #141317); }
.mk-file--C .mk-face { margin-top: -70px; position: relative; z-index: 4; }
.mk-file--C .mk-face .face { box-shadow: 0 0 0 3px #141317; }
/* B: the dossier, the file as a column */
.mk-dos { display: grid; grid-template-columns: minmax(280px, 340px) minmax(0, 1fr); gap: 14px; align-items: start; }
.mk-dos__main { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 14px; align-items: start; }
.mk-dos__main > .mk-p:nth-child(3) { grid-column: 2; grid-row: 1 / span 3; }
.mk-file--B { position: sticky; top: 12px; }
.mk-file--B .mk-file__body { grid-template-columns: 1fr; grid-template-areas: 'f' 'w' 'r' 'g' 'l' 'a'; justify-items: center; text-align: center; }
.mk-file--B .mk-face .face { width: 140px; height: 140px; }
.mk-file--C .mk-face .face { width: 112px; height: 112px; }
@media (max-width: 760px) { .mk-banner { height: 96px; } .mk-file--C .mk-face { margin-top: -44px; } .mk-file--C .mk-face .face { width: 84px; height: 84px; } }
.mk-file--B .mk-reads { width: 100%; grid-template-columns: 1fr 1fr; text-align: left; }
.mk-file--B .mk-reads .cx-read:nth-child(3) { border-left: 0; }
.mk-file--B .mk-reads .cx-read:nth-child(n+3) { border-top: 1px solid var(--dsp-hair); }
.mk-file--B .mk-gs { width: 100%; grid-template-columns: 1fr 1fr; gap: 10px 18px; text-align: left; }
.mk-file--B .mk-act { justify-items: center; max-width: none; } .mk-file--B .mk-act p { text-align: center; }
@media (max-width: 1250px) {
  .mk-file__body { grid-template-columns: auto minmax(0, 1fr) auto; grid-template-areas: 'f w g' 'f r r' 'l l a'; }
  .mk-dos__main { grid-template-columns: minmax(0, 1fr); } .mk-dos__main > .mk-p:nth-child(3) { grid-column: auto; grid-row: auto; }
}
@media (max-width: 760px) {
  .mk-cols, .mk-dos { grid-template-columns: minmax(0, 1fr); }
  .mk-file__body { grid-template-columns: auto minmax(0, 1fr); grid-template-areas: 'f w' 'r r' 'g g' 'l l' 'a a'; }
  .mk-reads { grid-template-columns: 1fr 1fr; } .mk-reads .cx-read:nth-child(3) { border-left: 0; } .mk-reads .cx-read:nth-child(n+3) { border-top: 1px solid var(--dsp-hair); }
  .mk-gs { grid-template-columns: 1fr 1fr; } .mk-act { justify-items: stretch; max-width: none; } .mk-act p { text-align: left; }
  .mk-head .jx-status { display: none; } .mk-handle { font-size: 1.5rem; }
  .mk-file--B { position: static; }
}
`;
export const LOOKS = [
  ['now', '', '', ''],
  ['A-panels', CSS, 'A', ''],
  ['B-dossier', CSS, 'B', ''],
  ['C-banner', CSS, 'C', ''],
];
