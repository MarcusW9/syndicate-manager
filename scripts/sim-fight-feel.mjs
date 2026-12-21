// How a watched fight feels, in numbers (2026-12-11; docs/research/fight-feel-vs-eslabong.md). Real code, hands-off.
//   node scripts/sim-fight-feel.mjs [seeds=8] [kit] [inside]
// `inside` (2026-12-20, glass as cover): only the jobs fought on a tower floor (data/towers.js INSIDE_FIGHTS), with each fight's runners
// down at its end (stance down or out) and enemy shots landed, for a before-and-after on the floors.
// Every fight job (data/fights.js FIGHT_JOBS), seeds 1..N, a loud approach, the job's crew size from a fresh crew, steady,
// no call-ins, played by core/autorun.js autoStep. With `kit`, the crew carry a bow, an assault rifle, nunchaku, a liner,
// a pistol and a rifle in turn (Standard), so the weapons' own looks show; without it they fight with what a new crew has.
// Measures per engine-2 fight: rounds; bodies up a round (ours, theirs); crew actions and enemy shots a round and their hit
// rates; kills; distinct line keys (a rough count of different things that happen); and seconds on screen at Watch (1x),
// from ui/fightstage.js stageScript, the same script the live stage plays. Nothing in src/ changes.
import { createNewGame } from '../src/core/state.js';
import * as M from '../src/core/mission.js';
import { addOffer, templateById } from '../src/core/jobs.js';
import { autoStep } from '../src/core/autorun.js';
import { makeItem } from '../src/core/gear.js';
import { FIGHT_JOBS } from '../src/data/fights.js';
import { stageScript } from '../src/ui/fightstage.js';
import { INSIDE_FIGHTS } from '../src/data/towers.js';

globalThis.localStorage ??= { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const SEEDS = Number(process.argv[2] ?? 8);
const KIT = process.argv.includes('kit');
const INSIDE = process.argv.includes('inside');
const KITS = ['bow', 'assault', 'nunchaku', 'liner', 'pistol', 'rifle'];
const GONE = new Set(['aboard', 'gone', 'fled', 'down', 'out']);
const ids = INSIDE ? Object.keys(INSIDE_FIGHTS) : Array.isArray(FIGHT_JOBS) ? FIGHT_JOBS : Object.keys(FIGHT_JOBS);

const fights = [];
for (const id of ids) for (let seed = 1; seed <= SEEDS; seed++) {
  const s = createNewGame({ seed, startCrew: 'fresh' });
  s.jobs = []; addOffer(s, id);
  const crew = s.crew.slice(0, templateById(id).crewSize);
  if (KIT) crew.forEach((o, i) => { o.gear = { ...(o.gear ?? {}), weapon: makeItem(s, KITS[i % KITS.length], 'standard') }; });
  let st = M.startMission(s, s.jobs[0].id, crew.map((o) => o.id), 'loud', { callIn: 'never', orders: 'steady' });
  if (!st.activeMission) continue;
  st.activeMission.orders = 'steady'; st.activeMission.callIn = 'never';
  for (let g = 0; g < 200 && !st.activeMission.done; g++) { const n = autoStep(st, { force: true }); if (n === st) break; st = n; }
  let f = null; let prev = {}; let spent = 0;
  for (const e of st.activeMission.events ?? []) {
    if (e.kind !== 'battle') continue;
    if (e.phase === 'start') { f = { rounds: 0, ours: 0, theirs: 0, acts: 0, hits: 0, shots: 0, landed: 0, kills: 0, keys: new Set(), ms: 0, roundMs: [] }; fights.push(f); prev = {}; spent = 0; }
    if (!f) continue;
    if (e.phase === 'round') {
      f.rounds += 1;
      const units = Object.values(e.stage?.units ?? {}).filter((u) => !GONE.has(u.stance));
      f.ours += units.filter((u) => u.side !== 'enemy').length; f.theirs += units.filter((u) => u.side === 'enemy').length;
      f.down = Object.values(e.stage?.units ?? {}).filter((u) => u.side !== 'enemy' && (u.stance === 'down' || u.stance === 'out')).length;
    }
    for (const l of e.lines ?? []) {
      if (l.key) f.keys.add(l.key);
      if (l.kind === 'guard' && l.rule === 'shot') { f.shots += 1; if (l.success) f.landed += 1; }
      else if (l.actor && l.kind !== 'note') { f.acts += 1; if (l.success) f.hits += 1; if (l.dropped) f.kills += 1; }
    }
    if (e.stage) {
      const r = stageScript(prev, e, { pace: 'watch', spent });
      const end = Math.max(r.end ?? 0, ...r.steps.map((x) => x.t + (x.dur || 0)));
      f.ms += end; if (e.phase === 'round') f.roundMs.push(end);
      prev = r.final; spent = r.spent ?? spent;
    }
  }
}

const F = fights.filter((x) => x.rounds > 0);
const avg = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
const at = (a, p) => { const b = [...a].sort((x, y) => x - y); return b[Math.floor((b.length - 1) * p)] ?? 0; };
const per = (k) => avg(F.map((x) => x[k] / x.rounds)).toFixed(1);
const rounds = F.map((x) => x.rounds); const secs = F.map((x) => x.ms / 1000); const rs = F.flatMap((x) => x.roundMs.map((m) => m / 1000));
const actsPerSec = avg(F.map((x) => (x.acts + x.shots) / Math.max(0.001, x.ms / 1000)));
console.log(`${F.length} fights, ${ids.length} jobs x ${SEEDS} seeds, ${KIT ? 'kitted crew' : 'a new crew'}, steady, hands-off`);
console.log(`rounds a fight: mean ${avg(rounds).toFixed(1)}, median ${at(rounds, 0.5)}, p90 ${at(rounds, 0.9)}, max ${Math.max(...rounds)}`);
console.log(`up a round: ours ${per('ours')}, theirs ${per('theirs')}`);
console.log(`a round: crew actions ${per('acts')} (hit ${(100 * avg(F.map((x) => x.hits / Math.max(1, x.acts)))).toFixed(0)}%), enemy shots ${per('shots')} (hit ${(100 * avg(F.map((x) => x.landed / Math.max(1, x.shots)))).toFixed(0)}%)`);
console.log(`seconds at Watch: a fight mean ${avg(secs).toFixed(1)}, median ${at(secs, 0.5).toFixed(1)}, p90 ${at(secs, 0.9).toFixed(1)}; a round median ${at(rs, 0.5).toFixed(1)}`);
console.log(`actions a second on screen: ${actsPerSec.toFixed(2)}; kills a fight ${avg(F.map((x) => x.kills)).toFixed(1)}; distinct line keys a fight ${avg(F.map((x) => x.keys.size)).toFixed(1)}`);
if (INSIDE) {
  console.log(`on the floors: enemy shots landed a fight ${avg(F.map((x) => x.landed)).toFixed(2)}; runners down at a fight's end ${avg(F.map((x) => x.down ?? 0)).toFixed(2)}; fights with someone down ${(100 * avg(F.map((x) => ((x.down ?? 0) > 0 ? 1 : 0)))).toFixed(0)}%`);
}
