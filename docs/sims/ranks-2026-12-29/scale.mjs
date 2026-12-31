import { createNewGame } from '../../../src/core/state.js';
import * as Fight from '../../../src/core/fight.js';
import { FIGHT_JOBS, ENEMIES, ENEMY_HIT, FIGHT, TOUGHNESS } from '../../../src/data/fights.js';
import { makeRng } from '../../../src/core/rng.js';
import { ROAD } from '../../../src/data/expeditions.js';
import { rollTarget } from '../../../src/core/risk.js';
globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
const [threat, risk, eh, ed, flat, ...mults] = process.argv.slice(2);
const E=+eh, D=+ed, T=+threat;
for (const e of Object.values(ENEMIES)) e.hp *= E; TOUGHNESS.hpStep *= E;
for (const k in ENEMY_HIT) ENEMY_HIT[k] = Math.round(ENEMY_HIT[k]*D);
if (flat==='1') { FIGHT.plateHp*=E; FIGHT.soakPerArmour*=D; FIGHT.patchHeal*=D; }
const m = mults.map(Number);
const base = createNewGame({ seed: 1 }).crew;
const crewOf = (seed) => { const r = makeRng(seed), span=(lo,hi)=>lo+Math.floor(r()*(hi-lo+1));
  return Array.from({length:4},(_,i)=>{const op=structuredClone(base[i%base.length]);op.id='s'+i;op.handle='R'+i;op.role=i===0?'tech':i===1?'medic':'fighter';
  for(const [s,lo,hi] of [['combat',13,17],['cool',10,15],['endurance',9,14],['tech',i===0?13:8,16],['medical',i===1?13:6,16]])op.stats[s]=span(lo,hi);op.condition.injury='healthy';return op;}); };
const L=ROAD.byLevel[T]; const X=+(process.env.EXTRA??0);
const foes=()=>({every:3,capAfter:0,left:[{kinds:Array(3+Math.ceil(L.extra/2)+Math.ceil(X/2)).fill('enforcer')},{kinds:[...Array(2+Math.floor(L.extra/2)+Math.floor(X/2)).fill('enforcer'),'redPole']}],
 body:{hp:L.hp*E,absorb:L.absorb,hit:L.hit*D,boss:{hp:L.boss.hp*E,absorb:L.boss.absorb}}});
const a={n:0,win:0,down:0,dead:0,r:0,hp:0,long:0};
for(let c=0;c<30;c++){const crew=crewOf(9000+c);for(let i=0;i<30;i++){
  const b0=Fight.buildFight({type:'holdYard',foes:foes(),diff:Fight.fightDiff(Math.round(rollTarget({threat:T}))),threat:T,site:'docks',crew,approach:'loud',risk},makeRng(0xabc+c*131+i));
  b0.runners.forEach((r,j)=>{const x=m[j]??m[0];r.soak=Fight.soakOf(2);r.hit=Math.round(Fight.hitOf(5)*x);r.closeHit=Math.round(r.closeHit*x);r.max=Math.round(r.max*x);r.hp=Math.round(r.hp*x);});
  const b=Fight.playFight(b0,makeRng(0x5eed+i*7919));
  a.n++;a.r+=b.round;a.win+=b.end?.result==='won';a.down+=b.runners.some(r=>r.down||r.dead);a.hp+=b.runners.reduce((n,r)=>n+Math.max(0,r.hp),0)/b.runners.reduce((n,r)=>n+r.max,0);a.dead+=b.runners.some(r=>r.dead);
}}
const P=x=>(100*x/a.n).toFixed(0)+'%';
console.log(`T${T} ${risk} enemyHPx${E} enemyDmgx${D} flatScaled=${flat} runners x${m.join('/')}: win ${P(a.win)} someoneDown ${P(a.down)} dead ${P(a.dead)} rounds ${(a.r/a.n).toFixed(1)} healthLeft ${P(a.hp)} extraFoes ${X}`);
