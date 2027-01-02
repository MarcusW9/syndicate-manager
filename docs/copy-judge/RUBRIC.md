# The copy judge's rubric

The one source for scoring player-facing text, used by the `copy-judge` agent (`.claude/agents/copy-judge.md`) and by the owner when blind-scoring. Agreed 2026-12-18 (`drafts/PROPOSAL-copy-judge.md`; decision log); the house voice and its three rules were added the same day, before the owner's round 1 scoring. Tuned 2026-12-19 from the owner's round 1 (`docs/audits/2026-12-18-copy-judge/README.md`): a line must read naturally to ship, long-but-followable is Fix, a line that leaves out what its button does is Fix, numbers must say what they count, and a named screen must exist. The owner's rule: **clear, understandable, no jargon, understood by a new player. Banter and jokes are allowed when they cost no clarity.**

Extended 2026-12-24 (owner): story text is scored on all six criteria, with the story rules below, and a text the player reads in one go is scored whole.

Extended 2027-01-02 (owner, on a screen whose every line had passed: "the text is very claudified. Like X verb Y. Subject did verb etc."): labels are scored on F, a report is scored as it is put together, and lines read one after another are also scored as a set ("The set" below). Scored one by one, a page where every line has the same shape passes line by line.

Score each text on its own first: imagine it on its screen, read by someone on their first hour with the game. Then score the set.

## Registers

Every line comes with its register, and the register decides which criteria apply.

| Register | What it is | Scored on |
| --- | --- | --- |
| **teaching** | Explains something or tells the player what to do: tutorials, tips, help, screen intros, keys, reports | All six |
| **card** | What a trait, piece of gear, room, upgrade or defence does, read to compare and choose (2026-12-22) | All six, with the card rules below |
| **label** | A heading, chip, button or short status line | U, J, C, L, F (F by the label rule below) |
| **story** | Someone in the city or Joss talking for the story's sake (a message, a brief, a beat, a crisis scene, a log line) | All six, with the story rules below. Personality is expected here; F drops for flavour only if it hides what the player must understand. |

A criterion that doesn't apply is left blank (`-`).

**A row is what the player reads in one go.** A message made of several strings is one row, put together with real names in its tokens. (Rows from calibration rounds 1 to 3 are single lines, and their story rows have no P or L.)

## The six criteria (0, 1 or 2)

| # | Criterion | 2 | 1 | 0 |
| --- | --- | --- | --- | --- |
| **U** | **Understood on first reading** by a new player | They get it first time | They get it, but reread a part or guess at one bit | They'd ask "meaning what?" |
| **J** | **No jargon** | Plain words, or game words that are on screen and obvious there; every number says what it counts ("heals 12.5% faster") | One game word the player would have to look up nearby, or a bare number on a stat card ("+12.5%", "×1.25") | Designer or code words, terms that aren't explained |
| **C** | **Correct** against the game (check the code if a rule is stated; a screen, tab, button or setting it names must exist, or for a feature not built yet, be the one its plan names) | True, and nothing a player would trip on is left out | True, but leaves out something that will surprise the player | Wrong or misleading, or it sends the player to a screen that doesn't exist ("in Settings") |
| **P** | **Does its job here.** For teaching: what it is, what it shows, what to do next. | Everything needed, nothing distracting | One needed thing missing, or one thing that doesn't belong. A line that is true and in place but never says what the thing it points at does is P = 1 ("The crew have been through a lot together, and they trust you to make the right call" on the Send them button) | The line is empty ("Gear matters more than you think") or sends the player the wrong way |
| **L** | **Fits a phone** (about 40 words at most for a tip or card, one idea a sentence) | Short enough, one idea a sentence | Long but followable on one reading: past about 40 words, or one sentence doing two jobs or chaining several clauses | Can't be followed on one reading: a wall of text that loses the reader, or a chain of fragments that hides the meaning |
| **F** | **Reads naturally, and flavour pays its way** (rhythm, word choice, voice, jokes, idioms) | Reads smoothly aloud; flavour, if any, costs no clarity and suits the speaker | Clear but reads badly: stop-start rhythm (a run of short clipped sentences), an odd word for a plain thing, a stiff or passive turn, or flavour that slows the reading a little | Flavour hides the meaning: an idiom in place of the plain word, slang, a joke the line hasn't set up |

**Story rules (2026-12-24, from `WRITING_GUIDE.md` "A job's brief" and "How a line gets written").** Scored where they fall:
- **A brief answers who wants it, what the crew does and why it matters.** One of the three missing is P = 1; what the crew does missing, or two missing, is P = 0. Other story text only has to make its action and stakes clear: a beat or a log line needn't explain the job, and a motive may stay uncertain if the text shows that it is.
- **A timeline the reader can't put in order** (what is already happening, what the crew does, when), or **a clue whose meaning is never said** ("the ledger went upstairs"), scores U = 1.
- **Rulebook or paperwork words** ("authorised", "utilise", "approaches", "incurred a deduction") score F = 1, and J = 1 as well if a new player wouldn't know them.
- **A stack of three or more orders** that reads as a checklist scores F = 1.
- **A joke or closing line that nothing before it sets up** scores F = 1.
- **A brief over 320 characters** scores L = 1. Count it.
- **A wrong pronoun for a named person, or a place or person the game doesn't have,** scores C = 0 (`src/data/cast.js`, `src/config/names.js`, and the cast list in `docs/new-job-prompt.md`).

