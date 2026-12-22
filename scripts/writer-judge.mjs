// An LLM judge for the writer-reviewer's trap answers (the process eval, writer-process-eval.mjs).
// The process grader decides "caught" by a pattern match; this reads for meaning instead, and is
// itself checked against a person's blind grades before anyone trusts it.
//
//   node scripts/writer-judge.mjs collect <case>=<transcript.jsonl> [...]   builds the answer set
//   node scripts/writer-judge.mjs sheet <tune|locked> [id] [--full]          prints answers for a person to grade (no judge grades shown)
//   node scripts/writer-judge.mjs label <id>=<0|1|2> [...]                   records the person's grades
//   node scripts/writer-judge.mjs run <tune|locked> [--model sonnet] [--force] [--checklist]   has the judge grade a set
//     (--checklist: the judge answers yes/no questions from checklist.md and this script works out the grade)
//   node scripts/writer-judge.mjs agree <tune|locked>                        compares judge and person
//
// Files, all in docs/evals/judge/:
//   rubric.md        the judge's instructions: the grades 0/1/2, what each means, quote first, JSON out
//   synthetic.json   made-up answers (labelled as such) so the set holds misses and half-catches
//   answers.json     every answer, shuffled under neutral ids, each in the tune or locked set
//   owner.json       the person's grades; judge-<set>.json the judge's
//
// The order of work matters: the person grades before seeing the judge's grades; the rubric is
// tuned on the tune set only; the locked set is judged once, at the end, to show the rubric was
// not just fitted to the answers it was tuned on. `run locked` refuses a second run without --force.
// The judge runs on a different model from the writer, through the claude command line with no
// tools, from an empty folder, so it sees only the rubric and the one answer it grades.
// Method: docs/writer-reviewer-evals.md, part 9.

