// Engine 2's text filling (the wording itself is data/fightText.js).
// Kept in core because it is logic: src/data/ is content only.
//
// Slots are {name}. A plural switch reads {n:one|many}: it prints "one" when the slot is 1, else "many"
// ("{n} {n:shot|shots}"). A line starts with a capital, so a slot at the start can be lowercase.

import { FIGHT_TEXT, FIGHT_TEXT_VARIANTS } from '../data/fightText.js';
import { hash } from './rng.js';

const fillText = (text, slots) => text
  .replace(/\{(\w+):([^|}]*)\|([^}]*)\}/g, (_, k, one, many) => (Number(slots[k]) === 1 ? one : many))
  .replace(/\{(\w+)\}/g, (_, k) => (slots[k] ?? `{${k}}`));
const capital = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/** A line or threat as text: its key's wording with its slots. An unknown key reads as the key. */
export const lineText = (key, slots = {}) => {
  // A line about someone doing something to themself (the medic patching their own wounds) reads its `.self` wording where there is one,
  // never "Ticket keeps Ticket steady" (2026-11-19).
  const self = slots.who != null && slots.who === slots.target && (FIGHT_TEXT[`${key}.self`] || FIGHT_TEXT_VARIANTS[`${key}.self`]) ? `${key}.self` : key;
  const text = wording(self, slots);
  // {ride}: what the crew boards on an extraction (b.ride, a job's `pickup`); the van unless the job says otherwise. Filled after the
  // wording is picked, so the van's variant picks stay as they were.
  return text ? capital(fillText(text, slots.ride == null ? { ...slots, ride: 'van' } : slots)) : key;
};

/** A key's wording: its one text, or, where the owner wrote variants, one picked by a stable hash of the key and slots (cosmetic, never the fight's rng). */
function wording(key, slots) {
  const v = FIGHT_TEXT_VARIANTS[key];
  return v?.length > 1 ? v[hash(key, JSON.stringify(slots)) % v.length] : FIGHT_TEXT[key];
}

/** An enemy's kind as a word ("security guard" for corp); an unknown kind reads as itself. */
export const kindWord = (kind) => FIGHT_TEXT[`kind.${kind}`] ?? kind;

/** An enemy kind as a plural word, for a list in a sentence ("security guards"). */
export const kindPlural = (kind) => FIGHT_TEXT[`kind.${kind}.plural`] ?? `${kindWord(kind)}s`;

/** One enemy as the feed names it: the kind word and its number ("security guard 2"). */
export const enemyName = (kind, n) => `${kindWord(kind)} ${n}`;

/** An enemy's name on a health chip, as the feed's lines name it ("Gun drone 1"); "Guard 1" when the kind isn't known (engine 1, old reports). */
export const foeLabel = (g) => (g.kind ? enemyName(g.kind, g.n).replace(/^./, (c) => c.toUpperCase()) : `Guard ${g.n}`);

/** Names as a list in a sentence: "Jax", "Jax and Velvet", "Jax, Velvet and Static". */
export const nameList = (names) => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`);

/** A chance as the screens show it, with its unit: 0.6 -> "60%". The threat line adds no unit of its own. */
export const chanceWord = (c) => `${Math.round(c * 100)}%`;

/** HP with its unit: 10 -> "10 HP" (engine 2 counts in HP since 2026-11-18). */
export const hpWord = (n) => `${n} HP`;
