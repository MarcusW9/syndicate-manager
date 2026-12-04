# Instructions for Copilot

This repository's rules live in `CLAUDE.md` at the root. **Read it first and follow it**: everything there applies to you too
(architecture, iOS-ready rules, design rules, tests, changelog, commits). This file only adds what is specific to work handed to you.

## What you are given

Mechanical work, usually from an issue made with the "Add a job" template: a finished job file to add to the game, or a small
documentation fix. The design calls have already been made. Do the steps; don't redesign.

## Adding a job

Follow `.claude/commands/add-job.md`, steps 1 to 9, exactly. The job file is the issue's pasted code block, which is the `$ARGUMENTS` in
that file. In short:

1. The paste must be plain data (`export const NAME = { ... };`). If it contains an `import`, a function call, `require` or a backtick
   template, stop and comment on the issue instead.
2. Save it as `src/data/missions/<shortname>.js`.
3. Run `node scripts/check-job.mjs src/data/missions/<shortname>.js` until there are no errors. Keep the writer's wording wherever you can.
4. Register it in `src/data/missions.js`.
5. Add its `id` to the client's `jobs` in `src/data/clients.js`, unless it has `walkIn: true`.
6. Give it a `FIGHT_JOBS` type in `src/data/fights.js` (`holdHack`, `holdExtract` or `holdYard`; the issue says which).
7. Run `node scripts/check-job.mjs --all` (0 with errors), then `npm test`.
8. Add an entry at the top of the newest file in `docs/changelog/`: `## <date> · New job: <Name>`, with one plain line.
9. Update the job count in `HANDOFF.md`'s "More jobs, at the top" line if the issue asks.

## Stop and comment on the issue instead of guessing when

- The file starts with a `/* FIGHT */` block. Fight jobs need balance sims and stay with the owner's Claude Code sessions.
- The job names a person, place or faction that is not in `WORLD.md`. Canon changes go through the owner.
- A check or test fails and the fix would mean changing anything but the job file. **Never change or loosen a test to make a job pass.**
- Anything in the job breaks a rule in `CLAUDE.md` "Design rules": every crisis needs an `abort` or `extract` way out, and everyone is 18+.

## Commits and pull requests

- One pull request per issue, against `main`. Keep it small: the job file and the few lines the steps above touch.
- The owner wants commits under their name only (`CLAUDE.md`, "Commits"). Don't add co-author, session or "Generated with" lines to
  commit messages or the pull request description where you control them.
- Commit message: `New job: <Name> (<client>, <district>)`.
- No screenshots: a new job doesn't change how the screens look.
- In the pull request, list what you changed in the job file and why, and any check-job warnings you left for the owner to judge.

## Environment

- Node 20+. `npm ci` once, then `npm test` (several minutes) and `npm run test:fast` (quick) need nothing else.
- Don't read whole large files: `src/data/missions.js` and `CODEMAP.md` are long; use grep for line numbers.
