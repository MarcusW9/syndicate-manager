# Project rules

Text-first crew management game (Football Manager style, endless). Plain JavaScript + Vite. Hosted on GitHub Pages; will be wrapped for iOS later.

## Architecture (do not break)
- `CODEMAP.md` says where things live and how a run flows: find a file's line there before reading it, and keep the map current when you move things.
- `src/core/` = game logic only. No DOM, no `localStorage`, no `window`. Functions take state and return new state.
- `src/ui/` = the only code that touches the DOM.
- `src/save/save.js` = the only code that touches storage. iOS swaps its three storage functions.
- `src/data/` = content as data (operatives, traits, missions). No game logic here.
- `src/config/names.js` = all placeholder names (title, city, districts). Rename there only.

## Where to read for a task
Read the smallest thing that answers the question: grep for a file name or topic before opening a whole doc.

| Working on | Read first |
| --- | --- |
| A file in `src/core/` or `src/ui/` | Its line in `CODEMAP.md` (`grep -n "<name>.js" CODEMAP.md`; one file per line) |
| A run's flow, `finish()`, pay/heat/reputation | `CODEMAP.md` "The run, in order"; `docs/ARCHITECTURE.md` section 5 "The finish function"; then `core/mission.js` |
| State shape (root, a runner, a job in progress) | `docs/ARCHITECTURE.md` sections 2, 3 and 5 |
| The day tick, the week, money and heat | `docs/ARCHITECTURE.md` section 4 |
| Changing the save shape | `docs/ARCHITECTURE.md` section 8, the newest blocks of `migrate` in `src/save/save.js`, `SAVE_VERSION` in `core/state.js` |
| Tests, sims, helpers | `CODEMAP.md` "Tests and scripts"; `docs/ARCHITECTURE.md` section 10 |
| Fights (both engines) | `docs/BATTLES.md` |
| A fight's waves (a job's fight recipe) | `docs/fight-recipe-template.md`, then `FIGHT_RECIPES` in `src/data/fights.js` |
| A job, crisis or beat (content) | `src/data/missions/<job>.js`, then `core/validate.js` and `core/jobcheck.js` for the rules it must meet (`node scripts/check-job.mjs <file>`) |
| Planning read, risk numbers | `core/squad.js`, `core/risk.js` |
| The other tongs (rivals, free names, scouting, buyouts, rival offers) | `docs/RIVAL-TONGS.md` |
| Traits, growth, specialisations | `data/earnedTraits.js`, `core/earned.js`, `core/development.js` |
| Side tasks, hands-off runs | `core/sidetasks.js`, `core/autorun.js` |
| What is on which tab | `docs/SCREENS.md` "Tabs" and "Inside each screen" |
| A new kind of weapon (item, looks, weapon-only abilities, an archetype) | `.claude/skills/add-weapon/SKILL.md` (`/add-weapon`: the folding bow's process, stage by stage) |
| Reviewing a skill, weapon or status | Its text (correct, makes sense, not verbose): run the `skill-text-reviewer` agent (`.claude/agents/`, which follows `.github/agents/skill-text-reviewer.agent.md`). Its design or balance: run the `skill-design-reviewer` agent (`.claude/agents/`, which follows `.github/agents/skill-design-reviewer.agent.md`); never improvise a reviewer. Designing one: `.github/agents/combat-skill-designer.agent.md` |
| How an ability or status should look in a fight (mockups, comparing looks) | `docs/mockups/ABILITY-MOCKUPS.md` (the Ability Lab; `/mockup-ability`) |
| Any screen or style | `docs/UI-SKIN.md` (the token table, then the bullet for that screen), the newest `docs/screenshots/` set, `CODEMAP.md` "UI files" for the function that draws it |
| Checking copy before it ships (scores, not rewrites) | The `copy-judge` agent (`.claude/agents/copy-judge.md`), which scores texts 0/1/2 on `docs/copy-judge/RUBRIC.md`; new or changed copy goes writer, then judge, at most two rounds, then the owner (`WRITING_GUIDE.md` "Written, then judged, then shipped"); its calibration against the owner in `docs/audits/2026-12-18-copy-judge/` (`node scripts/kappa.mjs`) |
| Writing in-game text, lore, names | `WRITING_GUIDE.md` (its method, "How a line gets written"; the `writer-reviewer` agent in `.claude/agents/` writes and reviews copy that way, both explaining text and in-world text such as job briefs; its evals: `docs/writer-reviewer-evals.md`), `src/config/names.js`, and from `WORLD.md` only the context block at its end plus the one `##` section the text is about (the whole file only when changing canon); any change to canon goes through the `add-lore` skill (`.claude/skills/add-lore/`), which reads all of it |
| How other games do it (stats vs traits, roguelite builds) | `docs/research/` (its README lists the topics) |
| Why something was decided | Grep the topic in `docs/design/` (the decision log; index in `DESIGN.md`) |
| What's next / what shipped | `HANDOFF.md` / grep `docs/changelog/` (never read a whole month) |

## iOS-ready rules
- No information that only appears on hover. Tap/click to reveal.
- Design at phone width first (360-430px), then widen. Landscape on a phone is expected to matter (design log, 2026-11-19): check a new screen at 844x390 too (`node scripts/audit-landscape.mjs` visits every main screen and ranks them; `docs/audits/2026-11-19-landscape-phone/`).
- Tap targets at least 44px tall.
- Respect safe areas (`env(safe-area-inset-*)`).
- Randomness goes through `core/rng.js` (seeded), never `Math.random()` in core.

## Design rules
- Every crisis has an `abort` or `extract` choice. Death only follows a risk the player accepted and was shown: pushing on at death's door, a withdrawal ordered by hand, (in the new fights, `core/fight.js`) the **committed** risk level, which fights on with someone down and says so where it is picked, or sending a **patched-up** runner (2026-12-25: the last ten days of a serious wound; Send asks first and shows the odds). Cautious and steady crews never lose anyone **who was fit when they were sent** without a call-in.
- Operatives are always 18+.
- Bump `SAVE_VERSION` in `core/state.js` and add a migration in `save.js` whenever the state shape changes.

## Every new line is checked (owner, 2026-12-31: "I shouldn't need to prompt")
Any new or changed text a player reads goes through both line reviewers before it is pushed or shown to the owner as done, without being asked, however small the change: the `writer-reviewer` agent writes or edits it, then a fresh `copy-judge` run scores it (at most two rounds, then the owner; `WRITING_GUIDE.md` "Written, then judged, then shipped"). Never shorten or patch a line yourself and send only that to the judge.
- `src/data/`: `node scripts/copy-check.mjs --sheet <file>` lists the lines nobody has judged, `--record <sheet> <scores>` keeps the ones that Ship. `tests/copycheck.test.js` fails while any is left. A line the owner wrote or approved: `--owner "<why>"`; never use it for anything else.
- `src/ui/` and `src/core/`: the same two agents, but no test catches it, so list the changed lines yourself from the diff, and a message the code builds from pieces goes to them put together, in every version a player can get.
- Lines read one after another (a log, a list, a screen) go to the judge together, in the order they are read: it also scores the set for one sentence shape coming back (the rubric's "The set", 2027-01-02).

## Before any UI work or mockup
- Read `docs/UI-SKIN.md` and look at the newest set in `docs/screenshots/` (its README lists them, newest first). That is the current look: sharp panels with a cut corner, Rajdhani for structure, no rounded cards.
- In `src/ui/styles.css` the first `:root` block is the old plain look; the street-terminal skin further down (search "Skin: street-terminal") overrides its colours and shapes. Read both before borrowing a token.
- Main jobs are planned on the squad board (`src/ui/board.js`: approach, inside team, outside, Joss's picks, the coverage read). The checkbox picker in `renderSidePlan` is only for side work; don't model new screens on it.

## Keep the design log current
`DESIGN.md` holds the narrative, tone, cast and a dated decision log (decision, why, rejected alternatives). The world's lore and the context block for worldbuilding prompts live in `WORLD.md`; the visual style, art rules and art prompts live in `ART.md` (the UI skin in `docs/UI-SKIN.md`); canon changes there still get a DESIGN.md log row. Whenever a design or technical decision is made or changed in a session, add a row to the top of the log in the same change. Never rewrite past entries; supersede them with a new row. The log is split by date into `docs/design/`; new rows go at the top of the newest file there (listed under `## Decision log` in `DESIGN.md`), not in the cast table.

## Tests
Run `npm run test:fast` (about 2 minutes) before every push; also run the full `npm test` (about 9 minutes; in the background) when a change touches risk, fights, death, growth, heat or the save shape, since the fast set skips the long sims that guard those. CI runs the full suite on every pull request and must pass before it can merge (required checks; `main` takes changes only through a pull request), and the deploy runs the fast set on the merged `main`. The tests encode the design promises in DESIGN.md (no death on cautious or steady without "push on" or a runner sent patched up, and every death follows push on, a hand-ordered withdrawal, committed risk or being sent patched up; exits always save everyone; saves upgrade). Never loosen a test to make a change pass; if a rule changes on purpose, update the test and log the change in DESIGN.md.

## Keep the changelog current
Every change that ships gets an entry at the top of the newest file in `docs/changelog/` (date, what changed, in plain words; `CHANGELOG.md` is only the index). DESIGN.md says why; the changelog says what.

## Keep the screenshot log current
`docs/screenshots/` is the visual history of the game (index and how-to in its `README.md`). After any change that alters how the game looks, run `npm run screenshots -- <slug>` and add a row to the top of the README's Versions table in the same change. Screenshots the owner shares in a session go into their own `<date>-owner-captures` folder with a row of their own. Never delete or overwrite an old set; that's the history.

## Commits
Author and committer: `marcusw <160358373+MarcusW9@users.noreply.github.com>` (set both, e.g. `git -c user.name=marcusw -c user.email=160358373+MarcusW9@users.noreply.github.com commit`). Never use the personal Gmail address; the repo is public. No `Co-Authored-By`, `Claude-Session` or "Generated with" lines in commit messages or PRs: the owner wants every commit under their name only. Big features get their own commit with a clear message.

## Design doc
Core loop: https://claude.ai/artifact/W38zoiZvsjL9vt78jKXgxN
