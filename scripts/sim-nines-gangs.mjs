// Gangs and neighbours in the Nines (core/ninesMood.js), whole journeys with the real code. MEASURES ONLY.
//   node scripts/sim-nines-gangs.mjs [seeds=60] [mood,mood] [answer,answer] [division] [goal]    mood: how they feel at the start (-10 to 10); answer: what the player says to the gang ('' leaves it to them)
//   HELPERS='{"rounds":3}' and GANG='{"sizes":[6,5]}' try other numbers. TEMPER=fixed holds the mood where it started. SIZE=2 sends two. 'watch' as the first word: eight weeks of keeping order, the mood at the end.
import { createNewGame } from '../src/core/state.js';
import { sendExpedition, expeditionById, fightRead, edgeOf, planFights } from '../src/core/expeditions.js';
import { sendRun } from '../src/core/nines.js';
import { GOALS } from '../src/data/expeditions.js';
import { MOOD, GANG, HELPERS } from '../src/data/ninesMood.js';
import { advanceDay } from '../src/core/time.js';
if (process.env.HELPERS) Object.assign(HELPERS, JSON.parse(process.env.HELPERS));
if (process.env.GANG) Object.assign(GANG, JSON.parse(process.env.GANG));
const [a1, moods = '-7,0,7', says = '', division = '0', goal = 'cash'] = process.argv.slice(2);
if (a1 === 'watch') {
  for (const size of [1, 2]) { const end = []; for (let seed = 1; seed <= 40; seed++) { let s = createNewGame({ seed, startCrew: 'fresh' }); s = sendRun(s, s.crew.slice(0, size).map((o) => o.id), 'call'); let on = 0; for (let d = 0; d < 56; d++) { s = advanceDay(s); on += s.nines.mood >= MOOD.word; } end.push([s.nines.mood, on]); } console.log(`${size} exploring, 8 weeks: mood ${(end.reduce((n, x) => n + x[0], 0) / 40).toFixed(1)}, on your side ${(end.reduce((n, x) => n + x[1], 0) / 40).toFixed(0)} days of 56`); }
} else if (a1 === 'read') { // the big fight alone, nobody hurt
  for (const mood of moods.split(',')) { let w = 0; for (let seed = 1; seed <= 60; seed++) { const s = createNewGame({ seed, startCrew: 'fresh' }); s.pyramid.division = Number(division); s.nines.mood = Number(mood); const ids = s.crew.slice(0, 3).map((o) => o.id), trip = { id: 'x1', goal, district: 'oldTown', place: 'nines', size: 3 }, f = planFights(s, trip).at(-1); w += fightRead(s, trip, f, edgeOf(s, trip, f), ids).win; } console.log(`division ${division}, mood ${mood}: big fight ${Math.round(100 * w / 60)}%`); }
} else for (const mood of moods.split(',')) for (const say of says.split(',')) {
  const N = Number(a1 ?? 60), t = { met: 0, bad: 0, light: 0, toll: 0, through: 0, end: 0, side: 0, cash: 0, dead: 0, gang: 0 };
  for (let seed = 1; seed <= N; seed++) {
    let s = createNewGame({ seed, startCrew: 'fresh' }); s.pyramid.division = Number(division); s.nines.mood = Number(mood); s.cash = Math.max(s.cash, 5000);
    const ids = s.crew.slice(0, Number(process.env.SIZE ?? 3)).map((o) => o.id); s = sendExpedition(s, { goal, district: 'oldTown', place: 'nines', crewIds: ids });
    const e0 = expeditionById(s, 'x1'); if (say) e0.answers = Object.fromEntries(e0.fights.filter((f) => f.gang).map((f) => [f.day, say]));
    let e = e0, came = 0, hurt = null;
    for (let i = 0; i < GOALS[goal].days + 2 && expeditionById(s, 'x1'); i++) { for (const m of s.inbox) m.blocking = false; if (process.env.TEMPER) s.nines.mood = Number(mood); s = advanceDay(s); e = expeditionById(s, 'x1') ?? e; if (e.feels === 'side') came = 1; if (hurt == null && e.fights.find((f) => f.gang || f.plain)?.done) hurt = s.crew.filter((q) => ids.includes(q.id) && !['healthy', 'light'].includes(q.condition.injury)).length; } t.side += came; t.gang += hurt ?? 0;
    const o = s.inbox.find((m) => m.timeline?.expedition).timeline; t.met += o.expedition.outcome === 'met'; t.toll += e.spent ?? 0; t.through += e.fights.filter((f) => f.through).length; t.end += s.nines.mood; t.dead += s.memorial.length; t.cash += e.haul.cash;
    for (const x of s.crew.filter((q) => ids.includes(q.id))) { const j = x.condition.injury; if (j === 'light') t.light++; else if (j !== 'healthy') t.bad++; }
  }
  console.log(`division ${division} ${goal}, mood ${mood}, gang: ${say || 'left to them'} | goal met ${Math.round(100 * t.met / N)}% | badly hurt ${(t.bad / N).toFixed(2)} light ${(t.light / N).toFixed(2)} after the gang ${(t.gang / N).toFixed(2)} | not won ${(t.through / N).toFixed(2)} | haul ¥${Math.round(t.cash / N)} spent ¥${Math.round(t.toll / N)} | neighbours came ${Math.round(100 * t.side / N)}% | mood home ${(t.end / N).toFixed(1)} | deaths ${t.dead}`);
}
