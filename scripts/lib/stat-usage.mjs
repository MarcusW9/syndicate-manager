// Stat usage (drafts/PLAN-stat-usage.md): plays seasons under one policy and counts every roll by
// stat. It only reads what the game already writes down (a finished job's report keeps its events in
// timeline.events; side work keeps its roll in timeline.side), so it never calls the RNG and a run's
// results are the same with or without it (tests/statusage.test.js).
//
// A roll in an event is { stat, value, die, need, success }: success when die + value >= need. The
// guards' attacks (core/battle.js guardAttack) are written from the guard's side (value = their
// skill, need = 10 + the runner's cool and cover), so they're turned round here: the runner holds
// when the guard misses (engine 1 only). Engine-2 lines (core/fight.js, written by core/runfight.js feedLine) drop `stat` but keep
// `rule` (the line's own kind), so fightStatOf reads the stat back from the rule: an attack is Close combat if `close`, else
// Shooting; overwatch reads its kit's stat; a jam is Hacking; stabilise and patch are Medical. The turret has no runner, and the
// enemies' shots carry no roll.
import { FOLLOW } from '../../src/core/piloting.js';
import { createNewGame } from '../../src/core/state.js';
import { hire, canHire, nextExpansion, expandSafehouse, STARTING_ROSTER_CAP } from '../../src/core/recruits.js';
import { primaryStat, MAX_STAT } from '../../src/core/development.js';
import * as M from '../../src/core/mission.js';
import { advanceDay, calendar } from '../../src/core/time.js';
import { templateById, jobView } from '../../src/core/jobs.js';
import { availability, effectiveStat } from '../../src/core/crew.js';
import { jossPicks } from '../../src/core/squad.js';
import { sendOff } from '../../src/core/autorun.js';
import { pickLeaders } from '../../src/core/lead.js';
import { makeRng, hash } from '../../src/core/rng.js';
import { GEAR } from '../../src/data/gear.js';
import { carried, firstFit } from '../../src/core/gear.js';
import { openSeats, canOfferSeat, takeSeat } from '../../src/core/backroom.js';
import { seatPower, seatedOps } from '../../src/core/seats.js';
import { sideTaskById } from '../../src/core/sidetasks.js';
import { autoFounders, playMission, carefulPolicy } from '../../tests/play.js';

/** The seven stats every job rolled before the stat line (and the default boosts in sim-stats). */
export const OLD_STATS = ['combat', 'stealth', 'tech', 'social', 'medical', 'piloting', 'cool'];
/** Every stat a roll can read now (the stat line's slices 2-4). */
export const STATS = [...OLD_STATS, 'closeCombat', 'marksmanship', 'agility', 'demolitions', 'awareness', 'judgement', 'teamwork'];
export const APPROACH_IDS = ['stealth', 'tech', 'loud', 'con'];
export const DECISIVE = [0.15, 0.85];

/** The chance the runner had, from the event's own numbers (no caps: a natural 1 or 20 isn't special). */
export const chanceOf = (value, need) => Math.min(1, Math.max(0, (21 - (need - value)) / 20));

const blankStat = () => ({ rolls: 0, jobs: 0, decisive: 0, costly: 0, fails: 0, swung: 0 });
export const blankTally = () => Object.fromEntries(STATS.map((s) => [s, blankStat()]));

const FIGHT_RULE_STAT = { jam: 'tech', stabilise: 'medical', patch: 'medical' };
/**
 * The stat a fight line rolled, or null. Engine 1's lines carry `stat`; engine 2's (feedLine) carry `rule` instead.
 * Exported for the test.
 */
export function fightStatOf(l) {
  if (l.stat) return l.stat;
  if (l.rule === 'attack') return l.close ? 'closeCombat' : 'combat';
  if (l.rule === 'overwatch') return GEAR[l.kit]?.overwatch?.stat ?? null;
  return FIGHT_RULE_STAT[l.rule] ?? null;
}

/**
 * One job's rolls, flattened: [{ stat, op, p, success, costly, where }], the runner's side of each.
 * where: crisis | incident | save | critical | fight. Exported for the test.
 */
