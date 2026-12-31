// The same crew sent to the Nines again and again, every fight left to them on steady orders (2026-12-30). MEASURES ONLY: nothing in the game does this yet.
//   node scripts/sim-nines-repeat.mjs crew <seeds> <fresh|seasoned>:<division>:<size> <goal> <rest>     that crew alone, 26 weeks
//   node scripts/sim-nines-repeat.mjs tong <seeds> <tong size> <plan>                                   a whole tong, 26 weeks, a careful player running every job by hand
// rest: 'ready' (all of them fit, no light wound, not tired), 'can' (as soon as the game lets them all go), 'some' (whoever is ready, if at least two are).
// plan: none | posts | <crews>x<goal>[:<rest>[:<place>]], such as 1xcash, 2xweapon:some, 1xcash:ready:streets; 1xidle keeps them home, to tell what the trips add; 1xexplore sends them exploring (core/nines.js), back at the first injury. The crews are the lowest-paid runners, picked
//   on day 7 and kept off jobs from then on. Each plays the same seeds, so plans can be compared seed by seed. PICK=best sends the best paid instead.
// Money is read off the day's own ledger (state.cashToday), so a trip that ends on a Sunday counts. Gear is at its selling price. JSON=1 prints each seed.
import { sendRun, ninesOf } from '../src/core/nines.js';
import { createNewGame } from '../src/core/state.js';
import { generateRecruit, recruitToOperative } from '../src/core/recruits.js';
import * as M from '../src/core/mission.js';
import { advanceDay, calendar, weeklyBill } from '../src/core/time.js';
import { templateById } from '../src/core/jobs.js';
import { availability } from '../src/core/crew.js';
import { contractsOf, takeContract } from '../src/core/contracts.js';
import { resolveDecision } from '../src/core/decisions.js';
import { autoRun } from '../src/core/autorun.js';
import { sendExpedition } from '../src/core/expeditions.js';
import { pointCost } from '../src/core/development.js';
import { sellPrice } from '../src/core/gear.js';
import { arm, autoFounders, carefulPolicy, playMission } from '../tests/play.js';

