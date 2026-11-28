// The two sides (2026-11-28; owner: "seeing your guys against theirs with health bars dropping ... a simulation engine in the
// back"; mockup docs/mockups/2026-11-28-sim-fight.html, look A on phones, columns on wide screens): while an engine-2 fight
// plays, a card per unit under the map, ours then theirs, each with the face, the name, one draining health bar and what they
// just did. Fed by the live stage as it plays (ui/fightstage.js deps: onUnits, onHp, onAct), so a card drains when the hit lands
// on the map. Picture only: it reads the cue and the stage's steps, never the rules, and never draws a number of its own.

import { portrait } from './art.js';
import { kindWord } from '../core/fighttext.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/** An enemy's face, the same one its token wears on the map (fightstage.js foeToken). */
export const foeFace = (seed, u, size) => portrait({ id: `foe-${seed}-${u.n}`, name: `${u.kind ?? 'foe'} ${u.n}`, age: 26 + ((seed + u.n * 7) % 20) }, { size });

/**
 * Bind the sides to their box (.watch__sides). crew(id): the operative for a runner id (for the face and handle), or null.
 * Returns the stage's hooks: units(cue) when a round's picture starts, hp(id, f) as a bar drains, act(id, what) as someone acts.
 */
export function createSides(box, { crew }) {
  if (!box) return null;
  let key = '';
  const cards = new Map(); // id -> { el, fill, ghost, num, doing, max, f }
  const sideOf = (id) => (id.startsWith('e:') ? 'them' : 'ours');

  function card(u) {
    const el = document.createElement('div');
    el.className = `fsd__card fsd__card--${u.side}`;
    el.dataset.unit = u.id;
    el.innerHTML = `
      <span class="fsd__face">${u.face}</span>
      <span class="fsd__name">${esc(u.name)}</span>
      <span class="fsd__bar"><i class="fsd__ghost"></i><i class="fsd__fill"></i></span>
      <span class="fsd__num"></span>
      <span class="fsd__doing">${esc(u.doing ?? '')}</span>`;
    return el;
  }

  /** The units on the stage (re-laid only when who is fighting changes: a new wave, someone off the map). */
  function units(cue) {
    const st = cue?.stage;
    if (!st?.units) return;
    const hpOf = new Map([
      ...(cue.runners ?? []).map((r) => [r.id, { hp: r.hpExact ?? r.hp, max: r.maxExact ?? r.max, down: r.down, name: r.handle }]),
      ...(cue.guards ?? []).map((g) => [`e:${g.n}`, { hp: g.hpExact ?? g.hp, max: g.maxExact ?? g.max, down: g.out }]),
    ]);
    const list = Object.entries(st.units).filter(([id]) => hpOf.has(id)).map(([id, u]) => {
      const h = hpOf.get(id);
      const op = u.side === 'crew' ? crew(id) : null;
      const name = op?.handle ?? h.name ?? `${kindWord(u.kind ?? 'foe')} ${u.n ?? ''}`.trim();
      const face = op ? portrait(op, { size: 30 }) : u.side === 'crew' ? '' : foeFace(st.seed ?? 0, u, 30);
      return { id, side: u.side === 'crew' ? 'ours' : 'them', name: name[0].toUpperCase() + name.slice(1), face, ...h };
    });
    const k = list.map((u) => u.id).join(',');
    if (k !== key) {
      key = k;
      cards.clear();
      const col = (side, title) => `<section class="fsd__side fsd__side--${side}"><h4 class="fsd__head">${title}<span class="fsd__up"></span></h4><div class="fsd__cards"></div></section>`;
      box.innerHTML = col('ours', 'Ours') + col('them', 'Theirs');
      for (const u of list) {
        const el = card(u);
        box.querySelector(`.fsd__side--${u.side} .fsd__cards`).append(el);
        cards.set(u.id, { el, fill: el.querySelector('.fsd__fill'), ghost: el.querySelector('.fsd__ghost'), num: el.querySelector('.fsd__num'), doing: el.querySelector('.fsd__doing'), max: u.max, f: null });
      }
    }
    for (const u of list) {
      const c = cards.get(u.id);
      if (!c) continue;
      c.max = u.max ?? c.max;
      set(u.id, u.max ? Math.max(0, u.hp) / u.max : 0, true);
      c.el.classList.toggle('is-down', !!u.down);
    }
    box.hidden = false;
    count();
  }

  function set(id, f, quiet = false) {
    const c = cards.get(id);
    if (!c || f == null || Number.isNaN(f)) return;
    const was = c.f ?? f;
    c.f = f;
    c.fill.style.transform = `scaleX(${f})`;
    if (quiet || f >= was) c.ghost.style.transform = `scaleX(${f})`;
    else { c.ghost.style.transform = `scaleX(${was})`; clearTimeout(c.t); c.t = setTimeout(() => { c.ghost.style.transform = `scaleX(${f})`; }, 450); }
    c.el.classList.toggle('is-low', f <= 0.5 && f > 0.25);
    c.el.classList.toggle('is-crit', f <= 0.25);
    if (c.max) c.num.textContent = `${Math.round(f * c.max)}/${c.max}`;
    if (f <= 0) c.el.classList.add('is-down');
  }

  function count() {
    for (const side of ['ours', 'them']) {
      const up = [...cards.values()].filter((c) => c.el.classList.contains(`fsd__card--${side}`) && !c.el.classList.contains('is-down')).length;
      const h = box.querySelector(`.fsd__side--${side} .fsd__up`);
      if (h) h.textContent = ` · ${up} up`;
    }
  }

  const nameOf = (id) => cards.get(id)?.el.querySelector('.fsd__name')?.textContent ?? '';

  /** Someone acted: their card says what, in a few words, and lights for a moment. */
  function act(id, w) {
    const c = cards.get(id);
    if (!c) return;
    const who = nameOf(w.to);
    const text = w.heal != null ? (w.to === id ? `Patched up${w.heal ? `, +${w.heal}` : ''}` : `Patched ${who}${w.heal ? `, +${w.heal}` : ''}`)
      : w.fell ? `Put ${who} down`
        : w.hit ? `${w.crit ? 'Clean hit' : 'Hit'} on ${who}${w.amount ? `, ${w.amount}` : ''}`
          : w.absorbed ? `${who}'s armour took it` : w.shield ? `${who}'s shield took it` : `Shot at ${who}, missed`;
    c.doing.textContent = text;
    c.el.classList.remove('is-acting'); void c.el.offsetWidth; c.el.classList.add('is-acting');
    if (w.fell) { cards.get(w.to)?.el.classList.add('is-down'); count(); }
  }

  return { units, hp: (id, f) => { set(id, f); count(); }, act, hide: () => { box.hidden = true; key = ''; }, sideOf };
}