export function rollsOf(events) {
  const out = [];
  // An incident's failure is saved if a save straight after it lands; only an unsaved one costs.
  const rescued = (i) => { for (let j = i + 1; j < events.length && events[j].kind === 'save'; j++) if (events[j].success) return true; return false; };
  const fightNext = (i) => { let j = i + 1; while (j < events.length && events[j].kind === 'save') j++; return events[j]?.kind === 'battle' && events[j].phase === 'start'; };
  events.forEach((e, i) => {
    if (e.kind === 'battle') {
      for (const l of e.lines ?? []) {
        // Judgement in a fight (2026-12-02): a shot that would have missed, read in time and turned on another enemy; it swung when the new
        // shot landed (the next attack line). Only the re-aims that fired are seen: one that was not read leaves no line.
        if (l.reaim) {
          const next = (e.lines ?? []).slice(e.lines.indexOf(l) + 1).find((q) => q.rule === 'attack' && q.actor?.id === l.actor?.id && q.die != null);
          out.push({ stat: 'judgement', op: l.actor?.id, p: l.reaim.chance, success: true, swung: !!next?.success, costly: false, where: 'fight' });
          continue;
        }
        const stat = fightStatOf(l);
        if (!stat || l.die == null || !STATS.includes(stat)) continue; // the hall's turret has no runner behind it; enemy shots no roll
        if (l.kind === 'guard' && l.stat) { // engine 1: the guard's roll, turned round
          const p = 1 - chanceOf(l.value, l.need); // the guard's chance, turned round
          out.push({ stat: 'cool', op: l.targetId, p, success: !l.success, costly: l.success && l.damage > 0, where: 'fight' });
        } else {
          const p = chanceOf(l.value, l.need);
          out.push({ stat, op: l.actor?.id, p, success: l.success, costly: !l.success && (l.rule ?? l.kind) === 'stabilise', where: 'fight' });
        }
      }
      return;
    }
    if (!e.stat || e.die == null || !STATS.includes(e.stat)) return;
    const p = chanceOf(e.value, e.need);
    let costly = false;
    let where = e.kind === 'save' ? 'save' : e.kind === 'critical' ? 'critical' : e.incident ? 'incident' : 'crisis';
    if (!e.success) {
      const oc = e.outcomeCost ?? {};
      const hurt = (oc.heat ?? 0) > 0 || (oc.payCut ?? 0) > 0 || (oc.cash ?? 0) < 0 || !!e.injury;
      if (where === 'incident') costly = !rescued(i) && (hurt || fightNext(i));
      else if (where === 'save') costly = !rescued(i); // the last save that misses lets the incident's cost land
      else if (where === 'critical') costly = true;
      else costly = hurt || fightNext(i);
    }
    out.push({ stat: e.stat, op: e.actor?.id, p, success: e.success, costly, where });
    // Teamwork (slice 4): a hand lent rides on this roll. Its p is the roll's chance without the hand; it swung the roll when the roll passed
    // only because of it (not a near-miss the steady hand held).
    if (e.hand) {
      const bare = e.value - e.hand.lend;
      out.push({ stat: 'teamwork', op: e.hand.id, p: chanceOf(bare, e.need), success: e.success, swung: e.success && !e.steadied && e.die + bare < e.need, costly: false, where });
    }
    // Judgement (slice 4): the roll to soften a failed roll's injury (core/mission.js chooseOption), every attempt; it swung when it held.
    if (e.judgement) {
      const j = e.judgement;
      out.push({ stat: 'judgement', op: e.actor?.id, p: chanceOf(j.value, j.need), success: j.success, swung: j.success, costly: false, where: 'judgement' });
    }
  });
  return out;
}

/** Side work's one roll (core/sidetasks.js resolve), from its report. */
function sideRoll(side) {
  const task = sideTaskById(side.taskId);
  const f = task?.fail ?? {};
  const p = chanceOf(side.value, side.need);
  return { stat: side.stat, op: null, p, success: side.success, costly: !side.success && (task?.purpose === 'money' || !!f.heat || !!f.injury || !!f.held), where: 'side' };
}

function addRolls(t, rolls) {
  const seen = new Set();
  for (const r of rolls) {
    const s = t[r.stat];
    s.rolls++;
    seen.add(r.stat);
    if (r.p >= DECISIVE[0] && r.p <= DECISIVE[1]) s.decisive++;
    if (!r.success) s.fails++;
    if (r.swung) s.swung++;
    if (r.costly) s.costly++;
  }
  for (const k of seen) t[k].jobs++;
}

