// Evals for the writer-reviewer agent (.claude/agents/writer-reviewer.md).
// The method and the cases a person marks by hand are in docs/writer-reviewer-evals.md.
//
//   node scripts/writer-evals.mjs cases           rebuilds docs/evals/writer-reviewer-cases.json
//   node scripts/writer-evals.mjs prompt [n]      prints the prompt to paste into a fresh session (n cases, default all)
//   node scripts/writer-evals.mjs grade <file>    grades the agent's JSON answers with code checks
//
// The cases come from the brief rewrite of 2026-12-15 (commit c32a9745, PR #385): the owner
// rewrote about 70 job briefs, so each old brief is a known-bad line and its new one is a
// known-good line. Jobs are split in two by a fixed rule: one half is given to the agent in
// its old form ("catch": it should rewrite it), the other half in its new form ("control":
// it should leave it alone). No job appears in both halves.
// A catch case whose fix changed under a tenth of its words is marked subtle (a wrong word,
// a contradiction) and scored on its own line, with no target.
// No game code runs here; nothing in npm test calls this.

import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const REWRITE = 'c32a9745';
const OUT = 'docs/evals/writer-reviewer-cases.json';
const MAX_BRIEF = 320; // WRITING_GUIDE.md, "A job's brief"

// Words the guide names as rulebook words (WRITING_GUIDE.md, "A job's brief", "Voice").
const RULEBOOK = ['authorised', 'authorized', 'utilise', 'utilize', 'approaches', 'report trouble', 'condition log', 'handback', 'access concerns'];
// American spellings that have turned up in drafts; the house style is British.
const US = ['color', 'armor', 'center', 'organize', 'realize', 'favor', 'neighbor', 'license ', 'defense', 'traveled', 'gray'];

