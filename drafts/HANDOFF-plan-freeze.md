# Handoff: the plan screen freezes while Joss reads (found 2026-12-09)

**Built the same day** (owner: "unacceptable for a 1 second delay on starting missions"; the waiting text "Joss is calculating…"; Go locked while he reads, "can u not go without"; build it now). Options B, A and D below, plus two found while measuring: the worker finishes the plan's own reads of Joss's picks and sends back the fight odds it played (the page was replaying them, 0.1-0.2 s a plan), and "what to try" (`planTries`, 0.3 s on a desktop for a loud plan) runs in the worker too. At a 4x CPU slowdown with 15 runners: a job tapped before its read was in froze 1.3-1.9 s, now the plan draws in about 65 ms and Go unlocks about 1 s later; with the board warm, opening 0.6-0.7 s to 0.33 s, switching to Loud 0.8-1.3 s to 0.15-0.2 s, "Joss's picks" up to 1.2 s to under 0.16 s. Decision log row and changelog of 2026-12-09; CODEMAP's lines for `ui/boardwork.js` and `ui/plan.js`; `tests/boardwork.test.js`. What follows is the plan as it was discussed.

For the next session (any agent). Read `CLAUDE.md` first and follow it exactly (commit author, no attribution lines, the design log, changelog, CODEMAP, screenshots, `npm run test:fast` before a push and the full `npm test` here, since this touches the planning read). **This is a discussion and a plan, not an approved design: talk the options through with the owner before building.**

## The problem

Opening a job's plan, switching its approach or opening a squad slot can freeze the page for a noticeable time: the planning read (Joss's picks) runs on the main thread. Measured on a desktop CPU in Node (the cloud container, 2026-12-09); a phone is slower, often 2-4x:

| Read (core/squad.js) | What it is | Time per call |
| --- | --- | --- |
| `leanPicks(state, job, approach)` | Joss's squad for one approach | **0.1 to 1.1 s** (warehouse the slowest) |
| `jobRead(state, job)` | `leanPicks` per approach until one reads low: the board card's read | 0.07 to 0.64 s warm; up to 1.9 s cold |
| `planRead` | the risk bar for the plan as it stands | 3 to 66 ms |
| `planRead` x4 | the briefing's "With this crew" line, one per approach | 24 to 74 ms |
| `planTries` | the "what to try" suggestions | 6 to 122 ms |

So `leanPicks` is the whole problem; everything else the screen reads is cheap enough. It was found by the random-tap check (`scripts/monkey.mjs`), which reported a tap stuck for over 20 s on a job card while 8 test browsers shared 4 cores, and then measured directly. Reproduce the numbers with a small script that builds a game (`core/state.js createNewGame`), adds crew (`core/recruits.js generateRecruit`, `recruitToOperative`) and times each read for every job on the board.

## Where the screen calls it on the main thread

The board already reads off the main thread: `ui/boardwork.js` (`canWork`, `ask`) runs `jobRead` and `leanPicks` in `ui/boardWorker.js`, `ui/jobs.js readOffThread` fills each board card when its read lands, and `ui/plan.js warmLean` asks the worker for the other approaches after a plan draws. But four paths still read synchronously when the answer isn't cached yet:

1. **Opening a job** (`ui/actions.js`, case `'open-job'`): `boardRead(job)` (`ui/jobs.js`) runs the full `jobRead` on the page if the board's worker hasn't answered for that job yet: a card tapped before its read filled in, or a job opened from Today's alerts, where the board never drew. The plan starts from that read (crew, approach, overwatch, van, leaders), so the card's risk and the plan's agree.
2. **The plan's "what to try" line** (`ui/plan.js renderPlan`, after `planTries`): when no single change lowers the risk, it calls `leanPicks` for the current approach to offer "Joss's picks".
3. **A squad slot's picker** (`ui/plan.js jossFor`, from the `renderPicker` call): `leanPicks` for the current approach, to mark Joss's pick in the list.
4. **The "Joss's picks" button** (`ui/actions.js`, case `'joss'`): `leanPicks` for the current approach.

