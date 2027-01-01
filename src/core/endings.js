// Where a job ends, when its district can end it in more than one place (2026-12-28, Above the Waterline): the map picks the place from the job's id
// (data/sites.js pickSite), and the words follow the map. A template's `endings`, by the map's target: { brief, beats: { index: text }, words: { key: text } },
// each optional; what an ending leaves out is the template's own. `words` fill {key} in any of the job's lines. Pure.
import { pickSite } from '../data/sites.js';
import { hashRng } from './rng.js';
import { beatText } from './variants.js';

/** The ending this job has, or null for a job that ends in one place. A map from before the endings has the first one. */
export function endingOf(tpl, jobId) {
  if (!tpl?.endings) return null;
  return tpl.endings[pickSite(tpl.district, jobId ?? '', tpl.id).parts?.target] ?? Object.values(tpl.endings)[0];
}

/**
 * Who or what is behind the job this time (2026-12-29, the Silt's three): a template's `behind` is a list of { id, beats?, opposition? }, and each
 * offer has one, drawn from its id like its map, so nothing is stored and no other roll moves. A crisis tied to one (`behind: id`) comes up in
 * that run and no other (core/mission.js startMission). Null for a job with one answer.
 */
export function behindOf(tpl, jobId) {
  const list = tpl?.behind;
  return list?.length ? list[Math.floor(hashRng('behind', tpl.id, jobId ?? '')() * list.length)] : null;
}

/**
 * The beat this offer tells: the one of whoever is behind it, else of where it ends, else the version the offer drew (core/variants.js).
 * `told` is false for a run started before its job had answers (`toldBehind`): it never meets the crisis that explains one, so it keeps the plain line.
 */
export const beatFor = (tpl, index, jobId, variant, told = true) => (told ? behindOf(tpl, jobId)?.beats?.[index] : null) ?? endingOf(tpl, jobId)?.beats?.[index] ?? beatText(tpl, index, variant);

/** Does this run hold the crisis that says who is behind it? */
export const toldBehind = (tpl, am) => [...am.queue, ...(am.finale ?? [])].some((q) => q.type === 'crisis' && tpl.crises.some((c) => c.id === q.id && c.behind));

/** Who stands against the crew in this offer's fights: a force id, a list to draw from, or null (core/fight.js resolveOpposition). */
export const oppositionOf = (tpl, jobId) => behindOf(tpl, jobId)?.opposition ?? tpl?.opposition ?? null;
