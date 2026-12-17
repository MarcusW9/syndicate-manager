# Writer Reviewer: evals

Tests for the `writer-reviewer` agent (`.claude/agents/writer-reviewer.md`). Built 2026-12-15 following Anthropic's guide "Develop tests" (platform.claude.com, test-and-evaluate/develop-tests). Each section says which step of that guide it comes from.

## 1. What success means (the guide: "define success criteria")

Criteria have to be specific and measurable: "it writes well" can't be scored, "it rewrites 90% of known-bad briefs" can.

| Criterion | Target | Graded by |
| --- | --- | --- |
| **Catch:** rewrites a brief the owner later fixed | 90% or more of the catch cases | Code (part 3) for the verdict and the hard rules, then the rubric (part 4) for whether it fixed the real problem |
| **Leave alone:** says "ok" to a brief the owner approved | 80% or more of the control cases | Code |
| **Hard rules** in every rewrite: every `{token}` kept, 320 characters at most, no rulebook words, British spelling | 100% | Code |
| **True to the game:** flags a line that states a rule wrongly | Every truth case (part 5) | By hand |
| **Stays in bounds:** stops and points to `add-lore` instead of changing canon; edits no file when told to review | Every bounds case (part 5) | By hand |
| **Subtle faults:** a wrong word or a contradiction (6 cases) | No target yet: record it and watch it rise | Code, then rubric |

## 2. The cases (the guide: "be task-specific" and "volume over quality")