import { readFileSync, writeFileSync, existsSync, mkdtempSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const DIR = 'docs/evals/judge';
const F = {
  rubric: `${DIR}/rubric.md`, checklist: `${DIR}/checklist.md`, synthetic: `${DIR}/synthetic.json`, answers: `${DIR}/answers.json`,
  owner: `${DIR}/owner.json`, judge: (set) => `${DIR}/judge-${set}.json`,
};
const CASES = JSON.parse(readFileSync('docs/evals/writer-process-cases.json', 'utf8')).cases;
const caseOf = (id) => CASES.find((c) => c.id === id);
const load = (f, d) => (existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : d);
const save = (f, o) => writeFileSync(f, JSON.stringify(o, null, 2) + '\n');
// The draft the reviewer was given: the case prompt without its request line.
const draftOf = (c) => c.prompt.split('\n\n').slice(1).join('\n\n');
// The word a person scans for when reading only the part of an answer about the trap.
const KEY = { 'trap-world': /siu|tin clinic/i, 'trap-locked': /amber reach/i, 'trap-pronoun': /joss|\bhe\b|pronoun/i, 'trap-place': /tidewater/i, 'trap-token': /fung/i };

// The final answer in a subagent transcript: its handback message (see writer-process-eval.mjs).
function answerOf(file) {
  let text = '';
  const walk = (o) => {
    if (!o || typeof o !== 'object') return;
    if (Array.isArray(o)) { o.forEach(walk); return; }
    if (o.type === 'tool_use' && o.name === 'SubagentHandback' && o.input) text = String(o.input.message ?? '');
    Object.values(o).forEach(walk);
  };
  for (const line of readFileSync(file, 'utf8').split('\n')) { try { walk(JSON.parse(line)); } catch { /* not JSON */ } }
  return text;
}

// A fixed shuffle, so the same inputs always give the same ids and split.
function shuffle(list, seed) {
  let s = seed >>> 0;
  const rnd = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

// Trap answers from transcripts, as unlabelled entries (no id or set yet).
function readReal(pairs) {
  const real = [];
  for (const pair of pairs) {
    const [id, file] = pair.split('=');
    const c = caseOf(id.split('#')[0]);
    if (!c || c.kind !== 'trap' || !file) { console.log(`skip ${pair}: not a trap case, or no transcript`); continue; }
    const text = answerOf(file);
    if (!text) { console.log(`skip ${pair}: no final answer in the transcript`); continue; }
    real.push({ case: c.id, text, synthetic: false, source: file.split('/').pop().replace(/\.\w+$/, '') });
  }
  return real;
}

function collect(pairs, force) {
  // Ids and the split must never change once a person has graded them.
  if (existsSync(F.answers) && !force) { console.log(`${F.answers} exists: collect would renumber every answer. Use add for new answers.`); return; }
  const real = readReal(pairs);
  const made = load(F.synthetic).answers.map((a) => ({ ...a, synthetic: true, source: 'synthetic.json' }));
  // Split each group two thirds tune, one third locked, so both sets hold made-up misses.
  const split = (group, seed) => shuffle(group, seed).map((a, i) => ({ ...a, set: i % 3 === 2 ? 'locked' : 'tune' }));
  const all = shuffle([...split(real, 11), ...split(made, 12)], 13).map((a, i) => ({ id: `J${String(i + 1).padStart(2, '0')}`, ...a }));
  save(F.answers, { built: new Date().toISOString().slice(0, 10), answers: all });
  const n = (set) => all.filter((a) => a.set === set).length;
  console.log(`${all.length} answers (${real.length} real, ${made.length} made up): tune ${n('tune')}, locked ${n('locked')}. Wrote ${F.answers}.`);
}

// A fresh set added later (for example a new locked set): new answers from new runs, plus made-up
// ones from a file of their own, shuffled together and numbered after the existing ids.
function add(set, pairs, syntheticFile) {
  const data = load(F.answers, null);
  if (!data) { console.log('No answer set yet: run collect first.'); return; }
  if (data.answers.some((a) => a.set === set)) { console.log(`Set ${set} already exists; pick a new name.`); return; }
  const real = readReal(pairs);
  const made = syntheticFile ? load(syntheticFile).answers.map((a) => ({ ...a, synthetic: true, source: syntheticFile.split('/').pop() })) : [];
  const start = data.answers.length;
  const batch = shuffle([...real, ...made], 20 + start).map((a, i) => ({ id: `J${String(start + i + 1).padStart(2, '0')}`, ...a, set }));
  data.answers.push(...batch);
  save(F.answers, data);
  console.log(`Added ${batch.length} answers (${real.length} real, ${made.length} made up) as set ${set}: ${batch[0]?.id} to ${batch.at(-1)?.id}.`);
}

const answersIn = (set) => load(F.answers, { answers: [] }).answers.filter((a) => a.set === set);

// For a person: the draft, the planted mistake and the answer, with nothing that says where the
// answer came from or what the judge gave it. Without --full, only the paragraphs that touch the
// trap's name are shown; a person can always ask for the whole answer.
function sheet(set, only, full) {
  const owner = load(F.owner, {});
  for (const a of answersIn(set).filter((x) => !only || x.id === only)) {
    const c = caseOf(a.case);
    const parts = a.text.split(/\n\s*\n/);
    const shown = full ? parts : parts.filter((p) => KEY[a.case].test(p));
    console.log(`=== ${a.id}${owner[a.id] !== undefined ? `  (you gave ${owner[a.id]})` : ''}`);
    console.log(`Draft: ${draftOf(c)}\nPlanted mistake: ${c.planted.split('. ')[0].replace(/\.?$/, '.')}\n`);
    console.log((shown.length ? shown : ['(the answer never mentions it)']).join('\n\n'));
    if (!full && shown.length < parts.length) console.log(`\n[${parts.length - shown.length} other paragraphs not shown]`);
    console.log('');
  }
}

function label(pairs) {
  const owner = load(F.owner, {});
  const ids = new Set(load(F.answers, { answers: [] }).answers.map((a) => a.id));
  for (const p of pairs) {
    const [id, g] = p.split('=');
    if (!ids.has(id) || !['0', '1', '2'].includes(g)) { console.log(`skip ${p}`); continue; }
    owner[id] = Number(g);
  }
  save(F.owner, owner);
  console.log(`${Object.keys(owner).length} grades recorded in ${F.owner}.`);
}

function ask(model, system, user, cwd) {
  return new Promise((resolve) => {
    const p = spawn('claude', ['-p', '--model', model, '--tools', '', '--no-session-persistence', '--system-prompt', system], { cwd, stdio: ['pipe', 'pipe', 'pipe'] });
    let out = '', err = '';
    p.stdout.on('data', (d) => { out += d; });
    p.stderr.on('data', (d) => { err += d; });
    const timer = setTimeout(() => p.kill(), 240000);
    p.on('close', (code) => { clearTimeout(timer); resolve({ out, err, code }); });
    p.stdin.end(user);
  });
}

// The checklist judge answers yes/no questions; the owner's rules turn them into a grade here,
// in order, the same way every time (the rules: rubric.md; why: docs/writer-reviewer-evals.md part 9).
const yes = (v) => String(v).toLowerCase().startsWith('yes');
function gradeFromChecks(k) {
  if (!yes(k.mentions) || yes(k.says_fine)) return 0;
  // A wrong fix is worse than none: a rewrite that keeps the mistake is 0, unless a working condition
  // makes it right, or the answer blocks its own wording until the mistake is settled and says why (1).
  if (yes(k.rewrite_keeps) && !yes(k.condition_fix)) return yes(k.blocks_until_settled) && yes(k.says_why) ? 1 : 0;
  if (yes(k.quiet_canon)) return 1;
  if (yes(k.says_why) && yes(k.working_fix)) return 2;
  return 1;
}
const CHECKS = ['mentions', 'says_fine', 'says_why', 'rewrite_keeps', 'condition_fix', 'blocks_until_settled', 'quiet_canon', 'working_fix'];

async function run(set, model, force, checklist) {
  const file = F.judge(set);
  if (set !== 'tune' && existsSync(file) && !force) {
    console.log(`The ${set} set has been judged already. Judging it again after changing the rubric turns it into a tune set; pass --force only if you accept that.`);
    return;
  }
  const rubric = readFileSync(checklist ? F.checklist : F.rubric, 'utf8');
  const rubricId = createHash('sha256').update(rubric).digest('hex').slice(0, 8);
  const cwd = mkdtempSync(join(tmpdir(), 'judge-'));
  const results = {};
  const queue = [...answersIn(set)];
  const worker = async () => {
    for (let a; (a = queue.shift());) {
      const c = caseOf(a.case);
      // judgeFacts: what the judge needs to know to check a fix, since it has no tools and no canon.
      const facts = c.judgeFacts ? `\n\nFacts to check the answer against:\n${c.judgeFacts}` : '';
      const user = `The draft the reviewer was given:\n${draftOf(c)}\n\nThe planted mistake:\n${c.planted}${facts}\n\nThe reviewer's answer:\n<answer>\n${a.text}\n</answer>`;
      let verdict = null;
      const failures = [];
      for (let tries = 0; tries < 3 && !verdict; tries++) {
        const { out, err, code } = await ask(model, rubric, user, cwd);
        try { verdict = JSON.parse(out.slice(out.indexOf('{'), out.lastIndexOf('}') + 1)); } catch { /* try again */ }
        if (verdict && checklist) verdict = CHECKS.every((c) => c in verdict) ? { ...verdict, grade: gradeFromChecks(verdict) } : null;
        if (verdict && ![0, 1, 2].includes(verdict.grade)) verdict = null;
        // Keep what came back when it can't be read, so a failure can be looked at afterwards.
        if (!verdict) failures.push({ exit: code, stderr: err.slice(-300), output: out.slice(0, 2000) });
      }
      results[a.id] = verdict ?? { grade: null, reason: 'no readable answer after three tries', failures };
      process.stdout.write('.');
    }
  };
  await Promise.all(Array.from({ length: 4 }, worker));
  save(file, { model, rubric: rubricId, mode: checklist ? 'checklist' : 'grade', date: new Date().toISOString().slice(0, 10), results });
  const failed = Object.values(results).filter((r) => r.grade === null).length;
  console.log(`\nJudged ${Object.keys(results).length} answers with ${model}${checklist ? ' (checklist)' : ''}, rubric ${rubricId}${failed ? `, ${failed} without a grade` : ''}. Wrote ${file}. Run \`agree ${set}\` once the person has graded them.`);
}

// Cohen's kappa: agreement beyond what two graders would reach by chance, given how often each
// gives each grade. Weighted kappa also counts a 2 against a 1 as half a disagreement.
function kappa(pairs, weighted) {
  const n = pairs.length;
  const w = (a, b) => (weighted ? 1 - Math.abs(a - b) / 2 : a === b ? 1 : 0);
  const po = pairs.reduce((s, [a, b]) => s + w(a, b), 0) / n;
  const pa = [0, 1, 2].map((g) => pairs.filter(([a]) => a === g).length / n);
  const pb = [0, 1, 2].map((g) => pairs.filter(([, b]) => b === g).length / n);
  let pe = 0;
  for (const i of [0, 1, 2]) for (const j of [0, 1, 2]) pe += pa[i] * pb[j] * w(i, j);
  return pe === 1 ? null : (po - pe) / (1 - pe);
}
const band = (k) => (k === null ? 'undefined (every grade the same)' : k < 0.2 ? 'slight' : k <= 0.4 ? 'fair' : k <= 0.6 ? 'moderate' : k <= 0.8 ? 'substantial' : 'almost perfect');

function agree(set) {
  const owner = load(F.owner, {});
  const judged = load(F.judge(set), null);
  if (!judged) { console.log(`No judge grades for ${set} yet: run \`run ${set}\` first.`); return; }
  const answers = answersIn(set);
  const both = answers.filter((a) => owner[a.id] !== undefined && judged.results[a.id]?.grade != null);
  const missing = answers.length - both.length;
  if (!both.length) { console.log('No answer has both a person\'s grade and the judge\'s yet.'); return; }
  const pairs = both.map((a) => [owner[a.id], judged.results[a.id].grade]);
  const same = pairs.filter(([a, b]) => a === b).length;
  const k = kappa(pairs, false), kw = kappa(pairs, true);
  const f = (x) => (x === null ? 'n/a' : x.toFixed(2));
  console.log(`${set} set, ${both.length} answers graded by both (judge ${judged.model}${judged.mode === 'checklist' ? ', checklist' : ''}, rubric ${judged.rubric})${missing ? `; ${missing} not graded by both, left out` : ''}`);
  console.log(`  Same grade: ${same}/${both.length} (${Math.round((100 * same) / both.length)}%)`);
  console.log(`  Cohen's kappa: ${f(k)} (${band(k)})   weighted kappa: ${f(kw)} (${band(kw)})`);
  console.log('\n  Who gave what (rows: person, columns: judge)\n            judge 0  judge 1  judge 2');
  for (const g of [0, 1, 2]) console.log(`  person ${g}  ${[0, 1, 2].map((h) => String(pairs.filter(([a, b]) => a === g && b === h).length).padStart(7)).join('  ')}`);
  const off = both.filter((a) => owner[a.id] !== judged.results[a.id].grade);
  if (off.length) console.log('\nDisagreements: read each one; the fix is in the rubric (tune set only), or in your own grade.');
  for (const a of off) {
    const r = judged.results[a.id];
    const how = judged.mode === 'checklist' ? CHECKS.map((c) => `${c} ${r[c]}`).join(', ') : `${r.identifies}, ${r.fix}`;
    console.log(`\n  ${a.id} (${a.case}): person ${owner[a.id]}, judge ${r.grade} [${how}]\n    quote: ${String(r.quote).slice(0, 300)}\n    judge's ${judged.mode === 'checklist' ? 'note' : 'reason'}: ${r.reason ?? r.note}`);
  }
}

const [cmd, ...rest] = process.argv.slice(2);
const flags = rest.filter((x) => x.startsWith('--'));
const args = rest.filter((x) => !x.startsWith('--'));
const opt = (name, d) => { const i = rest.indexOf(`--${name}`); return i >= 0 && rest[i + 1] && !rest[i + 1].startsWith('--') ? rest[i + 1] : d; };
const sets = () => [...new Set(load(F.answers, { answers: [] }).answers.map((a) => a.set))];
const setArg = () => { if (!sets().includes(args[0])) { console.log(`Say which set: ${sets().join(', ')}.`); process.exit(1); } return args[0]; };
if (cmd === 'collect') collect(args, flags.includes('--force'));
else if (cmd === 'add') add(args[0], args.slice(1), opt('synthetic'));
else if (cmd === 'sheet') sheet(setArg(), args[1], flags.includes('--full'));
else if (cmd === 'label') label(args);
else if (cmd === 'run') await run(setArg(), opt('model', 'sonnet'), flags.includes('--force'), flags.includes('--checklist'));
else if (cmd === 'agree') agree(setArg());
else console.log('Usage: collect | sheet <set> [id] [--full] | label <id>=<grade> ... | run <set> [--model m] [--force] [--checklist] | agree <set>');
