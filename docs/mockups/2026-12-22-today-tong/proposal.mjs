// The proposed Today and Tong, as swaps into src/ui/dispatch.js and src/ui/hallscreens.js while the page loads (build.mjs).
const once = (src, a, b) => { if (src.split(a).length !== 2) throw new Error(`not found once: ${a.slice(0, 70)}`); return src.replace(a, b); };
const SLICE = `const mkArt = (k) => (districtArt(k) ?? '').replace(/^<svg(?![^>]*preserveAspectRatio)/, '<svg preserveAspectRatio="xMidYMid slice"');`;

/** Today: the week over a picture of the home district; the red frame only when something waits for an answer. */
export function swapToday(src) {
  src = once(src, '<div class="dsp-week">${weekParts().days}</div>', `<section class="mk-sky" aria-label="The week"><span class="mk-sky__art" aria-hidden="true">\${mkArt(SAFEHOUSE_DISTRICT)}</span>
      <p class="mk-sky__t">\${esc(cityName(SAFEHOUSE_DISTRICT))}<span>\${freeToday().length} of \${state.crew.length} runners free</span></p>
      <div class="dsp-week">\${weekParts().days}</div></section>`);
  src = once(src, '<section class="dsp-needs" aria-label="Needs you">', '<section class="dsp-needs ${mkCalm ? "is-calm" : ""}" aria-label="${mkCalm ? "All quiet" : "Needs you"}">');
  src = once(src, '<h1 class="dsp-needs__h">Needs you</h1>', '<h1 class="dsp-needs__h">${mkCalm ? "All quiet" : "Needs you"}</h1>');
  src = once(src, '  const gear = newGearRow(gearUi, state);', '  const gear = newGearRow(gearUi, state);\n  const mkCalm = !count && !openRaids(state).some((r) => !r.plan && r.answer !== "paid");');
  if (!/import \{[^}]*openRaids/.test(src)) src = `import { openRaids } from '../core/raids.js';\n${src}`;
  return `${src}\n${SLICE}\n`;
}

