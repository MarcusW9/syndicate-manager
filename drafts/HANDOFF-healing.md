# Next session: healing that pays

Paste everything under the line as the opening message.

---

Fix healing in fights for Syndicate Manager, following `drafts/PLAN-healing.md`.

If that file isn't on `main` yet, it is on the branch `claude/inspiring-ride-r1cyiv`: fetch that branch and merge it into yours first.

Read first:
- `CLAUDE.md`
- `drafts/PLAN-healing.md` (what is wrong, three slices, the measurements, the risks)
- `docs/BATTLES.md` "Wound and patch perks (2026-12-22)"
- `WRITING_GUIDE.md` "Card text", before touching a card

Ask me first, if I haven't said, the plan's three questions. Its recommendations: a trauma kit needs no roll, sutures count on the medic's aura too, and the kit's price stays.

In `src/core/fight.js`, search for:
- `medicAura.heal`: the aura, uncapped (slice 1)
- `case 'patch'` and `case 'stabilise'` in `playRound`: the two rolls (slice 2)
- `treatWayOut`: the way out's patch and stabilise (slice 2)
- `A medic stabilises a bleeding teammate before anything else`: where a kit carrier drops everything (slice 2)
- `if (r.healer && mate.hp < mate.max`: Protect's patch, which gets the below-half rule (slice 2)
- `healOf`: the suture bonus (slice 3)
- `healer:` in `runnerOf`: `patchBonus(op, { perks: false }) > 0` is how a kit is known

Build:
1. Run `node scripts/sim-healing.mjs` for today's numbers. It should match the plan's "No healer" and "Kit, today" rows.
2. Slice 1, then 2, then 3, each its own commit with tests, and the sim after each.
3. Measure slice 2 with a grown crew too.
4. The three cards: the `writer-reviewer` agent, then the `copy-judge` agent, then show me before and after. Don't ship card text I haven't seen.
5. Full `npm test`, then the docs in the plan's last section.

Stop and tell me if a kit crew on committed still wins clearly less than a crew with no healer, or if any death rule test fails. Don't loosen a test.

Learned the hard way:
- The first explanation was wrong. It looked as if the carrier lost fights by patching instead of shooting; turning patches off changed nothing. It was the stabilise. Switch one thing off at a time.
- `playFight` throws its lines away. To count patches, loop `playRound` and read `lines`.
- Use the same seeds for every row, and don't read anything into a gap under about 2 points at 900 fights.
