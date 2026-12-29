import { createNewGame } from '../../../src/core/state.js';
import * as D from '../../../src/core/roofduel.js';
import { FEUD } from '../../../src/data/feuds.js';
import { FIGHT } from '../../../src/data/fights.js';
import { attackStat, landsOn, runnerOf } from '../../../src/core/fight.js';
import { makeRng } from '../../../src/core/rng.js';
globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
const base=createNewGame({seed:1,startCrew:'fresh'}).crew.find(o=>o.role==='muscle');const r=makeRng(77),span=(a,b)=>a+Math.floor(r()*(b-a+1)),pick=l=>l[span(0,l.length-1)];
const v=(x,s)=>x.stats[s]?.value??0,dull=h=>FIGHT.hit+Math.max(0,h-FIGHT.hit)*FEUD.duel.dulled;
const mk=(m)=>{const op=structuredClone(base);op.id='a'+span(1,1e9);op.traits=[];op.condition={injury:'healthy',injuryDays:0,fatigue:0,morale:60,neuralLoad:0,burnout:0};const type=pick(['pistol','shotgun','assault','rifle','nunchaku']);
 Object.assign(op.stats,{combat:span(17,20),closeCombat:span(16,20),marksmanship:span(16,20),cool:span(11,19),endurance:span(10,18),agility:span(9,17),speed:span(9,17),strength:span(9,17)});
 op.gear={armour:null,implants:[],bag:[{item:{uid:op.id,type,tier:'standard'},x:0,y:0}]};const x=runnerOf(op,'loud');
 return {type,m,hp:Math.round(x.hp*m),max:Math.round(x.max*m),hit:dull(x.hit)*m,closeHit:dull(x.closeHit)*m,soak:x.soak,melee:x.melee,held:type,closeRange:x.closeRange??0,attack:v(x,attackStat(x))+(x.melee?x.closeRoll:0),dodge:(FIGHT.dodge.nerve*v(x,'cool')+v(x,'agility'))/(FIGHT.dodge.nerve+1),speed:v(x,'speed')};};
const cl=(x,a,b)=>Math.min(b,Math.max(a,x));
const hitP=(att,dod)=>cl((11+FIGHT.aimStep)/20+FEUD.duel.perPoint*cl(att-dod,-FEUD.duel.gap,FEUD.duel.gap),FIGHT.aimFloor,FIGHT.aimCeil);
const REF={attack:18,dodge:14};const index=(s)=>{const p=hitP(s.attack-(s.melee?0:s.closeRange*.5),REF.dodge),q=hitP(REF.attack,s.dodge);return s.hit*(p+Math.max(0,p-FIGHT.strongMargin/20))*s.max/q;};
const pairs=[];for(let i=0;i<500;i++){const a=mk(1+r()*.5),b=mk(1+r()*.5);let w=0;const rr=makeRng(i+5);for(let k=0;k<400;k++)if(D.fightDuel(a,b,'read',rr).won)w++;pairs.push({x:Math.log(index(a)/index(b)),p:w/400});}
let best=[0,9];for(let k=.2;k<4;k+=.02){const e=pairs.reduce((n,q)=>n+Math.abs(1/(1+Math.exp(-k*q.x))-q.p),0)/pairs.length;if(e<best[1])best=[k,e];}
const ok=pairs.filter(q=>Math.abs(q.p-.5)>.05);console.log('steepness',best[0].toFixed(2),'mean error',(100*best[1]).toFixed(1)+' points','higher number favoured',(100*ok.filter(q=>(q.x>0)===(q.p>.5)).length/ok.length).toFixed(0)+'%','worst',(100*Math.max(...pairs.map(q=>Math.abs(1/(1+Math.exp(-best[0]*q.x))-q.p)))).toFixed(0));
const spread=(m)=>{const l=Array.from({length:800},()=>index(mk(m))).sort((a,b)=>a-b);return [.05,.5,.95].map(q=>l[Math.floor(q*799)]);};
const mid=spread(1.35)[1];const E=1;for(const m of [1,1.25,1.35,1.5])console.log('strength x'+m,'power (5%, middle, 95%), 12,000 = a middling new S',spread(m).map(x=>Math.round(12000*(x/mid)**E/10)*10).join(' '));
for(const g of [1.1,1.25,1.5,2,3])console.log('power ratio',g,'-> win chance',(100/(1+Math.exp(-best[0]*Math.log(g)))).toFixed(0)+'%');