/** Tong: its name over a picture of home, with the rank; what needs an answer; then the halls beside a plain weekly bill that matches the top bar. */
export function swapTong(src) {
  src = once(src, 'export function renderTong() {', 'function renderTongWas() {');
  src = once(src, '>Halls // </span>${halls.length} of', '>Our halls · </span>${halls.length} of');
  src = once(src, '>Open a hall // </span>', '>Open a hall · </span>');
  // halls we can't open yet: a line each
  src = once(src, 'return `<li class="tx-tr tx-tr--open">', `if (!can.ok) return \`<li class="mk-locked">\${hallMark(d, { dim: true })}<span class="tx-cap">\${esc(cityName(d))}</span><span class="mk-locked__n"><b class="tx-amber">\${money(site.deposit)}</b> · \${site.beds} beds</span><span class="tx-why">\${esc(can.reason)}</span></li>\`;
        return \`<li class="tx-tr tx-tr--open">`);
  return `import { billDue } from '../core/week.js';\n${src}
${SLICE}
export function renderTong() {
  const tab = ['halls', 'armoury', 'office'].includes(V.tongTab) ? V.tongTab : 'halls';
  const halls = state.halls ?? [], rank = rankOf(state), place = pyramidOn(state) ? ourPlace(state) : null;
  const ri = TONG_RANKS.findIndex((r) => r.id === rank.id), next = TONG_RANKS[ri + 1];
  const body = tab === 'halls' ? renderHalls() : tab === 'office' ? renderBackOffice(state)
    : renderArmoury({ ...gearUi, embedded: true, tab: V.armouryTab, stashOpen: V.stashOpen, sellPick: V.sellPick, subTabs, face }, state);
  const raids = openRaids(state).filter((r) => r.answer !== 'paid' && hallIn(state, r.district));
  const unseen = unseenGear(state).length, elders = backroomWages(state), due = billDue(state), bill = { ...due, total: due.total + elders };
  return \`<div class="jx tx mk-tong mk-tong--\${tab}">
    <header class="mk-hero"><span class="mk-hero__art" aria-hidden="true">\${mkArt(HOME_HALL)}</span>
      <div class="mk-hero__who"><h1>\${esc(tongNameOf(state))}<button data-action="tong-rename" aria-label="Rename the tong">✎</button></h1>
        <p><b>\${halls.length}</b> hall\${halls.length === 1 ? '' : 's'} · <b>\${residentsTotal()}/\${totalBeds()}</b> beds</p></div>
      <button class="mk-hero__rank" data-action="our-table" aria-label="See the full rankings">
        <span class="mk-hero__place">\${place ? \`<b>\${ordinal(place.place)}</b> of \${place.of} in the \` : ''}<b>\${esc(rank.name)}</b> ›</span>
        <span class="tx-rungs__g" aria-hidden="true">\${TONG_RANKS.map((r, i) => \`<i class="\${i === ri ? 'is-ours' : i < ri ? 'on' : ''}"></i>\`).join('')}</span>
        \${next ? \`<span class="mk-hero__next">Next up: \${esc(next.name)}</span>\` : ''}</button></header>
    \${raids.map((r) => \`<button class="mk-alert" data-action="hall-page" data-id="\${esc(r.district)}">\${hallMark(r.district, { raid: true })}<span><b>A raid on \${esc(hallLabel(r.district))}</b><small>\${esc(raidWhen(r))} · \${r.plan ? 'plan set' : 'no plan yet'}</small></span><em>\${r.plan ? 'Change' : 'Set a plan'} ›</em></button>\`).join('')}
    <div class="jx-head">\${subTabs('Tong sections', 'tong-tab', [['halls', 'Halls'], ['armoury', 'Armoury', unseen], ['office', NAMES.backOffice]], tab)}</div>
    <div class="jx-cols tx-cols"><div class="tx-main">\${body}</div>
      \${tab === 'halls' ? \`<aside class="jx-side tx-side"><section class="mk-bill" aria-label="Due Sunday"><h2>Due Sunday</h2>
        <p><span>Wages</span><b>\${esc(money(bill.wages))}</b></p><p><span>Rent</span><b>\${esc(money(bill.rent))}</b></p>\${elders ? \`<p><span>Elders</span><b>\${esc(money(elders))}</b></p>\` : ''}
        <p class="mk-bill__sum"><span>Total</span><b>\${esc(money(bill.total))}</b></p>
        <p class="mk-bill__note">\${state.cash >= bill.total ? 'Covered by the cash on hand.' : \`\${esc(money(bill.total - state.cash))} short.\`}</p></section></aside>\` : ''}</div>
  </div>\`;
}
`;
}