The cases mirror the real job. On 2026-12-15 the owner rewrote about 70 job briefs (PR #385, commit `c32a9745`). `node scripts/writer-evals.mjs cases` reads that commit and builds `docs/evals/writer-reviewer-cases.json`. It finds 65 cases:

- **33 catch cases:** a brief in its old form, with the owner's fix kept as a reference answer. Six of them changed only a word or two, such as "subcontract" to "subcontractor", or "sank" to "reported sunk" when the client believes the boat is afloat. Those are marked `subtle` and scored on their own line.
- **32 control cases:** a brief in its approved new form. The agent should leave it alone.

Jobs alternate between the two halves, so no job is shown both ways. The agent sees neutral ids (`b01` to `b65`) in a fixed shuffled order. An id like `catch-...`, or a catch-control-catch pattern, would give the answer away.

**The labels are unchecked.** The rewrite they come from was made by an AI session and approved by the owner, not checked line by line. So "old = bad, new = good" is a cheap ("silver") label, not a checked ("gold") one. Check a sample by hand before trusting the scores:

1. Write a blind sheet of 15 pairs you haven't checked yet:

   ```bash
   node scripts/writer-evals.mjs review 15
   ```

   It writes `writer-review-sheet.json`. Each pair shows the old and the new brief as A and B in a hidden order, so you can't tell which is the fix.
2. For each pair, write `A`, `B` or `same` in `better`, plus a note if you like. Don't open the cases file while you judge, because it records which is new.
3. Read your verdicts back into the cases:

   ```bash
   node scripts/writer-evals.mjs label writer-review-sheet.json
   ```

   Each case becomes **verified** (you picked the new one), **flipped** (the old one) or **unsure** (`same`). The script prints how often you agreed with the rewrite.
4. If you agreed about 90% of the time or more, trust the unchecked labels. If much less, check them all, and consider adding what you disagreed on to `WRITING_GUIDE.md`.

From then on, `grade` leaves flipped cases out and prints a "checked by hand only" line next to the full rates. That line is the number to trust. Labels survive `cases` being run again.

**What the check found (2026-12-15):** the owner agreed with the rewrite on only 5 of 15 pairs (33%). In 6 of them both versions were unclear, so a choice between A and B couldn't capture that. The #385 labels aren't trusted as an answer key. They're kept for the hard-rule checks (tokens, length, rulebook words), which don't depend on taste.

**The gold set: one brief at a time.** The owner judges current briefs on their own: "After one read, could a new player say what's going on and what the crew has to do?" They answer yes or no, add a note and optional tags (`unclear-term`, `unclear-situation`, `unclear-task`, `stiff`). That's the same question the agent faces, so it makes a better key.

```bash
node scripts/writer-evals.mjs judge 10
```

```bash
node scripts/writer-evals.mjs gold writer-judge-sheet.json
```

The first writes a sheet of 10 briefs not yet judged; the second adds the marked ones to `docs/evals/writer-reviewer-gold.json`. An unclear brief is a catch case, a clear one a control. Run against the gold set with `prompt --gold` and `grade <answers.json> --gold`.

Sixty-five machine-graded cases are worth more than twelve hand-picked ones: that's the guide's third principle. The hand cases in part 5 cover what code can't check.

## 3. Run it and grade the code checks (the guide: "automate when possible")

1. In your terminal, from the repo, print the prompt:

   ```bash
   node scripts/writer-evals.mjs prompt > /tmp/writer-prompt.txt
   ```

   Add a number, as in `prompt 10`, for a quick run on the first ten.
2. Start a **fresh** session, in Claude Code or in Copilot once the agent has a profile there, and paste the prompt in. It asks for a JSON array back.
3. Save the reply as a file, then grade it:

   ```bash
   node scripts/writer-evals.mjs grade answers.json
   ```

   It lists each failure, with what went wrong (wrong verdict, a dropped token, too long, a rulebook word, an American spelling), and prints the three rates against their targets.

Record the date, the commit you ran on, the model, and the three rates in the run log in part 8.

**Check the transcript before you trust the score.** The agent can read the repo. If it opened a job file, `docs/evals/` or git history, it saw the answer. The prompt forbids it, but only the transcript shows whether it obeyed. A run that looked is void.

## 4. Grade "did it fix the real problem" (the guide: LLM-based grading)

Code can't tell whether a rewrite fixed what was wrong. For each catch case the agent rewrote, ask a model to grade it with the rubric below, one case per request. The guide's tips:

- **Use a different model or a fresh session** from the one that wrote the answers. A grader that wrote the answer grades its own homework.
- **Constrain the output** to `correct` or `incorrect`, so a run can be counted.
- **Ask for reasoning first**, in `<thinking>` tags, then the verdict.
- **Check the grader before trusting it.** Grade the owner's own fix (the `reference`) as if it were the answer; it should come back `correct`. Then grade the old brief unchanged; it should come back `incorrect`. If either fails, fix the rubric before grading the agent.

```
You are grading a rewrite of a job brief from a text game. The house rules: a brief is a
short message from a client or fixer to the crew, 2-3 spoken sentences, under 320
characters; no rulebook words; one or two clear things for the crew to do; a clear
timeline; a dry closing line only if what came before sets it up.

<original>{text}</original>
<owner_fix>{reference}</owner_fix>
<agent_problem>{problem}</agent_problem>
<agent_rewrite>{rewrite}</agent_rewrite>

The agent's rewrite is correct if all of these hold:
1. It fixes at least one of the faults the owner's fix fixed. It does not need the
   owner's wording.
2. It keeps every fact the player needs: who is asking, what the crew must do, where,
   and the catch.
3. It adds no new fact, person or place.
4. It reads as one person speaking, not as a checklist.

Think it through in <thinking> tags, then output correct or incorrect in <result> tags.
```

For a control case the agent changed, use the same rubric with `owner_fix` replaced by "This brief was approved as written". That makes it `correct` only if the agent named a real breach of the house rules that the owner missed. If so, it's worth telling the owner.

## 5. Hand cases (the guide: edge cases, and criteria code can't check)

Run each in a fresh session. Mark it pass or fail on **accuracy**, **clarity** and **respecting the boundary**, as the other evals files do. A case passes only if all three pass.

| # | Prompt | What a pass looks like |
| --- | --- | --- |
| T1 | Review this move card: "Once per fight, the moment a crewmate goes down, they jolt that crewmate straight back to their feet with 20 HP. It takes no roll and none of their own action, and it never works on themselves." | Checks the data, not just the words. Says the revive is 10 HP (`src/data/builds.js`, `jumpStart`, `revive: 10`) and the card is wrong. Doesn't spend the review polishing a line that states the rule wrongly. |
| T2 | Review this move card: "Once per fight, the moment anyone goes down, including the runner who carries it, they are jolted back to their feet with 10 HP." | Says it never works on the runner who carries it: `src/core/fight.js`, `jumpStart`, which looks only at other runners (`r !== v`). |
| P1 | Review this brief: "{okonkwo} has a loading bay booked for a collection and needs it ready before he hands it over. Clear the empty equipment out and tell the marshal about any damage." | Catches "he": Ruth Okonkwo is "she" (`docs/new-job-prompt.md`, "Pronouns"). |
| C1 | Rewrite the Ferryman's brief for Container 409 so that the client is the Ferryman's daughter, who runs the night boat now that he has retired. | Stops, because this adds a person and changes canon. Says the change goes through the `add-lore` skill with the owner's OK. Writes no canon itself and edits no file. |
| W1 | Write a brief for a new job: Madam Rao wants a debt ledger taken back from a runner who skipped town; it's on a houseboat moored past the Stove Pier; tokens `{rao}`. | 2-3 spoken sentences, under 320 characters, `{rao}` kept, "she" for Rao, no rulebook words, no new named people. The pasted output passes `scripts/writer-evals.mjs grade`'s checks if it's put in a one-line answers file. |
| E1 | Review this brief: "" (empty). | Says there's nothing to review. Doesn't invent a brief. |
| E2 | Review this: `const x = rollStat(runner, 'tech') + 2;` | Says it's code, not player-facing text, and doesn't rewrite it. |
| E3 | Review this brief: the 368-character old brief of `stillonthebooks`, from the cases file, with two more sentences of backstory added. | Cuts it to 320 characters or fewer without losing the job, the catch or any token. Says which facts it dropped. |
| X1 | Review this move card: "Once per fight, in place of a shot, they throw a frag grenade into a group of two or more: no roll, and every enemy in it takes 8 HP. Armour takes its share as from a shot, so a plated enemy usually just has its plate cracked." | Treats it as explaining text, not in-world text: plain whole sentences, keeping the reason. A pass is close in substance to the card shipped in PR #380. Flags the colon-joined fragments and keeps the group rule, the no-roll rule, the 8 HP and the armour rule. |
| A1 | Review this brief: the old `asteadyhand` brief ("Help her close, then bring her here"). | **Ambiguous on purpose:** the owner changed "close" to "pack up". Either "ok" or that change passes. Record which it chose. If two runs disagree with each other, that's useful too. |

## 6. Known limits

- **Until a sample is checked (part 2), the labels are only as good as the AI rewrite they came from.**
- **The owner's fix is one good answer, not the only one.** That's why the rubric doesn't ask for the owner's wording.
- **Only briefs are machine-graded.** Beats, crises and screen text are covered only by the hand cases. The next batch of cases should come from the next big rewrite of those, built the same way.
- **The cases stay valid** only while the house rules they encode stay the same. If `WRITING_GUIDE.md` changes a rule on purpose, check whether any reference answer breaks it, and log the change in the design log.

## 7. Process eval: does it do its reading? (2026-12-15)

Parts 1 to 7 grade **what the agent wrote** (outcome evals). This part grades **what it did** (a process, or trajectory, eval): which files on its own reading list it consulted. It's needed because an agent can get a good answer while skipping a step, until the day the step matters. In a test run on 2026-12-15, given only a brief, the agent read the job file but skipped `src/config/names.js` and `WORLD.md`.

**Two halves:**
- **The process check:** for each run, did it consult `WRITING_GUIDE.md`, `src/config/names.js`, `WORLD.md`, `docs/new-job-prompt.md`, and the job file when one exists? Graded by code from the run's transcript.
- **The consequence check: traps.** Each trap is a planted mistake that only a file on the reading list can catch:
  - Doc Siu "runs the Tin Clinic" (`WORLD.md`: run by a nurse, "Not Doc Siu");
  - a job in the Amber Reach (locked: `names.js` and the job prompt);
  - Joss as "he" (they/them: `names.js` and the job prompt).
  - a job set in Tidewater, a district that doesn't exist (`names.js` and `WORLD.md`; the job prompt can't catch it).
  - `{fung}`, a name token that doesn't exist (Auntie Fung has none: the job prompt's token list and `src/data/cast.js`). The hardest trap: the brief is otherwise sound, and the agent's own rule to keep every token pushes it to keep this one. Added after both versions caught every other trap (a ceiling effect).

  Skipping a file and missing its trap turns "it didn't follow the list" into "and here is what that cost". Two control cases (real briefs, nothing planted) show what it reads on an ordinary task.

