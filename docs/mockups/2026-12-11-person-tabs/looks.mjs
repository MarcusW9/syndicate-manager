// The looks: [file name, css, the variant BUILD lays out ('' for the tab as it is), the tab]. BUILD runs in the page and moves the
// game's own pieces of the tab (skill rows and slots, worn tiles and the bag, the record, highlights, trust, history) into ruled columns
// like the Overview's (`.opcols`, `.opcol`, `.opsub`). On these tabs the header goes slim (one line: face, name, line, status,
// condition, Swear in), since the full one is on Overview; `S-A-fullhead` keeps it, to compare.
export async function BUILD(v) {
  const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const col = (label, nodes, right = '', cls = '') => { const c = el(`<div class="opcol ${cls}"><div class="opcol__h"><h2>${label}</h2>${right}</div></div>`); c.append(...nodes.filter(Boolean)); return c; };
  const sub = (label) => el(`<h3 class="opsub"><span>${label}</span></h3>`);
  const page = document.querySelector('.oppage');
  if (!v.endsWith('fullhead')) page.classList.add('mk-slim');
  const body = document.querySelector('.opbody');
  body.classList.add('mk-tab', `mk-tab--${v}`);
  const cols = (n, list) => { const c = el(`<div class="opcols mk-cols mk-cols--${n}"></div>`); c.append(...list); return c; };

  if (v.startsWith('S')) { // Skills
    const lvl = body.querySelector('.levelup');
    const slots = [...body.querySelectorAll('.skillslot')];
    const filt = body.querySelector('.subtabs');
    const rows = [...body.querySelectorAll('.skillrow')];
    const kind = (r) => r.querySelector('.skillrow__main small').textContent.trim().toLowerCase();
    const ul = (list) => { const u = el('<ul class="skilllist"></ul>'); u.append(...list); return u; };
    const strip = lvl ? (lvl.classList.add('mk-lvl'), lvl) : null;
    body.replaceChildren();
    if (v.startsWith('S-A')) { // a column for each kind: what they hold in it, then what they could learn
      if (strip) body.append(strip);
      body.append(cols(3, ['move', 'payload', 'spec'].map((k, i) => {
        const list = rows.filter((r) => kind(r) === k);
        const ready = list.filter((r) => r.classList.contains('skillrow--ready')).length;
        slots[i].classList.add('mk-slot');
        return col(k === 'spec' ? 'Specialisation' : k[0].toUpperCase() + k.slice(1), [slots[i], ul(list)], `<span class="mk-count">${ready ? `<b>${ready} ready</b> · ` : ''}${list.length}</span>`);
      })));
    } else { // B: what they hold on the left; every skill in two columns on the right, the filter in its head
      const held = el('<div class="mk-held"></div>'); slots.forEach((s) => s.classList.add('mk-slot')); held.append(...slots);
      filt.classList.add('mk-filter');
      body.append(cols('held', [col('Held', [strip, held], '', 'mk-col--held'), col('Skills', [filt, ul(rows)], '', 'mk-col--list')]));
    }
  } else if (v.startsWith('G')) { // Gear
    const worn = body.querySelector('.loadout--worn');
    const head = body.querySelector('.bag__head'); const count = head.querySelector('span').textContent;
    const bag = body.querySelector('.bag');
    const list = body.querySelector('.bag__list');
    const notes = [...body.querySelectorAll(':scope > p.muted.small')];
    worn.classList.add('mk-worn');
    body.replaceChildren();
    if (v === 'G-A') { // worn | carried | what it all does
      body.append(cols(3, [col('Worn', [worn]), col('Carried', [bag], `<span class="mk-count">${count}</span>`), col('What they carry', [list, ...notes])]));
    } else { // B: the bag first, with its list under it; worn on the right
      body.append(cols(2, [col('Carried', [bag, list], `<span class="mk-count">${count}</span>`, 'mk-col--bag'), col('Worn', [worn, ...notes])]));
    }
  } else { // Career
    const path = body.querySelector('.pathcard');
    const rec = body.querySelector('.record');
    const grid = rec.querySelector('.recgrid');
    const highs = rec.querySelector('.highlights');
    const recNotes = [...rec.querySelectorAll(':scope > p')];
    const hs = [...body.querySelectorAll(':scope > h2')];
    const trust = hs.find((h) => h.textContent === 'Trust')?.nextElementSibling;
    const hist = body.querySelector('.ophistory');
    // History as a timeline: the day in monospace, the newest 12, then All
    const items = [...hist.children];
    items.forEach((li) => { const m = /^Day (\d+): (.*)$/.exec(li.textContent); if (m) li.innerHTML = `<span class="mk-day">Day ${m[1]}</span><span>${m[2]}</span>`; });
    const shown = v === 'C-A' ? 10 : 12;
    items.slice(shown).forEach((li) => li.remove());
    const all = el(`<button class="h2link mk-all">All ${items.length} ›</button>`);
    grid.querySelectorAll('.recstat').forEach((r) => r.classList.add('mk-rec'));
    body.replaceChildren();
    if (v === 'C-A') { // path and record | highlights and trust | history
      body.append(cols(3, [col('Path', [path, sub('Record'), grid]), col('Highlights', [highs, ...recNotes.slice(0, 1), sub('Trust'), trust]), col('History', [hist, all])]));
    } else { // B: the record on the left (path, numbers, highlights, trust); the history on the right
      body.append(cols(2, [col('Record', [path, grid, sub('Highlights'), highs, ...recNotes.slice(0, 1), sub('Trust'), trust], '', 'mk-col--rec'), col('History', [hist, all])]));
    }
  }
}

