// Exploring the Nines (core/nines.js). MEASURES ONLY: runs one after another for twenty weeks, the same runners sent again as soon as all of them are fit.
// A week: what comes home (cash and things sold, gear at its selling price), wages, days with a light injury, runs, how many were driven out, how long a run is,
// leads and rumours, and stat points gained by each young runner. node scripts/sim-nines-run.mjs [seeds=40] [hurt|full|call]. `call` is called home every 14 days.
// Crews: three of the founders as they are; two of them with a veteran (every stat +5, 36, the Veteran trait); all three grown (+4).
import { createNewGame } from '../src/core/state.js';
import { advanceDay } from '../src/core/time.js';
import { availability } from '../src/core/crew.js';
import { sendRun, callHome, ninesOf, dayIn } from '../src/core/nines.js';
import { BACKS } from '../src/data/ninesRun.js';
import { pointCost } from '../src/core/development.js';
import { sellPrice } from '../src/core/gear.js';
/** Every stat, with how far along the next point is (core/development.js pointCost). */
const points = (o) => (o ? Object.entries(o.stats).reduce((n, [k, v]) => n + v + (o.progress?.[k] ?? 0) / pointCost(v, o.potential?.[k] ?? v), 0) : 0);
const SEEDS = Number(process.argv[2] ?? 40), WEEKS = 20, ONLY = process.argv[3];
console.log('| Crew | Turns back | Cash and things | Gear | Wages | Days hurt | Runs (days each) | Driven out | Leads | Rumours | Points, each young runner |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |');
for (const crew of ['young', 'with a veteran', 'grown', 'one alone']) for (const back of ONLY ? [ONLY] : Object.keys(BACKS)) {
  const t = { cash: 0, gear: 0, wage: 0, hurt: 0, runs: 0, days: 0, out: 0, leads: 0, words: 0, grew: 0 };
  for (let seed = 1; seed <= SEEDS; seed++) {
    let s = createNewGame({ seed, startCrew: 'fresh' });
    const ids = s.crew.slice(0, crew === 'one alone' ? 1 : 3).map((o) => o.id), at = (id) => s.crew.find((o) => o.id === id);
    s.crew = s.crew.filter((o) => ids.includes(o.id));
    if (crew === 'grown') for (const o of s.crew) for (const k of Object.keys(o.stats)) o.stats[k] = Math.min(20, o.stats[k] + 4);
    if (crew === 'with a veteran') { const v = at(ids[0]); v.tier = 'veteran'; v.age = 36; v.traits = ['veteran']; for (const k of Object.keys(v.stats)) v.stats[k] = Math.min(20, v.stats[k] + 5); }
    const young = crew === 'with a veteran' ? ids.slice(1) : ids, before = young.map((id) => points(at(id)));
    for (let d = 0; d < WEEKS * 7; d++) {
      s.cash = 1e6;
      if (!ninesOf(s).crewIds.length && ids.every((id) => at(id) && availability(s, at(id)).reason === 'ready')) { s = sendRun(s, ids, back); t.runs += 1; }
      const was = ninesOf(s).crewIds.length;
      s = advanceDay(s);
      if (back === 'call' && dayIn(s) >= 14) s = callHome(s);
      if (was) t.days += 1;
      t.cash += s.cashToday.find((x) => x.what === 'Brought home from the Nines')?.amount ?? 0;
      const mail = s.inbox.find((m) => m.id === `nines-home-${s.day}`)?.body ?? '';
      if (/driven out/.test(mail)) t.out += 1;
      if (/came out with them/.test(mail)) t.leads += 1;
      if (/picked up a rumour/.test(mail)) t.words += 1;
      t.hurt += ids.filter((id) => at(id)?.condition.injury === 'light').length;
    }
    t.gear += (s.stash ?? []).filter((x) => x.from === 'the Nines').reduce((n, x) => n + sellPrice(x), 0);
    t.wage += ids.reduce((n, id) => n + (at(id)?.wage ?? 0), 0) * WEEKS;
    t.grew += young.reduce((n, id, i) => n + (at(id) ? points(at(id)) - before[i] : 0), 0) / young.length;
  }
  const a = (k) => t[k] / SEEDS / WEEKS;
  console.log(`| ${crew} | ${back} | ¥${Math.round(a('cash'))} | ¥${Math.round(a('gear'))} | ¥${Math.round(a('wage'))} | ${a('hurt').toFixed(1)} | ${a('runs').toFixed(2)} (${(t.days / t.runs).toFixed(1)}) | ${Math.round((100 * t.out) / t.runs)}% | ${a('leads').toFixed(2)} | ${a('words').toFixed(2)} | ${a('grew').toFixed(2)} |`);
}
