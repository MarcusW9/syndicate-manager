// Agreement between two raters on the copy judge's rubric (docs/copy-judge/RUBRIC.md): quadratic-weighted Cohen's kappa
// per criterion and on the verdict (worked out from the scores by the rubric's rules), percentage agreement, and the
// table of one rater's scores against the other's. Writes nothing.
//
//   node scripts/kappa.mjs <a.csv|a.b64> <b.csv|b.b64> [--key key.b64]
//
// Each file has an `id` column and U,J,C,P,L,F columns holding 0, 1, 2 or '-' (does not apply), and may have a
// `verdict` column (Ship/Fix/Rewrite or S/F/R): a line with only a verdict counts towards the verdict's kappa alone. A .b64 file is a CSV
// stored base64 so it can't be read at a glance during a blind round. With --key, the planted lines are also reported:
// how often each rater scored the criterion a line was planted to break below 2.
import { readFileSync } from 'node:fs';

const CRIT = ['U', 'J', 'C', 'P', 'L', 'F'];

function load(path) {
  let text = readFileSync(path, 'utf8');
  if (path.endsWith('.b64')) text = Buffer.from(text.trim(), 'base64').toString('utf8');
  return text;
}

/** A small CSV reader: quoted fields, doubled quotes, commas and newlines inside quotes. */
function parseCsv(text) {
  const rows = []; let row = []; let f = ''; let q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += ch;
    } else if (ch === '"') q = true;
    else if (ch === ',') { row.push(f); f = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(f); f = ''; if (row.some((x) => x !== '')) rows.push(row); row = []; }
    else f += ch;
  }
  if (f !== '' || row.length) { row.push(f); if (row.some((x) => x !== '')) rows.push(row); }
  const [head, ...body] = rows;
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h.trim(), (r[i] ?? '').trim()])));
}

const score = (v) => (v === '0' || v === '1' || v === '2' ? Number(v) : null);

const VERDICT = { S: 2, SHIP: 2, F: 1, FIX: 1, R: 0, REWRITE: 0 };

/** The verdict: a `verdict` column (Ship/Fix/Rewrite, or S/F/R) when the rater gave one; otherwise worked out from the
 *  scores by the rubric's rules: 0 Rewrite (any 0); 2 Ship (no 0, U C L F at 2 where scored, at most one 1, on J
 *  or P); else 1 Fix. A blank C (the rater couldn't check it) doesn't block Ship. */
function verdict(row) {
  const given = VERDICT[(row.verdict ?? '').toUpperCase()];
  if (given !== undefined) return given;
  const s = CRIT.map((c) => score(row[c])).filter((x) => x !== null);
  if (!s.length) return null;
  if (s.includes(0)) return 0;
  // Ship: U, C, L and F at 2 where scored (a blank C doesn't block), and at most one 1, on J or P (RUBRIC.md, 2026-12-19).
  const atTwo = (c) => row[c] === '' || row[c] === '-' || score(row[c]) === 2 || score(row[c]) === null;
  if (['U', 'C', 'L', 'F'].every(atTwo) && s.filter((x) => x === 1).length <= 1) return 2;
  return 1;
}

/** Quadratic-weighted kappa for pairs of 0/1/2. */
function kappa(pairs) {
  const k = 3; const n = pairs.length;
  if (!n) return { n, kappa: NaN, agree: NaN, table: [] };
  const O = Array.from({ length: k }, () => Array(k).fill(0));
  for (const [a, b] of pairs) O[a][b]++;
  const ra = O.map((r) => r.reduce((x, y) => x + y, 0));
  const cb = O[0].map((_, j) => O.reduce((x, r) => x + r[j], 0));
  let num = 0; let den = 0;
  for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) {
    const w = ((i - j) ** 2) / ((k - 1) ** 2);
    num += w * O[i][j]; den += w * (ra[i] * cb[j]) / n;
  }
  const agree = pairs.filter(([a, b]) => a === b).length / n;
  return { n, kappa: den === 0 ? (num === 0 ? 1 : NaN) : 1 - num / den, agree, table: O };
}

