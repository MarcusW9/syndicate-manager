# Proposal: teaching the game (Joss's tips and a guided first job)

Proposed 2026-12-16. **Decided 2026-12-16 (owner accepted the five recommendations below); not built.** The owner's ask: "When new concepts are introduced in the game they should be highlighted and there should be a bit of an explanation, at least at the start of the game or optionally if the user opts into some sort of tutorial."

## What exists today

- Short intros on some screens (`ui/tongs.js`, `ui/gear.js`, `ui/hallinside.js`, `ui/sideview.js`, `ui/jobscreen.js`, `hallscreens.js EXPLAINER`). They show every time and point at nothing.
- Joss's welcome message (`core/state.js`, id `welcome`) with an "Open the job board" button (decision log 2026-10-25).
- **Nothing tells a player what is new, where it is or why it matters, the first time they meet it.** The game now has 18 stats, traits, heat per district, halls and rooms, raids, the other tongs, three fight risk levels, call-ins and the Elders' Table, all reachable early.

On a paid phone app the first 30 minutes decide refunds and reviews, so this belongs before the store release (`PLAN-IOS.md`).

## The proposal

### 1. A choice at new game

Under the tong's name, headed "Tips from Joss": **"Teach me as I play"** (Joss walks you through your first job, then explains each new thing the first time you meet it) or **"I know the game"** (no walkthrough and no tips). Renamed from "Show me the ropes" by the `writer-reviewer` agent, 2026-12-16: an idiom repeated three times became a name to decode. The Save screen has the same switch, plus **"Show all tips again"**.

### 2. A guided first job (skippable)

Five or six steps, Joss speaking, each pointing at one thing on screen: the welcome → the job board (what pay, risk and days mean) → the plan (who goes, the approach, the risk level, Joss's read) → Go → the report (pay, heat, injuries) → the week's end (rent and wages). "Skip the walkthrough" on every step. No step blocks play: tapping elsewhere ends the walkthrough rather than trapping the player.

**The six steps' text** (2026-12-18, in the house voice for teaching text, `WRITING_GUIDE.md`: steps 2 and 4 are the owner's own lines, the rest by the `writer-reviewer` agent; facts checked against the code; mocked in `docs/mockups/2026-12-16-tutorial/`). Card header "Joss // First job" with "n / 6"; buttons Next ›, Skip the walkthrough.

| Step | Points at | Title | Text |
| --- | --- | --- | --- |
| 1 | The Jobs tab | Welcome | Hi, I'm Joss, and I'll help you run your crew, starting with your first job. Tap Jobs at the bottom to see what work is on offer. |
| 2 | The first job card | The job board | This is where you pick jobs. Each card shows my crew suggestion and my risk read. Hit Next to see my plan for this one. *(The owner's.)* |
| 3 | The plan's read | My risk read | This gauge shows how risky I think the hardest part of the job is with this crew, and the line under it tells you why. Change Who goes or the Approach, and the read updates to match. |
| 4 | Send them and Watch live | Starting the job | Send them out and let your crew handle things while the days roll by. They'll ping you if trouble pops up, or tap Watch live to follow along as it happens! *(The owner's. Only right if the first job's plan shows Send them and Watch live; `plan.js` can show "Go live" or "Watch each stop".)* |
| 5 | The job's report | The job report | When your crew is back, this report shows what you earned, who got hurt and how much heat you picked up. Heat is how much attention your crew has drawn in the district where the job was, and it cools every Sunday. |
| 6 | The week's summary | The week's summary | Every Sunday you pay rent and your crew's wages, and this message sums up your week. That wraps up the walkthrough, so from here I'll explain each new thing the first time you meet it. |

**Copy judge, 2026-12-18:** S1, S2, S3, S6, the bill tip and "Teach me as I play" score Ship. Two Fix notes were applied: step 5 said "that district" with no district on screen and called heat police attention, while the code treats it as attention drawn; "I know the game" pointed to a Save tab that doesn't exist (Save is ☰ in the top bar). Step 4 (the owner's line) scored Fix and is kept as written for the owner to decide. The judge's notes: "They'll ping you … or tap Watch live" switches from the crew to you mid-sentence, and days only pass when you tap Continue, which "while the days roll by" doesn't say.

**The weekly bill** as a first-time tip (header "Joss // Tip", buttons Got it, Turn tips off): "This is what you'll pay on Sunday for rent and your crew's wages. If you can't cover it, your cash goes below zero and your crew's morale drops every Sunday until your cash is back above zero." (`settleWeek` in `core/time.js`.) It overlaps step 6, so a player on the walkthrough doesn't get it.