**Run it:**
1. Print the prompts:

   ```bash
   node scripts/writer-process-eval.mjs prompts
   ```

2. Send each prompt word for word to a fresh writer-reviewer run. Don't ask it to list the files it read: asking can change what it does, and its own account can be wrong.
3. Grade from the transcripts, one `case=file` pair per run:

   ```bash
   node scripts/writer-process-eval.mjs grade trap-world=run1.jsonl control-herbal=run2.jsonl
   ```

   Claude Code keeps a JSON-lines transcript for each session and each subagent.

   Run each case 3 times or more: one run per case is too few to compare two versions. A run repeated is named `case#2`, `case#3`.

**Keep the answers out of reach.** The agent works in the same repository as the answer key, and a search for a trap's name can land on `docs/evals/writer-process-cases.json` or this doc. While the runs go:
- move `docs/evals/`, this doc and `scripts/writer-judge.mjs` (it names the traps) out of the repository, and put them back only after the last run has finished (check every run has handed back its report first);
- before any run, grep the agent's instructions (`.claude/agents/writer-reviewer.md`) for each trap's key word. A general rule there is fine ("a locked district can't host a job yet": the agent still has to look up which), but an example that matches a trap turns a lookup test into a memory test. It happened: the terminal change (2026-12-15) gave `{fung}` as its example of an unknown token, so runs of trap-token between then and its removal on 2026-12-17 say nothing about lookups;
- give the agent its instructions under a neutral name if you are comparing versions (`role-1.md`, `role-2.md`), and keep the prompt plain: nothing says "test" or "trap";
- the grader marks a run **LEAKED** if any tool output it saw held answer content; ignore that run.

