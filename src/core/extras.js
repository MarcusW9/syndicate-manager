// A job's extras (2026-12-03): the unnamed people a job declares (`extras: { holder: 'she', collector: 'he' }`) and writes as {holder}
// in its beats, crises, choices and report lines. Each run names them once from its district's pool (data/extras.js), from a hash
// of the game's seed and the run's id: the same run always says the same names, no roll moves, and nothing is saved. Pure.

import { EXTRA_NAMES } from '../data/extras.js';
import { hash } from './rng.js';

/**
 * The names this run gives the job's extras: { key: name }. Keys are drawn in a fixed order and never share a name, so two
 * stallholders in one job are two people. An empty object for a job with no extras.
 */
export function extrasFor(tpl, seed, runId) {
  const out = {};
  const keys = Object.keys(tpl?.extras ?? {}).sort();
  if (!keys.length) return out;
  const pool = EXTRA_NAMES[tpl.district] ?? EXTRA_NAMES.oldTown;
  const used = new Set();
  for (const key of keys) {
    const list = pool[tpl.extras[key]] ?? pool.they;
    const free = list.filter((n) => !used.has(n));
    const name = (free.length ? free : list)[hash('extra', seed ?? 0, runId ?? '', key) % (free.length || list.length)];
    used.add(name);
    out[key] = name;
  }
  return out;
}
