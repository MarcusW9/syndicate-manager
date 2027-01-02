// The skills list on a runner's page (2026-11-19; drafts/PROPOSAL-runner-shaping.md step 3, the list layout the owner picked from
// three mock-ups). The five shared ability slots up top (save v127, 2026-12-12: moves and a payload, the moves numbered in the order
// they fire), then a column for each kind with every skill in the game and its stat gates as chips, held first; the specialisation
// keeps its own slot in its column. A read of core/abilities.js `skillMenu`. Since 2026-11-20 it is also where a skill is learned: at a
// level-up (core/levelup.js) a banner says so and an opened Ready row has a Learn button. Tap a row to open its full text under it
// (tap, not hover: iOS rule in CLAUDE.md).
import { keyBtn } from './keybtn.js';
import { skillMenu } from '../core/abilities.js';
import { levelUpOpen } from '../core/levelup.js';
import { MOVES, PAYLOADS, PASSIVES, ABILITY_SLOTS } from '../data/builds.js';
import { SPECIALISATIONS } from '../data/specialisations.js';
import { skillIcon } from './skillicons.js';
import { esc, statName } from './shared.js';
import { V } from './view.js';

const SLOT_LABEL = { move: 'Move', payload: 'Payload', spec: 'Spec' };
const PILL = { held: ['held', 'Held'], ready: ['ready', 'Ready'], locked: ['locked', 'Locked'] };
/** A full skill's pill word, by what is full (core/abilities.js skillMenu `why`). */
const FULL_WORD = { slots: 'Slots full', payload: 'Has payload', spec: 'Has spec' };
const NTH = ['1st', '2nd', '3rd', '4th', '5th'];

const KIT_WORD = { rifle: 'Rifle jobs', drone: 'Drone jobs', bow: 'Bow jobs', liner: 'Liner jobs', shotgun: 'Shotgun jobs', close: 'Close-fighting jobs', any: 'Overwatch jobs', charges: 'Loud jobs with charges', incendiary: 'Jobs fought with Incendiary' };
// A locked specialisation's jobs gate in its own words, where "<kit jobs> inside" or "on overwatch" reads wrong (2026-12-10, 2026-12-11).
const KIT_GAP = { any: 'jobs on overwatch', charges: 'loud jobs carrying charges', incendiary: 'jobs fought with Incendiary Rounds' };
const SOURCES = { move: MOVES, payload: PAYLOADS, passive: PASSIVES, spec: SPECIALISATIONS };

/** Each gate as a chip: green when met, red when short, with what they have beside what it takes. A specialisation's jobs on overwatch too. */
function gateChips(op, item) {
  const entries = Object.entries(item.needs);
  const chips = entries.map(([stat, need]) => {
    const have = op.stats?.[stat] ?? 0;
    return `<span class="gate ${have >= need ? 'gate--ok' : 'gate--no'}">${esc(statName(stat))} ${have}/${need}</span>`;
  });
  if (item.kit?.need) chips.push(`<span class="gate ${item.kit.have >= item.kit.need ? 'gate--ok' : 'gate--no'}">${esc(KIT_WORD[item.kit.kit] ?? 'Overwatch jobs')} ${Math.min(item.kit.have, item.kit.need)}/${item.kit.need}</span>`);
  return chips.join('') || '<span class="gate gate--ok">No stat gate</span>';
}

/** What an opened Ready row says: the Learn button at a level-up, else when the next one can come. Joss's line about it either way. */
function readyMore(op, item) {
  const joss = SOURCES[item.slot]?.[item.id]?.offer;
  const line = joss ? `<p class="muted small">Joss: "${esc(joss.replaceAll('{op}', op.handle))}"</p>` : '';
  if (op.freelance) return `${line}${keyBtn(`Learn ${item.name}`, '', { cls: 'skillrow__learn', wide: true, disabled: true })}<p class="muted small">Freelancers don't learn from us. Swear them in first.</p>`;
  return `${line}${keyBtn(`Learn ${item.name}`, `data-action="learn" data-id="${esc(`${item.slot}|${item.id}`)}"`, { cls: 'skillrow__learn', wide: true })}<p class="muted small">For good: a ${item.slot === 'spec' ? 'specialisation' : item.slot === 'passive' ? 'skill' : item.slot} is never replaced.</p>`;
}

