# The copy judge's rubric

The one source for scoring player-facing text, used by the `copy-judge` agent (`.claude/agents/copy-judge.md`) and by the owner when blind-scoring. Agreed 2026-12-18 (`drafts/PROPOSAL-copy-judge.md`; decision log); the house voice and its three rules were added the same day, before the owner's round 1 scoring. The owner's rule: **clear, understandable, no jargon, understood by a new player. Banter and jokes are allowed when they cost no clarity.**

Score each line on its own: imagine it on its screen, read by someone on their first hour with the game.

## Registers

Every line comes with its register, and the register decides which criteria apply.

| Register | What it is | Scored on |
| --- | --- | --- |
| **teaching** | Explains something or tells the player what to do: tutorials, tips, help, screen intros, keys, reports | All six |
| **label** | A heading, chip, button or short status line | U, J, C, L |
| **story** | Someone in the city or Joss talking for the story's sake (a message, a brief, a log line) | U, J, C, F. Personality is expected here; F only drops if it hides what the player must understand. |

A criterion that doesn't apply is left blank (`-`).

## The six criteria (0, 1 or 2)

| # | Criterion | 2 | 1 | 0 |
| --- | --- | --- | --- | --- |
| **U** | **Understood on first reading** by a new player | They get it first time | They get it, but reread a part or guess at one bit | They'd ask "meaning what?" |
| **J** | **No jargon** | Plain words, or game words that are on screen and obvious there | One game word the player would have to look up nearby | Designer or code words, terms that aren't explained, numbers with no scale |
| **C** | **Correct** against the game (check the code if a rule is stated) | True, and nothing a player would trip on is left out | True, but leaves out something that will surprise the player | Wrong or misleading |
| **P** | **Does its job here.** For teaching: what it is, what it shows, what to do next. | Everything needed, nothing distracting | One needed thing missing, or one thing that doesn't belong | The player still doesn't know what this is or what to do |
| **L** | **Fits a phone** (about 40 words at most for a tip or card, one idea a sentence) | Short enough, one idea a sentence | A little long, or one sentence doing two jobs | A wall of text, or a chain of fragments |
| **F** | **Flavour pays its way** (voice, jokes, banter, idioms) | No flavour, or flavour that costs no clarity and suits the speaker | Flavour slows the reading a little | Flavour hides the meaning: an idiom in place of the plain word, slang, a joke the line hasn't set up |

**The house voice (owner, 2026-12-18).** Teaching text should sound like a friendly tip in a modern mobile or indie game: "you" and "your crew", the exact button to tap, flowing sentences, casual words when the meaning stays exact. A plain, flat line can still score 2 on every criterion; the voice raises F only in that **casual words that keep the meaning exact score F = 2**, and street slang a new player must decode scores F = 0.

Three house rules, scored where they fall:
- **An em dash (—) in a sentence** scores L = 1.
- **A vague "one", "it" or "they"** (not clear what it points at) scores U = 1. Score U = 0 if the reader can't tell at all.
- **"X lets you…" in place of "tap X to…"** scores P = 1 when the line is meant to tell the player what to do.

**Score what is there, not what you'd write.** A line can be dull and still score 2 everywhere. A joke that lands and costs nothing scores F = 2.

**Every score below 2 quotes the words at fault and says why in one line.**

## The verdict (worked out from the scores, never averaged)

| Verdict | When |
| --- | --- |
| **Ship** | U = 2 and C = 2, and no 0 |
| **Fix** | No 0, but U or C is 1, or two or more criteria are at 1 |
| **Rewrite** | Any 0 |

`scripts/kappa.mjs` works the verdict out from the scores, so the owner's sheet doesn't ask for it.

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
