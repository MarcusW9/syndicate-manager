// The ten stats added in save v94 (drafts/PROPOSAL-stats.md section 8; DESIGN.md 2026-11-30). Each starts from
// the runner's old stats, within a point either way, so a runner keeps the shape they had. Pure logic: the caller
// passes the rng (a hash of the save's seed and the runner's id), so adding these moved no other roll.
//
// Nothing rolls them yet (slice 2 gives them work), so they don't grow, age or count in the wage.

const clamp = (n) => Math.max(1, Math.min(20, Math.round(n)));
const avg = (...xs) => xs.reduce((a, b) => a + b, 0) / xs.length;

/** The added keys, in a fixed order (the rng draws in this order). */
export const NEW_STATS = ['closeCombat', 'marksmanship', 'demolitions', 'strength', 'agility', 'speed', 'awareness', 'judgement', 'teamwork', 'leadership'];

// Where each new stat comes from (s = the old stats, m = 1 for muscle). Rechecked with the owner 2026-11-30:
// the physical ones come from the physical side (not from cool), Awareness from a cool head and a quiet step.
const FROM = {
  closeCombat: (s, m) => s.combat - 1 + m,
  marksmanship: (s) => s.combat - 2,
  demolitions: (s) => avg(s.tech, s.combat) - 1,
  strength: (s, m) => avg(s.endurance, s.endurance, s.combat) + m,
  agility: (s) => avg(s.stealth, s.combat),
  speed: (s) => avg(s.stealth, s.endurance),
  awareness: (s) => avg(s.cool, s.stealth),
  judgement: (s) => s.cool / 2 + 2, // low to start (2026-11-11): it grows with jobs survived, in slice 4
  teamwork: (s) => avg(s.cool, s.social) - 2,
  leadership: (s) => 2 + s.social / 4, // low to start; a face reads as more of a leader
};

const source = (stats) => Object.fromEntries(['combat', 'stealth', 'tech', 'social', 'cool', 'endurance'].map((k) => [k, stats?.[k] ?? 1]));

/**
 * A runner with the full stat line: any of the ten that are missing are added to stats, potential and startStats.
 * Returns a new object; keys already there are kept as they are.
 */
export function fillStatLine(op, rng) {
  if (!op?.stats) return op;
  const m = op.role === 'muscle' ? 1 : 0;
  const now = source(op.stats);
  const cap = op.potential ? source(op.potential) : null;
  const stats = { ...op.stats };
  const potential = op.potential ? { ...op.potential } : op.potential;
  const startStats = op.startStats ? { ...op.startStats } : op.startStats;
  for (const k of NEW_STATS) {
    const jitter = Math.floor(rng() * 3) - 1; // drawn for every key, so one present key moves no other
    if (stats[k] != null) continue;
    stats[k] = clamp(FROM[k](now, m) + jitter);
    if (potential && potential[k] == null) potential[k] = Math.max(stats[k], clamp(FROM[k](cap, m) + jitter));
    if (startStats && startStats[k] == null) startStats[k] = stats[k];
  }
  return { ...op, stats, potential, startStats };
}
