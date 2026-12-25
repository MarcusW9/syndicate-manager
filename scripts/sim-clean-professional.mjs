// Clean Professional (2026-12-24): how long the clean runs get, and what covering the whole crew is worth in heat. MEASURES ONLY.
//   node scripts/sim-clean-professional.mjs [games=8] [weeks=52]
// The trait is never earned here; each row gives it to nobody, one founder, or everyone. Everyone has a pistol and a vest, approaches in
// turn, careful play (POLICY=random picks any choice: a reckless player; WHO=nobody,one runs only those rows), the least tired go first (a medic among them). Crews: "small" (5 runners, 3 jobs a week), "busy" (8, every job).
import { Worker, isMainThread, workerData, parentPort } from 'node:worker_threads';
import { createNewGame } from '../src/core/state.js';
import { generateRecruit, recruitToOperative } from '../src/core/recruits.js';
import * as M from '../src/core/mission.js';
import { advanceDay, calendar } from '../src/core/time.js';
import { templateById } from '../src/core/jobs.js';
import { availability } from '../src/core/crew.js';
import { NEEDS } from '../src/core/earned.js';
import { arm, autoFounders, playMission, carefulPolicy, randomPolicy, keepPeople } from '../tests/play.js';

const GAMES = Number(process.argv[2] ?? 8), WEEKS = Number(process.argv[3] ?? 52);
const CREWS = { small: { size: 5, perWeek: 3 }, busy: { size: 8, perWeek: 99 } };
const WHO = (process.env.WHO ?? 'nobody,one,everyone').split(',');
const AT = [10, 12, 15, 20, 25, 30, 35];
const MIX = ['stealth', 'loud', 'con'];

function play(seed, { size, perWeek }, who) {
  NEEDS.cleanProfessional = 9999;
  let s = createNewGame({ seed, startCrew: 'pick' });
  if (s.founding) s = autoFounders(s);
  s.rosterCap = 99;
  const first = s.crew[0].id, runs = {}, out = { jobs: 0, with: 0, used: 0, own: 0, heat: 0, hot: 0, days: 0 };
  let k = 0, week = 0;
  for (let day = 0; day < WEEKS * 7 && !s.gameOver; day++) {
    s.cash = Math.max(s.cash, 200000);
    while (s.crew.filter((o) => !o.freelance).length < size) s.crew.push(recruitToOperative(generateRecruit(s), { condition: { fatigue: 0, morale: 60, neuralLoad: 0, burnout: 0, injury: 'healthy', injuryDays: 0 }, history: [] }));
    for (const o of s.crew) {
      if (o.freelance) continue;
      if (!o.gear?.armour) arm(s, o.id, 'pistol', 'vest');
      if ((who === 'everyone' || (who === 'one' && o.id === first)) && !(o.earned ?? []).some((e) => e.id === 'clean_professional')) o.earned = [...(o.earned ?? []), { id: 'clean_professional', day: s.day }];
    }
    if (calendar(s.day).isMonday) week = 0;
    for (let guard = 0; guard < 6 && week < perWeek && calendar(s.day).weekday !== 'Sun'; guard++) {
      const free = s.crew.filter((o) => availability(s, o).ok);
      const job = [...s.jobs].sort((a, b) => templateById(b.templateId).pay - templateById(a.templateId).pay).find((j) => templateById(j.templateId).crewSize <= free.length);
      if (!job) break;
      const rested = [...free].sort((a, b) => a.condition.fatigue - b.condition.fatigue);
      const medic = rested.find((o) => o.role === 'medic');
      const crew = [...(medic ? [medic] : []), ...rested.filter((o) => o !== medic)].slice(0, templateById(job.templateId).crewSize);
      const before = s;
      s = M.startMission(s, job.id, crew.map((o) => o.id), MIX[k % 3]);
      if (s === before) break;
      s = playMission(s, process.env.POLICY === 'random' ? randomPolicy(seed + k) : carefulPolicy).state;
      const am = s.activeMission, holders = new Set(who === 'everyone' ? crew.map((o) => o.id) : who === 'one' ? [first] : []);
      out.jobs++;
      if (crew.some((o) => holders.has(o.id))) {
        out.with++;
        if (am.cleanUsed) out.used++;
        if (am.events.some((e) => e.kind === 'roll' && !e.incident && !e.success && (e.outcomeCost?.heat ?? 0) > 0 && holders.has(e.actor?.id))) out.own++; // the old rule: their own crisis rolls only
      }
      s = M.closeMission(s); k++; week++;
      if (perWeek < 7) break;
    }
    s = keepPeople(advanceDay(s));
    out.days++; out.heat += s.heat; if (s.heat >= 7) out.hot++;
    for (const o of s.crew) if (!o.freelance) for (const n of AT) if ((o.track?.cleanJobs ?? 0) >= n) (runs[o.id] ??= {})[n] ??= Math.ceil((day + 1) / 7);
  }
  return { ...out, runners: s.crew.filter((o) => !o.freelance).length, runs: Object.values(runs) };
}

if (!isMainThread) parentPort.postMessage(play(workerData.seed, CREWS[workerData.crew], workerData.who));
else {
  const tasks = WHO.flatMap((who) => Object.keys(CREWS).flatMap((crew) => Array.from({ length: GAMES }, (_, i) => ({ who, crew, seed: i + 1 }))));
  const out = []; let next = 0;
  const lane = async () => { for (let i = next++; i < tasks.length; i = next++) out[i] = await new Promise((ok, no) => new Worker(new URL(import.meta.url), { workerData: tasks[i], argv: process.argv.slice(2) }).once('message', ok).once('error', no)); };
  await Promise.all(Array.from({ length: 4 }, lane));
  const of = (crew, who) => tasks.flatMap((t, i) => (t.crew === crew && t.who === who ? [out[i]] : []));
  const sum = (xs, k) => xs.reduce((n, x) => n + x[k], 0);
  const pct = (a, b) => (b ? `${(100 * a / b).toFixed(1)}%` : '-');
  console.log(`| clean jobs in a row | small: had it | week | busy: had it | week |\n| --- | --- | --- | --- | --- |`);
  for (const n of AT) console.log(`| ${n} | ${Object.keys(CREWS).map((c) => {
    const xs = of(c, 'nobody'), weeks = xs.flatMap((x) => x.runs.map((r) => r[n]).filter(Boolean)).sort((a, b) => a - b);
    return `${pct(weeks.length, sum(xs, 'runners'))} | ${weeks[Math.floor(weeks.length / 2)] ?? '-'}`; }).join(' | ')} |`);
  console.log('\n| crew | who has it | jobs | jobs with one along | it saved a heat | own crisis rolls only (old) | mean heat | days at 7+ |\n| --- | --- | --- | --- | --- | --- | --- | --- |');
  for (const c of Object.keys(CREWS)) for (const who of WHO) { const x = of(c, who); console.log(`| ${c} | ${who} | ${sum(x, 'jobs')} | ${sum(x, 'with')} | ${pct(sum(x, 'used'), sum(x, 'with'))} | ${pct(sum(x, 'own'), sum(x, 'with'))} | ${(sum(x, 'heat') / sum(x, 'days')).toFixed(2)} | ${pct(sum(x, 'hot'), sum(x, 'days'))} |`); }
}
