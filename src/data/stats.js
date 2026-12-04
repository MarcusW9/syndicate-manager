// The stat line (drafts/PROPOSAL-stats.md; DESIGN.md 2026-11-30): 18 stats in five groups.
// Slice 1 keeps the three oldest keys and shows them under their new names: `combat` is Shooting, `tech` is
// Hacking, `cool` is Nerve. Every roll in the game still reads those keys, so nothing that rolls moved. The ten
// keys added in save v94 (core/statline.js) are on every runner but nothing rolls them yet.

/** key -> what the player reads. `short` is the three-letter cap on a compact strip. */
export const STAT_INFO = {
  combat: { label: 'Shooting', short: 'SHO', group: 'weapons' },
  closeCombat: { label: 'Close combat', short: 'CQC', group: 'weapons' },
  marksmanship: { label: 'Marksmanship', short: 'MRK', group: 'weapons', soft: 'Marks\u00admanship' }, // soft: where a narrow tile may break the word (2026-12-01)
  tech: { label: 'Hacking', short: 'HAK', group: 'tech' },
  demolitions: { label: 'Demolitions', short: 'DEM', group: 'tech' },
  piloting: { label: 'Piloting', short: 'PIL', group: 'tech' },
  endurance: { label: 'Endurance', short: 'END', group: 'physical' },
  strength: { label: 'Strength', short: 'STR', group: 'physical' },
  agility: { label: 'Agility', short: 'AGI', group: 'physical' },
  speed: { label: 'Speed', short: 'SPD', group: 'physical' },
  stealth: { label: 'Stealth', short: 'STL', group: 'physical' },
  cool: { label: 'Nerve', short: 'NRV', group: 'mental' },
  awareness: { label: 'Awareness', short: 'AWR', group: 'mental' },
  judgement: { label: 'Judgement', short: 'JDG', group: 'mental', inWords: true },
  social: { label: 'Social', short: 'SOC', group: 'mental' },
  medical: { label: 'Medical', short: 'MED', group: 'support' },
  teamwork: { label: 'Teamwork', short: 'TMW', group: 'support' },
  leadership: { label: 'Leadership', short: 'LDR', group: 'support' },
};

export const STAT_GROUPS = [
  { id: 'weapons', label: 'Weapons' },
  { id: 'tech', label: 'Tech' },
  { id: 'physical', label: 'Physical' },
  { id: 'mental', label: 'Mental' },
  { id: 'support', label: 'Support' },
];

/**
 * Ageing by group (the stat line's slice 5, 2026-12-02; drafts/PROPOSAL-stat-line.md section 8: "Physical: Speed and Agility decline first,
 * then Strength, then Endurance. Weapons and Tech: hold. Mental and Support: keep growing."). First values, to be tuned. `fadeFrom`: the age
 * after which a stat may lose a point at each season's turn, with the chance `perYear` a year past it (at most `cap`). Mental and Support
 * never fade with age: from `growFrom` each may gain a point a season (`growChance`), up to the runner's ceiling, so a long career ends in
 * the back room rather than on the street (core/development.js ageCrew).
 */
export const AGEING = {
  fadeFrom: { speed: 32, agility: 32, strength: 36, endurance: 40, stealth: 40, combat: 44, closeCombat: 44, marksmanship: 44, demolitions: 44, tech: 44, piloting: 44 },
  perYear: 0.1, cap: 0.5,
  grows: ['mental', 'support'], growFrom: 30, growChance: 0.15,
};

/** Every stat in the order the runner page shows them. */
export const STAT_LINE = Object.keys(STAT_INFO);

/** Judgement is never shown as a number: the crew's read of it, in a word (highest first). */
export const JUDGEMENT_WORDS = [
  [17, 'Shrewd'],
  [13, 'Sharp'],
  [9, 'Sound'],
  [5, 'Unsure'],
  [0, 'Rash'],
];

/** "Shooting" for `combat`; any key without an entry reads as itself, capitalised. */
export const statLabel = (k) => STAT_INFO[k]?.label ?? (k ? k[0].toUpperCase() + k.slice(1) : '');
/** The label with its soft hyphen, for a tile narrow enough to wrap it (the Detail view at phone width). */
export const statSoftLabel = (k) => STAT_INFO[k]?.soft ?? statLabel(k);
export const statShort = (k) => STAT_INFO[k]?.short ?? String(k).slice(0, 3).toUpperCase();
export const judgementWord = (v) => JUDGEMENT_WORDS.find(([min]) => (v ?? 0) >= min)[1];
