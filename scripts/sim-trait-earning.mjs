// How often the earned traits come over a year (2026-12-24, round 3 of the trait review). MEASURES ONLY.
//   node scripts/sim-trait-earning.mjs [games=12] [weeks=52] ['needs' ...]
// Each extra argument is a row: core/earned.js NEEDS to override, e.g. 'cleanProfessional=20,scars=2'; '' is the game as it is.
// Every row plays the same seeds. Two crews: "small" (5 runners, 3 jobs a week) and "busy" (8 runners, every job the free crew
// can staff). Approaches in turn, careful play, the least tired go first (a medic among them), anyone who leaves is replaced,
// cash topped up. Career milestones never count: a trait is read from op.earned, not from the history.
// GEAR=1 gives everyone a pistol and a vest (fewer bad wounds, closer to how people play past the first weeks).
//   year: of the runners who stayed the whole run, how many had earned it by its end; week: the median week it first came to them
//   a year: times earned per 52 runner-weeks; held: share of all runner-days they had it (what a player sees on the crew page)
import { Worker, isMainThread, workerData, parentPort } from 'node:worker_threads';
import { createNewGame } from '../src/core/state.js';
import { generateRecruit, recruitToOperative } from '../src/core/recruits.js';
import * as M from '../src/core/mission.js';
import { advanceDay, calendar } from '../src/core/time.js';
import { templateById } from '../src/core/jobs.js';
import { availability } from '../src/core/crew.js';
import { NEEDS } from '../src/core/earned.js';
import { EARNED_TRAITS } from '../src/data/earnedTraits.js';
import { arm, autoFounders, playMission, carefulPolicy, keepPeople } from '../tests/play.js';

const GAMES = Number(process.argv[2] ?? 12);
const WEEKS = Number(process.argv[3] ?? 52);
const ROWS = process.argv.length > 4 ? process.argv.slice(4) : [''];
const CREWS = { small: { size: 5, perWeek: 3 }, busy: { size: 8, perWeek: 99 } };
const MIX = ['stealth', 'loud', 'con'];

function play(seed, { size, perWeek }) {
  let s = createNewGame({ seed, startCrew: 'pick' });
  if (s.founding) s = autoFounders(s);
  s.rosterCap = 99;
  const seen = {}; // id -> { from, days, jobs, first: { trait: day }, times, held }
  let k = 0, week = 0;
  for (let day = 0; day < WEEKS * 7 && !s.gameOver; day++) {
    s.cash = Math.max(s.cash, 200000);
    while (s.crew.filter((o) => !o.freelance).length < size) {
      s.crew.push(recruitToOperative(generateRecruit(s), { condition: { fatigue: 0, morale: 60, neuralLoad: 0, burnout: 0, injury: 'healthy', injuryDays: 0 }, history: [] }));
    }
    if (process.env.GEAR) for (const o of s.crew) if (!o.freelance && !o.gear?.armour) arm(s, o.id, 'pistol', 'vest');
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
      s = M.closeMission(playMission(s, carefulPolicy).state);
      for (const o of crew) if (seen[o.id]) seen[o.id].jobs++;
      k++; week++;
      if (perWeek < 7) break; // the small crew: one job a day at most
    }
    s = keepPeople(advanceDay(s));
    for (const o of s.crew) {
      if (o.freelance) continue;
      const r = seen[o.id] ??= { from: day, days: 0, jobs: 0, first: {}, times: {}, held: {}, had: new Set() };
      r.days++;
      r.bad = (o.marks ?? []).filter((m) => m.kind === 'scar').length;
      const now = new Set((o.earned ?? []).map((e) => `${e.id}|${e.day}|${e.district ?? e.client ?? e.partner ?? ''}`));
      const kinds = new Set((o.earned ?? []).map((e) => e.id));
      for (const key of now) if (!r.had.has(key)) { const id = key.split('|')[0]; r.first[id] ??= day - r.from; r.times[id] = (r.times[id] ?? 0) + 1; }
      for (const id of kinds) r.held[id] = (r.held[id] ?? 0) + 1;
      r.had = now;
    }
  }
  const here = new Set(s.crew.map((o) => o.id));
  return Object.entries(seen).map(([id, { had, ...r }]) => ({ ...r, whole: here.has(id) && r.from <= 7 }));
}

if (!isMainThread) {
  const { row, crew, seed } = workerData;
  for (const kv of row.split(',').filter(Boolean)) { const [a, b] = kv.split('='); if (!(a in NEEDS)) throw new Error(`no NEEDS.${a}`); NEEDS[a] = Number(b); }
  parentPort.postMessage(play(seed, CREWS[crew]));
} else {
  const tasks = ROWS.flatMap((row) => Object.keys(CREWS).flatMap((crew) => Array.from({ length: GAMES }, (_, i) => ({ row, crew, seed: i + 1 }))));
  const out = []; let next = 0;
  const lane = async () => { for (let i = next++; i < tasks.length; i = next++) out[i] = await new Promise((ok, no) => new Worker(new URL(import.meta.url), { workerData: tasks[i], argv: process.argv.slice(2) }).once('message', ok).once('error', no)); };
  await Promise.all(Array.from({ length: 4 }, lane));
  const median = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
  const sum = (a) => a.reduce((n, x) => n + x, 0);
  for (const row of ROWS) for (const crew of Object.keys(CREWS)) {
    const all = tasks.flatMap((t, i) => (t.row === row && t.crew === crew ? out[i] : []));
    const whole = all.filter((r) => r.whole);
    const days = sum(all.map((r) => r.days));
    console.log(`\n### ${row || 'as it is'}, ${crew} crew: ${all.length} runners (${whole.length} the whole ${WEEKS} weeks), ${(sum(all.map((r) => r.jobs)) / days * 7).toFixed(2)} jobs a week each, bad wounds 1+ ${whole.filter((r) => r.bad >= 1).length}, 2+ ${whole.filter((r) => r.bad >= 2).length}, 3 ${whole.filter((r) => r.bad >= 3).length}`);
    console.log('| trait | year | week | a year | held |\n| --- | --- | --- | --- | --- |');
    const rows = Object.keys(EARNED_TRAITS).map((id) => {
      const got = whole.filter((r) => r.first[id] != null);
      return [EARNED_TRAITS[id].name, got.length / (whole.length || 1), got.length ? Math.ceil((median(got.map((r) => r.first[id])) + 1) / 7) : '-', sum(all.map((r) => r.times[id] ?? 0)) / days * 364, sum(all.map((r) => r.held[id] ?? 0)) / days];
    }).sort((a, b) => b[1] - a[1]);
    for (const [name, y, w, n, h] of rows) console.log(`| ${name} | ${(100 * y).toFixed(0)}% | ${w} | ${n.toFixed(2)} | ${(100 * h).toFixed(0)}% |`);
  }
}
