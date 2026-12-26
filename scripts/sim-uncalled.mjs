// A runner nobody sent for (2026-12-25; core/runfight.js turnUp, data/fights.js UNCALLED). Real code, hands-off, the same seeds with it off and on.
//   node scripts/sim-uncalled.mjs [seeds=6] [part=0] [parts=1]      (parts: run several at once, one process a part)
// Every fight job, a founders' crew plus four more runners at home, loud. Prints JSON tallies per orders and setting; pass the
// JSON files to `node scripts/sim-uncalled.mjs merge a.json b.json` for the table.
import { readFileSync } from 'node:fs';
const [a = '6', p = '0', n = '1'] = process.argv.slice(2);
const pc = (x, of) => `${((100 * x) / Math.max(1, of)).toFixed(1)}%`;
if (a === 'merge') {
  const sum = {};
  for (const f of process.argv.slice(3)) for (const [k, t] of Object.entries(JSON.parse(readFileSync(f)))) for (const [x, v] of Object.entries(t)) (sum[k] ??= {})[x] = (sum[k][x] ?? 0) + v;
  console.log('| Orders, setting | Jobs | Fights | Turned up, of jobs with a fight | Done and paid | Fights ended with someone down | Deaths a 100 jobs | Theirs hurt, of those who came | Theirs worse than light | Deaths on jobs where one came |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |');
  for (const [k, t] of Object.entries(sum)) console.log(`| ${k} | ${t.jobs} | ${t.fights} | ${pc(t.came, t.withFight)} | ${pc(t.done, t.jobs)} | ${pc(t.downs, t.fights)} | ${((100 * t.dead) / t.jobs).toFixed(2)} | ${pc(t.guestHurt, t.came)} | ${t.guestBad} | ${t.deadCame} |`);
} else {
  globalThis.localStorage ??= { getItem: () => null, setItem: () => {}, removeItem: () => {} };
  const { createNewGame } = await import('../src/core/state.js');
  const M = await import('../src/core/mission.js');
  const { addOffer, templateById } = await import('../src/core/jobs.js');
  const { autoStep } = await import('../src/core/autorun.js');
  const { FIGHT_JOBS, UNCALLED } = await import('../src/data/fights.js');
  const T = {}; const was = { ...UNCALLED };
  const ids = Object.keys(FIGHT_JOBS).filter((_, i) => i % Number(n) === Number(p));
  for (const orders of ['cautious', 'steady', 'committed']) for (const on of [false, true]) {
    Object.assign(UNCALLED, on ? was : { chance: -9 });
    const t = T[`${orders}, ${on ? 'on' : 'off'}`] = { jobs: 0, withFight: 0, fights: 0, came: 0, done: 0, downs: 0, dead: 0, deadCame: 0, guestHurt: 0, guestBad: 0 };
    for (const id of ids) for (let seed = 1; seed <= Number(a); seed++) {
      const s = createNewGame({ seed, startCrew: 'fresh' });
      const size = templateById(id).crewSize;
      while (s.crew.length < size + 4) s.crew.push({ ...structuredClone(s.crew[s.crew.length % 3]), id: `x${s.crew.length}`, handle: `X${s.crew.length}` });
      s.jobs = []; addOffer(s, id);
      let st = M.startMission(s, s.jobs[0].id, s.crew.slice(0, size).map((o) => o.id), 'loud', { callIn: 'never', orders });
      if (!st.activeMission) continue;
      for (let g = 0; g < 200 && !st.activeMission.done; g++) { const x = autoStep(st, { force: true }); if (x === st) break; st = x; }
      const am = st.activeMission; const ends = am.events.filter((e) => e.kind === 'battle' && ['end', 'retreat'].includes(e.phase));
      t.jobs++; t.fights += ends.length; if (ends.length) t.withFight++;
      if (am.result?.outcome === 'completed') t.done++;
      t.downs += ends.filter((e) => e.runners.some((r) => r.down)).length; t.dead += am.result?.deaths.length ?? 0; if (am.uncalled) t.deadCame += am.result?.deaths.length ?? 0;
      for (const u of am.uncalled ?? []) { t.came++; const op = st.crew.find((o) => o.id === u.id); if (!op) t.guestBad++; else if (op.condition.injury !== 'healthy') { t.guestHurt++; if (op.condition.injury !== 'light') t.guestBad++; } }
    }
  }
  console.log(JSON.stringify(T));
}
