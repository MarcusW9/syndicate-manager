// Every line a player reads in src/data/ has been through the writer and the judge (owner, 2026-12-31: "I shouldn't need to
// prompt"). The lines that passed are kept as short hashes in docs/copy-judge/passed.txt; a line that isn't there is new or
// changed, and tests/copycheck.test.js fails until it has been judged. Text written straight into src/ui/ isn't read here.
//
//   node scripts/copy-check.mjs                        list the lines nobody has judged
//   node scripts/copy-check.mjs --sheet out.csv        the same lines as a sheet for the copy-judge agent (id, where, text)
//   node scripts/copy-check.mjs --record out.csv scores.csv     keep the ones the judge's scores Ship (docs/copy-judge/RUBRIC.md)
//   node scripts/copy-check.mjs --shapes ninesRun.js   lists whose lines open alike, and texts that go "They did. They did." (a hint for both agents)
//   node scripts/copy-check.mjs --owner "why" out.csv L03 L07   keep lines the owner wrote or approved
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';

const DATA = new URL('../src/data/', import.meta.url), PASSED = new URL('../docs/copy-judge/passed.txt', import.meta.url);
export const hashOf = (text) => createHash('sha256').update(text).digest('hex').slice(0, 12);

/** Prose, not an id, a class list or a drawing: four words or more. */
const isCopy = (s) => s.includes(' ') && (s.match(/[A-Za-z]{2,}/g) ?? []).length >= 4 && !/^[ML]-?\d|<\w+ |url\(|^#/.test(s);

/** Every line in the game's data: Map of text to where it was first found. */
export async function copyLines() {
  const lines = new Map(), seen = new Set();
  const walk = (o, at) => {
    if (typeof o === 'string') { if (isCopy(o) && !lines.has(o)) lines.set(o, at); return; }
    if (!o || typeof o !== 'object' || seen.has(o)) return;
    seen.add(o);
    if (o instanceof Map || o instanceof Set) { for (const x of o.values()) walk(x, at); return; }
    for (const k of Object.keys(o)) walk(o[k], `${at}.${Array.isArray(o) && o[k]?.id ? o[k].id : k}`);
  };
  // Job files first, so a job's line is named by its own file.
  const files = readdirSync(DATA, { recursive: true }).map((f) => f.replaceAll('\\', '/')).filter((f) => f.endsWith('.js')).sort((a, b) => b.includes('/') - a.includes('/') || a.localeCompare(b));
  for (const f of files) { const mod = await import(new URL(f, DATA)); for (const k of Object.keys(mod)) walk(mod[k], `${f} ${k}`); }
  return lines;
}

const passedRows = () => (existsSync(PASSED) ? readFileSync(PASSED, 'utf8').split('\n').filter((l) => l && !l.startsWith('#')) : []);
export async function unjudged() {
  const passed = new Set(passedRows().map((l) => l.split(' ')[0]));
  return [...await copyLines()].filter(([text]) => !passed.has(hashOf(text))).map(([text, where], i) => ({ id: `L${String(i + 1).padStart(3, '0')}`, where, text }));
}

/** The rubric's verdict: no score missing for whether it reads (U) or flavour (F), nothing at 0, U/C/L/F at 2, at most one 1. */
export function ships(row) {
  const n = (k) => (/^[012]$/.test(row[k] ?? '') ? Number(row[k]) : null), all = ['U', 'J', 'C', 'P', 'L', 'F'].map(n).filter((x) => x !== null);
  return n('U') !== null && !all.includes(0) && ['U', 'C', 'L', 'F'].every((k) => n(k) === null || n(k) === 2) && all.filter((x) => x === 1).length <= 1;
}

export function parseCsv(text) {
  const rows = [[]]; let cell = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) { if (c === '"' && text[i + 1] === '"') { cell += c; i += 1; } else if (c === '"') quoted = false; else cell += c; }
    else if (c === '"') quoted = true;
    else if (c === ',') { rows.at(-1).push(cell); cell = ''; }
    else if (c === '\n') { rows.at(-1).push(cell); cell = ''; rows.push([]); }
    else if (c !== '\r') cell += c;
  }
  rows.at(-1).push(cell);
  const [head, ...body] = rows.filter((r) => r.length > 1);
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h.trim(), r[i] ?? ''])));
}

