# Syndicate Manager (working title)

A text-first, endless crew management game. You are a fixer in Lantern Bay (placeholder name), starting with three founders you pick from six and building a tong around them. Football Manager meets a heist crew: the story comes from the people you keep alive.

Play it: https://marcusw9.github.io/syndicate-manager/

## Run it
```
npm install
npm run dev
```
Open the printed address. To test phone layout, use your browser's device toolbar or open it on your phone on the same network (`npm run dev -- --host`).

## Test
```
npm run test:fast   # about 2 minutes: while working, and before every push
npm test            # the full suite, about 9 minutes on 4 cores
```
Rule tests: nobody dies unless the player took a risk they were shown, aborts save everyone who was fit when they were sent, content is valid, saves upgrade, the economy stays in a sane band. The full suite runs on every pull request and must pass before it can merge; the deploy runs the fast set again on `main`.

## Build
```
npm run build
```
Output goes to `dist/`. Pushing to `main` deploys to GitHub Pages automatically (see `.github/workflows/deploy.yml`).

## Status
Playable and endless. What shipped is listed, newest first, in `docs/changelog/` (indexed by `CHANGELOG.md`); what's next is in `HANDOFF.md`. What's in the game now (2026-12-25, save v150):

**Jobs**
- 116 jobs at five threat levels, from 14 clients whose trust in you moves. Harder work opens as your reputation grows. Some jobs run for days, over several maps.
- Plan a job on the squad board: an approach (stealth, tech, loud or con), who goes inside, overwatch, wheels, standby and their orders. The plan shows the risk before you send anyone.
- Watch the job on its own map, or let the crew run it and call you in for the big decisions. Several crews can be out at once.
- Side work, security posts, and journeys (Jobs › Journeys): 7 to 11 days with three to five fights, the small ones watched on the street and the last, big one on the map.

**Fights**
- Played in rounds on the job's map, with cover, gear and orders. Enemies are gangs, police, corporate security and drones. Seven Glass Heights jobs are fought on a tower floor, and two Old Town jobs on the roofs.
- A crew that goes loud fights its way out: run and gun, dig in and send for backup, or drop the job and slip out.
- Three difficulties: Story, Standard and Ironman. Serious wounds take 28 days. For the last ten you can send the runner out patched up, and they may die if they go down.

**Runners**
- 18 stats, traits they are born with and traits they earn, training focus, specialisations, partners, and up to five abilities each, learned at level-ups.
- Gear: rifles, sidearms, the folding bow, the Liner, the shotgun, nunchaku, armour, tools and implants, with one-off Apex pieces.
- Careers: contracts, loyalty, the oath, fame, milestones, retirement, and seats at the Elders' Table for old runners.

**The tong and the city**
- Halls in five districts, built up room by room. Police, gangs and corporate security raid them, in waves when the raid is big. The Silt opens with your third hall.
- 72 tongs in six divisions, settled twice a season. Scout and sign their runners, turn down offers for your own, and read the Anchor's Book, the city's top fifty. Runners who fall out settle it one against one on a roof.
- Fight sounds and lofi music. An optional New fight look (Save › Look) draws small people on tilted maps in some districts, acting out every shot and move.
- Saves: three slots, export and import, weekly backups, Ironman, offline play.

Not yet: contested jobs against other tongs, the tutorial, the Amber Reach and Iron Peak, and the phone app (`PLAN-IOS.md`).

## Docs
- `CLAUDE.md`: project rules for working on the code, and where to read for each kind of task
- `HANDOFF.md`: where the project stands and what's next
- `CHANGELOG.md`: index of what changed in each update (entries by month in `docs/changelog/`)
- `DESIGN.md`: narrative, tone, cast, and the decision log (rows in `docs/design/`)
- `CODEMAP.md` and `docs/ARCHITECTURE.md`: where code lives, how a run flows, state and saves
- `WORLD.md`: the world bible and the context block for worldbuilding prompts
- `ART.md`: the visual style and art rules; `docs/screenshots/`: how the game looked over time
- `DATA.md`: data shapes
- `docs/BATTLES.md`: how fights work; `docs/SCREENS.md`: what is on each screen; `docs/RIVAL-TONGS.md`: the other tongs
- `WRITING_GUIDE.md`: how to write new crises and jobs; `docs/new-job-prompt.md`: a prompt for drafting jobs outside a session
- `PLAN-IOS.md`: the phone app, scoped and not started. The other `PLAN-*.md` files (core loop, progression, renewals, personality) are built and kept for the reasoning
