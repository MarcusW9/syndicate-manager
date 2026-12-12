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

## Second pass (same day)

The owner asked for the rest of the list. Changed:

| Where | Was | Now |
| --- | --- | --- |
| Risk rows on the squad board (`ui/board.js`) | Signal (stealth 9) · needs 7+ | Signal rolls stealth (9) and needs 7 or more on the die. |
| | The job's crises (nerve) / Signal (nerve 8) · needs 8+ | Crises along the way / The hardest are on nerve. Signal rolls it (8) and needs 8 or more on the die. |
| | nobody can · a fight could put someone down | Nobody on the team can do this. A fight here could put someone down. |
| Plan bar (`ui/plan.js`) | Weakest: Locked door · Signal tech 9 | Biggest risk: the locked door. Signal handles it with hacking 9. |
| Stat names everywhere a roll is described (`core/mission.js`, `core/report.js`, `ui/board.js`, `ui/plan.js`) | rolls tech / cool / combat (the old internal keys) | rolls hacking / nerve / shooting (the names on the crew page) |
| Crisis costs (`core/mission.js`) | Cost: lose all pay, client unhappy | You lose all the pay and the client is unhappy. |
| | Cost: +1 heat (paid on any roll) | Whatever happens, heat goes up by 1. |
| | if it works: +20% pay | If it works, the pay goes up by 20%. |
| Call-ins (`core/incidents.js`) | Alert +1, heat +1. / Heat +2. What's left becomes a fight. / Everyone comes home. No pay. | Alert goes up by 1 and heat by 1. / Heat goes up by 2, and the rest of the job becomes a fight. / Everyone comes home, but there is no pay. |
| Gear (`ui/gear.js`) | Overwatch · hacking 3 actions | On overwatch: 3 actions a job, using hacking |
| Live job (`ui/watch.js`) | Saves 0 · Hurt 0 · Guards 3 up | Rescues 0 · Hurt 0 · Guards left 3, and a "What these mean" key that opens on tap: what Alert, Rescues and Hurt are |
| Report (`ui/messages.js`, `core/report.js`) | 0 of 3: nobody noticed them. / each slip that got noticed made the rest of the rolls harder | 0 of 3. Nobody noticed them. / Every mistake that drew attention made the rest of the job harder. |
| | Hands-off · Steady orders / Called in when it's risky · Steady orders decided the rest | Hands-off: the crew followed Steady orders. / They called you in only when it got risky. Steady orders decided the rest. |
| Side work (`ui/jobs.js`) | Piloting ↑ / +3 trust · Auntie Fung / Intel · helps Container 409 / 2d | Trains Piloting / Auntie Fung trusts us more (+3) / Intel for Container 409 / 2 days |
| Status words (`ui/dispatch.js`, `ui/jobs.js`, `ui/today.js`) | Wants 2 / Ends tmrw / 2 back / Lead walks | Needs 2 / Ends tomorrow / 2 crews return / Last day for a lead |
| | Wants 2; only 1 free today. | Needs 2 runners, but only 1 is free today. |
| Trait badges (`ui/crew.js`) | Born / Lately / For good | Natural / For now / Permanent |
| City table (`data/pyramid.js`) | To the line / To the settle | Short of going up / Until promotions |
| Fight UI lines (`data/fightText.js`, the owner's wording, changed at the owner's request) | Status tips with "round-end" and ";" ; "Soaks 3 HP from every hit; 1 HP minimum"; "No medic: nobody keeps the hurt on their feet."; "Heat +1"; "No pay. Heat +1, reputation −2."; the three risk levels | Whole sentences: "Takes 3 HP off every hit (a hit still deals at least 1 HP)", "No medic on the team, so nobody will keep the wounded on their feet.", "Heat goes up by 1.", "There is no pay, heat goes up by 1 and reputation drops by 2.", and the risk levels as "Each runner leaves the fight once they are down to half their HP… a death only ever follows a call you make." The round-by-round narration was already in sentences and is unchanged. |

## Third pass (same day): missing verbs, code words, bare numbers

