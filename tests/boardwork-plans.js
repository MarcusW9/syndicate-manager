// A plan for every job on a fresh game's board, every approach, with its whole free crew (tests/boardwork.test.js reads them on
// both sides of the worker). Not a test file.
import { APPROACHES, availability } from '../src/core/crew.js';

export function plans(s) {
  const free = s.crew.filter((o) => availability(s, o).ok);
  const out = [];
  for (const job of s.jobs) for (const approach of Object.keys(APPROACHES)) out.push([job, { crew: free.slice(0, 3), approach, overwatch: free[3] ?? null, kit: null, wheels: null }]);
  return out;
}