// Status words in a skill's text open a small box saying what the status does (tap, not hover). The same rules as the fight screen's
// status chips (`view.status.*` in data/fightText.js), written for a card: whole sentences, "the enemy" and no stray "it".
const TERMS = {
  status: ['Status', 'Infected, burning, marked, exposed, shaken, pinned, chilled and frozen are statuses. A hit uses up exposed and frozen, so neither is enough on its own for Corrosive Rounds.'],
  infected: ['Infected', 'An infected enemy loses HP at the end of each round, starting the round after the infection. Infecting the same enemy again adds nothing.'],
  burning: ['Burning', 'A burning enemy loses HP at the end of each round, starting the round after catching fire. Setting the same enemy alight again adds nothing.'],
  marked: ['Marked', 'A mark does nothing alone. Breacher and Rout do more when their target is marked.'],
  exposed: ['Exposed', 'The next hit on an exposed enemy ignores the armour plate and does extra damage. That hit uses up the status.'],
  shaken: ['Shaken', 'A shaken enemy counts as gone when the group decides whether to run.'],
  pinned: ['Pinned', 'A pinned enemy loses the next action.'],
  chilled: ['Chilled', 'A chilled enemy\'s turn is delayed by a round. If another chilling attack hits that enemy before the delayed turn, the enemy freezes. Bosses never freeze.'],
  frozen: ['Frozen', 'A frozen enemy loses its next action. The next hit on that enemy ignores armour, lands double and shatters the enemy. The ice thaws a round after the lost action.'],
};
const TERM_WORDS = new RegExp(`\\b(${Object.keys(TERMS).join('|')})\\b`, 'gi');
/** A skill's text with its status words as buttons, and the box for the one tapped. */
function termText(desc) {
  const used = [];
  const html = esc(desc).replace(TERM_WORDS, (w) => {
    const k = w.toLowerCase(); if (!used.includes(k)) used.push(k);
    return `<button class="term${V.skillTerm === k ? ' is-open' : ''}" data-action="skill-term" data-id="${k}" aria-expanded="${V.skillTerm === k}">${w}</button>`;
  });
  const t = TERMS[V.skillTerm];
  const box = t && used.includes(V.skillTerm) ? `<div class="tipcard" role="note"><strong>${t[0]}</strong><p>${esc(t[1])}</p></div>` : '';
  return `<p>${html}</p>${box}`;
}

/** Why a locked skill is locked, in one line: a place that is taken, or the stats (or overwatch jobs) still short. */
function lockedWhy(item) {
  const gaps = item.missing.map((m) => `${statName(m.stat)} ${m.have} of ${m.need}`);
  if (item.kit && item.kit.have < item.kit.need) gaps.push(KIT_GAP[item.kit.kit] ? `${KIT_GAP[item.kit.kit]} ${item.kit.have} of ${item.kit.need}` : `${(KIT_WORD[item.kit.kit] ?? 'overwatch jobs').toLowerCase()} ${item.kit.inside ? 'inside' : 'on overwatch'} ${item.kit.have} of ${item.kit.need}`);
  const short = gaps.length ? `Still short: ${gaps.join(', ')}.` : '';
  const taken = !item.full ? '' : item.why === 'spec' ? 'They already have a specialisation, and it is for good.'
    : item.why === 'payload' ? 'They already carry a payload, and a runner carries one at most. Once learned, it is not replaced.'
      : `All ${ABILITY_SLOTS} of their ability slots are taken. Once learned, a skill is not replaced.`;
  return [short, taken].filter(Boolean).join(' ');
}

// Since 2026-12-11 (the owner's pick S-A of docs/mockups/2026-12-11-person-tabs/): a column for each kind (Move, Payload,
// Specialisation), its held slot on top and that kind's skills under it, held first; the head counts the Ready ones. The All /
// Held / Ready / Locked filter went with it: a kind's column is short enough to read whole.
const KINDS = [['move', 'Move'], ['payload', 'Payload'], ['passive', 'Always on'], ['spec', 'Specialisation']];
const ORDER = { held: 0, ready: 1, locked: 2 };