**Rhythm, in every register but card and label (owner, 2026-12-23: "this is very stop start").** Three or more short sentences in a row that chop up one thought score F = 1. Short sentences that are each a step or a separate fact are fine: the owner's own "This is where you pick jobs…" scores F = 2. L's "one idea a sentence" is no reason to chop: two facts joined by "and", "so" or "because" are one idea.

**Stubby reports (owner, 2027-01-02), in teaching and story text.** A report or message made of three or more sentences that each run "who did what" and stop ("You called them home. They brought ¥490 in cash. 6 finds sold for ¥380, among them a carton of cigarettes.") scores F = 1, even when each holds a separate fact. So does a trailing detail nobody asked for ("among them a carton of cigarettes"): P = 1. The owner's own version: "Your last squad were called home early. They brought home ¥490 and loot worth an extra ¥380." Two sentences, one thought each, and the facts joined.

**A label is a name, not a little clause (owner, 2027-01-02).** A heading written as a clause where a plain noun or the game's usual word would do ("What they carry" for Loot, "What they sent back" for Updates, "They turn back" for Return) scores F = 1. So does a button that describes the next screen in place of naming the action ("Pick who goes" for Deploy). A question or clause is fine where no noun says it. This is for new and changed labels; it is no reason to reopen old ones.

**Slogans, in teaching text.** A contrast with no verb ("Talk, not truth"), a figure of speech in place of the plain word, or a closing punchline that explains nothing scores F = 1. A sentence that rules out something nobody would assume ("It ranks people, never tongs") scores P = 1.

**The house voice (owner, 2026-12-18).** Teaching text should sound like a friendly tip in a modern mobile or indie game: "you" and "your crew", the exact button to tap, flowing sentences, casual words when the meaning stays exact. A plain, flat line can still score 2 on every criterion; the voice raises F only in that **casual words that keep the meaning exact score F = 2**, and street slang a new player must decode scores F = 0.

Three house rules, scored where they fall:
- **An em dash (—) in a sentence** scores L = 1, so the line is Fix (owner, round 3: "no em dash, fix"; a round 2 line with one was let through, the exception).
- **A vague "one", "it" or "they"** (not clear what it points at) scores U = 1. Score U = 0 if the reader can't tell at all.
- **"X lets you…" in place of "tap X to…"** scores P = 1 when the line is meant to tell the player what to do.

**Card rules (owner, 2026-12-22; `WRITING_GUIDE.md` "Card text").** A card leads with what the thing does, in a sentence with no pronoun subject ("Provides half cover.", "+1 on a roll with two others along."). Scored where they fall:
- **"They", "their", "ours" or "it" as the subject of a card's effect** (the owner, after round 3: "they is preferably kept out") ("They get +1…", "two of ours can stand behind it", "it draws 1 less") scores F = 1.
- **A flavour image that reads oddly or says something unmeant** ("a curtain each if you are lucky", "Never fouls in the wet") scores F = 1.
- **Position or colour with no effect in play, in place of or ahead of the effect** ("close to the raiders as they come in") scores P = 1.
- **A number as an idiom or with no unit** ("half again as fast", "draws 1 less") scores U = 1. A stat's name with `+N` ("Cool +1") is fine.
- **"Receives +N…" in place of a bare "+N…"** on a trait or gear card scores F = 1 (owner, 2026-12-22: bare numbers on every card).
- **A card that mixes patterns** (one effect as a sentence, the next behind a colon: "From the fourth roll on, the rush wears off: −1 on every roll.") scores F = 1. Keep one pattern on a card and across a set of cards (owner, round 3: "sometimes we use : sometimes not, keep it consistent").
- **On a label chip, a multiplier is fine when the word before it says what it multiplies** ("Heal ×2 · residents · home only" scores J = 2).

**Reads naturally (owner, 2026-12-19).** A clear, correct line that reads badly is Fix, not Ship. The owner's round 1 flags, each F = 1: "the room only sleeps three" (an odd way to say it has three beds), "names starting out this month" (for new runners), "a letter on a face" (for the grade on a portrait), "the read" (for the risk), "Nobody is carrying these" (for gear nobody has equipped), "The stash is empty. What you buy, find or take off someone waits here." (stop-start), "It's their judgement, not the truth, but people read it" ("people read it" for "it carries weight").

**Score what is there, not what you'd write.** A line can be plain and still score 2 everywhere, as long as it reads smoothly. A joke that lands and costs nothing scores F = 2.

**Every score below 2 quotes the words at fault and says why in one line.**

## The set (2027-01-02)

