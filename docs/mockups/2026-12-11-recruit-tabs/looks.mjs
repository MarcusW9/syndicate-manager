// The looks: [file name, css, variant]. BUILD runs in the page (vite serves the game's modules, so it imports them) and gives the recruit's
// page tabs like a runner's: Overview (as it is), Skills (ui/skills.js on the recruit: what their stats already open), Gear (ui/gear.js on
// what they bring, read only) and Compare (their stats against your best in the role and the whole crew; what hiring costs). Off Overview the
// header goes slim, the terms with Hire, Haggle and Pass on one line. A has four tabs, Compare in three columns; B has three (the gear they
// bring sits under the scout's view on Overview), Compare as one table across.
export async function BUILD(v) {
  const [look, tab] = v.split('-');
  const { state, V } = await import('/src/ui/view.js');
  const { ratedStat } = await import('/src/core/crew.js');
  const { STAT_INFO, STAT_LINE, STAT_GROUPS, statShort, statLabel, judgementWord } = await import('/src/data/stats.js');
  const { ROLE_PROFILES } = await import('/src/data/recruitPools.js');
  const { weeklyBill } = await import('/src/core/time.js');
  const { signingFee, STARTING_ROSTER_CAP } = await import('/src/core/recruits.js');
  const { loadoutOf, itemTitle } = await import('/src/core/gear.js');
  const { gearArt } = await import('/src/ui/art.js');
  const r = state.recruits.find((x) => x.id === V.openRecruitId);
  const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const yen = (n) => `¥${Math.round(n).toLocaleString('en-GB')}`;
  const page = document.querySelector('.oppage');
  const panel = page.querySelector('.oppanel');
  const cols = panel.querySelector('.opcols');

  // the tabs, under the header, as a runner's
  const TABS = look === 'A' ? [['overview', 'Overview'], ['skills', 'Skills'], ['gear', 'Gear'], ['compare', 'Compare']] : [['overview', 'Overview'], ['skills', 'Skills'], ['compare', 'Compare']];
  const tabs = el(`<div class="oppanel__tabs"><div class="subtabs" role="group">${TABS.map(([k, n]) => `<button class="subtab ${k === tab ? 'is-on' : ''}" aria-pressed="${k === tab}">${n}</button>`).join('')}</div></div>`);
  panel.querySelector('.ophd').after(tabs);

  // B: what they bring as small tiles under the scout's view, where there is room (no Gear tab)
  if (look === 'B') {
    const about = cols.querySelector('.opcol--about');
    const brings = [...about.querySelectorAll('p.body')].find((p) => p.textContent.startsWith('Brings their own'));
    if (brings && r.brings?.length) {
      const gear = loadoutOf(structuredClone(state), r.brings);
      const items = [gear.armour, ...gear.implants, ...gear.bag.map((x) => x.item)].filter(Boolean);
      brings.remove(); cols.children[2].append(el(`<div class="mk-brings"><h3 class="opsub"><span>Brings their own</span></h3><ul>${items.map((it) => `<li><span class="mk-brings__pic">${gearArt(it, { width: 72 }) ?? ''}</span><span>${itemTitle(it)}</span></li>`).join('')}</ul></div>`));
    }
  }
  if (tab === 'overview') return;

  // the slim header: the terms on one line
  page.classList.add('oppage--slim', 'mk-slimr');
  const terms = panel.querySelector('.ophd__terms');
  const hire = terms.querySelector('.ophd__hire'); hire.textContent = `Hire · ${yen(signingFee(r))}`;
  const acts = [...terms.querySelectorAll('.ophd__acts .tx-btn')];
  terms.replaceWith(el(`<div class="mk-terms"><p><b>${yen(r.wage)}</b>/week <span>+ ${yen(signingFee(r))} now</span></p></div>`));
  panel.querySelector('.mk-terms').append(...acts);

  const col = (label, inner, right = '', cls = '') => `<div class="opcol ${cls}"><div class="opcol__h"><h2>${label}</h2>${right}</div>${inner}</div>`;
  let body;
  if (tab === 'skills') {
    const { renderSkills } = await import('/src/ui/skills.js');
    body = el(`<div>${renderSkills(r)}</div>`);
    const note = el(`<p class="mk-strip"><b>Before you hire</b> Ready: ${r.handle}'s stats already meet the gates, so they can learn it at their first level-up with you. Locked: what they would still have to grow into.</p>`);
    body.prepend(note);
  } else if (tab === 'gear') {
    const { renderLoadout } = await import('/src/ui/gear.js');
    const { gearUi } = await import('/src/ui/shared.js');
    const fake = { ...structuredClone(r), id: 'mk-recruit', gear: loadoutOf(structuredClone(state), r.brings ?? []) };
    body = el(`<div>${renderLoadout(gearUi, state, fake)}</div>`);
    body.querySelectorAll('button').forEach((b) => { b.disabled = true; b.removeAttribute('data-action'); });
    const heads = body.querySelectorAll('.opcol__h h2');
    heads[2].textContent = 'What they bring';
    body.querySelectorAll('.gearcols .opcol:nth-child(3) p.muted.small').forEach((p) => p.remove());
    body.querySelector('.gearcols .opcol:nth-child(3)').append(el(`<p class="opnote">It comes with them when you hire ${r.handle}, theirs to carry. Anything else comes from the stash, after the hire.</p>`));
    body.querySelectorAll('.bag__cell').forEach((c) => c.setAttribute('aria-label', 'Empty'));
  } else { // compare
    const crew = state.crew.filter((o) => !o.freelance);
    const same = crew.filter((o) => o.role === r.role);
    const prof = ROLE_PROFILES[r.role];
    const key = [prof.primary, ...prof.secondary];
    const bestOf = (list, k) => list.reduce((b, o) => (!b || ratedStat(o, k) > ratedStat(b, k) ? o : b), null);
    const roleBest = bestOf(same, prof.primary);
    const keys = (g) => STAT_LINE.filter((k) => STAT_INFO[k].group === g && r.stats[k] !== undefined);
    const val = (o, k) => (STAT_INFO[k].inWords ? judgementWord(ratedStat(o, k)) : ratedStat(o, k));
    const diff = (a, b) => { const d = a - b; return d === 0 ? '<i class="mk-d">=</i>' : `<i class="mk-d ${d > 0 ? 'is-up' : 'is-down'}">${d > 0 ? '+' : '−'}${Math.abs(d)}</i>`; };
    const bar = (n) => `<span class="mk-bar"><span style="width:${n * 5}%"></span></span>`;
    const bill = weeklyBill(state);
    const cap = state.rosterCap ?? STARTING_ROSTER_CAP;
    const fee = signingFee(r);
    const cold = r.expiresDay - state.day;
    const costs = [
      ['Wage', `${yen(r.wage)}/week`, `the crew averages ${yen(crew.reduce((a, o) => a + o.wage, 0) / Math.max(1, crew.length))}`],
      ['Signing fee', yen(fee), `cash ${yen(state.cash)} → ${yen(state.cash - fee)}`],
      ['Weekly bill', `${yen(bill.total)} → ${yen(bill.total + r.wage)}`, `+${Math.round((r.wage / bill.total) * 100)}% a week`],
      ['Beds', `${crew.length} of ${cap} taken`, crew.length < cap ? `${cap - crew.length} free` : 'none free'],
      ['The lead', cold <= 0 ? 'goes cold today' : `goes cold in ${cold} day${cold === 1 ? '' : 's'}`, ''],
    ];
    if (look === 'A') {
      const row = (k) => {
        const them = ratedStat(r, k); const best = roleBest ? ratedStat(roleBest, k) : null;
        if (STAT_INFO[k].inWords) return `<div class="mk-row"><i>${statShort(k)}</i><span class="mk-word">${judgementWord(them)}</span><em class="mk-wordbest">${roleBest ? judgementWord(best) : ''}</em></div>`;
        return `<div class="mk-row${key.includes(k) ? ' is-key' : ''}"><i>${statShort(k)}</i>${bar(them)}<b>${them}</b><em>${best ?? ''}</em>${best === null ? '<span></span>' : diff(them, best)}</div>`;
      };
      const group = (g) => (keys(g).length ? `<p class="glance__h">${STAT_GROUPS.find((x) => x.id === g).label}</p>${keys(g).map(row).join('')}` : '');
      const vs = `<div class="mk-vshead"><span></span><span></span><b>${r.handle}</b><em>${roleBest?.handle ?? '—'}</em><span></span></div><div class="mk-vs"><div>${['weapons', 'tech', 'support'].map(group).join('')}</div><div>${['physical', 'mental'].map(group).join('')}</div></div>`;
      const rank = (k) => {
        const sorted = [...crew, r].sort((a, b) => ratedStat(b, k) - ratedStat(a, k));
        const at = sorted.indexOf(r) + 1; const top = sorted.find((o) => o !== r);
        return `<li><span class="mk-rk">${at === 1 ? '1st' : at === 2 ? '2nd' : at === 3 ? '3rd' : `${at}th`}</span><span><b>${statLabel(k)} ${ratedStat(r, k)}</b> of ${sorted.length} on the crew${at === 1 && top ? `, ahead of ${top.handle} (${ratedStat(top, k)})` : top ? `; ${sorted[0].handle} leads with ${ratedStat(sorted[0], k)}` : ''}</span></li>`;
      };
      const fills = !same.length ? `No ${r.role} on the crew: ${r.handle} would be the first.` : `${same.length === 1 ? 'A second' : `Number ${same.length + 1} of the`} ${r.role}${same.length === 1 ? '' : 's'}, beside ${same.map((o) => o.handle).join(' and ')}.`;
      body = el(`<div><div class="opcols mk-compare">
        ${col(roleBest ? `Against ${roleBest.handle}, your best ${r.role}` : 'Their numbers', vs, '', 'mk-col--vs')}
        ${col('Where they would stand', `<p class="opread">${fills}</p><h3 class="opsub"><span>A ${r.role}'s stats</span></h3><ul class="list list--plain mk-ranks">${key.map(rank).join('')}</ul>`)}
        ${col('What it costs', `<dl class="mk-cost">${costs.map(([k, a, b]) => `<div><dt>${k}</dt><dd><b>${a}</b>${b ? `<span>${b}</span>` : ''}</dd></div>`).join('')}</dl>`)}
      </div></div>`);
    } else { // B: one table across, the costs as a strip above it
      const bestCrew = (k) => bestOf(crew, k);
      const row = (k) => {
        const them = ratedStat(r, k); const rb = roleBest; const cb = bestCrew(k);
        const cell = (o) => (o ? `<td><b>${val(o, k)}</b> <small>${o.handle}</small></td>` : '<td>—</td>');
        return `<tr class="${key.includes(k) ? 'is-key' : ''}"><th>${statShort(k)}</th><td class="mk-them">${STAT_INFO[k].inWords ? '' : bar(them)}<b>${val(r, k)}</b></td>${cell(rb)}${cell(cb)}<td>${STAT_INFO[k].inWords || !rb ? '' : diff(them, ratedStat(rb, k))}</td></tr>`;
      };
      const table = (gs) => `<table class="mk-table"><thead><tr><th></th><th>${r.handle}</th><th>Best ${r.role}</th><th>Best on crew</th><th></th></tr></thead>${gs.map((g) => `<tbody><tr class="mk-g"><th colspan="5">${STAT_GROUPS.find((x) => x.id === g).label}</th></tr>${keys(g).map(row).join('')}</tbody>`).join('')}</table>`;
      body = el(`<div>
        <div class="mk-coststrip">${costs.map(([k, a, b]) => `<div><dt>${k}</dt><dd><b>${a}</b>${b ? ` <span>${b}</span>` : ''}</dd></div>`).join('')}</div>
        <div class="opcols mk-compare mk-compare--b">${col('Weapons · Tech', table(['weapons', 'tech']))}${col('Support · Physical', table(['support', 'physical']))}${col('Mental', table(['mental']))}</div>
      </div>`);
    }
  }
  cols.replaceWith(...body.childNodes);
}

const MONO = "ui-monospace, 'SF Mono', Menlo, Consolas, monospace";
const CSS = `
/* the slim header on a recruit: the terms and the three buttons on one line */
.mk-slimr .ophd__side { width: auto; }
.mk-terms { display: flex; align-items: center; gap: 8px; }
.mk-terms p { margin: 0 8px 0 0; white-space: nowrap; font-size: 0.9rem; }
.mk-terms p span { color: var(--muted); font-size: 0.82rem; }
.mk-terms .tx-btn { min-height: 44px; padding: 0 14px; white-space: nowrap; }
.mk-terms .ophd__hire { order: 3; }
.mk-strip { margin: 0; padding: 8px 16px; border-top: 1px solid var(--dsp-hair); font-size: 0.86rem; color: var(--muted); }
.mk-strip b { margin-right: 10px; font: 600 0.62rem ${MONO}; letter-spacing: 0.14em; text-transform: uppercase; color: var(--dsp-teal); }
/* B: what they bring, as tiles in About */
.mk-brings ul { list-style: none; margin: 0 0 6px; padding: 0; display: flex; gap: 8px; flex-wrap: wrap; }
.mk-brings li { display: flex; align-items: center; gap: 8px; min-height: 44px; padding: 2px 10px 2px 2px; background: #0f0e12; border: 1px solid var(--dsp-hair); font-size: 0.78rem; }
.mk-brings__pic svg, .mk-brings__pic img { display: block; width: 64px; height: auto; max-height: 38px; }
/* Compare A: their numbers against your best in the role */
.mk-vshead, .mk-row { display: grid; grid-template-columns: 32px minmax(0, 1fr) 24px 24px 30px; align-items: center; gap: 6px; }
.mk-vshead { margin: -4px 0 2px; font: 600 0.56rem ${MONO}; letter-spacing: 0.1em; text-transform: uppercase; color: var(--dsp-faint); }
.mk-vshead b { grid-column: 3; color: #e3eeec; font-weight: 600; text-align: right; } .mk-vshead em { grid-column: 4; font-style: normal; text-align: right; }
.mk-vs { display: grid; grid-template-columns: 1fr 1fr; column-gap: 18px; }
.mk-vs .glance__h { margin: 6px 0 2px; }
.mk-row { min-height: 20px; font-size: 0.8rem; }
.mk-row i { font: 600 0.6rem ${MONO}; letter-spacing: 0.08em; color: var(--dsp-faint); font-style: normal; }
.mk-row.is-key i { color: var(--dsp-teal); }
.mk-row b { text-align: right; font: 700 0.86rem var(--display); }
.mk-row em { text-align: right; font-style: normal; color: var(--muted); }
.mk-row .mk-word { grid-column: 2 / 4; color: var(--dsp-teal); }
.mk-row .mk-wordbest { grid-column: 4 / 6; justify-self: start; white-space: nowrap; }
.mk-bar { height: 6px; background: #1b1a20; } .mk-bar span { display: block; height: 100%; background: var(--dsp-teal); opacity: 0.7; }
.mk-d { font: 600 0.7rem ${MONO}; font-style: normal; text-align: right; color: var(--dsp-faint); }
.mk-d.is-up { color: #6fd08a; } .mk-d.is-down { color: #ff7a8a; }
.mk-ranks li { display: grid; grid-template-columns: 40px 1fr; gap: 8px; padding: 6px 0; border-bottom: 1px solid var(--dsp-hair); font-size: 0.86rem; }
.mk-rk { font: 700 1rem var(--display); color: var(--dsp-amber); }
.mk-cost { margin: 0; display: grid; gap: 0; }
.mk-cost > div { display: grid; grid-template-columns: 96px 1fr; gap: 10px; padding: 8px 0; border-bottom: 1px solid var(--dsp-hair); }
.mk-cost dt { font: 600 0.6rem/1.8 ${MONO}; letter-spacing: 0.12em; text-transform: uppercase; color: var(--dsp-faint); }
.mk-cost dd { margin: 0; display: grid; } .mk-cost dd b { font-size: 0.95rem; } .mk-cost dd span { font-size: 0.78rem; color: var(--muted); }
/* Compare B: one table across */
.mk-coststrip { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); border-top: 1px solid var(--dsp-hair); }
.mk-coststrip > div { padding: 8px 16px; } .mk-coststrip > div + div { border-left: 1px solid var(--dsp-hair); }
.mk-coststrip dt { font: 600 0.56rem ${MONO}; letter-spacing: 0.12em; text-transform: uppercase; color: var(--dsp-faint); }
.mk-coststrip dd { margin: 2px 0 0; font-size: 0.86rem; } .mk-coststrip dd span { display: block; font-size: 0.72rem; color: var(--muted); }
.mk-table { width: 100%; border-collapse: collapse; font-size: 0.8rem; }
.mk-table thead th { font: 600 0.54rem ${MONO}; letter-spacing: 0.1em; text-transform: uppercase; color: var(--dsp-faint); text-align: left; padding: 0 4px 4px; }
.mk-table .mk-g th { padding: 8px 4px 2px; font: 600 0.56rem ${MONO}; letter-spacing: 0.12em; text-transform: uppercase; color: var(--dsp-faint); text-align: left; border-bottom: 1px solid var(--dsp-hair); }
.mk-table tr:not(.mk-g) > * { padding: 2px 4px; border-bottom: 1px solid #1c1b20; }
.mk-table tbody th { width: 34px; font: 600 0.6rem ${MONO}; color: var(--dsp-faint); text-align: left; }
.mk-table tr.is-key th { color: var(--dsp-teal); }
.mk-table td small { color: var(--muted); font-size: 0.7rem; }
.mk-them { display: flex; align-items: center; gap: 6px; } .mk-them .mk-bar { flex: 1; min-width: 30px; }
@media (max-width: 1250px) {
  .mk-terms .tx-btn { padding: 0 10px; }
  .mk-coststrip > div { padding: 6px 10px; }
}
@media (max-width: 900px) {
  .mk-terms { flex-wrap: wrap; }
  .mk-terms p { width: 100%; }
  .mk-terms .tx-btn { flex: 1; }
  .mk-coststrip { grid-template-columns: 1fr 1fr; }
  .mk-vs { grid-template-columns: 1fr; }
}
`;
export const LOOKS = [
  ['recruit-now', '', ''],
  ['A-overview', CSS, 'A-overview'],
  ['A-skills', CSS, 'A-skills'],
  ['A-gear', CSS, 'A-gear'],
  ['A-compare', CSS, 'A-compare'],
  ['B-overview', CSS, 'B-overview'],
  ['B-compare', CSS, 'B-compare'],
];
