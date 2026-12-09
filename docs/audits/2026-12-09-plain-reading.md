# Readability pass: plain sentences for new players — 2026-12-09

The owner's note: the in-game writing reads as jargon. The sentences are stubby and matter-of-fact, and a player who doesn't already know the rules can't follow them. This pass played a fresh game (seed 21, the screenshot run), saved the text of all 50 screens it visits, and read them as a newcomer would. The new standing rule is in [Writing for Lantern Bay](../../WRITING_GUIDE.md), under "Write for someone who has never played".

## What we found

The story text (job pitches, scenes, crisis set-ups, Joss's welcome) reads well. The trouble is the game's own voice wherever it explains a rule or a result:

- **Clauses chained with "·"** instead of joined with words: "Leadership 4 · the crew +1 Nerve in fights while Signal stands · morale holds".
- **Colon shorthand** in place of a sentence: "A critical wound: they pull out." "Roll alone: mid, Drizzle can step in." "If it fails: light injury to Signal".
- **Dropped words**: "Bigger work at 10", "neural 5 a hack", "drives, on call", "needs a cyberdeck on overwatch".
- **Designer's terms on the screen**: "clean roll", "pull out", "held, just", "matched their level".

## Changed in this pass

| Where | Was | Now |
| --- | --- | --- |
| Founding (`ui/settings.js`) | Six people will work for street wages, and the room sleeps three. Pick who you want to grow with. We hire the rest later. | Six people are willing to work for street wages, but our room above the noodle shop only sleeps three. Pick the three you want to start the crew with. Once we have more beds, we can hire more. |
| Squad board, who leads (`core/lead.js`, `ui/board.js`) | Leadership 4 · the crew +1 Nerve in fights while Signal stands · morale holds | Leadership 4. While Signal is on their feet, everyone gets +1 Nerve in fights. The crew's morale won't break. |
| Squad board, the chair (`ui/board.js`) | needs a cyberdeck on overwatch | Needs someone on overwatch with a cyberdeck |
| Squad board, outside tiles (`ui/board.js`) | saves people · drives, on call · needs a rifle · Armoury → | covers the team · getaway driver · Needs a rifle. Armoury → |
| Coverage read (`ui/board.js`) | Roll alone: mid, Drizzle can step in | The roll on its own is mid risk. Drizzle can step in if it goes wrong. |
| Approach chip (`ui/plan.js`) | neural 5 a hack | +5 neural load per hack |
| Call-in orders (`core/mission.js`) | They call you when their best option is less than even odds, at every twist, and before they pull out. Otherwise their orders decide. | They call you when every option is more likely to fail than work, when the job takes a twist, and before they give up and leave. The rest of the time they follow their orders. |
| | Their orders decide everything. A critical wound: they pull out. | They never call. Their orders decide everything, and if someone is critically wounded they abandon the job and come home. |
| Hands-off note (`ui/jobscreen.js`) | …at worst, they pull out. | …At worst, they abandon the job and come home. |
| Crisis choices (`core/mission.js`) | Signal on cool (8, Hothead −2). If it fails: light injury to Signal (Signal's judgement may soften it). | Signal rolls cool (8, Hothead −2). If it fails, Signal takes a light injury, though Signal's good judgement may make it lighter. |
| | Signal on tech (9). If it fails: +1 heat. | Signal rolls tech (9). If it fails, heat goes up by 1. |
| Stabilising (`core/mission.js`) | Drizzle on medical (8). If it fails you must extract or push on. | Drizzle rolls medical (8). If it fails, you must choose: get out now or push on. |
| Job end tag (`ui/jobscreen.js`) | 4 clean rolls | 4 successes |
| Report standout (`core/report.js`) | Signal: Hacking and Stealth, 4 clean rolls. | Signal pulled off 4 tricky moments, using Hacking and Stealth. |
| Report turning point (`core/report.js`) | Signal's tech held, just. / …let them down. | Signal's tech only just held up. / …let them down when it mattered. |
| Milestone (`data/milestones.js`) | {op} worked a job that matched their level. The first of many. | {op} finished their first job at their own level, not an easy one below it. The first of many. |
| Job board (`ui/jobs.js`) | Bigger work at 10 | Bigger jobs open at 10 rep |
| Side work, posts (`ui/jobs.js`) | Clients pay by the week for runners kept on a post. | A post is steady guard or escort work. The client pays by the week for each runner you keep there. |
| Today (`ui/today.js`) | Nothing needs you. | Nothing needs your attention right now. |
| Training focus (`ui/crew.js`) | Pick up to 2. 15% of what Drizzle learns in other stats would go to them instead. | Pick up to 2 stats for Drizzle to work on. 15% of the progress they make in their other stats goes into these instead. |

## Still to do (next passes)

These were seen in the same playthrough and are left for a follow-up, since each needs a look at the screen's layout as well as its words:

- **Coverage rows**: "Signal (stealth 9) · needs 7+" and "The job's crises (nerve)". The row is a table; the plain reading ("Signal's Stealth is 9. They need a 7 or more on the die.") is behind the tap, but the row itself should say what "needs 7+" is measured on.
- **Gear effects** (`ui/gear.js itemEffect`): "Overwatch · hacking 3 actions". Say "On overwatch: 3 hacking actions a fight".
- **Live job counters**: "Saves 0 / Hurt 0", "ALERT", "0 of 3: nobody noticed them." Fine for a returning player; a first-timer needs a one-line meaning of Alert somewhere on the first job.
- **Side work rows**: "Intel · helps Container 409", "Piloting ↑", "+3 trust · Auntie Fung". Lead with what the task gives in words.
- **Status words**: "WANTS 2", "2 back", "BORN" on traits, "Unsure" under stats, "TO THE LINE 26 wks / TO THE SETTLE" on the Tongs table.
- **Crisis cost line**: "Cost: lose all pay, client unhappy" reads as a list; consider "You lose all the pay and the client is unhappy."
- **Fight text** (`data/fightText.js`) was not read in this pass.

How to repeat the read: copy `scripts/screenshots.mjs`, make `shot()` write `document.body.innerText` to a file instead of a PNG, run it, and read the text files in order.