export function renderSkills(op) {
  const menu = skillMenu(op);
  const nameOf = Object.fromEntries(menu.items.map((i) => [`${i.slot}:${i.id}`, i.name]));
  const open = menu.items.find((i) => V.skillOpen === `${op.id}|${i.id}`);
  // A tile: one of the five ability slots (a held move numbered in the order it fires, the payload, or empty), or the specialisation's own.
  const tile = ({ slot: kind, id }, label) => `<div class="skillslot${id ? '' : ' skillslot--empty'}">
        <small>${label}</small>
        ${id ? skillIcon(id, 40) : '<svg class="skillbadge skillbadge--empty" viewBox="0 0 48 48" width="40" height="40" aria-hidden="true" focusable="false"><path d="M3 3h33l9 9v33H3z"/><path d="M24 17v14M17 24h14"/></svg>'}
        <span>${id ? esc(nameOf[`${kind}:${id}`]) : 'Empty'}</span>
      </div>`;
  const five = menu.held.filter((h) => h.slot !== 'spec');
  let nth = 0;
  const used = five.filter((h) => h.id).length;
  const strip = `<div class="opcol skillfive">
        <div class="opcol__h"><h2>Ability slots</h2><span class="opcol__count"><b>${used} of ${ABILITY_SLOTS}</b> used</span></div>
        <div class="skillslots skillslots--five">${five.map((h) => tile(h, h.slot === 'move' ? `${NTH[nth++]} move` : h.slot === 'payload' ? 'Payload' : h.slot === 'passive' ? 'Always on' : 'Slot')).join('')}</div>
        <p class="muted small skillfive__note">Moves, a payload and always-on skills share these ${ABILITY_SLOTS} slots (one payload at most). In a fight their moves go off by themselves, in the order learned. The specialisation has its own place.</p>
      </div>`;
  const slot = (kind) => {
    if (kind !== 'spec') return '';
    const id = menu.held.find((h) => h.slot === kind)?.id ?? null;
    return `<div class="skillslot${id ? '' : ' skillslot--empty'}">
        <small>${SLOT_LABEL[kind]}</small>
        ${id ? skillIcon(id, 40) : '<svg class="skillbadge skillbadge--empty" viewBox="0 0 48 48" width="40" height="40" aria-hidden="true" focusable="false"><path d="M3 3h33l9 9v33H3z"/><path d="M24 17v14M17 24h14"/></svg>'}
        <span>${id ? esc(nameOf[`${kind}:${id}`]) : 'Empty'}</span>
      </div>`;
  };
  const row = (i) => {
    const on = i === open;
    const [cls, word] = i.full && !i.missing.length ? ['locked', FULL_WORD[i.why] ?? 'Full'] : PILL[i.state];
    return `<li class="skillrow skillrow--${i.state}${on ? ' is-open' : ''}">
          <button class="skillrow__btn" data-action="skill-open" data-id="${esc(`${op.id}|${i.id}`)}" aria-expanded="${on}">
            <span class="skillbadge-wrap">${skillIcon(i.id, 32)}</span>
            <span class="skillrow__main"><strong>${esc(i.name)}</strong>
              <span class="skillrow__gates">${gateChips(op, i)}</span></span>
            <span class="skillpill skillpill--${cls}">${word}</span>
          </button>
          ${on ? `<div class="skillrow__more">${termText(i.desc)}${i.slot === 'move' ? '<p class="muted small">No button: it goes off by itself when its moment comes in a fight.</p>' : i.slot === 'payload' ? '<p class="muted small">No button: it works on every hit by itself.</p>' : i.slot === 'passive' ? '<p class="muted small">No button: it works by itself in a fight.</p>' : ''}${i.state === 'held' && i.slot === 'spec' && op.spec?.day ? `<p class="muted small">Theirs since day ${op.spec.day}.</p>` : ''}${i.state === 'locked' ? `<p class="muted small">${esc(lockedWhy(i))}</p>` : i.state === 'ready' ? readyMore(op, i) : ''}</div>` : ''}
        </li>`;
  };
  const cols = KINDS.map(([kind, label]) => {
    const list = menu.items.filter((i) => i.slot === kind).sort((a, b) => ORDER[a.state] - ORDER[b.state]);
    const ready = list.filter((i) => i.state === 'ready').length;
    return `<div class="opcol skillcol"><div class="opcol__h"><h2>${label}</h2><span class="opcol__count">${ready ? `<b>${ready} ready</b> · ` : ''}${list.length}</span></div>
        ${slot(kind)}
        <ul class="skilllist">${list.map(row).join('') || '<li class="muted small">Nothing here.</li>'}</ul>
      </div>`;
  }).join('');
  return `${levelUpOpen(op) ? `<div class="levelup" role="status"><strong>New skill</strong><span>${esc(op.handle)} can learn a new skill. Tap a skill marked Ready, then tap Learn.</span></div>` : ''}
      ${strip}
      <div class="opcols skillcols">${cols}</div>`;
}
