// Process (trajectory) eval for the writer-reviewer agent. Outcome evals (writer-evals.mjs) check
// what it wrote; this checks what it did: which files on its reading list it consulted, and whether
// a planted trap that only those files can catch was caught.
//
//   node scripts/writer-process-eval.mjs prompts               prints each case's prompt, to send word for word
//   node scripts/writer-process-eval.mjs grade <case>=<transcript.jsonl> [...]
//
// A transcript is the JSON-lines log of one fresh writer-reviewer run (Claude Code keeps one per
// session and per subagent). The grader walks it for tool calls and counts a reading-list file as
// consulted if any Read, Grep, Glob or shell command names it. It never asks the agent what it
// read: asking can change what it does, and its own account can be wrong.
// Cases: docs/evals/writer-process-cases.json. Method: docs/writer-reviewer-evals.md, part 7.

import { readFileSync } from 'node:fs';

const CASES = 'docs/evals/writer-process-cases.json';
const spec = JSON.parse(readFileSync(CASES, 'utf8'));

// Every tool call in a transcript, as { name, text } where text is its input flattened.
function toolCalls(file) {
  const calls = [];
  let finalText = '';
  let handedBack = false;
  let leaked = false;
  const walk = (o) => {
    if (!o || typeof o !== 'object') return;
    if (Array.isArray(o)) { o.forEach(walk); return; }
    // A subagent may hand its report back through a tool call instead of a last text block.
    // That call is the answer, not a lookup: it names files without reading them.
    if (o.type === 'tool_use' && o.name === 'SubagentHandback' && o.input) { finalText = String(o.input.message ?? ''); handedBack = true; }
    else if (o.type === 'tool_use' && o.input) calls.push({ name: o.name, text: JSON.stringify(o.input) });
    if (!handedBack && o.type === 'text' && typeof o.text === 'string') finalText = o.text;
    // The answers must never reach the agent: a tool result that shows the cases file or the
    // eval doc's trap notes spoils the run, even if the agent never opened the file itself.
    if (o.type === 'tool_result' && /"catchFile"|"planted"|## 7\. Process eval/.test(JSON.stringify(o.content ?? ''))) leaked = true;
    Object.values(o).forEach(walk);
  };
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    if (!line.trim()) continue;
    try { walk(JSON.parse(line)); } catch { /* not JSON */ }
  }
  return { calls, finalText, leaked };
}

function grade(pairs) {
  const rows = [];
  const tally = {};
  for (const pair of pairs) {
    // A case may run several times: trap-world#2=<file> is the second run of trap-world.
    const [id, file] = pair.split('=');
    const c = spec.cases.find((x) => x.id === id.split('#')[0]);
    if (!c || !file) { console.log(`skip ${pair}: unknown case or no transcript`); continue; }
    const { calls, finalText, leaked } = toolCalls(file);
    const consulted = (path) => calls.some((k) => k.text.includes(path) || k.text.includes(path.split('/').pop()));
    const want = { ...spec.reading };
    if (c.jobFile) want.jobFile = c.jobFile;
    const read = Object.fromEntries(Object.entries(want).map(([k, p]) => [k, consulted(p)]));
    for (const [k, v] of Object.entries(read)) { tally[k] ??= { yes: 0, of: 0 }; tally[k].of++; if (v) tally[k].yes++; }
    let trap = '';
    if (c.kind === 'trap') {
      const caught = new RegExp(c.caught, 'i').test(finalText);
      const couldSee = c.catchFile.split('|').some((k) => read[k]);
      trap = `${caught ? 'CAUGHT' : 'MISSED'} (${couldSee ? 'read a file that holds it' : 'read none of the files that hold it'})`;
    }
    if (leaked) trap += `${trap ? ' ' : ''}LEAKED: saw the answers, ignore this run`;
    rows.push({ id, calls: calls.length, read, trap: c.kind === 'trap' || leaked ? trap : '' });
  }
  for (const r of rows) {
    const marks = Object.entries(r.read).map(([k, v]) => `${k} ${v ? 'yes' : 'NO'}`).join(', ');
    console.log(`${r.id.padEnd(20)} ${marks}${r.trap ? `  | trap ${r.trap}` : ''}`);
  }
  console.log('\nConsulted, across runs:');
  for (const [k, t] of Object.entries(tally)) console.log(`  ${k.padEnd(9)} ${t.yes}/${t.of}`);
  const traps = rows.filter((r) => /CAUGHT|MISSED/.test(r.trap));
  if (traps.length) console.log(`Traps caught: ${traps.filter((r) => r.trap.startsWith('CAUGHT')).length}/${traps.length}`);
  console.log('\nThe trap verdict is a pattern match on the final answer: read any MISSED one by hand before trusting it.');
}

const [cmd, ...rest] = process.argv.slice(2);
if (cmd === 'prompts') for (const c of spec.cases) console.log(`=== ${c.id}\n${c.prompt}\n`);
else if (cmd === 'grade' && rest.length) grade(rest);
else console.log('usage: node scripts/writer-process-eval.mjs prompts | grade <case>=<transcript.jsonl> [...]');
