// A long job's days as its screen reads them (ui/jobroad.js, 2026-12-26). Pure logic: it reads a crew out (core/away.js) and says which stop
// falls on which day and how each one went. Nothing here decides anything or changes the state.
import { templateById } from './jobs.js';
import { crewsOut } from './away.js';
import { mapsOf, stopOf } from './multimap.js';

/** What a stop did to the job, from what its choice cost or gave (data/prepStops.js): { easier, fewer, alert }. */
const effectOf = (e) => ({ easier: e?.outcomeCost?.ease ?? 0, fewer: e?.outcomeCost?.dropCrisis ?? 0, alert: e?.outcomeCost?.alert ?? 0 });

/** The stops a run is known to make, in order: a prep route's are all planned; a trail's are only the ones reached so far. */
function stopIds(maps, am) {
  const been = am.maps?.path ?? [];
  if (!maps.prep) { const now = am.queue?.[am.step]; return now?.type === 'stop' && now.id !== 'finale' && !been.includes(now.id) ? [...been, now.id] : been; }
  const ids = [];
  for (let id = maps.start; id && id !== 'finale' && !ids.includes(id); id = maps.stops[id]?.next?.[0]) ids.push(id);
  return ids;
}

/**
 * A crew out on a job with stops, or null (no such crew, or a job without stops). crewsOut's row, and:
 * stops [{ id, day, district, time, place, arrive, reached, done, won, report, effect }] (one a day; any left over fall on the job's own day),
 * did: what has happened on the job itself so far (events with a report, oldest first), alert, easier, fewer.
 */
export function jobRoad(state, jobId) {
  const am = (state.awayJobs ?? []).find((j) => j.mission.jobId === jobId)?.mission;
  const tpl = am && templateById(am.templateId); const maps = tpl && mapsOf(tpl, am);
  if (!maps) return null;
  const out = crewsOut(state).find((c) => c.jobId === jobId); const events = am.events ?? [];
  const stops = stopIds(maps, am).map((id, i) => {
    const s = stopOf(tpl, id, am); const here = events.findLast((e) => e.kind === 'stop' && e.stop === id);
    const rolled = here && events.findLast((e) => e.crisis === s.crisis && ['roll', 'sure'].includes(e.kind));
    return { id, day: Math.min(out.days, i + 1), district: s.district ?? tpl.district, time: s.time, place: s.place, arrive: here?.report ?? null, reached: !!here,
      done: !!rolled, won: !!rolled?.success, report: rolled?.report ?? null, effect: effectOf(rolled) };
  });
  const at = events.findIndex((e) => e.kind === 'stop' && e.finale); const sum = (k) => stops.reduce((n, s) => n + s.effect[k], 0);
  return { ...out, stops, did: at < 0 ? [] : events.slice(at).filter((e) => e.report), foes: out.fight ? (am.battle?.enemies ?? []).map((e) => e.kind) : [],
    alert: am.alert ?? 0, easier: sum('easier'), fewer: sum('fewer') };
}