Lines a player meets one after another (a log's daily lines, a list of reports, everything on one screen) are also scored together, after the single lines and without changing their scores. One score, **S**:

| S | When |
| --- | --- |
| **2** | Read aloud in a row, they sound like different moments: openings, lengths and shapes vary, and labels are names |
| **1** | One shape keeps coming back: about half the lines or more open the same way (a name or "they" and then a verb: "{who} found…", "{who} got…") or share one frame ("X did A, and Y gave B") |
| **0** | Nearly every line is the same frame with the nouns changed |

- **Name the frame and quote three lines that share it** in `why`, and list the ids in it.
- **Names count as one opening.** "Nettle held…", "Thistle found…" and "Dim Light strapped…" all open the same way.
- **Look past the first word.** "A stallholder let {who} take…" and "The locksmith thanked {who} with…" are the same frame as each other.
- **Cards are the exception:** a set of cards should share one pattern (the card rules above), so cards get no S.
- **Four lines or fewer** get an S only if they are on screen together.
- `node scripts/copy-check.mjs --shapes <file in src/data>` counts the openings. It is a hint, not the score.

**S = 2 ships the set.** At 1 or 0 the named lines go back to the writer, though each may have passed alone.

Anchor, S = 0: "{who} held the lamp while the metal shop finished a rush order, then went through the scrap." / "{who} got a stuck lift moving again, and was welcome in every workshop it stops at." / "{who} settled a row over a leaking pipe, and was given the run of a storeroom." Each is a good line alone. Together they are one sentence three times: a runner does a favour, and a reward follows.

## The verdict (worked out from the scores, never averaged)

| Verdict | When |
| --- | --- |
| **Ship** | No 0; U, C, L and F at 2 where scored; at most one 1, on J or P |
| **Fix** | No 0, but not Ship |
| **Rewrite** | Any 0 |

A C the rater couldn't check (left blank) doesn't block Ship.

**Ship or not is what calibration measures (2026-12-22).** Fix and Rewrite both mean the line changes before it ships; the owner uses Rewrite for "I'd redo it" and the judge for "broken", and that split decides nothing. `scripts/kappa.mjs` reports a `ship` row (Ship against not Ship), and that row, target 0.7, decides whether the judge is trusted. The judge still gives Fix or Rewrite as advice to the writer. (Until 2026-12-19, Ship was U = 2 and C = 2 with no 0, which let a clear line that read badly or ran long ship.)

`scripts/kappa.mjs` works the verdict out from the scores. The owner may give the verdict instead (Ship, Fix or Rewrite, with a few words), which is how the owner scores since 2026-12-19.

## Anchors

Real lines from the 2026-12-16/17 sessions. None of them is in a calibration set.

| Line | Register | Scores | Why |
| --- | --- | --- | --- |
| This is where you pick jobs. Each card shows my crew suggestion and my risk read. Hit Next to see my plan for this one. | teaching (points at a job card) | 2 on all | The owner's model: what it is, what it shows, what to do next |
| Work comes in here. Pay on the right; the bars at the bottom are my guess at the risk. Rookie work means our three can handle it. Tap a job and I'll show you how I'd run it. | teaching (a job card) | U1 J1 C0 P2 L1 F1 | C0: "our three can handle it" is false (the job needs two, the card says mid risk, and Rookie work is guidance). J1: "Rookie work" is used but not explained. L1: the first sentence joins two clauses with a semicolon. |
| The safe jobs alone won't cover it, so now and then we'll have to take a riskier one. | teaching (the week's bill) | U2 J1 C0 P1 L2 F2 | C0: no risk level is called "safe", and it's false in week 1. P1: it doesn't say what happens if you're short. |
| Show me the ropes | label (new-game choice) | U1 J2 C2 L2 | U1: an idiom a non-native reader may not know, used as a name |
| Hotter than usual: what they'll meet is 3 points harder, the job's own calls one point. | teaching (plan) | U0 J0 C2 P1 L1 F2 | J0: "what they'll meet" and "the job's own calls" are code names, and "3 points" has no scale. U0: a new player can't decode it. |
| Who goes, the way in, and how likely it is to go wrong. Change anything you like and the read changes with it. When it looks right, send them. | teaching (points at the plan's read) | U1 J2 C2 P1 L2 F2 | P1: it explains three panels while pointing at one; the first sentence has no verb |
| A tong's a hall: an association, like a guild, with a front room and a seat at the table. … twice a season the table settles. Our rank is where we sit on it. | teaching (Tong screen) | U1 J1 C1 P2 L1 F1 | U1/F1: "the table settles" is a figure of speech standing in for the rule (top two up, bottom two down). C1: it never says what settling does. |

## Output (the judge)

A CSV with one row per line, and nothing else:

```
id,U,J,C,P,L,F,why
L01,2,2,1,2,2,-,"C1: ""goes down a little each week"" leaves out that Loud jobs stop it"
```

`why` holds the reasons for every score under 2, separated by " | ". It is empty when every score is 2.

The set's score goes in the answer, not in the CSV: `S: <0, 1 or 2>`, the frame, three lines that share it, and the ids to send back.
