# Proposal: a copy judge, an automatic tip check, and calibrating the judge

Proposed 2026-12-18. **Decided and built the same day (owner: "Build judge and sheet")**: the rubric `docs/copy-judge/RUBRIC.md`, the agent `.claude/agents/copy-judge.md`, round 1's sheet `docs/audits/2026-12-18-copy-judge/`, and `scripts/kappa.mjs`. The automatic tip check waits for the tip system. The owner: "Banter and jokes are not must-not-haves, but the importance is that it's clear, understandable, not jargon, and understood by a new player." Today the `writer-reviewer` agent both writes and reviews, so it grades its own work; only skill text (`skill-text-reviewer`) and job files (`scripts/check-job.mjs`) have an independent check.

Three parts:

1. **A judge agent** that scores lines and never rewrites them.
2. **An automatic check** for the tutorial's tips, run as a test on every push.
3. **A blind calibration**: the owner and the judge score the same lines separately, then we measure agreement with Cohen's kappa.

## 1. The judge's rubric

### Why 0 / 1 / 2

- **Three points is the right size for this.** "Fine", "needs a fix", "broken" are decisions a writer acts on. On a 1-5 scale, two careful raters still disagree about 3 versus 4, and that disagreement says nothing useful.
- **Three points also makes kappa work.** Fewer, clearer categories raise agreement for the right reason, and the scale is ordered, so a weighted kappa can treat a 0-against-1 disagreement as smaller than a 0-against-2 one.
- **A score per criterion, not one overall mark.** An average hides the one 0 that matters, such as a line that reads beautifully and states the rule wrongly. The verdict at the end is built from the criteria by fixed rules, never averaged.

### The six criteria

Each gets 0, 1 or 2, and **every score below 2 quotes the words at fault and says why in one line.**

