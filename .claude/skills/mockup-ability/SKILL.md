---
name: mockup-ability
description: Mock up how an ability, move, status or payload should look in a fight (three looks to compare), using the Ability Lab. Use before building any new fight visual, or to revisit an old one.
---

Process and files: `docs/mockups/ABILITY-MOCKUPS.md`. Pictures only; do not touch `src/` until the owner has picked.

1. Read the ability's rules line (`grep -n "<name>" CODEMAP.md`, `src/data/builds.js`) and today's look (`grep -n "<name>" src/ui/fightstage.js src/data/fightLooks.js`).
2. Scaffold: `node scripts/new-ability-mockup.mjs <id> "<Name>" "<rules line>"`.
3. Fill `docs/mockups/ability-lab/abilities/<id>.js`: a "Now" variant that approximates today's look, and two proposals that differ in idea (rhythm, metaphor, cost), each with a note saying what it costs. For a new skill, add `text: { slot, needs, word, desc, offer, feed }`: how the game would word it (the skill card, the offer, the word over the token, two or three feed lines), written to `WRITING_GUIDE.md`, so the owner checks the words against the picture. Use the game's placeholders only: `{who}` the runner, `{enemy}` an enemy, `{to}` a second enemy, `{enemies}` a group, `{target}` a crewmate (never an enemy), `{op}` in an offer (`tests/abilitylab.test.js` checks), and `names` to match the scene. Then have the `skill-text-reviewer` agent check the wording. Use the helpers in `kit.js` and the polish kit `fx.js` (`Kit.fx`: camera, tracers, impacts with a hit-stop, drones, lock-on, fractures; see the eight skill proposals for examples); add a helper there if two abilities want it. Ordinary actions stay quick; only special moves earn a beat.
4. Check it: open `ability-lab.html` in Playwright (pre-installed Chromium), play every variant, confirm no page errors, and look at a frame.
5. Show the owner: publish the `docs/mockups/ability-lab/` folder as an artifact (`publish_files`, `index.html` = `ability-lab.html`), or send the file. They tap Pick this and Copy picks.
6. After a pick: set `decided:` and `chosen: ['<card id>']` on the ability file (and `inGame: true` once it is built, so the lab files it under In game), build it in `src/ui/fightstage.js`, then the usual: design-log row, changelog entry, `npm run screenshots -- <slug>`, `npm test`.
