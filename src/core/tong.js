// The tong's rank (DESIGN.md 2026-11-04; 2026-12-09: the rank is the division). Pure logic.
import { TONG_RANKS } from '../data/tong.js';

/** A hall count's rung (0 = the Back Rooms), capped at the ladder's top: the rank of a game or a house with no division. */
export const hallRung = (n) => Math.min(TONG_RANKS.length, Math.max(1, n ?? 1)) - 1;

/** Our rung (0 = the Back Rooms): the city pyramid's division; a game without the pyramid falls back to its halls. */
export const rankIndexOf = (state) => state.pyramid?.division ?? hallRung((state.halls ?? []).length);

/** The tong's rank as { id, name }: its division. */
export const rankOf = (state) => TONG_RANKS[rankIndexOf(state)] ?? TONG_RANKS[0];

/** The rank for a hall count (a game or a house without the pyramid; an old save's first division). */
export const rankForHalls = (n) => TONG_RANKS[hallRung(n)];

/** A rival house's rung: its division, or its halls where it has none. */
export const houseRung = (t) => t.division ?? hallRung(t.halls);
