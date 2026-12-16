# Proposal: teaching the game (Joss's tips and a guided first job)

Proposed 2026-12-16. **Decided 2026-12-16 (owner accepted the five recommendations below); not built.** The owner's ask: "When new concepts are introduced in the game they should be highlighted and there should be a bit of an explanation, at least at the start of the game or optionally if the user opts into some sort of tutorial."

## What exists today

- Short intros on some screens (`ui/tongs.js`, `ui/gear.js`, `ui/hallinside.js`, `ui/sideview.js`, `ui/jobscreen.js`, `hallscreens.js EXPLAINER`). They show every time and point at nothing.
- Joss's welcome message (`core/state.js`, id `welcome`) with an "Open the job board" button (decision log 2026-10-25).
- **Nothing tells a player what is new, where it is or why it matters, the first time they meet it.** The game now has 18 stats, traits, heat per district, halls and rooms, raids, the other tongs, three fight risk levels, call-ins and the Elders' Table, all reachable early.

On a paid phone app the first 30 minutes decide refunds and reviews, so this belongs before the store release (`PLAN-IOS.md`).

## The proposal

### 1. A choice at new game

After the difficulty and the starting crew: **"Show me the ropes"** (Joss teaches as you go) or **"I know the game"** (no tips). Settings has the same switch, plus **"Show all tips again"**.

### 2. A guided first job (skippable)

Five or six steps, Joss speaking, each pointing at one thing on screen: the welcome → the job board (what pay, risk and days mean) → the plan (who goes, the approach, the risk level, Joss's read) → Go → the report (pay, heat, injuries) → the week's end (rent and wages). "Skip the walkthrough" on every step. No step blocks play: tapping elsewhere ends the walkthrough rather than trapping the player.

### 3. Tips the first time something happens

After the first job, one Joss card the first time each concept appears, pointing at it:

- **The card:** a title, 2-3 sentences in Joss's voice (written and reviewed by the `writer-reviewer` agent), "Got it", and a small "Turn tips off".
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
| 1 | Default for a new game | "Show me the ropes" on | **decided** (owner, 2026-12-16) |
| 2 | Guided first job, or only first-time tips | Both: a short walkthrough, then tips | **decided** |
| 3 | Seen tips per device or per save | Per device (no save change) | **decided** |
| 4 | Gradual unlocks | Decide after the playtest | **decided: deferred to the playtest** |
| 5 | Is the tip list above right | Confirm after the first `new-player-reviewer` run | **decided: confirm then** |
