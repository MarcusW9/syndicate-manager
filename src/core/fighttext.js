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

/** An enemy's kind as a word ("security officer" for corp); an unknown kind reads as itself. `inside` (a fight on a tower floor, b.inside;
 *  inside floors slice 4, 2026-12-19) reads the kind's `.inside` word where there is one (none since corp reads "security officer" everywhere, 2026-12-20). */
export const kindWord = (kind, inside = false) => (inside && FIGHT_TEXT[`kind.${kind}.inside`]) || (FIGHT_TEXT[`kind.${kind}`] ?? kind);

/** An enemy kind as a plural word, for a list in a sentence ("security officers"); `inside` as kindWord. */
export const kindPlural = (kind, inside = false) => (inside && FIGHT_TEXT[`kind.${kind}.inside.plural`]) || (FIGHT_TEXT[`kind.${kind}.plural`] ?? `${kindWord(kind)}s`);

/** One enemy as the feed names it: the kind word and its number ("security officer 2"); a one-of-a-kind boss by its name ("the Red Pole"). */
export const enemyName = (kind, n, inside = false) => FIGHT_TEXT[`kind.${kind}.one`] ?? `${kindWord(kind, inside)} ${n}`;

/** One enemy's name with a capital, for a chip or a list on its own ("Security officer 2", "Drone 1", "The Red Pole"). */
export const enemyLabel = (kind, n, inside = false) => capital(enemyName(kind, n, inside));

/** Names as a list in a sentence: "Jax", "Jax and Velvet", "Jax, Velvet and Static". */
export const nameList = (names) => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`);

/** A chance as the screens show it, with its unit: 0.6 -> "60%". The threat line adds no unit of its own. */
export const chanceWord = (c) => `${Math.round(c * 100)}%`;

/** HP with its unit: 10 -> "10 HP" (engine 2 counts in HP since 2026-11-18). */
export const hpWord = (n) => `${n} HP`;

/** A line that warns of a death, in its `.story` wording on Story, where nobody dies (2026-12-25). */
export const storyText = (key, story, slots = {}) => lineText(story ? `${key}.story` : key, slots);