/** Everything one run counts. */
function blankRun() {
  return {
    jobs: 0, sideJobs: 0, all: blankTally(),
    byApproach: Object.fromEntries(APPROACH_IDS.map((a) => [a, { jobs: 0, t: blankTally() }])),
    byThreat: Object.fromEntries([1, 2, 3, 4, 5].map((n) => [n, { jobs: 0, t: blankTally() }])),
    byWhere: {}, // where -> stat -> rolls
    // Specialists: runners whose main stat is S, the jobs they went on and those where they rolled S.
    spec: Object.fromEntries(STATS.map((s) => [s, { jobs: 0, rolled: 0 }])),
    heat: 0, hotJobs: 0, injuries: 0, pay: 0, // hotJobs: jobs that left any heat
    // A leader's hard calls (slice 4, core/autorun.js leadDecide): how many, and how many their Judgement changed from what the true odds pick.
    lead: { calls: 0, misread: 0 },
    // The getaway (core/piloting.js): rolls by result and by pilot skill (14+ shakes a plain miss), and the raids it brought.
    getaway: { rolls: 0, result: { clean: 0, good: 0, fail: 0, bad: 0 }, followed: { fail: 0, bad: 0 }, skilled: { rolls: 0, followed: 0 }, other: { rolls: 0, followed: 0 } },
  };
}

/**
 * The counter: call see(state) after anything that can send a report. It reads each new message
 * once (by id; the inbox drops old news, so it can't be read off at the end).
 */
export function makeCounter() {
  const run = blankRun();
  const seen = new Set();
  const meta = new Map(); // `${templateId}:${firstCrewId}` -> { approach, threat }, noted when the job starts
  const mainOf = new Map(); // runner id -> main stat, kept from the roster
  const note = (am) => meta.set(`${am.templateId}:${am.crewIds[0]}`, { approach: am.approach, threat: am.threat });
  const see = (s) => {
    for (const op of s.crew) if (!mainOf.has(op.id)) mainOf.set(op.id, primaryStat(op));
    for (const m of s.inbox) {
      if (seen.has(m.id)) continue;
      seen.add(m.id);
      if (m.type !== 'report' || !m.timeline) continue;
      if (m.timeline.side) { run.sideJobs++; addRolls(run.all, [sideRoll(m.timeline.side)]); continue; }
      const events = m.timeline.events;
      if (!events || !m.back) continue;
      const rolls = rollsOf(events);
      for (const e of events) if (e.lead) { run.lead.calls++; if (e.lead.misread) run.lead.misread++; }
      for (const e of events.filter((x) => x.kind === 'getaway')) {
        const g = run.getaway, skilled = e.value >= FOLLOW.skilled, f = e.follow ? 1 : 0; // the getaway led them home (a raid is warned unless one is already open: the sim never answers raids)
        g.rolls++; g.result[e.result]++;
        (skilled ? g.skilled : g.other).rolls++; (skilled ? g.skilled : g.other).followed += f;
      }
      run.jobs++;
      addRolls(run.all, rolls);
      const k = meta.get(`${m.back.templateId}:${m.back.crewIds[0]}`) ?? {};
      if (run.byApproach[k.approach]) { run.byApproach[k.approach].jobs++; addRolls(run.byApproach[k.approach].t, rolls); }
      if (run.byThreat[k.threat]) { run.byThreat[k.threat].jobs++; addRolls(run.byThreat[k.threat].t, rolls); }
      for (const r of rolls) { const w = (run.byWhere[r.where] ??= {}); w[r.stat] = (w[r.stat] ?? 0) + 1; }
      for (const id of m.back.crewIds) {
        const main = mainOf.get(id);
        if (!main || !run.spec[main]) continue; // a freelancer, gone home
        run.spec[main].jobs++;
        if (rolls.some((r) => r.op === id && r.stat === main)) run.spec[main].rolled++;
      }
      const out = m.timeline.outcome ?? [];
      run.pay += m.back.pay ?? 0;
      const heat = Number(out.map((o) => o.text.match(/^Heat \+(\d+)/)?.[1]).find(Boolean) ?? 0);
      run.heat += heat;
      if (heat > 0) run.hotJobs++;
      const hurt = out.map((o) => o.text.match(/^Injured: (.*)\.$/)?.[1]).find(Boolean);
      run.injuries += hurt ? hurt.split(', ').length : 0;
    }
  };
  return { run, see, note };
}

// --- policies ------------------------------------------------------------------------------

