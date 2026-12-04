// Job variants (save v102, owner 2026-12-02): a job's beats can each hold several written versions, and a job can carry
// a bank of titles. An offer picks one version of each beat and a title when it is posted (core/jobs.js addOffer), so
// the board can show the title and the run tells the beats that title was picked for. A title may be tied to one beat
// version ({ beat, version }, both counted from 1 as the writer numbers them) and is only used when that version is.
// Every pick is hashRng(seed, 'variant', jobId), so no other roll moves. A job with plain string beats and no titles
// has no variant: its offers stay as they were.

import { hashRng } from './rng.js';

/** The versions of a beat: a plain string is one version. */
export const beatVersions = (beat) => (Array.isArray(beat) ? beat : [beat]);

/** Does this template have anything to vary? */
export const hasVariants = (tpl) => Boolean(tpl?.titles?.length) || (tpl?.beats ?? []).some((b) => Array.isArray(b) && b.length > 1);

/** Pick the offer's variant: a version index per beat (from 0) and a title (or null). Null when there is nothing to vary. */
export function pickVariant(seed, jobId, tpl) {
  if (!hasVariants(tpl)) return null;
  const rng = hashRng(seed, 'variant', jobId);
  const beats = tpl.beats.map((b) => Math.floor(rng() * beatVersions(b).length));
  const fits = (tpl.titles ?? []).filter((t) => t.beat == null || beats[t.beat - 1] === t.version - 1);
  const title = fits.length ? fits[Math.floor(rng() * fits.length)].text : null;
  return { beats, ...(title ? { title } : {}) };
}

/** The text of beat `index` for a run or offer carrying `variant` (version 0 without one, or if the pick no longer fits). */
export function beatText(tpl, index, variant) {
  const versions = beatVersions(tpl.beats[index]);
  const v = variant?.beats?.[index] ?? 0;
  return versions[v] ?? versions[0];
}

/** What a job is called: its offer's title when it has one, else the template's name. `kind` is the template's name. */
export function jobTitle(tpl, variant) {
  return { title: variant?.title ?? tpl?.name ?? 'Job', kind: tpl?.name ?? 'Job', titled: Boolean(variant?.title) };
}
