// Generated runners who happen to wear each thing, found by their seed (nothing is forced on anyone).
import { faceOf, tattooLook, TATTOO_LOOKS } from '../../../src/ui/art.js';
const NAMES = ['Mei Lam', 'Ka Yan Lee', 'Priya Nair', 'Marco Santos', 'Hugo Laurent', 'Kwame Mensah', 'Linh Tran', 'Arjun Mehta', 'Ada Okoro', 'Siu Fong Ho'];
function find(test, skip) { for (let i = 0; i < 6000; i++) for (const [k, name] of NAMES.entries()) { const op = { id: `s${i}`, name, age: 22 + ((i * 7 + k * 5) % 24), role: 'tech', condition: {} }; const f = faceOf(op); if (test(f, op) && !skip.has(name)) return op; } throw new Error('nobody wears it'); }
const bare = (f) => !f.mask && !f.visor && !f.headwear && !f.halfFace && !f.monk && !f.glasses, list = (rows) => { const skip = new Set(); return rows.map(([label, test]) => { if (skip.size > 7) skip.clear(); const op = find(test, skip); skip.add(op.name); return { label, op }; }); };
const plain = (f) => f.facialHair !== 'beard' && !f.stubble && !f.splitDye;
export const TATTOOS = list([...TATTOO_LOOKS.map((look) => [{ lantern: 'Diamond', bracket: 'Brackets', circuit: 'Circuit', scales: 'Scales', steps: 'Steps', reticle: 'Reticle' }[look], (f, op) => bare(f) && plain(f) && f.marking === 'tattoo' && tattooLook(op) === look && !['long', 'locs', 'fiber'].includes(f.hair)])]);
export const WORN = list([
  ['Glasses', (f) => f.glasses && !f.mask && !f.headwear && !f.monk && !f.visor && plain(f) && f.chrome !== 'cybereye'],
  ['Earring', (f) => bare(f) && plain(f) && f.earring && f.hair === 'crop'],
  ['Cyber-eye', (f) => bare(f) && plain(f) && f.chrome === 'cybereye'],
  ['Half-chrome face', (f) => f.halfFace && !f.mask && !f.headwear && !f.monk],
  ['Visor', (f) => f.visor && !f.mask && !f.headwear && f.chrome !== 'seam'],
  ['LED mask', (f) => f.mask === 'grille' && !f.headwear && !f.visor],
  ['Respirator', (f) => f.mask === 'respirator' && !f.headwear && !f.visor && !f.glasses],
  ['Jaw plate', (f) => f.mask === 'jawplate' && !f.headwear && !f.visor && !f.glasses],
  ['Goggles', (f) => f.mask === 'goggles' && !f.headwear],
  ['Faceplate', (f) => f.mask === 'faceplate' && !f.headwear],
  ['Steel war hat', (f) => f.headwear === 'jingasa' && !f.mask && !f.visor && !f.glasses && !f.halfFace],
  ['Neon-rim hat', (f) => f.headwear === 'neonhat' && !f.mask && !f.visor && !f.halfFace],
  ['Woven hat', (f) => f.headwear === 'douli' && !f.mask && !f.visor && !f.halfFace && !f.monk],
  ['Undercut tattoo', (f) => bare(f) && plain(f) && f.hair === 'undercut'],
  ['Chin barcode', (f) => bare(f) && plain(f) && !f.facialHair && f.marking === 'barcode'],
]);
