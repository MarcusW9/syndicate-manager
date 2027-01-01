// A 12-runner tong for three years: node tong.mjs <seed> best|spread [days]; OLD=1 is growth before 2026-12-31. About two minutes a run.
const R=new URL('../../../',import.meta.url).href;
const [{playMission,carefulPolicy,autoFounders,keepPeople},{createNewGame},M,{advanceDay,calendar},{templateById},{availability},{generateRecruit,recruitToOperative},{rankFor},{JOB_CAP,XP,setFocus,primaryStat}]=await Promise.all(['tests/play.js','src/core/state.js','src/core/mission.js','src/core/time.js','src/core/jobs.js','src/core/crew.js','src/core/recruits.js','src/core/rank.js','src/core/development.js'].map(f=>import(R+f)));
globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
if(process.env.OLD){Object.assign(JOB_CAP,{from:999,least:999});XP.craftOut=0;}
const [seed,mode,days]=[+process.argv[2],process.argv[3],+(process.argv[4]??1092)];
let s=createNewGame({seed,startCrew:'fresh',pyramid:true});if(s.founding)s=autoFounders(s);s.rosterCap=12;
const fill=()=>{while(s.crew.length<12)s.crew.push(recruitToOperative(generateRecruit(s,{}),{condition:structuredClone(s.crew[0].condition),history:[]}));};
fill();let jobs=0;const ap=['stealth','loud','con','tech'];const out=[];
const snap=()=>{const c={S:0,A:0,B:0,C:0,D:0};for(const o of s.crew)c[rankFor(o.stats)]++;return Object.entries(c).map(([k,v])=>k+v).join(' ')+` S-ever ${s.crew.filter(o=>o.rankBest==='S').length}`;};
out.push('start '+snap());
for(let d=1;d<=days;d++){s.cash=Math.max(s.cash,30000);if(s.crew.length<12&&s.crew.length)fill();
 if(calendar(s.day).weekday!=='Sun')for(let g=0;g<4;g++){const free=s.crew.filter(o=>availability(s,o).ok).sort((a,b)=>(mode==='spread'?1:-1)*((a.jobsWithCrew??0)-(b.jobsWithCrew??0)));
 const job=[...s.jobs].sort((a,b)=>templateById(b.templateId).pay-templateById(a.templateId).pay).find(j=>templateById(j.templateId).crewSize<=free.length);if(!job)break;
 const n=M.startMission(s,job.id,free.slice(0,templateById(job.templateId).crewSize).map(o=>o.id),ap[jobs%4]);if(n===s)break;
 s=M.closeMission(playMission(n,carefulPolicy).state);jobs++;}
 s=keepPeople(advanceDay(s));if(d%364===0)out.push(`y${d/364} ${snap()} jobs ${jobs} busiest ${Math.max(...s.crew.map(o=>o.jobsWithCrew??0))}`);}
console.log(process.env.OLD?'old':'new',mode,seed,'|',out.join(' | '));
