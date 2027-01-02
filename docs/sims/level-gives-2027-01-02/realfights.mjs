// The fights a year of real jobs holds, by how strong the crew's abilities are: node realfights.mjs <seed> none|0|1|2 [weeks=52] (about 25 seconds).
// A tong of 12, careful play, work shared by who is free; every new runner gets a Standard assault rifle and a vest. `none`: nobody learns anything;
// `0`: every Ready skill learned on the spot (today's rule); `1`, `2`: the same with one or two DRAFT upgrades on every ability (upgrades.mjs),
// from day one, so the most they could ever do. Prints one JSON line.
import { upgradeAll } from './upgrades.mjs';
const R = new URL('../../../', import.meta.url).href;
const [{ playMission, carefulPolicy, autoFounders, keepPeople, arm }, { createNewGame }, M, { advanceDay, calendar }, { templateById }, { availability }, { generateRecruit, recruitToOperative }, { readySkills, learnSkill }, B] = await Promise.all(
  ['tests/play.js', 'src/core/state.js', 'src/core/mission.js', 'src/core/time.js', 'src/core/jobs.js', 'src/core/crew.js', 'src/core/recruits.js', 'src/core/levelup.js', 'src/data/builds.js'].map((f) => import(R + f)));
globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
const [seed, k, weeks] = [+process.argv[2], process.argv[3], +(process.argv[4] ?? 52)];
if (+k) upgradeAll([B.MOVES, B.PAYLOADS, B.PASSIVES], +k);
let s = createNewGame({ seed, startCrew: 'fresh', pyramid: true }); if (s.founding) s = autoFounders(s); s.rosterCap = 12;
const armed = new Set();
const ready = () => { while (s.crew.length < 12) s.crew.push(recruitToOperative(generateRecruit(s, {}), { condition: structuredClone(s.crew[0].condition), history: [] }));
  for (const { id } of [...s.crew]) { if (!armed.has(id)) { armed.add(id); s = arm(s, id, 'assault', 'vest') ?? s; }
    if (k !== 'none') for (let n = 0; n < 6; n++) { const i = readySkills(s.crew.find((x) => x.id === id))[0]; if (!i) break; s = learnSkill(s, id, i.slot, i.id); } } };
const ends = (o, out = [], seen = new Set()) => { if (!o || typeof o !== 'object' || seen.has(o)) return out; seen.add(o); if (o.kind === 'battle' && o.phase === 'end') out.push(o); for (const v of Object.values(o)) ends(v, out, seen); return out; };
const t = {}; let jobs = 0, out = 0;
for (let d = 1; d <= weeks * 7; d++) {
  s.cash = Math.max(s.cash, 30000); if (s.crew.length) ready();
  if (calendar(s.day).weekday !== 'Sun') for (let g = 0; g < 4; g++) {
    const free = s.crew.filter((o) => availability(s, o).ok).sort((a, b) => (a.jobsWithCrew ?? 0) - (b.jobsWithCrew ?? 0));
    const job = [...s.jobs].sort((a, b) => templateById(b.templateId).pay - templateById(a.templateId).pay).find((j) => templateById(j.templateId).crewSize <= free.length); if (!job) break;
    const threat = job.threat ?? templateById(job.templateId).threat, n = M.startMission(s, job.id, free.slice(0, templateById(job.templateId).crewSize).map((o) => o.id), ['stealth', 'loud', 'con', 'tech'][jobs % 4]); if (n === s) break;
    const p = playMission(n, carefulPolicy).state; jobs++; if (p.activeMission.aborted) out++;
    for (const e of ends(p.activeMission)) { const c = t[threat] ??= { n: 0, ok: 0, hurt: 0, how: {} }; c.n++; c.ok += e.how === 'won' || e.how === 'held'; c.hurt += (e.hurt ?? []).length; c.how[e.how] = (c.how[e.how] ?? 0) + 1; }
    s = M.closeMission(p);
  }
  s = keepPeople(advanceDay(s));
}
console.log(JSON.stringify({ seed, k, jobs, out, t }));