`ui/plan.js leanPicks` memoises per state, job and approach, and takes the board's answer for the approach the board chose (`knownPicks`). So the freeze lands on: the first plan of a job whose card hadn't filled; and switching approach (paths 2-4) before `warmLean`'s worker answers come back, or on a webview with no module workers (`canWork()` false), where everything reads on the page.

## Ways to fix it (for the discussion)

**A. The plan waits for the worker instead of reading on the page (recommended).** The same pattern the board uses for its cards:
- `open-job`: open the plan at once. If the read is known, start from it as now. If not, ask the worker with priority and show the plan's frame with a "Joss is reading the job…" state in the squad and risk areas; when the read lands, apply it, unless the player has already changed the plan (compare against an untouched flag, as `V.jossSig` does today).
- Paths 2-4: use the picks if they are known; otherwise ask the worker and draw a placeholder ("Joss is thinking…" on the try line, no marked pick in the picker yet, the button showing it is reading), redrawing when the answer lands. A small `pendingLean` map keyed like `leanKey` avoids duplicate asks.
- With no worker (`canWork()` false), keep today's synchronous read: same behaviour as now, only where it can't be helped.
- Cost: plan state can now change under the player when an answer lands. Rules to settle: an answer never overwrites a plan the player has edited; a stale answer (an older state) is dropped (`ask` already rejects with `{ stale }`).

**B. Ask sooner and in the right order.** Whatever else is chosen, cheap and safe:
- When the board draws, after the cards' reads, have the worker warm `leanPicks` for every approach of the first few jobs (the cards on screen), so most plans open with everything known.
- When a plan opens, put its job's read and its other approaches at the front of the worker's queue (today `ask` just posts; a priority flag or a "clear the queue for this job" message would do).

**C. Make `leanPicks` itself cheaper.** The search is already pruned (an exact pruned search, a shortlist of 8, lazy `rankIn`; design log 2026-11-14, "the board's reads made fast"). Before touching it, profile one warehouse `leanPicks` call (`node --cpu-prof`) to see whether the fight odds (`core/fight.js fightOdds` through `planParts`) dominate, and whether reads repeat across approaches that could share work. Any change must keep `tests/squadsearch.test.js` (the pruned search against the full one) and `tests/keptreads.test.js` green: the read must stay exactly the same. The riskiest option, and it doesn't remove the freeze, only shortens it.

**D. Show that it's working.** If any synchronous read remains (no worker), at least paint a "Joss is reading…" state before starting it (draw, then read on the next frame), so a tap visibly lands instead of the page seeming dead.

Suggested order: B first (small, no new states, removes most cases), then A for what's left, D as the fallback where there is no worker, and C only if profiling shows an obvious win.

## Checks for whoever builds it

- Time it: the script above before and after; and in the browser, a job opened from Today's alert at 390 and 844x390 with a 4x CPU slowdown (`Emulation.setCPUThrottlingRate`), measuring from the tap to the plan drawn.
- `npm run monkey` (no stuck taps), and the full `npm test` (the planning read is shared with the board and the hands-off runs).
- The card's risk and the plan's still agree once the read lands (`ui/actions.js` comment on `open-job`).
- Screenshots of the waiting state (`npm run screenshots -- <slug>`), a DESIGN.md row (the waiting state is a design decision: what the player sees while Joss reads), a changelog entry, and CODEMAP's lines for `ui/plan.js`, `ui/jobs.js` and `ui/boardwork.js`.

## Questions for the owner

1. Is a brief "Joss is reading the job…" state on the plan acceptable, or should the plan only open once the read is ready (a short wait on the board card instead)?
2. If the player edits the squad before Joss's read lands, keep their edits and offer Joss's picks as a suggestion (the "what to try" line), or replace them?
3. Is a phone with no module workers worth designing for, or is today's synchronous fallback enough there?