| # | Criterion | 2 | 1 | 0 |
| --- | --- | --- | --- | --- |
| **U** | **Understood on first reading** by someone who has never played | They get it first time | They get it, but reread a part or guess at one bit | They'd ask "meaning what?" |
| **J** | **No jargon** | Plain words, or game words that are on screen and obvious there | One game word the player has to look up nearby | Designer or code words, unexplained terms, numbers with no scale |
| **C** | **Correct** against the code, including exceptions | True, and nothing a player would trip on is left out | True, but leaves out something that will surprise the player | Wrong or misleading |
| **P** | **Does its job here** (for teaching text: what it is, what it shows, what to do next) | Everything needed, nothing distracting | One needed thing missing, or one thing that doesn't belong | The player still doesn't know what to do |
| **L** | **Fits a phone** | Within the length limit, one idea a sentence | A little long, or one sentence doing two jobs | A wall of text, or chains of fragments |
| **F** | **Flavour pays its way** (voice, banter, jokes) | No flavour, or flavour that costs no clarity and suits the speaker | Flavour slows the reading a little | Flavour hides the meaning (an idiom in place of the plain word, a joke the line hasn't set up) |

**F is not a ban.** A joke that lands and costs nothing scores 2. It only loses points when it gets in the way of understanding.

### The verdict (fixed rules, never an average)

| Verdict | When |
| --- | --- |
| **Ship** | U = 2 and C = 2, and nothing below 1 |
| **Fix** | No 0, but U or C is 1, or two or more criteria are at 1 |
| **Rewrite** | Any 0 |

Tuned 2026-12-19 after the owner's round 1: Ship now also needs L and F at 2 (F now covers reading naturally), with at most one 1, on J or P. `docs/copy-judge/RUBRIC.md` is the source.

### Anchors: real lines from 2026-12-16/17

Anchors make 0, 1 and 2 mean the same thing to the judge and the owner. Each criterion keeps 1-2 examples per score in the judge's instructions, taken from this session.

- **The model 2 for everything:** "This is where you pick jobs. Each card shows my crew suggestion and my risk read. Hit Next to see my plan for this one."
- **C = 0:** "Rookie work means our three can handle it." The job needs two runners, the card says mid risk, and Rookie work is only guidance.
- **C = 0:** "The safe jobs alone won't cover it." No risk level is called "safe", and it's false in week 1.
- **F = 0:** "Show me the ropes", an idiom that became a name to decode.
- **J = 0:** "Hotter than usual: what they'll meet is 3 points harder, the job's own calls one point." Code names, and a number with no scale.
- **P = 1:** the first plan card, which explained three panels while pointing at one.
- **U = 1:** "A tong's a hall … twice a season the table settles." The table settling is a figure of speech standing in for the rule.

### The judge agent

- **`.claude/agents/copy-judge.md`.** Read-only tools (Read, Grep, Glob, Bash for grepping the code), and it never edits. It follows the same pattern as `skill-text-reviewer`.
- **Input:** the lines, each with the screen it sits on and its register. Register is teaching text, a label, or a story moment. Story moments are scored on U, J, C and F only, and F allows more voice.
- **It doesn't see why a line was written as it was.** The writer's reasoning isn't given, so it can't be talked into a score.
- **Output:** a table with one row per line (six scores, the quoted words and reason for each score under 2, and the verdict), and nothing else.
- **The writer-reviewer stays the writer.** The loop is: write → judge → the owner decides.

## 2. The automatic tip check (a test)

Built with the tip system (`src/data/tips.js`, step 1 of `drafts/PROPOSAL-tutorial.md`). It checks only what a machine can decide for sure; anything that needs judgement goes to the judge. **Fail** means the test fails and blocks the push. **Warn** means it is printed for the writer and passes.

| Check | Fail or warn |
| --- | --- |
| Every tip has an id, title, text, screen and anchor; ids are unique; no two tips share text | Fail |
| Title at most 4 words; text at most 40 words and 4 sentences; no sentence over 25 words | Fail |
| **Game words are taught before they're used.** Each tip lists the game words it `teaches`, and the test holds a list of game words (heat, standing, division, rep, the stat names, and so on). A game word in a tip's text must be taught by that tip or an earlier one in the walkthrough, or be in the tip's `assumes` list. This is the machine part of "no jargon". | Fail |
| No "·" joining phrases in prose, no em dash (—), no bare `+N` or `stat +N`, no brackets holding numbers, no "e.g.", "i.e." or "etc." | Fail |
| More than one "!" in a tip | Fail |
| A button named in the text ("Hit Next", "Tap Send them") is one the game shows: a list of real button labels kept beside the tips | Fail |
| Each tip's anchor exists on its screen. A Playwright check, beside the smoke test. | Fail |
| Reading ease (Flesch) under 60 | Warn |
| Phrases the guide lists as idioms or figures of speech ("the ropes", "find our feet", "the table settles"), or "we" and "our" in teaching text | Warn (flavour is allowed; the judge decides if it costs clarity) |

## 3. Blind calibration with Cohen's kappa

**The question:** does the judge score lines the way the owner would? If it does, its scores can be trusted without the owner checking every line.

1. **A set of 60 lines** (`docs/audits/<date>-copy-judge/set.csv`), mixed on purpose. If nearly every line passes, kappa misreads (the "kappa paradox"), so the set needs plenty of 0s and 1s:
   - 20 lines from the game as it is;
   - 20 rewrites from this session, the old version and the new one counted as separate lines;
   - 20 lines written to break one criterion each, about three per criterion: wrong facts, jargon, an idiom, too long, missing what to do next.
   - Each line carries its screen and register.
2. **Shuffled and blind.** The owner gets a sheet with the lines and empty score columns, and no hint of where each line came from or what the judge said. The judge scores the same set in a fresh session, with no access to the owner's sheet.
3. **Kappa per criterion, quadratic-weighted,** because the scale is ordered. Also reported: kappa on the verdict, the plain percentage agreement, and the full table of the judge's score against the owner's score for each criterion, to see where they disagree.
4. **The judge against itself.** It scores the same set twice, in two fresh sessions. If it can't agree with itself, it can't agree with the owner.
5. **Targets:**
   - weighted kappa of at least 0.6 on every criterion ("substantial" agreement);
   - at least 0.7 on U, C and the verdict, which decide shipping;
   - the judge agreeing with itself at 0.8 or more.
6. **Tune, then test on new lines.** Where they disagree, the owner and Claude read the lines, sharpen the rubric's wording or add an anchor. Then both score a **fresh set of 30 held-out lines**. The rubric only counts as calibrated if the held-out set also meets the targets; otherwise it has only learnt the first 60.
7. **A small script** (`scripts/kappa.mjs`) reads both CSVs and prints the numbers. It writes nothing back.
8. **Check again later:** once a month, or after any change to the rubric, the owner blind-scores 15 lines the judge has scored.

## Decisions for the owner

| # | Decision | Recommendation |
| --- | --- | --- |
| 1 | The 0 / 1 / 2 scale and the six criteria | As above |
| 2 | Verdict rules | As above: any 0 means Rewrite; U and C must be 2 to ship |
| 3 | "We" and "our" in teaching text | A warning and the judge's call (F), not a hard rule, in line with "banter and jokes are not must-not-haves" |
| 4 | Kappa targets | 0.6 per criterion; 0.7 on U, C and the verdict; 0.8 for the judge against itself |
| 5 | Who scores | The owner alone. A second human rater, such as a friend who has never played, would be the best check on U. |