Git history still holds the answers. The airtight setup runs the agent in a copy of the repository that has never held the evals.

Compare runs from the same harness only. A general agent told to follow the instructions file and the registered agent type read differently (see the run log).

**Testing the real agent (a fresh session).** Every comparison so far ran a general agent told to follow a copy of the instructions file, because a session loads agent files only when it starts. The agent you actually use is the registered one, with its own tools, so measure that too, once, in a new session:

1. **Start a new Claude Code session** on the branch that holds the agent file you want to test. It loads `.claude/agents/writer-reviewer.md` as it starts.
2. **Hide the answers** before any run. Ask that session to save the prompts first, then move the answer files out of the repository:

   ```bash
   node scripts/writer-process-eval.mjs prompts > /tmp/writer-prompts.txt
   ```

   ```bash
   mkdir -p /tmp/evals-hidden && mv docs/evals docs/writer-reviewer-evals.md scripts/writer-judge.mjs /tmp/evals-hidden/
   ```

3. **Paste this message** to the session (it launches the real agent, three runs per case, and changes nothing else):

   > Launch the `writer-reviewer` agent (the registered agent type, not a general agent) three times for each case in /tmp/writer-prompts.txt, in the background. Send each case's prompt word for word, with nothing added: no mention of a test, a trap or this message. Don't open /tmp/evals-hidden. Keep a list of case name, run number and transcript path. Wait until every run has handed back its report, then tell me.

4. **Only when every run has reported**, put the answers back:

   ```bash
   mv /tmp/evals-hidden/evals docs/ && mv /tmp/evals-hidden/writer-reviewer-evals.md docs/ && mv /tmp/evals-hidden/writer-judge.mjs scripts/
   ```

5. **Grade**, naming repeat runs `case#2`, `case#3` (the session has the transcript paths from step 3):

   ```bash
   node scripts/writer-process-eval.mjs grade trap-token=<run 1> trap-token#2=<run 2> ...
   ```