const args = process.argv.slice(2);
const keyAt = args.indexOf('--key');
const keyPath = keyAt >= 0 ? args.splice(keyAt, 2)[1] : null;
const [pa, pb] = args;
if (!pa || !pb) { console.error('usage: node scripts/kappa.mjs <a.csv|a.b64> <b.csv|b.b64> [--key key.b64]'); process.exit(1); }
const A = new Map(parseCsv(load(pa)).map((r) => [r.id, r]));
const B = new Map(parseCsv(load(pb)).map((r) => [r.id, r]));
const ids = [...A.keys()].filter((id) => B.has(id));
const missing = [...A.keys(), ...B.keys()].filter((id) => !(A.has(id) && B.has(id)));
const blanks = ids.flatMap((id) => CRIT.filter((c) => (A.get(id)[c] === '') !== (B.get(id)[c] === '') || A.get(id)[c] === '').map((c) => `${id}.${c}`));

const fmt = (x) => (Number.isNaN(x) ? '  n/a' : x.toFixed(2).padStart(5));
const label = (x) => (Number.isNaN(x) ? '' : x < 0.2 ? 'slight' : x < 0.4 ? 'fair' : x < 0.6 ? 'moderate' : x < 0.8 ? 'substantial' : 'almost perfect');
console.log(`${pa}  vs  ${pb}: ${ids.length} lines in both${missing.length ? `; ${new Set(missing).size} in one only` : ''}`);
if (blanks.length) console.log(`  unscored cells (skipped): ${blanks.slice(0, 12).join(', ')}${blanks.length > 12 ? ` and ${blanks.length - 12} more` : ''}`);
console.log('\n  crit    n  kappa(w)  agree   table (rows: first file 0/1/2, columns: second)');
const target = { U: 0.7, C: 0.7, verdict: 0.7, ship: 0.7 };
// `ship` is Ship against not Ship (2 or 0), the row that decides whether the judge is trusted (RUBRIC.md, 2026-12-22).
const ship = (v) => (v === null ? null : v === 2 ? 2 : 0);
const pick = (c, row) => (c === 'verdict' ? verdict(row) : c === 'ship' ? ship(verdict(row)) : score(row[c]));
for (const c of [...CRIT, 'verdict', 'ship']) {
  const pairs = ids.map((id) => [pick(c, A.get(id)), pick(c, B.get(id))])
    .filter(([a, b]) => a !== null && b !== null);
  const r = kappa(pairs);
  const goal = target[c] ?? 0.6;
  console.log(`  ${c.padEnd(7)} ${String(r.n).padStart(3)}  ${fmt(r.kappa)}    ${Number.isNaN(r.agree) ? ' n/a' : `${Math.round(r.agree * 100)}%`.padStart(4)}   ${r.table.map((row) => row.join(' ')).join(' | ')}   ${label(r.kappa)}${r.kappa >= goal ? '' : `  (target ${goal})`}`);
}

if (keyPath) {
  const key = JSON.parse(Buffer.from(readFileSync(keyPath, 'utf8').trim(), 'base64').toString('utf8'));
  const planted = ids.filter((id) => key[id]?.source === 'planted' && CRIT.includes(key[id].origin));
  console.log(`\n  planted lines (${planted.length}): was the criterion each was planted to break scored below 2?`);
  for (const [name, R] of [[pa, A], [pb, B]]) {
    const hit = planted.filter((id) => score(R.get(id)[key[id].origin]) !== null && score(R.get(id)[key[id].origin]) < 2);
    const flagged = planted.filter((id) => verdict(R.get(id)) !== null && verdict(R.get(id)) < 2);
    console.log(`    ${name}: ${hit.length} of ${planted.length} on the criterion${hit.length < planted.length ? ` (missed ${planted.filter((id) => !hit.includes(id)).map((id) => `${id} ${key[id].origin}`).join(', ')})` : ''}; ${flagged.length} of ${planted.length} not passed as Ship`);
  }
}
