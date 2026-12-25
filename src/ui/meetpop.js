// Joss's plan, the events under What it tests (2026-12-09, owner; by skill since 2026-12-23): each row shows its risk as four lit bars (the Read's gauge), and a tap
// on the row opens a box over the panel saying why it is rated so: who handles it, what a failure costs, what would lift it,
// the dice, and a key to the four levels. Mockup: docs/mockups/2026-12-09-risk-labels/why.html.
import { statLabel } from '../data/stats.js';
import { incidentById } from '../core/incidents.js';
import { successChance, riskLabel } from '../core/risk.js';
import { esc, riskWord } from './shared.js';

export const RISK_STEPS = { low: 1, moderate: 2, high: 3, extreme: 4 };
const LEVELS = ['low', 'moderate', 'high', 'extreme'];

/** What a level means, for the key. */
const MEANS = {
  low: 'gets through at least 3 times in 4',
  moderate: 'gets through more often than not',
  high: 'fails more often than not',
  extreme: 'fails most of the time',
};

/** Four bars, lit to the level; the count reads without the colour. */
export const gauge = (level, cls = '') => `<span class="jx-gauge ${cls}" aria-hidden="true">${[1, 2, 3, 4].map((i) => `<i class="${i <= (RISK_STEPS[level] ?? 0) ? 'on' : ''}"></i>`).join('')}</span>`;

/** A row's bars as the tap target's end, with the word for screen readers. */
export const meetBars = (level) => `<span class="jx-risk jx-risk--${esc(level)} pmeet__g">${gauge(level)}<span class="sr-only">${esc(riskWord(level))} risk</span></span>`;

/** What an unsaved failure of this encounter costs (data/incidents.js `fail`), as a sentence. */
function failCost(r) {
  const inc = incidentById(r.id);
  const f = inc?.fail ?? { alert: 1 };
  const who = r.handler?.op.handle ?? 'whoever handles it';
  const also = [];
  if (f.heat) also.push(`heat goes up by ${f.heat}`);
  if (f.payCut) also.push(`the pay drops by ${Math.round(f.payCut * 100)}%`);
  if (f.neural) also.push(`${who} takes ${f.neural} neural load`);
  if (f.injury && !r.fight) also.push(`${who} can be hurt`); // with guards in it, the fight replaces the wound (core/mission.js)
  const lead = r.withSave ? 'If that fails too' : 'If it fails';
  const parts = [r.fight ? 'it turns into a fight' : '', f.alert ? 'the alert goes up' : '', ...also].filter(Boolean);
  if (!parts.length) return '';
  const list = parts.length < 2 ? parts[0] : `${parts.slice(0, -1).join(', ')} and ${parts.at(-1)}`;
  return `<p class="muted">${lead}, ${esc(list)}.${f.alert ? ' A higher alert makes the rest of the job harder.' : ''}</p>`;
}

/** The lowest stat that makes this roll low risk (gets through at least 3 times in 4; core/risk.js). */
export const lowNeeds = (diff) => {
  let v = Math.floor(diff) - 10;
  while (riskLabel(successChance(v, diff)) !== 'low') v++;
  return v;
};

/** A note's label and its number ("Chromed +2" → ['Chromed', '+2']); a note with no number keeps it all as the label. */
const splitNote = (note) => {
  const m = /^(.*?)\s*([+−-]\d+)(.*)$/.exec(note);
  return m ? [`${m[1]}${m[3]}`.trim(), m[2]] : [note, ''];
};

/** The best going's number, summed one line at a time: their own stat, then each thing that moves it (owner, 2026-12-15). */
function sumList(h, stat) {
  const own = h.op.stats?.[h.stat];
  const lines = (h.notes ?? []).flatMap((n) => n.split(', ')).map(splitNote);
  if (own == null || !lines.length) return `<p class="muted">${esc(h.op.handle)} handles it.</p>`;
  const row = (label, n, cls = '') => `<li class="${cls}"><span>${esc(label)}</span><b>${esc(n)}</b></li>`;
  return `<ul class="pmeetpop__sum">${row(`${h.op.handle}'s ${stat}`, String(own))}${lines.map(([l, n]) => row(l.charAt(0).toUpperCase() + l.slice(1), n)).join('')}${row('Total', String(h.value), 'is-total')}</ul>`;
}

/**
 * The box's body for an encounter row (core/squad.js coverage row). It leads with the stat the roll wants against the best
 * going (owner, 2026-12-15: the roll's own level beside the row's, which counts the fight after a failure, read as a contradiction).
 */