/** The planner's picks for a job (Joss's picks), as startMission's options. */
function picks(s, job, approach, { alwaysWheels = false, rifleWatch = false } = {}) {
  const v = jobView(s, job);
  const tpl = { ...v.tpl, threat: v.threat };
  const free = s.crew.filter((op) => availability(s, op).ok);
  const p = jossPicks(tpl, free, approach, { threat: v.threat });
  let wheels = p.wheels;
  if (alwaysWheels && !wheels) {
    const used = new Set([...p.crew, p.overwatch].filter(Boolean));
    const driver = free.filter((o) => !used.has(o.id)).sort((a, b) => effectiveStat(b, 'piloting', { approach }).value - effectiveStat(a, 'piloting', { approach }).value)[0];
    wheels = driver?.id ?? null;
  }
  if (rifleWatch && !p.overwatch) {
    const used = new Set([...p.crew, wheels].filter(Boolean));
    const ow = free.find((o) => !used.has(o.id) && carried(o).some((i) => i.type === 'rifle'));
    if (ow) { p.overwatch = ow.id; p.kit = 'rifle'; }
  }
  const standby = p.standby && p.standby !== wheels ? p.standby : null;
  // The leaders (slice 3): Joss names the best inside, and the chair if overwatch carries a cyberdeck (core/lead.js pickLeaders).
  const led = pickLeaders(free, p.crew, p.overwatch ? { id: p.overwatch, kit: p.kit } : null);
  return { crew: p.crew, opts: { overwatch: p.overwatch ? { id: p.overwatch, kit: p.kit } : null, wheels, standby, leader: led.inside, chair: led.chair } };
}

/**
 * The policies (drafts/PLAN-stat-usage.md). Each says how to pick an approach; 'tong' plays the
 * sim-tong.mjs player instead (every crew out hands-off).
 */
export const POLICIES = {
  careful: { name: 'Careful stealth, Joss\'s picks', approach: () => 'stealth' },
  loud: { name: 'Loud, Joss\'s picks', approach: () => 'loud' },
  mixed: { name: 'Mixed approaches at random', approach: (pick) => APPROACH_IDS[Math.floor(pick() * APPROACH_IDS.length)] },
  tong: { name: 'Tong play, every crew out (sim-tong)', tong: true },
  wheels: { name: 'Careful stealth, always a Wheels', approach: () => 'stealth', alwaysWheels: true },
  // 2026-12-02, the measures the verdicts could not take (docs/sims/stat-line-verdicts-2026-12-02.md): each is the careful player and one more
  // habit. elders: seats its old hands at the Elders' Table (core/backroom.js) on Sundays, keeping four on the crew. leads: plays every job on
  // "call me when it looks risky", so the inside leader takes the hard calls (core/autorun.js leadTakes). charges: the best Demolitions on the
  // crew carries breaching charges (everyone, so a carrier is always inside). rifle: the best Marksmanship carries a rifle and goes on
// overwatch whenever Joss's picks leave it empty and they are free.
  elders: { name: 'Careful, seats its old hands', approach: () => 'stealth', seats: true },
  leads: { name: 'Careful, leaders take the risky calls', approach: () => 'stealth', leads: true },
  charges: { name: 'Careful, everyone carries breaching charges', approach: () => 'stealth', kit: { type: 'charges', stat: 'demolitions', everyone: true } },
  rifle: { name: 'Careful, a rifle on overwatch', approach: () => 'stealth', kit: { type: 'rifle', stat: 'marksmanship' }, rifleWatch: true },
};

/** The policy's kit (charges or a rifle): bought for the best at its stat when nobody on the crew carries one. Mutates. */
function keepKit(s, { type, stat, everyone = false }) {
  if (everyone) { for (const o of s.crew) if (!o.freelance && !carried(o).some((i) => i.type === type)) giveKit(s, o, type); return; }
  if (s.crew.some((o) => carried(o).some((i) => i.type === type))) return;
  const op = [...s.crew].filter((o) => !o.freelance && availability(s, o).ok).sort((a, b) => (b.stats[stat] ?? 0) - (a.stats[stat] ?? 0))[0];
  if (op) giveKit(s, op, type);
}
function giveKit(s, op, type) {
  const price = GEAR[type].price;
  if (s.cash < price * 3) return;
  const item = { uid: `sim-${type}-${op.id}-${s.day}`, type, tier: 'standard' };
  const at = firstFit(op, item);
  if (!at) return;
  op.gear.bag = [...(op.gear.bag ?? []), { item, at }];
  s.cash -= price;
}

/** Sundays: seat old hands in the open seats, the best fit first, while four stay on the crew. Returns the new state. */
function seatOldHands(s) {
  for (const seat of openSeats(s)) {
    if (s.crew.filter((o) => !o.freelance).length <= 4) break;
    const op = s.crew.filter((o) => canOfferSeat(s, o).ok).sort((a, b) => seatPower(b, seat) - seatPower(a, seat))[0];
    if (op) s = takeSeat(s, op.id, seat);
  }
  return s;
}

/** +3 to one stat for everyone on the roster, once each, on the day they're first seen (capped at 20). */
function booster(stat, by = 3) {
  const done = new Set();
  return (s) => {
    for (const op of s.crew) {
      if (done.has(op.id)) continue;
      done.add(op.id);
      op.stats[stat] = Math.min(MAX_STAT, op.stats[stat] + by);
    }
  };
}

