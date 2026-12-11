// Round two (owner, after A-C: "I think the old layout together was better with the new ux and only split semantically different ones
// into different cards; remember to keep desktop in first viewport; more variations please"). The old page's order is kept: header
// (face, name "handle", the line, fame and status, Swear in, highlight), tabs, then about | stats | development. Condition moves up into
// the header as four gauges (it is today's state, like status), traits sit in one row of smaller badges, so the page fits 1440x900.
// The four looks differ only in where the cards split. BUILD2 runs in the page and moves the game's own pieces.
export async function BUILD2(v) {
  const [VW, SH, CR, MO] = await Promise.all(['/src/ui/view.js', '/src/ui/shared.js', '/src/core/crew.js', '/src/core/money.js'].map((u) => import(u)));
  const st = VW.state; const op = st.crew.find((o) => o.id === VW.V.openOperativeId);
  const { esc, face, cityName } = SH;
  const page = document.querySelector('.ophead').closest('section.panel');
  const q = (sel) => page.querySelector(sel);
  const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const sub = (t) => el(`<p class="mk2-sub">${esc(t)}</p>`);
  // pieces of the old page
  const tabs = q('.subtabs');
  const who = q('.ophead__who');
  const fame = who.querySelector('.famebadge') ?? who.querySelector('.ophead__line > :first-child');
  const oath = who.querySelector('.ophead__oath'); const oathNote = oath?.nextElementSibling;
  const hl = who.querySelector('.ophead__hl');
  const marks = [...who.querySelectorAll('p.muted.small')].find((p) => p.textContent.startsWith('Marked'));
  const about = q('.opgrid__about');
  const bio = [...about.querySelectorAll(':scope > p.body')];
  const kids = [...about.children];
  const homeH = kids.find((n) => n.tagName === 'H2' && n.textContent.trim() === 'Home');
  const homeP = homeH?.nextElementSibling; const homeMove = homeP?.nextElementSibling?.classList.contains('stack') ? homeP.nextElementSibling : null;
  const traitRow = about.querySelector('.h2row'); const traitMore = traitRow?.querySelector('button');
  const badges = about.querySelector('.tbadges'); const tip = badges?.nextElementSibling?.classList.contains('tipcard') ? badges.nextElementSibling : null;
  const partH = kids.find((n) => n.tagName === 'H2' && n.textContent.trim() === 'Partners');
  const partners = about.querySelector('.synergies');
  const skills = about.querySelector('.skillsline');
  const statsHead = q('.opgrid__stats .statshead'); const detail = statsHead.querySelector('button'); const glance = statsHead.nextElementSibling;
  const risk = q('.opgrid__dev .riskcard');
  const focusHead = q('.focuspick__head'); const focus = q('.focuspick'); const focusNote = focus?.nextElementSibling;
  // status and condition
  const a = CR.availability(st, op);
  const s = a.ok ? (a.reason === 'fatigued' ? ['worn', 'Tired'] : ['free', 'Free']) : /injur/.test(a.reason) ? ['hurt', a.reason] : ['out', a.reason[0].toUpperCase() + a.reason.slice(1)];
  const c = op.condition;
  const g = (label, val, k, bad) => `<span class="rx-g rx-g--${k} ${bad ? 'is-bad' : ''}"><span class="rx-g__l">${label} <b>${val}</b></span><span class="jx-gauge">${Array.from({ length: 10 }, (_, i) => `<i class="${i < Math.round(val / 10) ? 'on' : ''}"></i>`).join('')}</span></span>`;
  const cond = `<div class="mk2-cond">${g('Fatigue', c.fatigue, 'fatigue', c.fatigue >= 60)}${g('Morale', c.morale, 'morale', c.morale < 45)}${g('Neural load', c.neuralLoad ?? 0, 'fatigue', (c.neuralLoad ?? 0) >= 60)}${g('Burnout', c.burnout ?? 0, 'fatigue', (c.burnout ?? 0) >= 60)}</div>`;
  const home = op.hall ?? 'oldTown';
  // the header, as the old one
  const head = el(`<div class="mk2-head">
      <div class="mk2-face">${face(op, 'lg')}</div>
      <div class="mk2-who">
        <h1 class="mk2-name">${esc(op.name)} <span>"${esc(op.handle)}"</span></h1>
        <p class="mk2-line">${esc(op.tier ?? '')} ${esc(op.role)} · ${op.age} · ${esc(MO.money(op.wage))}/week · ${esc(cityName(home))} hall</p>
        <div class="mk2-tags"></div>
        <div class="mk2-notes"></div>
      </div>
      <div class="mk2-side">${cond}<div class="mk2-oath"></div></div>
    </div>`);
  const tags = head.querySelector('.mk2-tags');
  if (fame) tags.append(fame);
  tags.append(el(`<span class="rx-st rx-st--${s[0]}"><i class="rx-light rx-light--${s[0]}"></i>${esc(s[1])}</span>`));
  head.querySelector('.mk2-notes').append(...[hl, marks].filter(Boolean));
  if (oath) { oath.className = 'tx-btn mk2-oathbtn'; head.querySelector('.mk2-oath').append(oathNote, oath); }
  if (v === 'G') head.querySelector('.mk2-side').append(head.querySelector('.mk2-notes'));
  if (v === 'G') { const b = el('<div class="mk2-bio"></div>'); b.append(...bio); head.querySelector('.mk2-who').after(b); if (homeMove) b.append(homeMove); }
  // the three groups
  // Home is a few words on the header's line now; its heading stays in About only when there is somewhere to move to
  const whoNodes = v === 'G' ? [] : [...bio, ...(homeMove ? [sub('Home'), homeMove] : [])];
  // partners and the skills line share a row (both are who they work with and what they can do, one line each)
  const pair = el('<div class="mk2-pair"></div>'); if (partners) pair.append(partners); if (skills) pair.append(skills);
  const traitNodes = [sub("What they've become"), badges, tip, sub(partners ? 'Partners · skills' : 'Skills'), pair];
  if (traitMore) traitNodes[0].append(traitMore);
  focusHead?.classList.replace('focuspick__head', 'mk2-sub');
  // the note on the green and red numbers explains the stats, so it sits under them
  const statNote = risk.querySelector('p.small'); statNote?.classList.add('mk2-statnote');
  const growNodes = [risk, focusHead, focus, focusNote];
  const fill = (box, nodes) => { box.append(...nodes.filter(Boolean)); return box; };
  const card = (pre, title, nodes, more) => {
    const p = el(`<section class="jx-panel mk2-card"><div class="jx-ph"><h2 class="jx-ph__t"><span class="jx-ph__pre">${esc(pre)} // </span>${esc(title)}</h2></div><div class="mk2-in"></div></section>`);
    if (more) { more.className = 'mk2-more'; p.querySelector('.jx-ph').append(more); }
    fill(p.querySelector('.mk2-in'), nodes); return p;
  };
  const col = (label, nodes, more) => { const d = el(`<div class="mk2-col"><p class="mk2-colh"><span>${esc(label)}</span></p></div>`); if (more) { more.className = 'mk2-more'; d.firstElementChild.append(more); } return fill(d, nodes); };
  const back = el('<button class="mk2-back" data-action="back">‹ Roster</button>');
  const ph = (t) => el(`<div class="jx-ph"><p class="jx-ph__t"><i class="rx-light rx-light--${s[0]}"></i> <span class="jx-ph__pre">Runner // </span>${esc(t)}</p></div>`);
  const title = `${op.role} // ${cityName(home)}`;
  const wrap = el(`<div class="jx mk2wrap mk2wrap--${v}"></div>`);
  if (v === 'D') { // one panel, as the old page: header, tabs, three ruled columns
    const p = el('<section class="jx-panel mk2-one"></section>');
    const h = ph(title); h.prepend(back); p.append(h, head);
    const t = el('<div class="mk2-tabs"></div>'); t.append(tabs); p.append(t);
    const cols = el('<div class="mk2-cols mk2-cols--ruled"></div>');
    cols.append(col('About', [...whoNodes, ...traitNodes]), col('Stats', [glance, statNote], detail), col('Development', growNodes));
    p.append(cols); wrap.append(p);
  } else if (v === 'E') { // header card, tabs, then a card for each kind: who they are, what they can do, how they grow
    const hc = el('<section class="jx-panel mk2-headcard"></section>'); const h = ph(title); h.prepend(back); hc.append(h, head);
    const t = el('<div class="mk2-tabs mk2-tabs--out"></div>'); t.append(tabs);
    const cols = el('<div class="mk2-cols"></div>');
    cols.append(card('About', op.handle, [...whoNodes, ...traitNodes]), card('Stats', 'at a glance', [glance, statNote], detail), card('Growth', 'development', growNodes));
    wrap.append(hc, t, cols);
  } else if (v === 'F') { // two cards: the person (header and tabs) and the page under the tab (three ruled columns)
    const hc = el('<section class="jx-panel mk2-headcard"></section>'); const h = ph(title); h.prepend(back); hc.append(h, head);
    const t = el('<div class="mk2-tabs mk2-tabs--foot"></div>'); t.append(tabs); hc.append(t);
    const body = el('<section class="jx-panel mk2-body"></section>');
    const cols = el('<div class="mk2-cols mk2-cols--ruled"></div>');
    cols.append(col('About', [...whoNodes, ...traitNodes]), col('Stats', [glance, statNote], detail), col('Development', growNodes));
    body.append(cols); wrap.append(hc, body);
  } else { // G: the header holds who they are (bio, home); cards for traits, stats, growth
    const hc = el('<section class="jx-panel mk2-headcard"></section>'); const h = ph(title); h.prepend(back); hc.append(h, head);
    const t = el('<div class="mk2-tabs mk2-tabs--out"></div>'); t.append(tabs);
    const cols = el('<div class="mk2-cols"></div>');
    cols.append(card('Traits', "what they've become", traitNodes.slice(1), traitMore), card('Stats', 'at a glance', [glance, statNote], detail), card('Growth', 'development', growNodes));
    wrap.append(hc, t, cols);
  }
  page.replaceWith(wrap);
}