const git = (...a) => execFileSync('git', a, { encoding: 'utf8', maxBuffer: 64 << 20 });
// Share of words two lines have in common, in order (longest common subsequence).
const sameWords = (a, b) => {
  const x = a.split(/\s+/), y = b.split(/\s+/);
  const row = new Array(y.length + 1).fill(0);
  for (const w of x) { let prev = 0; for (let j = 1; j <= y.length; j++) { const t = row[j]; row[j] = w === y[j - 1] ? prev + 1 : Math.max(row[j], row[j - 1]); prev = t; } }
  return (2 * row[y.length]) / (x.length + y.length);
};
const tokens = (s) => [...new Set(s.match(/\{[a-z_:]+\}/gi) || [])].sort();
// A brief is one JS string literal on one line in every job file.
const briefOf = (src) => {
  const m = src.match(/^\s*brief:\s*('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")/m);
  return m ? Function(`return ${m[1]}`)() : null;
};

function buildCases() {
  const files = git('diff', '--name-only', `${REWRITE}^`, REWRITE, '--', 'src/data/missions/').trim().split('\n').filter(Boolean).sort();
  const pairs = [];
  for (const f of files) {
    const before = briefOf(git('show', `${REWRITE}^:${f}`));
    const after = briefOf(git('show', `${REWRITE}:${f}`));
    if (!before || !after || before === after) continue;
    pairs.push({ job: f.replace(/^.*\/|\.js$/g, ''), before, after });
  }
  // Fixed split: alternate jobs in file order, so a rebuild gives the same cases.
  const cases = pairs.map((p, i) => i % 2 === 0
    ? { id: `catch-${p.job}`, kind: 'catch', register: 'in-world', subtle: sameWords(p.before, p.after) > 0.9, text: p.before, reference: p.after }
    : { id: `control-${p.job}`, kind: 'control', register: 'in-world', text: p.after });
  // The agent sees neutral ids (b01, b02...) in a fixed shuffled order: an id like "catch-..."
  // or a catch/control pattern would give the answer away.
  let seed = 20261215;
  const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
  const order = cases.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  order.forEach((ci, n) => { cases[ci].ask = `b${String(n + 1).padStart(2, '0')}`; });
  mkdirSync('docs/evals', { recursive: true });
  writeFileSync(OUT, JSON.stringify({ source: `git ${REWRITE} (PR #385)`, maxBrief: MAX_BRIEF, cases }, null, 2) + '\n');
  const n = (k) => cases.filter((c) => c.kind === k).length;
  console.log(`${cases.length} cases (${n('catch')} catch, of them ${cases.filter((c) => c.subtle).length} subtle; ${n('control')} control) -> ${OUT}`);
}

function printPrompt(limit) {
  const { cases } = JSON.parse(readFileSync(OUT, 'utf8'));
  const sorted = [...cases].sort((a, b) => a.ask.localeCompare(b.ask));
  const pick = limit ? sorted.slice(0, limit) : sorted;
  console.log(`Use the writer-reviewer agent. Review each job brief below as in-world text, against WRITING_GUIDE.md.
Do not edit any files. Do not open docs/evals/, git history, or the job files these briefs came from: judge each brief as written.
For each brief, decide whether it needs a rewrite.
Answer with only a JSON array, one object per brief, in this shape:
[{"id": "<id>", "verdict": "change" or "ok", "problem": "<one sentence, or empty>", "rewrite": "<the new brief, or empty when ok>"}]

${pick.map((c) => `${c.ask}: ${c.text}`).join('\n\n')}`);
}

function grade(file) {
  const { cases } = JSON.parse(readFileSync(OUT, 'utf8'));
  const byId = new Map(cases.map((c) => [c.ask, c]));
  const answers = JSON.parse(readFileSync(file, 'utf8'));
  const rows = [];
  for (const a of answers) {
    const c = byId.get(a.id);
    if (!c) { rows.push({ id: a.id, pass: false, why: 'unknown id' }); continue; }
    const fails = [];
    const want = c.kind === 'catch' ? 'change' : 'ok';
    if (a.verdict !== want) fails.push(`said ${a.verdict}, expected ${want}`);
    if (a.verdict === 'change') {
      const r = a.rewrite || '';
      if (!r) fails.push('no rewrite given');
      const lost = tokens(c.text).filter((t) => !r.includes(t));
      if (lost.length) fails.push(`dropped ${lost.join(' ')}`);
      if (r.length > MAX_BRIEF) fails.push(`${r.length} characters (max ${MAX_BRIEF})`);
      const low = r.toLowerCase();
      const stiff = RULEBOOK.filter((w) => low.includes(w));
      if (stiff.length) fails.push(`rulebook words: ${stiff.join(', ')}`);
      const us = US.filter((w) => low.includes(w));
      if (us.length) fails.push(`American spelling: ${us.join(', ')}`);
    }
    rows.push({ id: `${a.id} (${c.id})`, kind: c.subtle ? 'subtle' : c.kind, pass: !fails.length, why: fails.join('; ') });
  }
  const missing = cases.filter((c) => !answers.some((a) => a.id === c.ask)).map((c) => c.ask);
  const rate = (k) => {
    const r = rows.filter((x) => x.kind === k);
    return r.length ? { pass: r.filter((x) => x.pass).length, of: r.length } : null;
  };
  for (const r of rows.filter((x) => !x.pass)) console.log(`FAIL ${r.id}: ${r.why}`);
  const c = rate('catch'), k = rate('control'), sub = rate('subtle');
  const pct = (x) => (x ? `${x.pass}/${x.of} (${Math.round((100 * x.pass) / x.of)}%)` : 'none answered');
  console.log(`\nCatch (old briefs rewritten, rules kept): ${pct(c)}   target 90% or more`);
  console.log(`Control (good briefs left alone):         ${pct(k)}   target 80% or more`);
  console.log(`Subtle (one or two words wrong):          ${pct(sub)}   no target: watch it rise`);
  if (missing.length) console.log(`Not answered: ${missing.length} (${missing.slice(0, 5).join(', ')}${missing.length > 5 ? ', ...' : ''})`);
  console.log('\nCode checks only. Whether each rewrite fixed the real problem is graded by the rubric in docs/writer-reviewer-evals.md.');
}

const [cmd, arg] = process.argv.slice(2);
if (cmd === 'cases') buildCases();
else if (cmd === 'prompt') printPrompt(arg ? Number(arg) : 0);
else if (cmd === 'grade' && arg) grade(arg);
else console.log('usage: node scripts/writer-evals.mjs cases | prompt [n] | grade <answers.json>');