The owner flagged the briefing's threat note ("Hotter than usual: what they'll meet is 3 points harder, the job's own calls one point") as unreadable. Three habits the guide didn't name yet: the second half of a sentence missing its verb, the code's names used in a sentence ("what they'll meet", "the job's own calls"), and a number with no scale the player can see. They are now rules in `WRITING_GUIDE.md`. A scan of every string in `src/ui`, `src/core` and `src/data` for those habits (clauses after a comma with no verb, internal words, `stat +N` inside sentences) found these:

| Where | Was | Now |
| --- | --- | --- |
| Briefing threat note (`ui/plan.js`) | Hotter than usual: what they'll meet is 3 points harder, the job's own calls one point. | Hotter than usual. Trouble the crew runs into on the way will be tougher, and the choices you make during the job will be a little harder to pull off. (Quieter: the same, easier.) |
| Squad rules behind (i) (`ui/plan.js`) | Each person short of 4: −1 on every roll. A second person within 3 of whoever rolls backs them up: +1. | The job wants 4. Every roll gets −1 for each person short of that. If someone else on the team is nearly as good at the stat being rolled (within 3 points of whoever rolls), they back them up and the roll gets +1. |
| Stringer's ghost fight (`core/runfight.js`) | No gun went off: Signal kept it a ghost fight (Ghost kills), one less heat. | No gun went off, because Signal kept it a ghost fight (Ghost kills). The job draws one less heat. |
| Going loud (`core/mission.js`) | The crew went loud to finish it. Heat +2. | The crew went loud to finish it. Heat went up by 2. |
| Rifle (`data/gear.js`) | Overwatch with Marksmanship: sees the open ground, not inside, and every shot is heat +1. Carried inside, a heavy gun on Marksmanship, −2 to hit at close range. | On overwatch it uses Marksmanship. It covers open ground but can't see inside, and every shot adds 1 heat. Carried inside, it is a heavy gun that uses Marksmanship, with −2 to hit at close range. |
| Drone rig and deck (`data/gear.js`) | Every action is neural load +10 (for the pilot). | Every action adds 10 neural load to the pilot / to whoever is in the chair. |

Left as they are: trait and earned-trait cards ("+1 nerve once someone else on the job has been hurt"). Each is one effect on a card, led by the number, and reads like a stat block. *(Superseded 2026-12-11, owner: "really hard to understand". Every trait card is now plain sentences with a "Things to consider" part; see the design log.)* Mission prose ("Wing mirror folded in, two centimetres to spare.") uses the same shape on purpose, as description, not as a rule to understand.

## Fourth pass (2026-12-10): the job screens

The owner asked for another pass over the job screens. Read from the screen text of a whole job (seed 21, the Mahjong Ledger): the board, the briefing, the setup and its picker, every line of the live job, the crises, the end card and the report, plus Side and Clients. Changed:

| Where | Was | Now |
| --- | --- | --- |
| Briefing, Joss's plan (`ui/plan.js`, `ui/jobscreen.js ordersLine`) | Call me in: when it's risky · steady on their own | They call you in when it's risky. The rest of the time they follow Steady orders. (Never: "They never call you in. Steady orders decide everything.") |
| Orders, folded summary (`ui/jobscreen.js`) | Send them · call me in: when it's risky · steady on their own | Send them · Call me in when it's risky · Steady orders |
| Orders, Send them (`ui/jobscreen.js`) | They go and do it over the day. Today shows what they did; they call when it's beyond their orders. | They do the job over the day, and Today shows you what happened. They call you only when something is beyond their orders. |
| What they'll meet, each row (`ui/board.js`) | Signal rolls stealth (9) and needs 7 or more on the die. | Signal's stealth is 9, so they need 7 or more on the die. |
| What they'll meet, crises row (`ui/plan.js`) | The hardest are on nerve. Signal rolls it (8) and needs 8 or more on the die. | The hardest of them test nerve. Signal's nerve is 8, so they need 8 or more on the die. |
| The route (`ui/plan.js`) | The route · 3 days: a stop a day, then the job. Each stop can make the job easier, or put them on alert. | The route takes 3 days: one stop a day, then the job. Each stop can make the job easier, or tip off the people you're after. |
| Crisis choices (`core/mission.js`) | Signal rolls nerve (8, alert +1 difficulty, seen coming −1 difficulty) | Signal rolls nerve (8, alert −1, seen coming +1): every item in the brackets now moves the roll the same way as Hothead −2 or "backs up +1" |
| | If it fails, Signal takes a light injury, though Signal's good judgement may make it lighter. | If it fails, Signal takes a light injury, though their good judgement may spare them. (A serious one: "may make it light".) |
| End card and result card (`ui/jobscreen.js`) | Madam Rao: trust +5 / Heat +0 | Madam Rao thinks more of you (trust +5). / No heat (as the report says it) |
| Report (`core/mission.js`) | Heat +0. / Heat +2. | No heat from this job. / Heat went up by 2. |
| The face-off on the live job (`ui/duel.js`) | 9 + d20 = ? · NEED 16 | Needs 7+ on the die, with "hacking 9 + 19 = 28 against 16" in small print under it |
| The dice behind a feed line or report line, on tap (`ui/messages.js`, `ui/jobscreen.js`) | Die 19 + tech 9 = 28 · needed 16 | Rolled 19, and needed 7 or more on the die. (Die 19 + hacking 9 = 28, against 16.) |

Left as they are: the approach chips (+1 STEALTH, +1 DAY, BRIBES ¥100) are chips, and the guide allows a bare number on a chip. The live roll read "9 + d20 = ? NEED 16" while the plan said "needs 7 or more on the die". Both were right, because the live sum includes the stat. The owner picked the die's number for both, so this is changed too (next table). Side work and Clients read well after the second pass. "neutral 50/100" on Clients is a label and a gauge.

## Fifth pass (2026-12-10): the crew screens