function rowBody(r) {
  if (!r.handler) return '<p>Nobody going has the right stat for this. Bring someone who does.</p>';
  const h = r.handler;
  const stat = statLabel(h.stat);
  const needs = lowNeeds(r.diff);
  const out = [`<dl class="pmeetpop__stat"><div><dt>${esc(stat)} needed</dt><dd>${needs}</dd></div><div class="${h.value >= needs ? 'is-ok' : 'is-short'}"><dt>Best going</dt><dd>${h.value} <span>${esc(h.op.handle)}</span></dd></div></dl>`];
  out.push(sumList(h, stat));
  out.push(`<p class="muted">${esc(stat)} ${needs} gets through at least 3 times in 4.</p>`);
  if (r.fight?.forced) out.push('<p class="muted">On a loud run it is a fight either way. A good roll means the crew gets the jump.</p>');
  else {
    if (r.withSave) out.push(`<p class="muted">If it fails, ${esc(r.withSave.op.handle)} gets a try at saving it.</p>`);
    out.push(failCost(r));
  }
  if (r.fight && !r.fight.forced) out.push(`<p>Counting the fight, it is ${esc(riskWord(r.effective))} risk.</p>`);
  else if (r.effective !== r.risk) out.push(`<p>Counting all that, it is ${esc(riskWord(r.effective))} risk.</p>`);
  out.push(`<p class="pmeetpop__dice">${r.need >= 20 ? 'Only a 20 on a d20 does it.' : `Needs ${r.need} or more on a d20.`}</p>`);
  return out.join('');
}

/** The box's body for the job's own crises (ui/plan.js crisesRow). */
function crisesBody(c) {
  return `<p>${esc(c.who)}</p><p class="muted">The job's own crises are rolled on its key stats, by whoever is best at each. Each one gives you a choice, with a way out.</p>`;
}

/**
 * The box over the panel for row `key` ('crises' or a coverage row's index), or '' when it is gone (the plan changed under it).
 * A full-window scrim under it (drawn after it, so ✕ takes the focus first) closes it (tap outside), as does ✕ and Escape (ui/app.js).
 */
export function meetPop(key, cov, crises) {
  const r = key === 'crises' ? null : cov.rows[Number(key)];
  if (key === 'crises' ? !crises : !r) return '';
  const name = key === 'crises' ? crises.name : r.name;
  const level = key === 'crises' ? crises.level : r.effective;
  const keyRows = LEVELS.map((l) => `<span class="jx-risk jx-risk--${l}">${gauge(l)}</span><b class="${l === level ? 'is-on' : ''}">${esc(riskWord(l))}</b><span class="${l === level ? 'is-on' : ''}">${esc(MEANS[l])}</span>`).join('');
  return `<div class="pmeetpop" role="dialog" aria-label="${esc(name)}: ${esc(riskWord(level))} risk">
      <div class="pmeetpop__h"><p class="pmeetpop__t">${esc(name)}${key !== 'crises' && r.danger ? ' <span class="cover__danger" aria-label="danger">⚠</span>' : ''} <span class="jx-risk jx-risk--${esc(level)}">${gauge(level)}<em>${esc(riskWord(level))}</em></span></p>
        <button class="pmeetpop__x" data-action="meet-pop" data-id="close" aria-label="Close">✕</button></div>
      ${key === 'crises' ? crisesBody(crises) : rowBody(r)}
      <div class="pmeetpop__key" aria-label="What the risks mean">${keyRows}</div>
    </div>
    <button class="pmeetpop__scrim" data-action="meet-pop" data-id="close" tabindex="-1" aria-label="Close"></button>`;
}

/**
 * Puts an open box beside its row (from ui/plan.js fitPlan, after each render, and on scroll and resize). The box is fixed to
 * the window and lives outside the plan panel, whose cut corner (clip-path) would clip it: under the row, or above it where
 * there is more room there, its right edge on the row's; a phone gets the width of the window less a margin.
 */
export function placeMeetPop(rootEl) {
  if (typeof window === 'undefined') return;
  const pop = rootEl?.querySelector?.('.pmeetpop');
  const row = rootEl?.querySelector?.('.pmeet__row[aria-expanded="true"]');
  if (!pop || !row) return;
  const place = () => {
    if (!pop.isConnected || !row.isConnected) { window.removeEventListener('scroll', place, true); window.removeEventListener('resize', place); return; }
    const m = 8;
    const r = row.getBoundingClientRect();
    const vw = document.documentElement.clientWidth;
    const vh = window.innerHeight;
    const w = Math.min(340, vw - 2 * m);
    pop.style.width = `${w}px`;
    pop.style.left = `${Math.max(m, Math.min(r.right - w, vw - w - m))}px`;
    const below = vh - r.bottom - m;
    const above = r.top - m;
    pop.style.maxHeight = '';
    const h = pop.scrollHeight;
    // Too tall for either side (a phone in landscape): over the row, the window's height less the margins, scrolling inside.
    if (Math.max(below, above) - 4 < Math.min(h, 240)) { pop.style.top = `${m}px`; pop.style.maxHeight = `${vh - 2 * m}px`; return; }
    const down = below >= h || below >= above;
    pop.style.maxHeight = `${(down ? below : above) - 4}px`;
    pop.style.top = down ? `${r.bottom + 4}px` : `${Math.max(m, r.top - 4 - Math.min(h, above - 4))}px`;
  };
  place();
  window.addEventListener('scroll', place, { capture: true, passive: true });
  window.addEventListener('resize', place, { passive: true });
}
