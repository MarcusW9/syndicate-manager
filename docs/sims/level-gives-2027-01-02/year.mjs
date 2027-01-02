// What a year of levels would hand the player, in a tong of 12: node year.mjs <seed> best|spread [weeks=52]. About a minute. Changes nothing in the game.
// The same careful year as docs/sims/levels-2027-01-01/year.mjs, and every Ready skill is learned on the spot (today's rule), to read how fast the
// five slots fill by role. Prints one JSON line: per runner, by week, their level, abilities held, main stat and tier, and the day each thing happened.
const R = new URL('../../../', import.meta.url).href;
const [{ playMission, carefulPolicy, autoFounders, keepPeople }, { createNewGame }, M, { advanceDay, calendar }, { templateById }, { availability }, { generateRecruit, recruitToOperative }, { levelOf }, { readySkills, learnSkill }, { slotsUsed }, { primaryStat }] = await Promise.all(
  ['tests/play.js', 'src/core/state.js', 'src/core/mission.js', 'src/core/time.js', 'src/core/jobs.js', 'src/core/crew.js', 'src/core/recruits.js', 'src/core/runnerLevel.js', 'src/core/levelup.js', 'src/data/builds.js', 'src/core/development.js'].map((f) => import(R + f)));
globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
const [seed, mode, weeks] = [+process.argv[2], process.argv[3], +(process.argv[4] ?? 52)];
let s = createNewGame({ seed, startCrew: 'fresh', pyramid: true }); if (s.founding) s = autoFounders(s); s.rosterCap = 12;
const fill = () => { while (s.crew.length < 12) s.crew.push(recruitToOperative(generateRecruit(s, {}), { condition: structuredClone(s.crew[0].condition), history: [] })); };
const log = new Map(); let jobs = 0;
const note = () => { for (const o of s.crew) {
  let r = log.get(o.id); const day = s.day, held = slotsUsed(o.build ?? {});
  if (!r) log.set(o.id, r = { role: o.role, tier0: o.tier, level0: levelOf(o), held0: held + readySkills(o).filter((i) => i.slot !== 'spec').length, joined: day, learned: [], levels: [], tenAt: null, ten: null, vetAt: null, vetLevel: null });
  const lv = levelOf(o); const was = r.levels.at(-1)?.[1] ?? r.level0; for (let n = was + 1; n <= lv; n++) r.levels.push([day, n]);
  if (!r.ten && lv >= 10) { r.tenAt = day; r.ten = { tier: o.tier, main: o.stats[primaryStat(o)], jobs: o.jobsWithCrew ?? 0 }; }
  if (!r.vetAt && o.tier === 'veteran') { r.vetAt = day; r.vetLevel = lv; }
  Object.assign(r, { jobs: o.jobsWithCrew ?? 0, level: lv, held, spec: Boolean(o.spec), last: day, main: o.stats[primaryStat(o)], tier: o.tier });
} };
const learn = () => { for (const { id } of [...s.crew]) for (let k = 0; k < 6; k++) { const o = s.crew.find((x) => x.id === id), i = readySkills(o)[0]; if (!i) break;
  const n = learnSkill(s, id, i.slot, i.id); if (n === s) break; s = n; if (i.slot !== 'spec') log.get(id)?.learned.push([s.day, levelOf(o), o.jobsWithCrew ?? 0]); } };
fill(); note(); learn(); note();
for (let d = 1; d <= weeks * 7; d++) {
  s.cash = Math.max(s.cash, 30000); if (s.crew.length && s.crew.length < 12) fill();
  if (calendar(s.day).weekday !== 'Sun') for (let g = 0; g < 4; g++) {
    const free = s.crew.filter((o) => availability(s, o).ok).sort((a, b) => (mode === 'spread' ? 1 : -1) * ((a.jobsWithCrew ?? 0) - (b.jobsWithCrew ?? 0)));
    const job = [...s.jobs].sort((a, b) => templateById(b.templateId).pay - templateById(a.templateId).pay).find((j) => templateById(j.templateId).crewSize <= free.length); if (!job) break;
    const n = M.startMission(s, job.id, free.slice(0, templateById(job.templateId).crewSize).map((o) => o.id), ['stealth', 'loud', 'con', 'tech'][jobs % 4]); if (n === s) break;
    s = M.closeMission(playMission(n, carefulPolicy).state); jobs++; note(); learn(); note();
  }
  s = keepPeople(advanceDay(s)); note(); learn(); note();
}
console.log(JSON.stringify({ seed, mode, weeks, jobs, runners: [...log.values()] }));