The new-game choice, headed "Tips from Joss": **Teach me as I play** ("Joss walks you through your first job, then pops up to explain each new thing the first time you see it.") or **I know the game** ("Jump straight in with no walkthrough and no tips, and switch tips on any time from ☰ Save in the top bar."). **The tips switch goes on the Save screen** (the game has no screen called Settings). On the slim strip (look C) the links shorten to "Skip all" and "Tips off".

### 3. Tips the first time something happens

After the first job, one Joss card the first time each concept appears, pointing at it:

- **The card:** header "Joss // Tip", a title, at most about 30 words in Joss's voice (written and reviewed by the `writer-reviewer` agent), "Got it", and a small "Turn tips off".
- **The pointer:** a glow ring on the thing it's about, scrolled into view. On a phone the card is a bottom sheet so it never covers the thing it points at.
- **Phone rules:** tap only, never hover; buttons at least 44px; safe areas respected; works in landscape.
- **Pacing:** at most one tip per screen visit, never during a fight's live moments or a call-in's choice (it waits for the next quiet screen), queued in order.

The first list, in roughly the order a new player meets them (to be confirmed against a real first hour, see 6):

| Tip | When it shows |
| --- | --- |
| Money and the week | First time the week's bill is shown |
| Risk levels (cautious, steady, committed) | First plan screen; this one is a design promise, so the tip must say that only committed can cost a life without a call-in |
| Joss's read | First plan with a read |
| Call-ins | First call-in |
| Injuries and wounds | First runner hurt |
| Heat | First heat gained in a district |
| Pay rises (renewals) | First renewal |
| Recruits and scouting | First lead on the board |
| Stats and growth | First stat gain after a job |
| Traits | First trait earned |
| Gear and the armoury | First item dropped |
| Hands-off runs and side tasks | First time either is offered |
| Halls and rooms | First hall screen visit |
| Raids | First raid warning |
| The other tongs | First rival contact |
| Rival offers and loyalty | First offer for one of our runners |
| The Elders' Table | First runner able to take a seat |
| The division (city pyramid) | First division change |

### 4. "Ask Joss": every tip again

A list of every tip the player has seen, readable any time (from Settings, or a "?" on screens that have tips). Tips not met yet stay hidden, so it doesn't spoil the game.

### 5. Gradual unlocks (the owner's call, separate from the rest)

Optionally, some screens open later (for example the hall and tong screens after the first two weeks) so the first hour has fewer tabs. This changes the design, not just the help, so it is its own decision. Tips work without it.

### 6. How it's built (fits the architecture)

- `src/data/tips.js`: the tips as data (id, title, text, the screen, the `data-tip` anchor name). No logic.
- `src/core/tips.js`: `dueTips(state, seen)` returns the tips whose moment has come, from state only. No DOM, so it can be tested.
- `src/ui/tips.js`: the card, the glow ring and the queue. Screens mark their anchors with `data-tip="heat"` and so on.
- **Seen tips are a device preference, not part of a save:** `getPref`/`setPref` in `save.js` (`syndicate-pref-tip-<id>`, `syndicate-pref-tips`). A second run doesn't repeat them, and there is **no save change and no migration**. Trade-off: a new phone shows them again (acceptable; "Turn tips off" is one tap).
- **Tests:** every tip has text within the phone's length limit; every tip's anchor exists on its screen (a Playwright check, like the smoke test); `dueTips` fires each tip once.

### 7. Keeping it current: a skill, a rule and a reviewer

A free-standing "tutorial agent" would drift and overlap the `writer-reviewer` agent, which already writes screen introductions and help sheets. Instead:

- **An `/add-tip` skill:** the steps for a new concept (data entry, anchor, moment in `core/tips.js`, wording via `writer-reviewer`, the tests).
- **A rule in `CLAUDE.md`:** a new screen or concept does not ship without a tip, checked by a test the way `core/jobcheck.js` checks jobs.
- **A `new-player-reviewer` agent:** a script plays the first hour at phone width and takes a screenshot per step; the agent reads them as someone who has never seen the game and lists every word, number or screen that wasn't explained. Run it before each release.

## Order of work

1. The system and the guided first job (2, 3 for the first-week tips, 6).
2. The rest of the tips and "Ask Joss" (3, 4).
3. `/add-tip`, the CLAUDE.md rule and the `new-player-reviewer` agent (7).
4. Gradual unlocks, only if the owner wants them (5).

## Decisions for the owner

| # | Decision | Recommendation | Status |
| --- | --- | --- | --- |
| 1 | Default for a new game | "Teach me as I play" on | **decided** (owner, 2026-12-16) |
| 2 | Guided first job, or only first-time tips | Both: a short walkthrough, then tips | **decided** |
| 3 | Seen tips per device or per save | Per device (no save change) | **decided** |
| 4 | Gradual unlocks | Decide after the playtest | **decided: deferred to the playtest** |
| 5 | Is the tip list above right | Confirm after the first `new-player-reviewer` run | **decided: confirm then** |
