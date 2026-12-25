// The tong's ranks (WORLD.md "Tongs"; DESIGN.md 2026-11-04, 2026-12-09): how far the tong's name carries. Since
// 2026-12-09 the rank is the city pyramid's division (data/pyramid.js DIVISIONS), earned by standing; halls are halls.
// Content only: the ids are the divisions', the names come from src/config/names.js `divisions` without "The".
import { DIVISIONS } from './pyramid.js';
import { NAMES } from '../config/names.js';

export const TONG_RANKS = DIVISIONS.map((d) => ({ id: d.id, name: String(NAMES.divisions?.[d.id] ?? d.id).replace(/^The /, '') }));

/** Joss explains the word, on tapping the rank on the Tong screen (Claude's draft, 2026-12-09, for the owner to mark). */
export const TONG_EXPLAINER = "A tong's a hall: an association, like a guild, with a front room and a seat at the table. The city ranks every tong by its standing, in six divisions from the Back Rooms to the Great Houses, and twice a season the table settles. Our rank is where we sit on it.";
