// The two sides (2026-11-28; owner: "seeing your guys against theirs with health bars dropping ... a simulation engine in the
// back"; mockup docs/mockups/2026-11-28-sim-fight.html): while an engine-2 fight plays, one strip under the map, our faces on
// the left and theirs on the right, each with a thin health bar; a face pulses when its unit acts and greys with a cross when
// they go down. Cards with names and lines were tried first the same day; the owner preferred a bigger map and faces only
// ("the health bars are the same as what's shown in the map"). Fed by the live stage as it plays (ui/fightstage.js deps: onUnits, onHp, onAct), so a card drains when the hit lands
// on the map. Picture only: it reads the cue and the stage's steps, never the rules, and never draws a number of its own.

import { portrait } from './art.js';
import { houndMapMarker, machinePortrait } from './machineart.js';
import { foeOutfit } from './foeart.js';
import { kindWord } from '../core/fighttext.js';
import { ENEMIES } from '../data/fights.js';

/** A heavy enemy (the gun drone, a raid's boss) is drawn bigger, on the map and in the strip (data/fights.js `heavy`). */
export const isHeavy = (kind) => !!ENEMIES[kind]?.heavy;

export const MACHINE_FINISH = {
  drone: { shell: 'corp white', light: '#3de8d8' },
  gunDrone: { shell: 'gunmetal', light: '#ff3d5f' },
  houndDrone: { shell: 'matte black', light: '#3de8d8' },
  policeDrone: { shell: 'matte black', light: '#3de8d8' }, // police variety (2026-12-10): the spotter in its livery
  policeGunDrone: { shell: 'police navy', light: '#3d7bff' }, // a big police raid's boss (2026-12-15): the gun drone in police colours
  juggernaut: { shell: 'corp white', light: '#3de8d8' }, // Veridian-Apex's (2026-12-15): their security's white
};

export function foeFace(seed, u, size, { map = false } = {}) {
  if (map && u.kind === 'houndDrone') return houndMapMarker(size);
  const id = `foe-${seed}-${u.n}`;
  if (Object.hasOwn(MACHINE_FINISH, u.kind)) {
    return machinePortrait(id, u.kind, { ...MACHINE_FINISH[u.kind], size }).svg;
  }
  // A human enemy wears their side's uniform (ui/foeart.js, 2026-12-10); a kind without one keeps the plain face.
  return portrait({ id, name: `${u.kind ?? 'foe'} ${u.n}`, age: 26 + ((seed + u.n * 7) % 20) }, { size, outfit: foeOutfit(u.kind, id) });
}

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
    el.className = `fsd__card fsd__card--${u.side}${u.heavy ? ' fsd__card--heavy' : ''}`;
    el.dataset.unit = u.id;
    el.setAttribute('role', 'img');
    el.dataset.name = u.name;
    el.innerHTML = `
      <span class="fsd__face">${u.face}</span>
      <span class="fsd__bar"><i class="fsd__ghost"></i><i class="fsd__fill"></i></span>`;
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
      const face = op ? portrait(op, { size: 34 }) : u.side === 'crew' ? '' : foeFace(st.seed ?? 0, u, 34);
      return { id, side: u.side === 'crew' ? 'ours' : 'them', name: name[0].toUpperCase() + name.slice(1), face, heavy: isHeavy(u.kind), ...h };
    });
    const k = list.map((u) => u.id).join(',');
    if (k !== key) {
      key = k;
      cards.clear();
      const col = (side, title) => `<section class="fsd__side fsd__side--${side}" aria-label="${title}"><div class="fsd__cards"></div><span class="fsd__up"></span></section>`;
      box.innerHTML = col('ours', 'Ours') + '<span class="fsd__vs" aria-hidden="true">vs</span>' + col('them', 'Theirs');
      for (const u of list) {
        const el = card(u);
        box.querySelector(`.fsd__side--${u.side} .fsd__cards`).append(el);
        cards.set(u.id, { el, fill: el.querySelector('.fsd__fill'), ghost: el.querySelector('.fsd__ghost'), max: u.max, f: null });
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
    if (c.max) c.el.setAttribute('aria-label', `${c.el.dataset.name}, ${Math.round(f * c.max)} of ${c.max} health`);
    if (f <= 0) c.el.classList.add('is-down');
  }

  function count() {
    for (const side of ['ours', 'them']) {
      const up = [...cards.values()].filter((c) => c.el.classList.contains(`fsd__card--${side}`) && !c.el.classList.contains('is-down')).length;
      const h = box.querySelector(`.fsd__side--${side} .fsd__up`);
      if (h) h.textContent = `${up} up`;
    }
  }

  /** Someone acted: their face pulses; the one they hit flashes (red for a hit, green for a heal). */
  function act(id, w) {
    const c = cards.get(id);
    if (!c) return;
    const pulse = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
    pulse(c.el, 'is-acting');
    const t = cards.get(w.to);
    if (t && (w.hit || w.fell)) pulse(t.el, 'is-struck');
    if (t && w.heal != null) pulse(t.el, 'is-healed');
    if (w.fell) { t?.el.classList.add('is-down'); count(); }
  }

  return { units, hp: (id, f) => { set(id, f); count(); }, act, hide: () => { box.hidden = true; key = ''; }, sideOf };
}
