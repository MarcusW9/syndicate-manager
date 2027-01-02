// Three made-up runners, a few weeks in.
import { createNewGame } from '../../../../src/core/state.js';
export function crewOf() {
  const crew = structuredClone(createNewGame({ seed: 1, startCrew: 'fresh' }).crew.slice(0, 3)), plus = [{ social: 5, medical: 6, cool: 4 }, { stealth: 6, agility: 5, demolitions: 4 }, { tech: 6, strength: 5, combat: 4 }];
  crew.forEach((o, i) => { for (const k in plus[i]) o.stats[k] = Math.min(16, (o.stats[k] ?? 4) + plus[i][k]); o.stats.combat = Math.min(16, o.stats.combat + 3); o.condition.injury = 'healthy'; }); return crew;
}