const MONO = "ui-monospace, 'SF Mono', Menlo, Consolas, monospace";
export const CSS2 = `
.mk2wrap { display: grid; gap: 10px; }
.mk2-back { min-height: 44px; margin-left: -16px; padding: 0 14px 0 16px; background: none; border: 0; border-right: 1px solid var(--dsp-hair); color: var(--dsp-teal); font: 600 0.72rem ${MONO}; letter-spacing: 0.14em; text-transform: uppercase; cursor: pointer; }
.mk2wrap .jx-ph__t { display: flex; align-items: center; gap: 6px; }
/* header */
.mk2-head { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; gap: 6px 22px; align-items: start; padding: 14px 16px 12px; }
.mk2-face .face { width: 104px; height: 104px; }
.mk2-name { margin: 2px 0 0; font: 700 1.55rem/1.05 var(--display); letter-spacing: 0.08em; text-transform: uppercase; color: #e3eeec; }
.mk2-name span { color: #8d969f; }
.mk2-line { margin: 4px 0 0; color: var(--muted); font-size: 0.98rem; }
.mk2-tags { display: flex; align-items: center; gap: 12px; margin-top: 8px; }
.mk2-tags .rx-st { font: 600 0.82rem var(--display); letter-spacing: 0.1em; text-transform: uppercase; }
.mk2-notes p { margin: 6px 0 0; font-size: 0.84rem; color: var(--muted); }
.mk2-notes p + p { margin-top: 2px; }
.mk2-side { display: grid; gap: 10px; justify-items: end; width: 400px; }
.mk2-cond { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 18px; width: 100%; padding: 10px 12px; background: #0f0e12; border: 1px solid var(--dsp-hair); }
.mk2-cond .jx-gauge i { width: 10px; height: 9px; }
.mk2-oath { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 12px; width: 100%; }
.mk2-oath p { margin: 0; font-size: 0.74rem; line-height: 1.35; color: var(--muted); text-align: right; }
.mk2-oathbtn { min-height: 44px; }
.mk2-bio { grid-column: 2; margin-top: 4px; padding-top: 10px; border-top: 1px solid var(--dsp-hair); max-width: 760px; }
@media (min-width: 901px) { .mk2wrap--G .mk2-side { grid-row: 1 / span 2; grid-column: 3; } }
.mk2wrap--G .mk2-side .mk2-notes { justify-self: stretch; text-align: right; }
.mk2wrap--G .mk2-side .mk2-notes p { margin: 0; font-size: 0.78rem; }
.mk2-bio .body { margin: 0 0 4px; font-size: 0.92rem; line-height: 1.45; }
/* tabs */
.mk2-tabs { padding: 0 16px; border-top: 1px solid var(--dsp-hair); }
.mk2-tabs--out { padding: 0; border: 0; }
.mk2-tabs .subtabs { margin: 0; }
.mk2-tabs--foot { padding: 0 16px; }
/* the groups */
.mk2-cols { display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr) minmax(0, 1fr); gap: 10px; align-items: stretch; }
.mk2-cols--ruled { gap: 0; border-top: 1px solid var(--dsp-hair); }
.mk2-cols--ruled > .mk2-col { padding: 10px 16px 18px; }
.mk2-cols--ruled > .mk2-col + .mk2-col { border-left: 1px solid var(--dsp-hair); }
.mk2-colh { display: flex; align-items: center; justify-content: space-between; min-height: 32px; margin: 0 0 8px; font: 600 0.7rem ${MONO}; letter-spacing: 0.14em; text-transform: uppercase; color: var(--dsp-teal); }
.mk2-in { padding: 10px 16px 18px; }
.mk2-card > .jx-ph { min-height: 38px; }
.mk2-more { min-height: 32px; margin-left: auto; padding: 0 10px; background: none; border: 1px solid var(--dsp-hair); color: var(--dsp-teal); font: 600 0.62rem var(--display); letter-spacing: 0.14em; text-transform: uppercase; cursor: pointer; }
.mk2-sub { display: flex; align-items: center; gap: 10px; margin: 12px 0 6px; font: 600 0.6rem ${MONO}; letter-spacing: 0.14em; text-transform: uppercase; color: var(--dsp-faint); }
.mk2-sub::after { content: ''; flex: 1; height: 1px; background: var(--dsp-hair); }
.mk2-sub .mk2-more { order: 2; min-height: 28px; }
.mk2-in > .mk2-sub:first-child, .mk2-col > .mk2-colh + .mk2-sub { margin-top: 0; }
.mk2wrap .body { margin: 0 0 6px; font-size: 0.92rem; line-height: 1.45; }
.mk2wrap .opgrid__about .small, .mk2wrap p.small { font-size: 0.86rem; }
.mk2wrap .tbadges { grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 6px 2px; }
.mk2wrap .tbadge { gap: 3px; padding: 2px 0; }
.mk2wrap .tbadge__oct { width: 42px; height: 42px; }
.mk2wrap .tbadge__oct .traitart { width: 28px; height: 28px; }
.mk2wrap .tbadge__gauge { width: 36px; height: 4px; }
.mk2wrap .tbadge__name { font-size: 0.58rem; letter-spacing: 0.04em; }
.mk2wrap .tbadge__sub { font-size: 0.52rem; }
.mk2wrap .synergy { min-height: 44px; background: #0f0e12; }
.mk2wrap .skillsline { min-height: 44px; margin-top: 0; background: #0f0e12; border-color: var(--dsp-hair); }
.mk2-pair { display: flex; gap: 8px; align-items: stretch; }
.mk2-pair .synergies { flex: none; }
.mk2-pair .skillsline { flex: 1; min-width: 0; }
.mk2-statnote { margin: 12px 0 0; padding-top: 8px; border-top: 1px solid var(--dsp-hair); font-size: 0.76rem !important; line-height: 1.4; color: var(--muted); }
.mk2wrap .riskcard { border: 0; border-radius: 0; padding: 0; }
.mk2wrap .riskcard p:first-child { font-size: 0.95rem; line-height: 1.4; color: #dfe7e6; }
.mk2wrap .riskcard p.small { font-size: 0.78rem; line-height: 1.4; }
.mk2wrap .focuspick { gap: 4px; }
.mk2wrap .focuspick .seg { min-height: 44px; padding: 4px 2px; background: #0f0e12; border-color: var(--dsp-hair); border-radius: 0; }
.mk2wrap .focuspick .seg span { font-size: 0.6rem; }
.mk2wrap .focuspick + p { margin: 4px 0 0; font-size: 0.76rem; line-height: 1.4; }
.mk2wrap .glance__st { min-height: 21px; }
.mk2wrap .glance { column-gap: 12px; }
@media (min-width: 901px) { .mk2wrap--G .mk2-cols { grid-template-columns: minmax(0, 0.95fr) minmax(0, 1.2fr) minmax(0, 1fr); } }
/* F: the tabs sit on the header card's foot, joined to the page under them */
.mk2wrap--F .mk2-headcard { margin-bottom: -11px; }
@media (max-width: 1250px) {
  .mk2-side { width: 370px; }
  .mk2-face .face { width: 88px; height: 88px; }
  .mk2-name { font-size: 1.35rem; }
  .mk2wrap .glance__st { min-height: 19px; }
  .mk2-in, .mk2-cols--ruled > .mk2-col { padding-bottom: 10px; }
  .mk2-statnote { margin-top: 8px; }
  .mk2-bio { margin-top: 8px; padding-top: 8px; }
  .mk2-bio .body { font-size: 0.86rem; line-height: 1.4; margin: 0 0 2px; }
}
@media (min-width: 901px) and (max-width: 1250px) {
  .mk2wrap--G .mk2-head { grid-template-columns: auto minmax(0, 1fr) auto; grid-template-areas: 'f w s' 'b b s'; }
  .mk2wrap--G .mk2-face { grid-area: f; } .mk2wrap--G .mk2-who { grid-area: w; } .mk2wrap--G .mk2-side { grid-area: s; }
  .mk2wrap--G .mk2-bio { grid-area: b; margin-top: 0; }
  .mk2wrap--G .mk2-cond { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px 12px; padding: 8px 10px; }
  .mk2wrap--G .mk2-cond .jx-gauge i { width: 6px; }
  .mk2wrap--G .mk2-cond .rx-g__l { font-size: 0.56rem; white-space: nowrap; }
  .mk2wrap--G .glance__st { min-height: 18px; }
  .mk2wrap--G .mk2-statnote { font-size: 0.72rem !important; line-height: 1.35; }
  .mk2wrap--G .mk2-tabs--out .subtabs { margin-bottom: 0; }
}
@media (max-width: 900px) {
  .mk2-cols { grid-template-columns: minmax(0, 1fr); }
  .mk2-cols--ruled > .mk2-col + .mk2-col { border-left: 0; border-top: 1px solid var(--dsp-hair); }
  .mk2-head { grid-template-columns: auto minmax(0, 1fr); }
  .mk2-side { grid-column: 1 / -1; width: auto; justify-items: stretch; }
  .mk2-oath { grid-template-columns: minmax(0, 1fr); } .mk2-oath p { text-align: left; } .mk2-oathbtn { order: -1; }
  .mk2-face .face { width: 72px; height: 72px; }
  .mk2-name { font-size: 1.2rem; }
  .mk2-bio { grid-column: 1 / -1; }
  .mk2wrap--F .mk2-headcard { margin-bottom: 0; }
}
`;
export const LOOKS2 = [
  ['D-one-panel', CSS2, 'D', ''],
  ['E-three-cards', CSS2, 'E', ''],
  ['F-two-cards', CSS2, 'F', ''],
  ['G-who-up-top', CSS2, 'G', ''],
];