/**
 * One season. The careful player is tests/play.js playWeeks (fresh start, hires above ¥10,000, the
 * best-paying job the free crew can staff, Monday to Saturday), with Joss's picks and the policy's
 * approach; tong is scripts/sim-tong.mjs's player. count: false plays without the counter (the test).
 * Returns { cash, deaths, run } at the end (deaths: names on the wall).
 */
export function playSeason({ seed, weeks = 52, policy = 'careful', boost = null, boostBy = 3, count = true, setup = null }) {
  const pol = POLICIES[policy];
  const counter = count ? makeCounter() : { run: null, see: () => {}, note: () => {} };
  const lift = boost ? booster(boost, boostBy) : () => {};
  const choose = makeRng(hash('stat-usage', seed)); // the mixed policy's own dice: never the game's
  let s = createNewGame({ seed, startCrew: pol.tong ? 'pick' : 'fresh' });
  if (s.founding) s = autoFounders(s);
  if (setup) s = setup(s) ?? s; // a probe's starting change (a seat filled, say); never from sim-stats
  for (let day = 0; day < weeks * 7; day++) {
    lift(s);
    if (pol.kit) keepKit(s, pol.kit);
    if (pol.seats && calendar(s.day).weekday === 'Sun') s = seatOldHands(s);
    if (calendar(s.day).weekday !== 'Sun') {
      if (pol.tong) {
        const offers = [...s.jobs].sort((a, b) => jobView(s, b).pay - jobView(s, a).pay);
        for (const job of offers) {
          const free = s.crew.filter((op) => availability(s, op).ok);
          const tpl = templateById(job.templateId);
          if (free.length < tpl.crewSize) continue;
          const crew = [...free].sort((a, b) => (a.role === 'medic' ? -1 : 0) - (b.role === 'medic' ? -1 : 0)).slice(0, tpl.crewSize);
          const next = sendOff(s, job.id, crew.map((o) => o.id), 'stealth', 'steady', { callIn: 'never' });
          if (next !== s) { s = next; counter.note(s.awayJobs.at(-1).mission); }
        }
      } else {
        const free = s.crew.filter((op) => availability(s, op).ok);
        const jobs = [...s.jobs].sort((a, b) => templateById(b.templateId).pay - templateById(a.templateId).pay);
        const job = jobs.find((j) => templateById(j.templateId).crewSize <= free.length);
        if (job) {
          const approach = pol.approach(choose);
          const { crew, opts } = picks(s, job, approach, pol);
          let next = M.startMission(s, job.id, crew, approach, pol.leads ? { ...opts, callIn: 'risky' } : opts);
          if (next === s) next = M.startMission(s, job.id, crew, approach); // the picks didn't fit: just the team
          if (next !== s) {
            counter.note(next.activeMission);
            const r = playMission(next, pol.leads ? { ...carefulPolicy, leads: true } : carefulPolicy);
            s = M.closeMission(r.state);
            counter.see(s);
          }
        }
      }
    }
    if (pol.tong) {
      const lead = [...(s.recruits ?? [])].filter((r) => canHire(s, r).ok).sort((a, b) => b.stats[primaryStat(b)] - a.stats[primaryStat(a)])[0];
      const wages = s.crew.reduce((n, o) => n + o.wage, 0);
      if (lead && s.cash - (wages + lead.wage + s.rent) * 2 > 0) s = hire(s, lead.id);
      const x = nextExpansion(s); // null once the home hall has every part: nothing left to take
      if (s.crew.length >= (s.rosterCap ?? STARTING_ROSTER_CAP) && x && s.cash > x.cost + (wages + s.rent) * 3) s = expandSafehouse(s);
    } else {
      const lead = [...(s.recruits ?? [])].filter((r) => canHire(s, r).ok).sort((a, b) => b.stats[primaryStat(b)] - a.stats[primaryStat(a)])[0];
      if (lead && s.crew.length < 5 && s.cash - lead.wage * 5 > 10000) s = hire(s, lead.id); // (the elders policy refills the crew this way too)
    }
    s = advanceDay(s);
    counter.see(s);
  }
  const raids = s.raids ?? [];
  if (counter.run) counter.run.seated = seatedOps(s).map((o) => o.seat); // the Elders' Table at the end (the elders policy)
  if (counter.run) counter.run.raids = { all: raids.length, followed: raids.filter((r) => r.followed).length, bad: raids.filter((r) => r.followed === 'bad').length };
  return { cash: s.cash, deaths: s.memorial.length, run: counter.run, state: s }; // state: for probes (sim-stats posts only the rest)
}