export const CSS = `
/* small labels: a size up and brighter */
.tx-lbl, .tx-mono, .tx-unit, .tx-seat__ch, .tx-grp, .tx-rungs__ends, .tx-arm .stashrow__tier { font-size: .72rem !important; letter-spacing: .08em !important; color: #a39ca9 !important; }
.tx-th, .rx-th { font-size: .74rem !important; letter-spacing: .12em !important; color: #8fb0ac !important; }
.tx-chip, .tx-home { font-size: .7rem !important; } .tx-chip--dim { color: #a39ca9 !important; }
.mk-tong .jx-ph__pre { color: #e8e4e6; } .mk-tong--armoury .jx-ph__pre { display: none; }
.dboard__head { font-size: .74rem !important; color: #8fb0ac !important; } .dsp-row__tag { font-size: .78rem !important; }
/* plain panels: no ticks, no cut corner; the full dress is for the one main thing on a screen */
.dispatch .dfeed, .mk-tong .jx-panel { clip-path: none !important; border: 1px solid #26252b; background: #131217; }
.mk-tong .jx-panel::before, .mk-tong .jx-panel::after, .dispatch .dfeed::before, .dispatch .dfeed::after { display: none !important; }

/* Today */
.has-mk .topbar .week, .has-mk .topbar .week__note { display: none; } /* the week and the bills are right below */
.dispatch .dsp-head { display: none; }
.mk-sky { order: 1; position: relative; overflow: hidden; display: grid; align-content: end; gap: 6px; min-height: 176px; padding: 14px 16px 0; border: 1px solid #26252b; }
.mk-sky__art, .mk-hero__art { position: absolute; inset: 0; z-index: 0; }
.mk-sky__art > *, .mk-hero__art > * { width: 100%; height: 100%; object-fit: cover; object-position: 50% 45%; display: block; filter: brightness(1.75) saturate(1.35); }
.mk-sky::after { content: ''; position: absolute; inset: 0; background: linear-gradient(180deg, #0a0b0e00 0%, #0a0b0e26 38%, #0a0b0edb 68%, #0a0b0ef5 100%); }
.mk-sky > :not(.mk-sky__art) { position: relative; z-index: 1; }
.mk-sky__t { display: flex; align-items: baseline; flex-wrap: wrap; gap: 2px 12px; margin: 0; font: 700 1.7rem var(--display); letter-spacing: .06em; text-transform: uppercase; color: #fff; text-shadow: 0 1px 8px #000; }
.mk-sky__t span { font: 500 .95rem Inter, system-ui, sans-serif; letter-spacing: 0; text-transform: none; color: #d8d2d8; }
.mk-sky .dsp-week { order: 0; margin: 0; } .mk-sky .dsp-days { border-bottom: 0; border-top-color: #ffffff2e; }
.mk-sky .dsp-day__d { color: #cfc9d0; } .mk-sky .dsp-day__w { color: #b8b1ba; } .mk-sky .is-today .dsp-day__d { color: #fff; }
.mk-sky .is-warn .dsp-day__w { color: var(--dsp-amber); } .mk-sky .is-danger .dsp-day__w { color: #ff8a7e; }
.dsp-needs.is-calm { margin: 0; padding: 0; }
.is-calm > .dsp-frame__tab, .is-calm > .dsp-frame__side, .is-calm > .dsp-frame__hazard, .dsp-needs__ch { display: none; }
.is-calm .dsp-frame { background: #26252b; clip-path: none; } .is-calm .dsp-frame__in { padding: 0; clip-path: none; } .is-calm .dsp-frame__line { padding: 0; background: none; clip-path: none; }
/* the news fills the left column under it on a wide screen; a phone keeps its order */
@media (min-width: 1000px) { .dispatch:not(.has-open) .dispatch__side { display: contents; } .dispatch__main { grid-area: 1 / 1; } .dispatch__side > .dsp-list { grid-area: 2 / 1; } .dispatch__side > .dfeed { grid-area: 1 / 2 / span 2; } .dispatch__grid { grid-template-rows: auto 1fr; } }
.is-calm .dsp-frame__card::after { display: none; }
.is-calm .dsp-frame__card { clip-path: none; background: #131217; } .is-calm .dsp-needs__h { color: var(--dsp-teal); }

/* Tong */
.mk-hero { position: relative; overflow: hidden; display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 10px 24px; min-height: 172px; padding: 16px 18px; clip-path: polygon(0 0, calc(100% - 16px) 0, 100% 16px, 100% 100%, 0 100%); }
.mk-hero::after { content: ''; position: absolute; inset: 0; background: linear-gradient(180deg, #0a0b0e00 0%, #0a0b0e33 34%, #0a0b0ed9 66%, #0a0b0ef2 100%); }
.mk-hero > :not(.mk-hero__art) { position: relative; z-index: 1; }
.mk-hero h1 { display: flex; align-items: center; margin: 0; font: 700 2.1rem/1.05 var(--display); letter-spacing: .05em; text-transform: uppercase; color: #fff; text-shadow: 0 1px 10px #000; }
.mk-hero h1 button { width: 44px; height: 44px; border: 0; background: none; color: #d8d2d8; font-size: 1.1rem; cursor: pointer; }
.mk-hero p { margin: 0; color: #d8d2d8; } .mk-hero p b { color: #fff; }
.mk-hero__rank { display: grid; gap: 7px; width: min(100%, 330px); min-height: 44px; padding: 0; border: 0; background: none; color: #d8d2d8; font: inherit; text-align: left; cursor: pointer; }
.mk-hero__rank b { color: #fff; } .mk-hero__next { font-size: .84rem; color: #b8b1ba; } .mk-hero .tx-rungs__g i:not(.on):not(.is-ours) { background: #ffffff33; }
.mk-tong--armoury .mk-hero, .mk-tong--office .mk-hero { min-height: 104px; }
.mk-tong--armoury .tx-cols, .mk-tong--office .tx-cols { grid-template-columns: minmax(0, 1fr); }
.mk-tong .jx-head .subtabs { width: 100%; } .mk-tong .jx-head .subtab { flex: 0 1 auto; }
.mk-alert { display: flex; align-items: center; gap: 14px; width: 100%; min-height: 64px; padding: 10px 16px; border: 1px solid var(--dsp-red); border-left-width: 5px; background: #221417; color: var(--text); font: inherit; text-align: left; cursor: pointer; }
.mk-alert .lmk { width: 48px; height: 44px; flex: none; } .mk-alert span { flex: 1; } .mk-alert b, .mk-alert small { display: block; } .mk-alert b { font-size: 1.05rem; } .mk-alert small { font-size: .88rem; color: #e0b0aa; } .mk-alert em { flex: none; font: 700 .86rem var(--display); letter-spacing: .1em; text-transform: uppercase; color: #ff8a7e; }
.mk-locked { display: grid; grid-template-columns: 40px minmax(0, 1fr) auto 150px; align-items: center; gap: 4px 14px; min-height: 52px; padding: 6px 16px; border-bottom: 1px dashed #24282d; }
.mk-locked:last-child { border-bottom: 0; } .mk-locked .lmk { width: 36px; height: 33px; } .mk-locked .tx-cap { font-size: .95rem; color: #b6bfc3; } .mk-locked__n { font-size: .88rem; color: var(--muted); } .mk-locked .tx-why { text-align: right; }
.mk-tong .tx-th--open { display: none; }
.mk-bill { padding: 14px 16px; border: 1px solid #26252b; background: #131217; }
.mk-bill h2 { margin: 0 0 6px; font: 700 1.05rem var(--display); letter-spacing: .06em; text-transform: uppercase; color: #d9e6e4; }
.mk-bill p { display: flex; justify-content: space-between; margin: 0; padding: 7px 0; color: var(--muted); border-top: 1px solid #222126; } .mk-bill b { color: var(--text); font: 700 1.05rem var(--display); font-variant-numeric: tabular-nums; }
.mk-bill .mk-bill__sum, .mk-bill__sum b { color: var(--text); } .mk-bill .mk-bill__sum b { color: #e2b257; font-size: 1.25rem; } .mk-bill .mk-bill__note { border: 0; padding: 0; font-size: .86rem; }
@media (max-width: 699px) {
  .mk-sky__art > *, .mk-hero__art > * { height: 185%; }
  .mk-sky::after, .mk-hero::after { background: linear-gradient(180deg, #0a0b0e00 0%, #0a0b0e1a 24%, #0a0b0ee0 50%, #0a0b0efa 66%); }
  .mk-hero::after { background: linear-gradient(180deg, #0a0b0e00 0%, #0a0b0e1a 22%, #0a0b0ed9 44%, #0a0b0efa 60%); }
  .mk-sky { min-height: 178px; padding: 12px 10px 0; } .mk-sky__t { font-size: 1.4rem; }
  .mk-hero { min-height: 216px; align-content: flex-end; padding: 14px; } .mk-hero h1 { font-size: 1.7rem; }
  .mk-tong .jx-head .subtab { flex: 1 1 auto; }
  .mk-alert { padding: 10px 12px; gap: 10px; } .mk-alert .lmk { display: none; }
  .mk-locked { grid-template-columns: 36px minmax(0, 1fr) auto; } .mk-locked .lmk { grid-row: 1 / 3; } .mk-locked .tx-why { grid-column: 2 / -1; text-align: left; }
}
`;
