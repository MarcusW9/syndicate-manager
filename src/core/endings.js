// Where a job ends, when its district can end it in more than one place (2026-12-28, Above the Waterline): the map picks the place from the job's id
// (data/sites.js pickSite), and the words follow the map. A template's `endings`, by the map's target: { brief, beats: { index: text }, words: { key: text } },
// each optional; what an ending leaves out is the template's own. `words` fill {key} in any of the job's lines. Pure.
import { pickSite } from '../data/sites.js';

/** The ending this job has, or null for a job that ends in one place. A map from before the endings has the first one. */
export function endingOf(tpl, jobId) {
  if (!tpl?.endings) return null;
  return tpl.endings[pickSite(tpl.district, jobId ?? '', tpl.id).parts?.target] ?? Object.values(tpl.endings)[0];
}