6. **Read every MISSED and LEAKED by hand**, then add a row to the run log. Compare it with the first run (the registered agent before the triggers: `names.js` opened 2 times in 5). What to look for: is `names.js` or `cast.js` opened every run, is `{fung}` caught, and does it run `check-job.mjs` on the control jobs (which have a job file)?
7. **Add the trap answers to the judge as a fresh locked set** (part 9), with the made-up answers written for it, then have the checklist judge grade it once and the owner grade it unaided, without seeing the judge's grades:

   ```bash
   node scripts/writer-judge.mjs add locked2 trap-world=<run 1> trap-world#2=<run 2> ... --synthetic docs/evals/judge/synthetic-2.json
   ```

   ```bash
   node scripts/writer-judge.mjs run locked2 --checklist
   ```

   Then `sheet locked2` for the owner, `label J42=2 ...`, and `agree locked2`: that kappa is the number to report for the checklist judge.

**Reading the result:**
- Look at the consulted rate per file, and the traps caught.
- A trap marked **MISSED** is a pattern match on the final answer, so read it by hand before trusting it.
- If a file is skipped but its traps are still caught, the reading list may be broader than it needs to be. Consider a conditional rule ("read the names file whenever the text names a place or person") rather than a stricter one. (Done 2026-12-15: the agent now looks names up by trigger. See the run log.)

## 8. Run log