const WHO = /^(\{\w+\}|they|you|we|he|she|it|your \w+)\b|^\{\w+\}/i;
/** How a line opens: on somebody ("who"), or its first word (and the next, after "a" or "the"). */
export const opening = (t) => (WHO.test(t) ? 'who' : /^((?:an?|the)\s+)?[^\s,.]+/i.exec(t)?.[0].toLowerCase() ?? '');
/** Lists of four lines or more where more than half open the same way: [{ where, opens, n, of }]. */
export function sameShape(lists) {
  return [...lists].filter(([, ls]) => ls.length >= 4).flatMap(([where, ls]) => {
    const by = new Map(); for (const t of ls) by.set(opening(t), (by.get(opening(t)) ?? 0) + 1);
    const [opens, n] = [...by].sort((a, b) => b[1] - a[1])[0];
    return n * 2 > ls.length ? [{ where, opens, n, of: ls.length }] : [];
  });
}
/** A text with three sentences or more in a row that open on somebody: "You called them home. They brought… They heard…" */
export const stubby = (t) => { let run = 0; for (const s of t.split(/(?<=[.!?])\s+/)) { run = WHO.test(s) ? run + 1 : 0; if (run >= 3) return true; } return false; };

function keep(texts, how) {
  const head = '# Lines of src/data/ that have passed (scripts/copy-check.mjs): a hash of the text, then who passed it ("before": in the game when the check began, 2026-12-31). Never add a line by hand.';
  const rows = new Map(passedRows().map((l) => [l.split(' ')[0], l]));
  for (const t of texts) rows.set(hashOf(t), `${hashOf(t)} ${how}`);
  writeFileSync(PASSED, `${[head, ...[...rows.values()].sort()].join('\n')}\n`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [mode, ...rest] = process.argv.slice(2), read = (f) => parseCsv(readFileSync(f, 'utf8'));
  if (mode === '--record') {
    const scores = new Map(read(rest[1]).map((r) => [r.id, r])), sheet = read(rest[0]);
    const ok = sheet.filter((r) => scores.has(r.id) && ships(scores.get(r.id))), no = sheet.filter((r) => !ok.includes(r));
    keep(ok.map((r) => r.text), 'judge');
    console.log(`${ok.length} passed.`); for (const r of no) console.log(`not passed: ${r.id} ${r.where}\n   ${r.text}\n   ${scores.get(r.id)?.why ?? 'no score'}`);
  } else if (mode === '--shapes') {
    const lists = new Map(); for (const [t, where] of await copyLines()) if (where.startsWith(rest[0]) && /[.!?”]$/.test(t)) { const k = where.replace(/\.\d+$/, ''); lists.set(k, [...(lists.get(k) ?? []), t]); }
    const alike = sameShape(lists); for (const x of alike) console.log(`${x.where}: ${x.n} of ${x.of} open on ${x.opens === 'who' ? 'somebody and a verb' : `"${x.opens}"`}`);
    const stub = [...lists.values()].flat().filter(stubby); for (const t of stub) console.log(`stubby: ${t}`);
    console.log(`${alike.length} lists open alike, ${stub.length} stubby texts.`);
  } else if (mode === '--owner') {
    const [why, file, ...ids] = rest, picked = read(file).filter((r) => ids.includes(r.id));
    keep(picked.map((r) => r.text), `owner: ${why}`); console.log(`${picked.length} kept on the owner's word.`);
  } else {
    const list = await unjudged();
    if (mode === '--sheet') { const q = (s) => `"${s.replaceAll('"', '""')}"`; writeFileSync(rest[0], `id,where,text\n${list.map((l) => [l.id, q(l.where), q(l.text)].join(',')).join('\n')}\n`); }
    else for (const l of list) console.log(`${l.where}\n   ${l.text}`);
    console.log(`${list.length} lines to judge.`);
  }
}