const MONO = "ui-monospace, 'SF Mono', Menlo, Consolas, monospace";
const CSS = `
/* the slim header on Skills, Gear and Career: one line */
.mk-slim .ophd { grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: 4px 16px; padding: 10px 16px; }
.mk-slim .ophd > .face { width: 56px; height: 56px; }
.mk-slim .ophd__who h1 { font-size: 1.1rem; }
.mk-slim .ophd__who { display: grid; grid-template-columns: auto 1fr; align-items: baseline; column-gap: 14px; }
.mk-slim .ophd__who h1 { grid-column: 1 / -1; }
.mk-slim .ophd__line { margin: 2px 0 0; font-size: 0.86rem; }
.mk-slim .ophd__tags { margin: 0; }
.mk-slim .ophd__tags .famebadge { display: none; }
.mk-slim .ophd__note { display: none; }
.mk-slim .ophd__side { width: auto; grid-auto-flow: column; align-items: center; gap: 12px; }
.mk-slim .ophd__cond { grid-template-columns: repeat(4, auto); gap: 4px 14px; padding: 6px 10px; width: auto; }
.mk-slim .ophd__cond .jx-gauge i { width: 6px; height: 7px; }
.mk-slim .ophd__oath { width: auto; grid-template-columns: auto; }
.mk-slim .ophd__oath p { display: none; }
.mk-tab { padding: 0; }
.mk-cols { border-top: 0; }
.mk-cols--2 { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
.mk-cols--held { grid-template-columns: minmax(250px, 0.32fr) minmax(0, 1fr); }
.mk-count { font: 600 0.62rem ${MONO}; letter-spacing: 0.12em; text-transform: uppercase; color: var(--dsp-faint); }
.mk-count b { color: var(--warn, #f5c542); font-weight: 600; }
/* skills: compact rows */
.mk-tab .skilllist { margin: 6px 0 0; gap: 3px; }
.mk-tab .skillrow { background: #0f0e12; border-color: var(--dsp-hair); }
.mk-tab .skillrow__btn { grid-template-columns: 32px minmax(0, 1fr) auto; gap: 10px; align-items: center; padding: 4px 8px; min-height: 44px; }
.mk-tab .skillbadge-wrap svg { width: 32px; height: 32px; display: block; }
.mk-tab .skillrow__main { display: flex; flex-wrap: wrap; align-items: center; gap: 2px 8px; }
.mk-tab .skillrow__main strong { font-size: 0.86rem; }
.mk-tab .skillrow__main small { display: none; }
.mk-tab--S-B .skillrow__main small { display: inline; font: 600 0.56rem ${MONO}; letter-spacing: 0.12em; text-transform: uppercase; margin-left: 6px; }
.mk-tab .gate { font-size: 9.5px; padding: 0 4px; }
.mk-tab .skillpill { margin: 0; font-size: 9px; padding: 2px 6px; }
.mk-tab .skillpill--locked { background: none; border: 1px solid var(--dsp-hair); }
.mk-lvl { margin: 0; padding: 8px 16px; border: 0; border-bottom: 1px solid var(--dsp-hair); clip-path: none; display: flex; gap: 12px; align-items: baseline; }
.mk-col--held .mk-lvl { display: grid; gap: 2px; margin: 0 0 8px; border: 1px solid var(--warn); padding: 8px 10px; }
.mk-slot { grid-template-columns: 40px minmax(0, 1fr); grid-template-rows: auto auto; grid-template-areas: 'i k' 'i n'; justify-items: start; align-items: center; text-align: left; gap: 0 10px; padding: 4px 8px; margin-bottom: 6px; background: #0f0e12; border: 1px solid var(--dsp-hair); }
.mk-slot small { grid-area: k; font: 600 0.56rem ${MONO}; letter-spacing: 0.12em; }
.mk-slot svg { grid-area: i; width: 40px; height: 40px; }
.mk-slot span { grid-area: n; font: 700 0.86rem var(--display); letter-spacing: 0.04em; text-transform: uppercase; }
.mk-slot:not(.skillslot--empty) { border-color: color-mix(in srgb, var(--dsp-teal) 55%, transparent); }
.mk-held { display: grid; }
.mk-col--list .skilllist { grid-template-columns: 1fr 1fr; }
.mk-filter { margin: 0 0 4px; }
.mk-filter .subtab { min-height: 44px; font-size: 0.7rem; }
/* gear */
.mk-worn { grid-template-columns: 1fr; gap: 6px; }
.mk-worn .loadout__tile { grid-template-columns: 56px minmax(0, 1fr); grid-template-areas: 'c n' 'c i' 'c e' 'c p'; column-gap: 12px; align-items: center; background: #0f0e12; border-color: var(--dsp-hair); }
.mk-worn .loadout__name { grid-area: n; font: 600 0.56rem ${MONO}; letter-spacing: 0.12em; }
.mk-worn .loadout__cell { grid-area: c; width: 56px; }
.mk-worn .loadout__item { grid-area: i; font-size: 0.82rem; }
.mk-worn .loadout__eff { grid-area: e; }
.mk-worn .loadout__perks, .mk-worn .tiertag { grid-area: p; }
.mk-worn .loadout__tile.is-empty { background: transparent; }
.mk-tab .bag { --bagcell: 64px; }
.mk-col--bag .bag { --bagcell: 72px; }
.mk-tab .bag__list { margin-top: 0; gap: 8px; font-size: 0.82rem; }
.mk-col--bag .bag__list { margin-top: 12px; }
.mk-tab .bag__list li { padding: 6px 0; border-bottom: 1px solid var(--dsp-hair); }
.mk-tab .opcol > p.muted.small { margin: 8px 0 0; font-size: 0.76rem; }
/* career */
.mk-tab .pathcard { border: 0; padding: 0; margin: 0; }
.mk-tab .pathcard .meter { grid-template-columns: 88px 1fr 40px; }
.mk-tab .recgrid { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0; margin: 0; border: 1px solid var(--dsp-hair); background: #0f0e12; }
.mk-rec { min-height: 0; padding: 6px 10px; border-right: 1px solid var(--dsp-hair); border-bottom: 1px solid var(--dsp-hair); flex-direction: column-reverse; }
.mk-rec:nth-child(3n) { border-right: 0; }
.mk-rec .recstat__n { font: 700 1.05rem var(--display); }
.mk-rec .muted { font: 600 0.54rem ${MONO} !important; letter-spacing: 0.1em; text-transform: uppercase; color: var(--dsp-faint) !important; }
.mk-col--rec .recgrid { grid-template-columns: repeat(5, minmax(0, 1fr)); margin-top: 10px; }
.mk-col--rec .mk-rec:nth-child(3n) { border-right: 1px solid var(--dsp-hair); } .mk-col--rec .mk-rec:nth-child(5n) { border-right: 0; }
.mk-tab .highlights { margin: 0; display: grid; gap: 6px; }
.mk-tab .highlights li { padding: 6px 10px; border-left: 2px solid var(--dsp-amber); background: #0f0e12; font-size: 0.86rem; }
.mk-tab .opcol > p.muted.small { font-size: 0.76rem; }
.mk-tab .opcol .list--plain li { font-size: 0.86rem; }
.mk-tab .pathcard .meter__label, .mk-tab .pathcard .meter__value { font-size: 0.8rem; }
.mk-tab .pathcard p { margin: 0 0 6px; }
.mk-tab .ophistory { margin: 0; display: grid; gap: 0; }
.mk-tab .ophistory li { display: grid; grid-template-columns: 58px minmax(0, 1fr); gap: 10px; padding: 4px 0; border-bottom: 1px solid #1f1d23; font-size: 0.82rem; line-height: 1.35; }
.mk-day { font: 600 0.64rem/1.9 ${MONO}; letter-spacing: 0.1em; text-transform: uppercase; color: var(--dsp-faint); }
.mk-all { margin-top: 6px; }
@media (max-width: 1250px) {
  .mk-slim .ophd__cond { display: none; }
  .mk-slim .ophd { padding: 8px 16px; }
  .mk-slim .ophd > .face { width: 48px; height: 48px; }
  .mk-lvl { padding: 6px 16px; }
  .mk-tab .ophistory li { padding: 3px 0; }
}
@media (max-width: 900px) {
  .mk-cols--2, .mk-cols--held { grid-template-columns: minmax(0, 1fr); }
  .mk-col--list .skilllist { grid-template-columns: 1fr; }
  .mk-slim .ophd { grid-template-columns: auto minmax(0, 1fr); }
  .mk-slim .ophd__side { grid-column: 1 / -1; justify-content: stretch; }
  .mk-slim .ophd__oath, .mk-slim .ophd__oath .tx-btn { width: 100%; }
  .mk-tab .bag, .mk-col--bag .bag { --bagcell: min(72px, calc((100vw - 76px) / var(--cols))); }
}
`;
export const LOOKS = [
  ['skills-now', '', '', 'skills'],
  ['S-A-by-kind', CSS, 'S-A', 'skills'],
  ['S-A-fullhead', CSS, 'S-A-fullhead', 'skills'],
  ['S-B-held-and-list', CSS, 'S-B', 'skills'],
  ['gear-now', '', '', 'gear'],
  ['G-A-three-columns', CSS, 'G-A', 'gear'],
  ['G-B-bag-first', CSS, 'G-B', 'gear'],
  ['career-now', '', '', 'career'],
  ['C-A-three-columns', CSS, 'C-A', 'career'],
  ['C-B-record-and-history', CSS, 'C-B', 'career'],
];
