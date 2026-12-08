// Does a climbing tong net about the same? (city pyramid step 3, 2026-12-07; drafts/PROPOSAL-city-pyramid.md section 8:
// "a tong that climbs and plays the same nets about the same per week (more pay, dearer people)"). scripts/sim-pyramid.mjs
// can't say: its crew is the five founders, who never hire, and nobody answers a renewal, so wages never move.
//
// This player hires and keeps people: careful play (tests/play.js playMission, carefulPolicy) on every job the free crew
// can staff each day (as scripts/sim-crew-income.mjs), the best lead hired whenever cash after the fee still covers
// RESERVE weeks of the wage bill, up to CAP runners (the halls' beds are another system; CAP stands in for them), and
// the inbox answered as a keeping player would: renewals accepted, a poach matched when cash allows, a retirement
// kept for a season, anything else its first option. Read by our division, over the weeks spent in it:
// crew size, gross (jobs' pay, the cash a job brings), the wage bill, net (the week's change in cash), the margin (net
// over gross) and net per runner.
//
//   node scripts/sim-pyramid-money.mjs [seeds=3] [weeks=260]      FROM=4 starts at seed 4 (split a run over cores)
//   NOSTAKES=1 sets the pay and wage steps to 0 (the board, clients and the rest as built): what the money stakes do.
//   CAP=12 (default; the game's beds without new halls are 8), RESERVE=8 (weeks), WEEKLY='[...]' (rivals' weekly standing by division).
import { createNewGame } from '../src/core/state.js';
import * as M from '../src/core/mission.js';
import { advanceDay, calendar } from '../src/core/time.js';
import { templateById } from '../src/core/jobs.js';
import { availability } from '../src/core/crew.js';
import { canHire, hire } from '../src/core/recruits.js';
import { primaryStat } from '../src/core/development.js';
import { resolveDecision } from '../src/core/decisions.js';
import { autoFounders, playMission, carefulPolicy } from '../tests/play.js';
import { DIVISIONS, STAKES } from '../src/data/pyramid.js';

const seeds = Number(process.argv[2] ?? 3);
const weeks = Number(process.argv[3] ?? 260);
const from = Number(process.env.FROM ?? 1);
const CAP = Number(process.env.CAP ?? 12);
const RESERVE = Number(process.env.RESERVE ?? 8);
if (process.env.NOSTAKES) { STAKES.pay = 0; STAKES.wage = 0; }
if (process.env.WAGE) STAKES.wage = Number(process.env.WAGE); // the ask's step a division, to compare (WAGE=0.15)
if (process.env.WEEKLY) JSON.parse(process.env.WEEKLY).forEach((w, i) => { DIVISIONS[i].weekly = w; }); // rivals' weekly standing, as sim-pyramid.mjs

const wageBill = (s) => s.crew.filter((o) => !o.freelance && o.condition?.injury !== 'dead').reduce((n, o) => n + (o.wage ?? 0), 0);

/** The inbox, answered as a player who keeps people would. */
function answer(s) {
  for (let guard = 0; guard < 20; guard++) {
    const m = s.inbox.find((x) => x.kind && x.options?.length && !x.resolved);
    if (!m) return s;
    const ids = m.options.filter((o) => !o.disabled).map((o) => o.id);
    let pick = ids[0];
    if (m.kind === 'renewal') pick = 'accept';
    else if (m.kind === 'poach') pick = s.cash > 10 * (m.payload?.pay ?? 0) ? 'match' : 'go';
    else if (m.kind === 'retirement') pick = 'stay';
    else if (ids.includes('give')) pick = 'give';
    const next = resolveDecision(s, m.id, pick);
    if (next === s) { m.resolved = true; m.blocking = false; } // nothing to decide (gone): out of the way
    else s = next;
  }
  return s;
}

const byDiv = DIVISIONS.map(() => ({ weeks: 0, crew: 0, gross: 0, wages: 0, net: 0 }));
const lines = [];
for (let seed = from; seed < from + seeds; seed++) {
  let s = createNewGame({ seed, startCrew: 'fresh', pyramid: true });
  if (s.founding) s = autoFounders(s);
  s.rosterCap = Math.max(s.rosterCap ?? 0, CAP);
  let week = { gross: 0, cash: s.cash };
  const path = [];
  for (let day = 0; day < weeks * 7; day++) {
    for (let guard = 0; guard < 10 && calendar(s.day).weekday !== 'Sun'; guard++) {
      const free = s.crew.filter((op) => availability(s, op).ok);
      const job = [...s.jobs].sort((a, b) => templateById(b.templateId).pay - templateById(a.templateId).pay)
        .find((j) => templateById(j.templateId).crewSize <= free.length);
      if (!job) break;
      const tpl = templateById(job.templateId);
      const crew = [...free].sort((a, b) => (a.role === 'medic' ? -1 : 0) - (b.role === 'medic' ? -1 : 0)).slice(0, tpl.crewSize);
      const before = s.cash;
      s = M.startMission(s, job.id, crew.map((o) => o.id), 'stealth');
      if (!s.activeMission) break;
      s = M.closeMission(playMission(s, carefulPolicy).state);
      week.gross += Math.max(0, s.cash - before);
    }
    const lead = [...(s.recruits ?? [])].filter((r) => canHire(s, r).ok).sort((a, b) => b.stats[primaryStat(b)] - a.stats[primaryStat(a)])[0];
    if (lead && s.crew.length < CAP && s.cash - lead.wage * 2 > RESERVE * (wageBill(s) + lead.wage)) s = hire(s, lead.id);
    s = answer(advanceDay(s));
    if (calendar(s.day).weekday === 'Sun') { // the week closes under the division we stood in
      const b = byDiv[s.pyramid.division];
      b.weeks += 1; b.crew += s.crew.length; b.gross += week.gross; b.wages += wageBill(s); b.net += s.cash - week.cash;
      week = { gross: 0, cash: s.cash };
    }
    if (s.pyramid.history.length > path.length) { const h = s.pyramid.history.at(-1); path.push(`${DIVISIONS[h.division].id.slice(0, 5)} ${h.place}/${h.of}${h.moved > 0 ? '↑' : h.moved < 0 ? '↓' : ''}`); }
  }
  lines.push(`seed ${seed}: ${path.join(' · ')} | crew ${s.crew.length}, wages ¥${wageBill(s)}, cash ¥${s.cash}`);
  console.log(lines.at(-1));
}

console.log(`\nweekly ${JSON.stringify(DIVISIONS.map((d) => d.weekly))}; ${process.env.NOSTAKES ? 'Money stakes OFF' : 'Money stakes ON'} (pay +${STAKES.pay * 100}%, asks +${STAKES.wage * 100}% a division), CAP ${CAP}, RESERVE ${RESERVE} wks`);
console.log('By our division: weeks · crew · gross/wk · wages/wk · net/wk · margin (net/gross) · net per runner');
byDiv.forEach((b, i) => {
  if (!b.weeks) return;
  const per = (k) => b[k] / b.weeks;
  console.log(`  ${DIVISIONS[i].id}: ${b.weeks} wks · crew ${per('crew').toFixed(1)} · gross ¥${Math.round(per('gross'))} · wages ¥${Math.round(per('wages'))} · net ¥${Math.round(per('net'))} · margin ${Math.round((100 * b.net) / Math.max(1, b.gross))}% · ¥${Math.round(per('net') / Math.max(1, per('crew')))} a runner`);
});
// Machine-readable totals, to merge runs split over cores.
console.log('JSON ' + JSON.stringify(byDiv));