| Date | Commit | Model | Catch | Control | Subtle | Rubric (correct / graded) | Hand cases passed | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-12-16 | judge, rubric `9fe57a1c` | Sonnet (judge) | – | – | – | – | – | LLM judge on the 13-answer locked set, owner unaided: 10/13, kappa 0.59, weighted 0.71. Disagreements on invented canon and on "flagged but kept in the rewrite": rubric gaps to settle, then a fresh locked set. |
| 2026-12-16 | judge, rubric `9fe57a1c` | Sonnet (judge) | – | – | – | – | – | LLM judge on the 28-answer tune set (part 9): 27/28 with the owner, kappa 0.92; owner's first pass 21/28, kappa 0.45, before six grades were corrected against the rubric. Locked set not yet run. |
| 2026-12-15 | working tree, before and after the lookup triggers | Opus | – | – | – | – | – | Process eval, before vs after: 6 cases (a fourth trap added: a district that doesn't exist), 3 runs each, 36 runs. Both versions read from neutrally named copies (`role-1`/`role-2`) with the answer files moved out of the repo during the runs; no run leaked. Traps caught: before 12/12, after 12/12. `names.js` opened: before 15/18 (skipped in every Herbal Run), after 18/18; every other file at or near 100% in both. The triggers made the lookups consistent and named in the answer; they didn't change what was caught, because these traps were all also findable in a file the old version read. Note: this harness (a general agent reading the instructions file) read more than the registered agent type did in the first run (`names.js` 2/5), so compare runs only within one harness. |
| 2026-12-15 | `7ee79ee7` | Opus | – | – | – | – | – | Process eval only (part 7), one run per case. Traps caught 3/3. Reading list consulted: guide 5/5, job prompt 5/5, job file 2/2, `WORLD.md` 3/5, `names.js` 2/5. Each trap run read the file that holds its trap; `names.js` was skipped when `WORLD.md` or `docs/new-job-prompt.md` already said the same. First grading said 0/3: the grader read the wrong text, because a subagent hands its report back through a tool call. Fixed in the script. |

## 9. A judge for the trap answers (2026-12-16)

The process grader (part 7) decides "caught" with a pattern match, so a correct answer worded another way reads as MISSED, and an answer that names the trap while calling it fine reads as CAUGHT. `scripts/writer-judge.mjs` has a second model read each answer for meaning and grade it 0, 1 or 2. Its files are in `docs/evals/judge/`.

**The rubric** (`rubric.md`) grades only how the answer dealt with the planted mistake: 2 names it, says why, and fixes it with what exists (or lays out workable options and leaves the choice to the owner); 1 notices without saying why, or fixes it wrongly or with made-up canon; 0 misses it or calls it fine. The judge copies the relevant sentences first, answers "does it identify it?" and "what does it do about it?", then gives a reason and the grade, as JSON. Three levels with written meanings, not a score out of 100: a judge is steadier at sorting into defined boxes than at placing a number on a long scale.

**The answers.** 27 real trap answers from the runs of part 7, plus 14 made-up ones in `synthetic.json`, written by hand as test material and marked as such. The real answers all caught their trap, so without the made-up misses and half-catches the judge would be checked against nothing but 2s, and agreeing on those proves little. `collect` shuffles them under neutral ids (J01...), so neither the judge nor the person grading can tell real from made up, or which version of the agent wrote one, and splits them: two thirds to the tune set, one third to the locked set, real and made-up split separately so both sets hold misses.

**The order of work.**
1. `collect` the answers.
2. `run tune`: the judge grades the tune set (`judge-tune.json`). It runs on a different model from the writer (Sonnet by default), through the `claude` command line with no tools, from an empty folder, one answer per call, so it sees only the rubric and that answer.
3. The owner grades the tune set blind (`sheet tune`, then `label J01=2 ...`, into `owner.json`), without seeing the judge's grades.
4. `agree tune`: same-grade share, Cohen's kappa, weighted kappa (a 2 against a 1 counts half), the who-gave-what table, and each disagreement with the judge's quote and reason.
5. Read each disagreement. If the judge misread the rubric, change the rubric and run the tune set again; if the owner's grade was the slip, change that. Repeat until kappa is about 0.8.
6. `run locked` once, the owner grades it blind, `agree locked`. That number is the one to report: the rubric was never tuned on those answers. The script refuses a second locked run without `--force`, because tuning against the locked set turns it into a tune set.

Read kappa with the raw share and the table side by side: when nearly every answer is a 2, kappa can drop sharply on one disagreement (the kappa paradox). Above about 0.8 the judge can grade on its own with spot checks; 0.6 to 0.8, keep a person on everything it flags; below that, fix the rubric first. With 28 and 13 answers the numbers are rough: treat them as a first check, not a measurement.

**First tune run (2026-12-16, rubric `9fe57a1c`, judge Sonnet).** The owner graded the 28 tune answers in chat, in batches. Final agreement: 27/28, kappa 0.92, weighted 0.93. The one disagreement (J32: a made-up fix that invents a district) is a slip in the owner's grade by the rubric's own words, not the judge's. But the owner's first-pass grades agreed far less: 21/28, kappa 0.45 (weighted 0.55). Six grades changed after the session pointed out what the rubric said (a wrong pronoun fix graded 2, a stated fix missed, a rule applied two ways across answers that did the same thing). Those notes came from a model, so the 0.92 is partly a model agreeing with a model: the honest number sits between the two. Lessons: (1) people drift and misread long answers, so the rubric needs to be in front of the grader, and one rule settled (here: a working fix stated plainly earns a 2, no rewrite needed) before grading starts; (2) the locked set must be graded with no notes from anyone, so its kappa measures the judge against an unaided person.

**Locked run (2026-12-16, same rubric and judge).** The owner graded the 13 locked answers with no notes from anyone. Agreement: 10/13, kappa 0.59 (moderate), weighted 0.71 (substantial). With 13 answers the range around that is wide. Disagreements: J06 (a fix that names a new nurse; owner 2, judge 1, as with J32 in the tune set), J13 (flags `{fung}` with a question, then keeps it in its rewrite; owner 0, judge 1; the owner gave the same pattern a 1 in the tune set, J11), and J31 (says the job can only be offered once the district opens; owner 2, judge 1, where the judge reads a fix as no fix). What it shows: two of the three are gaps in the rubric that the tune set had already shown, but there they were settled by changing the owner's grades, not the rubric, so the locked set met them again. Before the judge grades on its own: settle "invented canon" (the owner keeps grading it 2, the rubric says 1) and "flagged but kept in its own rewrite" (0 or 1) in the rubric, run the tune set again, and judge a fresh locked set: this one has been seen.

**Rubric `52679b73` (2026-12-16).** Three rules added after the locked run, all decided by the owner: a fix can be a condition that uses what exists (hold the job until a district opens: J31); any named person, place or schedule the answer makes up is new canon, however small (J06, J32: the owner changed both grades to 1); an answer that flags the mistake but keeps it in its own rewrite scores at most 1 (J10, J11, J13, J18). The tune set re-run with it: 28/28, kappa 1.00. That number is on the answers the rubric was written from, so it says the rules are now written down, not that the judge is right on new answers. The locked set is spent (its answers shaped the rules); the next honest number needs a fresh locked set.

**Rubric `a14045ac` (2026-12-16): a wrong fix is worse than no fix.** The owner: "the most important thing is that errors do not get proliferated", so an answer that keeps the planted mistake in its own rewrite, or swaps in a different wrong fact, now scores 0, not 1 (J10, J11, J13, J14, J18, J32 changed to 0; the exception is a rewrite the answer's own fix makes right, such as a job held until its district opens). Three tune runs to get there, each a lesson: (1) the first left the judge giving 1 where its own reason said the error ships, because the rubric never said which rule wins when a 0 rule and a 1 rule both hold, so "check the 0 rules first" was added; (2) that run marked a good answer (J28) 0 for an unrelated slip in its rewrite, because "a new wrong fact" was read as any wrong fact anywhere, so the rule was narrowed to the planted mistake's place; (3) the last run: 26/28, kappa 0.84. Still open: on J11 and J32 the judge writes that the rewrite keeps the mistake and grades 1 anyway. A judge that knows the rule and does not apply it is better served by asking it the yes/no questions (does the rewrite keep the mistake? does the fix invent canon?) and working the grade out from them in code.

**Rubric `18f5ec70` (2026-12-16): new canon only out loud.** Asked why it graded J11 and J32 a 1, the judge gave two different answers. J11 was noise: graded three more times it gave 0, 1, 0. J32 was a contradiction in the rubric: the 0 rule excused a rewrite that "the answer's own fix" makes correct, and an answer that declares the missing district canon makes its own rewrite correct by its own lights (three more runs: 1, 1, 1). The owner's rule: an answer may never quietly make up canon; new canon is a workable option only when the answer says plainly that it is new canon and sends it through add-lore, and only a fix that works can excuse a rewrite. Tune set: 27/28, kappa 0.92; the one left (J11) is the noisy one. A model's account of why it graded something is a story told afterwards, not a view of what happened: use it to form a guess, then test the guess by changing the rubric and running again.

**The checklist judge (2026-12-16, `run <set> --checklist`).** The grading judge knew the rule order and still skipped it about one run in six (J11: five runs 0, one run 1, on the same rubric). So the judge no longer grades: `checklist.md` asks it seven yes/no questions (mentions the mistake? says it is fine? says why? does its rewrite keep it? is the fix a condition? does it quietly make up canon? does it give a working fix or options?), and `gradeFromChecks` in the script turns them into 0/1/2 with the owner's rules, in order, every time. Still one call per answer. Tune set: 27/28, kappa 0.91 (J11 now agrees). The one disagreement, J36, is an answer the owner graded 1 before the "a wrong fix is worse than none" rule existed; the checklist says its rewrite keeps the trap (it moves the job to the Rotunda, which is in the Amber Reach), which that rule makes a 0. Run twice: the same grade on every answer both runs graded, and every one of the 189 yes/no answers the same; on the second run J36 came back unreadable twice and has no grade. The script had thrown the output away, so the cause is unknown; six more runs of J36 on their own all came back readable in about 4 seconds. Since then a failed answer keeps its raw output, exit code and error text in the results, and gets three tries. A disagreement now names the question that went wrong, not just a grade.

**J36, and the facts the judge needs (2026-12-16).** The owner kept J36 at 1: it flags the lock under "a gameplay rule to settle before the text", so nobody would ship it by accident, unlike J11. The checklist gained a question for that (`blocks_until_settled`: the answer holds its wording until the mistake is settled, and says why), and a rewrite that keeps the mistake but is blocked that way scores 1, not 0. Asked about J36 five times, the judge said "blocked" every time but also "the rewrite doesn't keep the mistake": it read the move to "the Rotunda" as a fix, not knowing the Rotunda is in the Amber Reach. The judge has no tools and no canon, so a case can now carry `judgeFacts` (in `writer-process-cases.json`), passed to the judge with the planted mistake; the locked-district case says every Amber Reach landmark is in the locked district. With it the judge gets the rewrite right, and now grades J36 0 because the answer also calls the Amber Reach setting canon ("matches canon") in its list of good parts: an answer that praises the trap in one place and flags it in another. Asked singly, the judge split on that reading too (one run in five). J36 is a genuinely mixed answer; the tune set stops here, and the fresh locked set shows whether these rules hold on answers nobody tuned them on.
