// Plays a real job in the game's own rules, in node, and keeps its first fight: the place, the crew and every round's cue (core/feed.js),
// which is what the live map plays from. Nothing is written by hand: the enemies, the cover, the rolls and the order are the game's.
globalThis.localStorage ??= { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const { createNewGame } = await import('../../../src/core/state.js');
const M = await import('../../../src/core/mission.js');
const { addOffer } = await import('../../../src/core/jobs.js');
const { autoStep } = await import('../../../src/core/autorun.js');
const { makeItem } = await import('../../../src/core/gear.js');
const { feedItems } = await import('../../../src/core/feed.js');
export const KIT = [['nunchaku', 'counter'], ['shotgun', 'bothBarrels', 'jumpStart'], ['assault', 'fragGrenade', 'ricochet'], ['rifle', 'frostGrenade'], ['assault', 'pinningShot']];

export function record({ job, seed, crew = 4, inside = false, orders = 'steady', kit = KIT, whole = false }) {
  let s = createNewGame({ seed, startCrew: 'fresh' });
  s.jobs = [];
  addOffer(s, job);
  const ids = s.crew.slice(0, crew).map((o) => o.id);
  s.crew.slice(0, crew).forEach((o, i) => { const [w, ...moves] = kit[i % kit.length]; o.gear = { ...(o.gear ?? {}), weapon: makeItem(s, w, 'custom') }; o.build = { ...(o.build ?? {}), moves, payload: null }; });
  s = M.startMission(s, s.jobs[0].id, ids, inside ? 'stealth' : 'loud', { callIn: 'never', orders });
  if (inside) { const am = s.activeMission; am.step = am.queue.findIndex((q) => q.type === 'zone' && q.zone === 'out'); am.wentLoud = true; M.queueBreakout(am); } // the walk out goes loud, as scripts/screenshots.mjs --inside
  let zone = 'start', place = null;
  for (let g = 0; g < 400 && !s.activeMission.done; g++) {
    const x = autoStep(s, { force: true }); if (x === s) break; s = x; const am = s.activeMission;
    if (am.battle && !place) { zone = am.zone ?? 'start'; place = structuredClone(am); }
    if (place && !am.battle && !whole) break;
  }
  const all = feedItems(s.activeMission.events, { kit: null }).filter((i) => i.cue?.battle?.stage).map((i) => i.cue.battle);
  const end = all.findIndex((c) => c.phase === 'end' || c.phase === 'retreat'), cues = end < 0 ? all : all.slice(0, end + 1);
  return { job, seed, zone, am: place, cues, crew: s.crew.filter((o) => ids.includes(o.id)) };
}
export const onMap = (c) => Object.values(c.stage.units).filter((u) => !['down', 'dead', 'gone', 'fled', 'aboard'].includes(u.stance)).length;