globalThis.localStorage ??= { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const [mode, seeds, what, plan = 'none', restArg = 'ready'] = process.argv.slice(2);
const SEEDS = Number(seeds), WEEKS = 26, TRIP = ['A journey paid', 'Picked up on a journey', 'Lost on a journey', 'Brought home from the Nines'];
const byId = (s, id) => s.crew.find((o) => o.id === id);
const points = (o) => (o ? Object.entries(o.stats).reduce((n, [k, v]) => n + v + (o.progress?.[k] ?? 0) / pointCost(v, o.potential?.[k] ?? v), 0) : 0);

/** Who of a crew goes today, or null: they wait. */
function going(s, ids, rest) {
  const all = ids.map((id) => byId(s, id)).filter(Boolean), at = all.map((o) => availability(s, o));
  if (rest === 'can') return all.length && at.every((a) => a.ok) ? all : null;
  const ready = all.filter((_, i) => at[i].ok && at[i].reason === 'ready');
  if (rest === 'some') return ready.length >= Math.min(2, ids.length) && !all.some((o) => (o.condition.awayUntil ?? 0) > s.day) ? ready : null;
  return all.length && ready.length === all.length ? all : null;
}
/** Send them if they can go. Returns the state. */
const again = (s, ids, goal, rest, streets) => { const who = going(s, ids, rest); return who ? sendExpedition(s, { goal, district: 'oldTown', ...(streets ? {} : { place: 'nines' }), crewIds: who.map((o) => o.id) }) : s; };
/** A day, and what the journeys that ended on it brought. */
function dayOf(s, w) {
  const had = new Set((s.stash ?? []).map((x) => x.uid));
  for (const m of s.inbox) if (m.blocking) m.blocking = false;
  s = advanceDay(s);
  w.trip += (s.cashToday ?? []).filter((x) => TRIP.includes(x.what)).reduce((n, x) => n + x.amount, 0);
  w.sum += (s.cashToday ?? []).filter((x) => x.what === TRIP[0]).reduce((n, x) => n + x.amount, 0);
  const home = s.inbox.filter((m) => m.timeline?.expedition && m.day === s.day);
  for (const m of home) { w.trips += 1; if (m.timeline.expedition.outcome === 'met') { w.met += 1; if (m.timeline.expedition.goal === 'recruit') w.leads += 1; } }
  if (home.length || s.inbox.some((m) => m.id === `nines-home-${s.day}`)) w.gear += (s.stash ?? []).filter((x) => !had.has(x.uid)).reduce((n, x) => n + sellPrice(x), 0);
  return s;
}
const blank = () => ({ trip: 0, sum: 0, gear: 0, trips: 0, met: 0, leads: 0, jobs: 0, nJobs: 0, posts: 0, bill: 0, wage: 0, out: 0, hurt: 0, light: 0, waitDays: 0 });

function crewAlone(seed) {
  const [kind, division, size] = what.split(':');
  let s = createNewGame({ seed, startCrew: 'fresh' });
  if (s.pyramid) s.pyramid.division = Number(division);
  if (kind === 'seasoned') for (const op of s.crew) { for (const k of Object.keys(op.stats)) op.stats[k] = Math.min(20, op.stats[k] + 4); arm(s, op.id, 'pistol:verified', 'vest:verified'); }
  const ids = s.crew.slice(0, Number(size)).map((o) => o.id), weeks = Array.from({ length: WEEKS }, blank), before = ids.reduce((n, id) => n + points(byId(s, id)), 0);
  for (let d = 0; d < WEEKS * 7; d++) {
    const w = weeks[Math.floor(d / 7)];
    s.cash = 1e6; if (s.pyramid) s.pyramid.division = Number(division); // nobody else works: hold the level
    s.crew = s.crew.filter((o) => ids.includes(o.id));
    s = again(s, ids, plan, restArg);
    if (s.expeditions.active.length) w.out += 1; else w.waitDays += 1;
    for (const id of ids) { const o = byId(s, id); w.wage += (o?.wage ?? 0) / 7; if (o?.condition.injury === 'light') w.light += 1; else if (o && o.condition.injury !== 'healthy') w.hurt += 1; }
    s = dayOf(s, w);
    if (s.activeMission && !s.activeMission.done) s = M.closeMission(autoRun(s, 'steady'));
  }
  return { weeks, dead: s.memorial.length, left: ids.filter((id) => !byId(s, id)).length, grew: ids.reduce((n, id) => n + points(byId(s, id)), 0) - before };
}

function tong(seed) {
  const size = Number(what), m = /^(\d)x(\w+?)(?::(\w+))?(?::(\w+))?$/.exec(plan), n = m ? Number(m[1]) : 0;
  let s = createNewGame({ seed, startCrew: 'pick' });
  if (s.founding) s = autoFounders(s);
  s.rosterCap = 99;
  while (s.crew.length < size) s.crew.push(recruitToOperative(generateRecruit(s, { quality: 'pro' }), { condition: structuredClone(s.crew[0].condition), history: [] }));
  s.cash = 1e6;
  const weeks = Array.from({ length: WEEKS }, blank); let teams = [];
  for (let day = 0; day < WEEKS * 7; day++) {
    const w = weeks[Math.floor(day / 7)];
    if (n && day >= 7) {
      if (!teams.length) teams = Array.from({ length: n }, () => []);
      for (const t of teams) { // a place left empty is filled by the next lowest-paid runner
        for (const id of [...t]) if (!byId(s, id)) t.splice(t.indexOf(id), 1);
        while (t.length < 3) { const o = [...s.crew].sort((a, b) => (a.wage - b.wage) * (process.env.PICK === 'best' ? -1 : 1)).find((x) => !teams.flat().includes(x.id)); if (!o) break; t.push(o.id); }
        if (m[2] === 'explore') { if (!ninesOf(s).crewIds.length && t.every((id) => availability(s, byId(s, id)).reason === 'ready')) s = sendRun(s, t); } else if (m[2] !== 'idle') s = again(s, t, m[2], m[3] ?? 'ready', m[4] === 'streets');
      }
    }
    const kept = new Set(teams.flat()), free = () => s.crew.filter((o) => !kept.has(o.id) && availability(s, o).ok);
    for (let guard = 0; guard < 10 && calendar(s.day).weekday !== 'Sun'; guard++) { // as scripts/sim-crew-income.mjs, but the best paid go first: in roster order, taking the three cheapest off jobs made the job crews better by itself
      const can = free(), job = [...s.jobs].sort((a, b) => templateById(b.templateId).pay - templateById(a.templateId).pay).find((j) => templateById(j.templateId).crewSize <= can.length);
      if (!job) break;
      const crew = can.sort((a, b) => (b.role === 'medic') - (a.role === 'medic') || b.wage - a.wage).slice(0, templateById(job.templateId).crewSize), was = s.cash;
      s = M.closeMission(playMission(M.startMission(s, job.id, crew.map((o) => o.id), 'stealth'), carefulPolicy).state);
      w.jobs += s.cash - was; w.nJobs += 1;
    }
    if (plan === 'posts') for (const o of [...contractsOf(s).offers]) { const can = free().sort((a, b) => a.wage - b.wage); if (!can.length) break; s = takeContract(s, o.id, can.slice(0, Math.min(o.slots, 2)).map((x) => x.id)); }
    if (calendar(s.day).weekday === 'Sun') w.bill = weeklyBill(s).total;
    s = dayOf(s, w);
    if (s.activeMission?.raid && !s.activeMission.done) s = M.closeMission(autoRun(s, 'steady'));
    for (let c; (c = s.inbox.find((x) => x.kind === 'contract' && !x.resolved));) s = resolveDecision(s, c.id, 'give');
    if (calendar(s.day).weekday === 'Sun' && day + 1 < WEEKS * 7) weeks[Math.floor((day + 1) / 7)].posts += s.inbox.find((x) => x.kind === 'week')?.payload?.posts?.total ?? 0;
    s.cash = 1e6; // nobody goes broke: the income is what is read
  }
  return { weeks, dead: s.memorial.length, division: s.pyramid?.division ?? 0 };
}

const runs = Array.from({ length: SEEDS }, (_, i) => (mode === 'tong' ? tong : crewAlone)(i + 1));
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
const per = (r, k, a, b) => mean(r.weeks.slice(a, b).map((w) => w[k])), avg = (k, a = 0, b = WEEKS) => mean(runs.map((r) => per(r, k, a, b)));
const yen = (n) => `${n < 0 ? '-' : ''}¥${Math.abs(Math.round(n)).toLocaleString('en')}`;
if (mode === 'tong') {
  const net = (r, a, b) => ['jobs', 'posts', 'trip', 'gear'].reduce((n, k) => n + per(r, k, a, b), 0) - per(r, 'bill', a, b);
  if (process.env.JSON) console.log(JSON.stringify({ size: what, plan, net: runs.map((r) => [net(r, 1, 4), net(r, 4, 12), net(r, 12, 26), net(r, 4, 26)].map(Math.round)), sum: runs.map((r) => Math.round(per(r, 'sum', 4, 26))) }));
  console.log(`| ${what} | ${plan} | ${[[1, 4], [4, 12], [12, 26]].map(([a, b]) => yen(mean(runs.map((r) => net(r, a, b))))).join(' | ')} | jobs ${yen(avg('jobs', 4))} (${avg('nJobs', 4).toFixed(1)}) | trips ${yen(avg('trip', 4))} + gear ${yen(avg('gear', 4))} (${avg('trips', 4).toFixed(2)}, met ${Math.round(100 * avg('met', 4) / Math.max(0.001, avg('trips', 4)))}%) | bill ${yen(avg('bill', 4))} | div ${mean(runs.map((r) => r.division)).toFixed(1)} | dead ${mean(runs.map((r) => r.dead)).toFixed(2)} |`);
} else {
  console.log(`| ${what} | ${plan} | ${restArg} | trips/wk ${avg('trips').toFixed(2)} | met ${Math.round(100 * avg('met') / Math.max(0.001, avg('trips')))}% | cash ${yen(avg('trip'))} | gear ${yen(avg('gear'))} | leads ${avg('leads').toFixed(2)} | wages ${yen(avg('wage'))} | days out ${avg('out').toFixed(1)} | badly hurt ${avg('hurt').toFixed(1)} runner-days | grew ${(mean(runs.map((r) => r.grew)) / WEEKS).toFixed(2)} | wk1-8 ${yen(avg('trip', 0, 8) + avg('gear', 0, 8))} wk17-26 ${yen(avg('trip', 16) + avg('gear', 16))} | dead ${mean(runs.map((r) => r.dead)).toFixed(2)} left ${mean(runs.map((r) => r.left)).toFixed(2)} |`);
}