The owner asked for a pass over the crew screens. Read from the screen text of a fresh game (seed 21): the founder pick, Roster › Crew, a runner's page and its stats, Leads and the Wall. The parts a fresh game doesn't show (a lead's page, the Path box, the stat strip's note in a season's first week) were read from `ui/crew.js`. Changed:

| Where | Was | Now |
| --- | --- | --- |
| A runner's page, the oath (`ui/crew.js`) | Hold the ceremony · ¥250 | Swear in · ¥250, with "Sworn in, they are part of the tong for good, and other tongs rarely try to lure them away." under it |
| | Could be sworn. Needs ¥N in cash. | Drizzle could be sworn into the tong. Needs ¥N in cash. |
| Development (`ui/crew.js`) | Green and red numbers are this season's change; "career" is since joining. | Green and red numbers show how much each stat changed this season. "Career" is the change since they joined. |
| | Past 40: slipping a little every season. | Past 40, so their stats slip a little every season. |
| The stat strip's note, in a season's first week | A new season has just begun: until they change this season, the strip shows last season's, in grey. | A new season has just begun. Until their stats change this season, the strip shows last season's changes in grey. |
| Path, behind (i) | Their path is the one their record is furthest along. [path]: [measure]: N (Renowned N, Legend N) … Renowned also needs N active weeks, … and standing N (how the street rates them now: good work at their level raises it, the bench wears it down). | A runner's path is the one their record has gone furthest along, so Drizzle's is [path]. [Measure]: N so far. Renowned needs N, Legend N. To be Renowned they also need … a standing of N. Standing is how the street rates them now: good work at their level raises it, and time on the bench wears it down. |
| Roster row | Hurt, can go | Hurt but can go |
| The Wall, empty | Nobody on the wall. | Nobody has died. Anyone the crew loses gets their name here. |
| A lead's page | rookie medic · 24 · lead goes cold: 3 days left | rookie medic · 24 · the lead goes cold in 3 days |
| Haggling (`core/recruits.js`, `core/renewals.js`) | Lantern talked them down to 400 a week. | Lantern talked them down to ¥400 a week. |

Left as they are:
- **The three-letter stat names** on the roster and in a runner's stat grid (SHO, HAK, STL). They are labels on a grid. Detail spells each one out, and a tapped box explains it.
- **"Natural"** under a born trait. A tap opens it, and it says "Born with it".
- **The oath's notice in the inbox** ("Drop ¥N to execute the covenant at the shrine…"). It reads oddly, but it is lore text (`data/oath.js`, marked to be rewritten through the `add-lore` skill), so it should go through that skill with the owner.

## Sixth pass (2026-12-10): the Tong screens

The owner asked for a pass over the Tong screens. Read from the screen text of a fresh game (seed 21): Tong › Halls, the Armoury, a hall's page, City › Tongs with the division table, a rival tong's page and the Anchor's Book. The Elders' Table and a free name's page were read from `ui/backoffice.js` and `ui/tongs.js`. Changed:

| Where | Was | Now |
| --- | --- | --- |
| The division table's foot (`data/pyramid.js`) | You are 1st, on the line. 26 wks to the settle. Standing: jobs by threat, halls and the Book. Work pays and asks run at the foot's rates; each division up adds 8% to pay and 20% to asks. | You are 1st, in a promotion place. Promotions are in 26 weeks. Standing comes from the jobs you finish (higher-threat jobs count for more), your halls and your names on the Anchor's Book. This is the bottom division, so jobs pay the least and runners ask for the lowest wages. Each division up, jobs pay 8% more and runners ask for 20% more. |
| | N behind the line | N points short of a promotion place |
| | Work here pays 8% over the foot; asks run 20% higher. | Jobs here pay 8% more than in the bottom division, and runners ask for 20% more in wages. |
| | The Street work at threat 2; their best names are graded on the Book. | The Street take threat 2 work, and the Anchor's Book grades their best names. |
| The standing tiles | Short of going up | Points short of going up |
| Tong › Halls, Open a hall (`ui/hallscreens.js`) | A hall in another district: people of ours living there, more rent, more to look after. | A hall in another district gives us beds and people there. It also means more rent and more to look after. |
| | Down ¥12,000 | Upfront ¥12,000 |
| | ▲ Needs reputation 25 (`core/halls.js`) | ▲ Needs 25 reputation |
| A hall's row and page, the build line (`ui/hallscreens.js`, `ui/hallbuild.js`) | Island side · floor 0/38 | Island side · 0 of 38 floor space used |
| A rival tong's page (`ui/tongs.js`) | Doing: Stretched | Money: Stretched (the four states are Flush, Steady, Stretched, Selling) |
| A free name's deal | A bit more than their worth, to be convinced. | They would want a bit more than they are worth to be convinced. |
| A name's stats, unseen | Stats: a scouting trip shows them. | No stats seen yet. A scouting trip would show them. |
| Elders' Table (`ui/backoffice.js`) | Reads a ceiling a step closer. / Reads a ceiling right. | Reads more closely how good a runner can become. / Reads exactly how good a runner can become. |
| | Bribes, the fixer and buyouts 10% cheaper; one more job a week. | Bribes, the fixer and buyouts cost 10% less, and one more job comes up each week. |
| | Signal is out for one last job; the seat waits for them. | Signal is out on one last job. The seat is kept for them. |

Left as they are: the build plan's headers ("floor 3/38" beside "Build rooms here"), which sit over the plan they count. The Anchor's Book note, which reads well. The street words in tong names and the division names, which are canon.

## Left as they are

- **Status rows of facts** ("2 runners · Rookie work", "Escort · Mok Wai-lun · Old Town"): the guide allows "·" between facts in a row.
- **Sidearm and bow stat lines** in gear ("Aim +2 · damage 2 · …"): a stat block, read like a weapon card.
- **"Unsure" and the other Judgement words** on the runner page: they sit under the Judgement label, and the stat's own page says what they mean.
- **The round narration in fights**: already full sentences.

How to repeat the read: copy `scripts/screenshots.mjs`, make `shot()` write `document.body.innerText` to a file instead of a PNG, run it, and read the text files in order.
