# Writing for Lantern Bay

## The agreed writing style

**If the player has to act, make the choice clear. If they're reading for the story, give them something worth noticing.** Both should sound natural when read aloud.

| Where the text appears | How to write it |
| --- | --- |
| Buttons, alerts, tutorials, planning and call-ins | Lead with what happened or what the player can do. Put the deadline, cost, risk or reason a choice is blocked beside that choice. Name the person affected when known. A short label is fine; a cryptic label with no explanation is not. |
| Reports and stats | Say what happened, who it affected and what it cost, if known. Distinguish a choice the player paid for from something that went wrong. Keep useful game terms and numbers, but lead with what they mean in play; leave dice and breakdowns in the details. |
| Joss | **When Joss explains or teaches** (tutorials, tips, the plan's read, help, reports): clear first, in the house voice for teaching text: breezy and modern, like a friendly tip in a mobile or indie game (owner, 2026-12-18; see "The house voice for teaching text" below). Say what the thing on screen is and what the player can do next, addressing the player as "you" ("my plan", "my risk read" are fine). What matters is that a new player understands it on first reading, with no jargon (owner, 2026-12-18). Banter or a joke is allowed only where it costs no clarity; slang, idioms and street flavour that hide the plain meaning are not (owner, 2026-12-17: "trying too hard to be street"; see "Tutorials and Joss's explaining lines" below). In story moments (the welcome note, a day's log line, the races) Joss keeps their canon voice from `WORLD.md`: a warm, practical partner who says "we", occasionally dry, plainer when things go wrong (owner, 2026-12-17: "teaching text only"). Don't follow a fact with a sentence that just explains it back to the player. Don't let them guess about facts they don't have. |
| Job pitches, scenes, crew logs and street talk | Use a telling detail, a reaction or distinct dialogue instead of explaining the mood or telling the player what everyone knows. Keep the action and stakes clear even if motives stay uncertain. Let characters sound different from one another. |

Use *Cyberpunk 2077* and *Shadowrun: Hong Kong* as references for human stories about work, loyalty and power, not as sources of names, lore, dialogue or slang. Use Lantern Bay's own places, people and habits. A damp room above a noodle shop can do more than a paragraph of backstory. Keep British spelling. Not every line needs a joke or a flourish.

### Write for someone who has never played (2026-12-09)

Short is good; clipped is not. The game's own voice (planning, call-ins, reports, crew pages, help text) had drifted into notes the designer would understand: fragments joined by "·", stats in brackets, verbs and subjects dropped. A new player can't read those. The test for every line the player has to understand: **read it aloud to a friend who has never played. If they'd ask "meaning what?", rewrite it.**

- **Whole sentences for anything that explains or warns.** Subject, verb, and the reason. Fragments are fine for a label, chip, heading or number on its own, but if the player needs it to decide, there is a sentence beside it or one tap away.
- **No "·" chains in prose.** A "·" separates facts in a status row (`2 runners · Rookie work`). It never joins clauses that need "because", "while", "so" or "if". If two facts belong together, join them with the word that says how.
- **Say what a game word means the first time a screen uses it**, or use plain words instead. "+5 neural load per hack" is the least; the help behind (i) says what neural load does to a runner.
- **Lead with the effect, then the number.** "While Signal is on their feet, everyone gets +1 Nerve in fights", not "the crew +1 Nerve while Signal stands". Dice, targets and modifiers go in the details, not the headline.
- **Don't drop the words that carry the meaning.** "Bigger jobs open at 10 rep", not "Bigger work at 10". "If it fails, Signal takes a light injury", not "If it fails: light injury to Signal".
- **Flowing, never clipped (the one rule on rhythm, 2026-12-24).** Put the most important thing first, and join facts that belong together with "and", "so", "because", "while" or "or". A run of short, clipped sentences reads as stop-start, which is the owner's most frequent complaint ("this is very stop start", 2026-12-23). Split a sentence only when it can't be followed in one reading: it does two unrelated jobs, or it runs past about three lines on a phone. When you split, keep every word that carries meaning.
  - **Check the whole text the player reads in one go**, not each line alone. A message built from several strings is read as one message, and lines that are fine apart can be choppy together.
  - A few short sentences are fine when each is a step or a separate fact (the owner's own "This is where you pick jobs…" has three). What fails is the same thought chopped up: "The stash is empty. What you buy, find or take off someone waits here."
  - Cards are the exception: each effect is its own sentence, so cards can be compared (see "Card text").
- **Don't leave out a verb because the first half of the sentence had it.** "Trouble on the way is 3 points harder, the job's own calls one point" makes the reader put the missing "are … harder" back in, and they can't unless they already know what it means. Write the verb again, or make it two sentences.
- **Don't use the code's names in a sentence.** "What they'll meet" is a panel heading, with the panel underneath to explain it. As the subject of a sentence somewhere else it means nothing, and "the job's own calls" means nothing anywhere. If a phrase only makes sense once you have read `src/core/`, say what the player sees: "trouble on the way", "the choices you make during the job".
- **Don't give a number without its scale.** "3 points harder" only helps if the player can see what the 3 is out of. If they can't, describe the effect in words and put the number in the details, or leave it out.
- **Write changes as sentences, not as `stat +N`.** "Every shot adds 1 heat", not "every shot is heat +1"; "Heat went up by 2", not "Heat +2". A bare `+N` is fine in a stat block, a trait card or a chip.
- **Explain; don't write a slogan (2026-12-13).** Text that tells the player what something is (a screen's introduction, a help sheet, a key) describes it in plain, complete sentences: what it is, where it comes from, and what that means for the player. Avoid lines that sound good but leave the meaning to the reader: a contrast without a verb ("Talk, not truth"), a figure of speech in place of the plain word ("it flatters some" for "some are overrated"), and a closing punchline ("Scouting is how you know"). Say it outright, with the "because" in it: "Because it is their own judgement, some runners are overrated and others are underrated."
- **Don't rule out what nobody would think (2026-12-14).** A line such as "It ranks people, never tongs" answers a question the reader never asked: it adds a sentence, and it makes them wonder why it was said. Say what a thing is and what it means for the player. Rule something out only when a reader is likely to assume it, and then say why.
- **Keep lore to what the player needs (2026-12-14).** A lore entry says what the thing is and why it matters, in two or three sentences. Leave out scenery that changes nothing (where the list is written, what it is written on, what happens to it afterwards) unless a job or a screen uses it. The owner's Anchor's Book is the model: "On the first Monday of each month, the Brass Anchor Society's elders rank the city's runners on ability, recent form and fame. It is only their opinion, so our own scouting may disagree." Polishing it removed a repeated word ("runners" twice), a repeated "it is", and "own judgement" next to "subjective" (the same idea twice).
- **Lore gives the city's reason, not the game's rules (owner, 2026-12-15).** A lore entry explains why people in Lantern Bay do something, in their terms: gangs raid "as retaliation, when the threat is deemed serious enough". The game's mechanics (a big raid, waves, a boss, who comes in last, what happens each round) belong in the rules and the help text, never in canon. Build the entry in this order: what the thing is ("a gang runs on favours and debt"), why it acts, then who comes and how, in one short phrase each ("with steel and bare knuckles"). Don't stack descriptions onto a name with commas and semicolons, and don't list kit or habits the reader doesn't need. The owner's rewrite of the gang bosses is the model (the last rows of the table below).
- **Trait cards are two parts, both in whole sentences (owner, 2026-12-11).** `desc` says what the trait does and when, with the stat named as the screen names it (Shooting, Nerve, Hacking). How the effects are worded follows "Card text" below (2026-12-22): bare numbers, and no "they get". `tip`, shown under "Things to consider", says what to do with the runner, and for a passing trait how it ends and what happens if it comes back. Only say what the code does: a trait with no effect in play says so.
- **Say what happens to the person or thing in plain play words: turns and rounds, not the engine's words (owner, 2026-12-14).** "Delaying the enemy's turn by a round", not "its shot comes one round late" or "its shot is held". A player knows what a turn and a round are. They don't know what a held shot is.
- **Never use "it", "its" or "they" where it could mean more than one thing (owner, 2026-12-14).** If a sentence has a runner, an enemy and a weapon in it, say which one each time: "the enemy", "that enemy", "the runner". Repeating a noun is better than making the reader work out who is meant. A card or line that says "it" twice about different things is rewritten.
- **A status word on a card is named, not explained (owner, 2026-12-14).** Write "A chilled enemy that is hit by another chilling attack is frozen", then leave what Chilled and Frozen do to the tap box under the words (`TERMS` in `ui/skills.js`, which opens when a status word in a skill's text is tapped). Don't pack a status's rules into the card's own sentences. If a card uses a new status word, add it to `TERMS`.
- **Name things the way the player sees them.** "Abandon the job and come home", not "pull out"; "success", not "clean roll"; a stat by its name on the screen.

| Clipped (avoid) | Plain (use) |
| --- | --- |
| Leadership 4 · the crew +1 Nerve in fights while Signal stands · morale holds | Leadership 4. While Signal is on their feet, everyone gets +1 Nerve in fights. The crew's morale won't break. |
| Roll alone: mid, Drizzle can step in | The roll on its own is mid risk. Drizzle can step in if it goes wrong. |
| Never: Their orders decide everything. A critical wound: they pull out. | They never call. Their orders decide everything, and if someone is critically wounded they abandon the job and come home. |
| Signal on cool (8, Hothead −2). If it fails: light injury to Signal | Signal rolls cool (8, Hothead −2). If it fails, Signal takes a light injury. |
| Signal: Hacking, 4 clean rolls. | Signal pulled off 4 tricky moments, using Hacking. |
| +1 shooting once it turns ugly, −1 social trying to stop it. Fades after three jobs without a fight. | Quick to anger. In a fight, +1 to hit. On a job, +1 Shooting when someone threatens the crew or things turn violent. −1 Social when someone threatens the crew. *Things to consider:* Good on violent jobs, but don't let them do the talking. … *(Card style of 2026-12-22. "Things to consider" is advice, not an effect, so "they" is fine there.)* |
| Hotter than usual: what they'll meet is 3 points harder, the job's own calls one point. | Hotter than usual. Trouble the crew runs into on the way will be tougher, and the choices you make during the job will be a little harder to pull off. |
| Overwatch with Marksmanship: sees the open ground, not inside, and every shot is heat +1. | On overwatch, shots use Marksmanship. Covers open ground but not the inside of a building, and every shot adds 1 heat. |
| Every enemy in it is chilled, so its shot this round comes next round instead of a new one. Until then, a hit freezes it, and the shot is lost. | Each enemy in the group is chilled, delaying the enemy's turn by a round. A chilled enemy that is hit by another chilling attack is frozen. |
| It's their opinion, not the truth: it flatters some, misses others. Scouting is how you know. | Once a month, the Brass Anchor's elders chalk up the runners the street is talking about, judging by fame, recent form and age. Because it's their own judgement, some runners are overrated and others underrated. To know how good someone really is, scout them yourself. |
| Pick up to 2. 15% of what Drizzle learns in other stats would go to them instead. | Pick up to 2 stats for Drizzle to work on. 15% of the progress they make in their other stats goes into these instead. |
| A big raid ends with the gang's own boss coming through the door: the Red Lanterns send their Red Pole (紅棍, Hung Gwan), their best fighter, a blade and bare hands; the Silver Fan send their White Paper Fan (白紙扇, Baak Ji Sin), who keeps the Circle's books and plans its collections, seldom fights, and stands at the back sending collectors where the money is. | A gang runs on favours and debt… …and holds its turf through old ranks, grudges, and who pays on time. As retaliation, some gangs will sometimes raid when the threat is deemed serious enough, sending their elite forces through: the Red Lanterns send their Red Pole (hung gwan, 紅棍) with steel and bare knuckles, while the Silver Fan Circle sends their White Paper Fan (baak ji sin, 白紙扇) to pull strings from behind charcoal-suited collectors carrying fan lapel pins and balance readers. *(Owner, 2026-12-15. The first is game rules written as lore, with a name buried under a pile of descriptions; the second starts from what a gang is and gives the reason before the people.)* |
| In a raid on a hall the Red Pole comes in last, once the others have worn the door down. | *(Cut: it describes the fight's order, which is a game rule, not canon.)* |
| A police raid that goes badly calls in a gun drone in police colours, a walking cannon on four legs. | When a police raid goes badly, the police call in a gun drone in police colours. *(A figure of speech in place of the plain thing; the portrait already shows the legs.)* |

### Tutorials and Joss's explaining lines: plain, not street (owner, 2026-12-17)

The owner, on the tutorial's cards: "Trying too hard to be street. I don't like that writing style anymore, especially in the tutorial." A line that teaches is read once, by someone who doesn't know the game yet, so it says what the thing on screen is for and what to do next, and nothing else.

- **Say what it is, what it shows, and what to do next.** Usually two or three sentences that flow into each other. Don't add facts the card isn't pointing at.
- **Talk to the player as "you".** Joss may say "my plan", "my crew suggestion", "my risk read" for what Joss made. Prefer "you" and "your" over "we" and "our" in teaching text, since it is the player who acts.
- **Clear first, flavour second (owner, 2026-12-18: "banter and jokes are not must-not-haves, but the importance is that it's clear, understandable, not jargon, and understood by a new player").** Plain words for anything the player must understand. A joke or a bit of personality is fine when the line is already clear without it. Slang, idioms ("the ropes", "find our feet") and street flavour are out when they stand in for the plain meaning. Don't explain a game word by quoting it ("\"Rookie work\" means…"): name what the card shows in plain words.
- **Use the screen's own words for buttons** ("Hit Next", "Tap Send them").
- **A game word on the highlighted thing may get one plain sentence** saying what it means ("Heat is how much attention your crew has drawn in that district"). That isn't an extra fact; anything about other screens or later systems is.

| Too street (avoid) | Plain (use) |
| --- | --- |
| The faces are who I'd send. "Rookie work" means the job is meant for new runners like ours. The bars show how risky I think it is with that crew. Next opens my plan for it. | This is where you pick jobs. Each card shows my crew suggestion and my risk read. Hit Next to see my plan for this one. *(The owner's line.)* |
| Work comes in here. Pay on the right; the bars at the bottom are my guess at the risk. Rookie work means our three can handle it. Tap a job and I'll show you how I'd run it. | *(As above.)* |

### The house voice for teaching text: breezy and modern (owner, 2026-12-18)

The owner, rewriting lines from the copy judge's sheet, set the voice for anything that teaches or explains: **a friendly tip in a modern mobile or indie game.** Clear first still holds; this is how clear text should sound.

- **Talk to "you" and "your crew".** The player is in charge, so the line puts them there ("let your crew handle things", not "the crew does the job").
- **Name the exact gesture and the button**, written as the screen writes it: "tap Watch live to follow along", not "Watch live lets you follow the job".
- **Two flowing sentences beat three choppy ones.** Join options in one breath with "or", "and" or "so".
- **Casual, active words are welcome when the meaning stays exact:** "handle things", "while the days roll by", "ping you", "if trouble pops up", "park someone here". Not slang a new player must decode, and not street talk ("choom").
- **No em dashes (—) in player text.** Use a comma, a colon or a full stop. (A lone "—" standing for "nothing" in a data readout is fine.)
- **Nothing vague.** Every "one", "it" or "they" points at something named: "Now and then runners may ask to join", not "Now and then one asks to join" (one what?).
- **One exclamation mark at most**, and only at the end of a friendly tip.

| Before | The owner's version |
| --- | --- |
| Send them, and the crew does the job on their own while the days go by. They'll call us if it gets risky. Watch live lets you follow the job as it happens instead. | Send them out and let your crew handle things while the days roll by. They'll ping you if trouble pops up, or tap Watch live to follow along as it happens! |
| …Street freelancers come in for the small work we broker, and the tong keeps a fifth of the fee. Now and then one asks to join. | …Street freelancers come in for the small work we broker, and the tong keeps a fifth of the fee. Now and then runners may ask to join. |

### Card text: the effect first, no pronoun subject (owner, 2026-12-22)

Trait, gear, room, upgrade and defence cards are read to compare and choose, not to be taught. The owner, scoring round 2 of the copy judge's sheet: "instead of 'They get' just refer to the runner or don't refer at all: 'Receives +1 on a roll with two others'"; "instead of 'ours' just say 'provides cover for two'"; "can we just say 'provides full cover'". This refines the trait-card rule above (2026-12-11) and the house voice for cards; tutorials and tips keep "you" and "your crew".

- **Lead with what it does, in a sentence with no pronoun subject** (owner, after round 3: "they is preferably kept out"). "Provides half cover." "+1 on a roll with two others along." "Knows the Docks inside and out: +1 on the first roll of a job there." Not "They get…", "Whoever stands here…", "two of ours", "it draws 1 less".
- **Name the runner when a card must say who:** "the runner", "whoever lives in this hall". Never "they", "their" or "it" as the subject of a card's effect.
- **Flavour is a short phrase of what the thing is or looks like, at most, and only when it reads naturally.** "Two beds, a drug cabinet and a good lamp." is fine. Cut images that read oddly or say something you don't mean: "a curtain each if you are lucky" (sounds like a prison), "Never fouls in the wet" (random on first reading).
- **Cut position talk that has no effect in play:** "close to the raiders as they come in" when nothing in a fight depends on it.
- **Effects as bare numbers (owner, 2026-12-22):** "+2 Shooting, but −2 Nerve.", "+1 on every roll when the crew takes the safest option.", "In a fight, +2 to hit drones and other machines." Not "Receives +2…" and not "They get +2…". A thing a room or defence gives is "Provides half cover."
- **One pattern, every card:** each effect in its own plain sentence ("−1 on every roll from the fourth roll on."), not a mix of sentences and colon lead-ins ("the rush wears off: −1 on every roll"). The owner, round 3: "keep it consistent".
- **No em dashes on cards either** (owner, round 3).
- **Numbers in plain words that say what they count:** "rests 50% faster", "heals injuries twice as fast". Not idioms like "half again as fast", and not a bare "draws 1 less" (1 what?). A bare `+N` with the stat's name stays fine ("Cool +1").

| Before | The owner's direction |
| --- | --- |
| They know the Docks well right now. On a job in the Docks, they get +1 on their first roll. | Knows the Docks inside and out. On a job in the Docks, … |
| Better with company. They get +1 on a roll with two others along, and +2 with three or more. | +1 on a roll with two others along, … |
| A steel plate on legs. Full cover in a raid: two of ours can stand behind it. | … Provides full cover for two. |
| A guard post right by the front gate. Park someone here for half cover, close to the raiders as they come through. | A guard post right by the front gate. Provides half cover. |
| Sleep pods… Whoever sleeps here rests half again as fast… | Whoever sleeps here rests 50% faster and heals from injuries a quarter faster. |

### How a line gets written (the method, 2026-12-13)

This is how the Anchor's Book note was rewritten with the owner, and how any line that explains something should be written. The `writer-reviewer` agent (`.claude/agents/writer-reviewer.md`) follows it.

1. **Say what the player must understand.** For the Book: what it is (the elders' monthly slate), what it's based on (fame, recent form, age), what that means (some runners are overrated, some underrated), and what to do about it (scout them yourself).
2. **Write it out in full, plainly.** One idea a sentence, each with its subject, its verb and its reason. Don't polish yet. Length is fine at this stage.
3. **Shorten it without losing anything from step 1.** Cut words that repeat (the "elders" named twice, "Because of that" after a sentence that already gave the cause), and join two short sentences where one carries the other ("chalk up the runners …, judging by fame …"). Never shorten by dropping a verb, a reason or the subject, and never by turning a sentence into a slogan.
4. **Read it aloud to someone who has never played.** If they would ask "meaning what?", go back to step 2.

**In-world text (a brief, a beat, a contact's line) follows the same steps, then adds the voice last (2026-12-15).** Step 2 is the plain version, as if explaining the job to a friend: what it's for, the chain of cause and effect, who each person is to the crew. The voice (the speaker's words, a gesture, a dry line) goes on top of that, never in its place. When it has to be cut to fit (a brief's 320 characters), cut flavour first; the reason is the last thing to go, and it never goes. Say what a clue means ("the ledger went upstairs, out of the auditors' reach"), not only the clue. Don't invent what the job hasn't decided (who did it and why): flag it for the job to settle.

The three versions of the Book note:

| Step | Text |
| --- | --- |
| Before (a slogan) | The Anchor's elders chalk this once a month. It's their opinion, not the truth: it flatters some, misses others. Scouting is how you know. |
| Step 2 (full and plain) | Once a month, the elders of the Brass Anchor chalk up the runners the street is talking about. The slate is their own judgement, based on fame, recent form and age. Because of that, some runners are overrated and others are underrated. Scouting someone yourself is the only way to know how good they really are. |
| Step 3 (shortened) | Once a month, the Brass Anchor's elders chalk up the runners the street is talking about, judging by fame, recent form and age. Because it's their own judgement, some runners are overrated and others underrated. To know how good someone really is, scout them yourself. |

The [December 2026 readability pass](docs/audits/2026-12-09-plain-reading.md) lists what was changed and what is still to do.

### Written, then judged, then shipped (owner, 2026-12-24)

The writer doesn't pass its own work. Every new or changed line goes through two agents before it ships, run by the main session:

1. **`writer-reviewer` writes** the line, following the method above, and hands back the whole text as the player will read it, with its register and screen.
2. **`copy-judge` scores it**, each line alone and then all of them in a row (the rubric's "The set", 2027-01-02: one sentence shape coming back again and again is a fault no single line shows), in a fresh run that sees only the text, its register, its screen and what it points at: not the writer's reasons, and not the old version. For story text it is the "new player" who has to be able to say what is going on.
3. **Ship** goes in. **Fix** or **Rewrite** goes back to the writer with the judge's quoted words, and the writer changes what was quoted and nothing else that already worked.
4. **Two rounds at most.** If it still fails, it goes to the owner with both versions and the judge's reason. Don't keep rewriting to please the judge, and never change the rubric to pass a line.

The owner's word beats the judge's. A line the owner wrote or approved isn't sent round the loop, except to flag a fact that is wrong.

**The tests hold this for `src/data/` (2026-12-31).** `scripts/copy-check.mjs` keeps a hash of every line that has passed in `docs/copy-judge/passed.txt`, and `tests/copycheck.test.js` fails on a line that isn't there. Lines of fewer than four words and text written in `src/ui/` or `src/core/` aren't caught, so check those by hand. A message built from pieces there goes to the judge put together, in every version the player can get, never as its pieces (owner, 2027-01-02: the Nines' report passed in parts and read as "They did this. They did that.").

**Before shipping copy:** Read the final screen, not just each string on its own. Check for repeated information, vague buttons, missing consequences and text that gets awkward with one or several people, long names, or an unknown value. Check that the copy describes the actual rule, including exceptions. See the [November 2026 copy audit](docs/audits/2026-11-29-player-copy.md) for examples.

### A job's brief: a fixer's message, not a checklist (2026-12-15)

The brief is the first thing read on every job. Write it as the client or fixer sending a short message to a crew member's phone: grounded, direct, a little dry, spoken like a person. It is not a security manual or a dispatch checklist.

- **Length:** 2-3 sentences that flow when read aloud, under 320 characters (`docs/new-job-prompt.md` holds the same rule for drafting jobs).
- **Voice:** no stiff or bureaucratic words ("authorised", "utilise", "approaches", "report trouble", "condition log"). Say it the way the person would say it to someone they trust a little.
- **Pacing:** set up the job and the catch quickly. A dry line can close the brief, and it has to be set up by what came before: if the joke is about falling in, the crew has been put by the water.
- **Grounding:** anchor it in a concrete place or thing (the slip, the boards, the shutter, the van), and make the crew's part clear with one or two things to do, not a stack of imperatives.
- **The timeline is clear:** what is already happening, what the crew does and when.
- **Who, what and why (2026-12-15):** after one read, a new player can answer three questions. Who wants this? What does the crew do? Why does it matter: what the client gets, or what it sets up? A prep job names the big job it serves ("so the night guard is short a man when we go for the vault"). Say who the other people are to the crew (in the way, owed a favour, on our side). A detail the player can't connect to those three answers (a form's name, a department, a code) is explained in a few words or cut. Write from the whole job, not from the brief alone: the job file's header says what the job is really about, and the brief has to carry that.

Before: "the Ferryman needs a shore-side watch while his boat waits through a supply window. Keep the reserved landing clear, check authorised approaches and report trouble from dry ground. 'If someone falls in, call the rescue crew; we are not adding you to the cargo.'"

After: "The Ferryman's boat is tied up at the landing until a supply drop comes in, and he wants eyes on the bank. Keep the slip clear and turn back anyone with no business on it, from dry land. 'If someone ends up in the water, call the rescue crew. I am not adding you to the cargo.'"

Story beats, crisis scenes and contact lines follow the same voice. Choice labels and report lines don't: they follow "Buttons..." and "Reports..." in the table above.

## Writing new jobs and crises

You don't need to write code. Write ideas in plain English using the templates below, paste them into a chat, and they'll be converted into game data and checked by the tests. Rough notes are fine; anything you leave out gets filled in sensibly and flagged.

To skip the conversion entirely, use `docs/new-job-prompt.md` in any chat: it writes a whole job in the game's own format, ready to add in a session with `/add-job` (Sonnet is enough). For the lines a crew sends home while away (expeditions, hands-off jobs), use `docs/log-lines-prompt.md`.

The most useful thing you can write is **crises**: they're where the drama is, and every job needs 6.

---

## A crisis

```
JOB: (which job this belongs to, e.g. Casino Con, or "any job" for a twist)
WHO IT'S ABOUT: (optional: driver / tech / face / muscle / medic / infiltrator)
SITUATION: (1-2 sentences. What just went wrong?)

OPTION 1: (what the crew does)
  - uses: (combat / stealth / tech / social / driving / medical / cool)
  - how hard: easy / normal / hard / very hard
  - costs anyway: (optional: some pay / heat / cash / client unhappy)
  - if it works: (1 sentence)
  - if it fails: (1 sentence) + how bad: no injury / light / serious / critical

OPTION 2: ...

ABORT: (how the crew walks away, 1 sentence. Always included.)
```

### Example

```
JOB: Protection Run
WHO IT'S ABOUT: driver
SITUATION: The herbalist's grandson flags the van down. He wants a lift, and he's being chased.

OPTION 1: Let him in and floor it
  - uses: driving, hard
  - costs anyway: +1 heat
  - if it works: The chasers fall behind. The herbalist cries and pays double.
  - if it fails: A motorbike rams the side door. Serious injury to whoever's nearest.

OPTION 2: Drive past him
  - uses: cool, easy
  - if it works: The herbalist goes silent for the rest of the trip. Client unhappy.
  - if it fails: She grabs the wheel. Light injury.

ABORT: Stop, hand the herbalist to her grandson, and leave them both.
```

---

## The rules (the tests enforce these)

1. **Always an abort.** Every crisis needs a way out that saves everyone, at a cost (usually the pay, sometimes client trust).
2. **Nobody dies from a crisis directly.** The worst a failure can do is a *critical* injury, and the player then chooses whether to risk it.
3. **Operatives are always 18+.**
4. **Use the role names, not character names.** Write "the driver", not "Teo", so it works with any crew. (They show up as `{driver}` in the data.)
5. **Keep it short, not clipped.** 1-2 whole sentences per line reads best on a phone. Cut extra sentences, not the words that make a sentence make sense.

## Difficulty, roughly

| You write | Means | A competent pro (stat 10) succeeds... |
| --- | --- | --- |
| easy | 9 | about 6 in 10 |
| normal | 11 | about half the time |
| hard | 13 | about 4 in 10 |
| very hard | 14+ | about 1 in 3 |

## A new job type

```
NAME:
WHERE: (Old Town / The Docks / Night Market / Glass Heights)
DANGER: 1-5
PAY: (roughly, e.g. 2,500 easy ... 12,000 huge)
CREW SIZE: 2-4
MATTERS MOST: (2-3 stats)
CLIENT PITCH: (2 sentences)
STORY BEATS: (4-5 short lines, start to finish)
CRISES: (6, using the template above)
WHICH CLIENTS OFFER IT: (Auntie Fung / Mr. Szeto / The Ferryman / Madam Rao / Ruth Okonkwo, or a new one)
```

## Other things that are easy to add

- **Clients:** name, one-line description, which jobs they offer.
- **Recruit flavour:** names, street handles, origin lines, personality lines (see `src/data/recruitPools.js` for the current lists).
- **Twists:** like a crisis, but for "any job".
- **District crises:** like a crisis, but for "any job in this district" (write `JOB: any job in Old Town`). They live in `src/data/districtCrises.js`.

## Playtest notes

The other high-value thing you can do is play and write down moments. Rough notes like these are perfect:

- "Week 3: lost Jax on the warehouse job, felt fair, I pushed on"
- "Courier runs get boring by week 4"
- "Didn't understand what 'intel unreliable' meant"
