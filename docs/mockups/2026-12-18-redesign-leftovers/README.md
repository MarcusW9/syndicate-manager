# Redesign leftovers (2026-12-18)

Three things the screen redesign (#389) left open. Two are drawn here by adding markup and CSS to the real game, a crew calling in
on Warehouse Lift (nothing in `src/` changed). `build.mjs` makes the shots, `sheet.mjs` the two sheets.

## 1. Today's urgent card as a picture card (`sheet-urgent.png`)

All three keep the one-tap Take the call (HANDOFF: the quick buttons stay on purpose). Card height, phone 390 / desktop 1280:

| Version | What it is | 390 | 1280 |
| --- | --- | --- | --- |
| Now | Small faces, title, two buttons on the amber strip | 184px | 146px |
| U1 · Faces strip | The crew as the picture (a band across the top on a phone, a column on a desktop); the red key `.btn--key` | 224px | 168px |
| U2 · The district behind them | The job's district art (`districtArt`) with the crew standing in it, as the hall offer card | 298px | 192px |
| U3 · The decision card itself | `choiceCard` as it is, Take the call lit from the start | 419px | 387px |
| U4 · The picture behind | The job's district art fills the card behind the words, darkened on the left; the kicker drops the job's name (the title has it) so it keeps to one line. Added after the owner noted U1-U3 all take more room on a phone. | 158px | 139px |

## 2. Past 1680px wide (`sheet-wide.png`)

`.main--wide` is capped at 1440px and centred right of the rail; the top bar runs the whole window, so Review decisions ends
116px right of the page at 1920 and 436px at 2560.

| Version | What changes | 1920 | 2560 |
| --- | --- | --- | --- |
| Now | | off by 116px | off by 436px |
| W1 · The bar follows the page | The top bar's right padding grows so its end meets the page's right edge | lines up | lines up |
| W2 · Page pinned left | The page starts beside the rail; all the spare width goes to the right | lines up | lines up |
| W3 · The page grows | The cap rises to 1920px; past that, as W1 | lines up | lines up |

## 3. The landscape audit skips the Inbox

No mockup: `scripts/audit-landscape.mjs` visits `['inbox', 'city', 'tong', 'crew', 'jobs', 'settings']`; the Inbox tab (`mail`)
shows at 844x390 (`WIDE_QUERY` matches a landscape phone), so `'mail'` belongs in that list.

**Built 2026-12-18:** U4, with the red key stopping at 280px and a 16px gap before the second answer (owner). A fight call's two longer answers wrap onto two lines on a phone. W1 built the same day (`ui/app.js fitTopbar`, measured rather than this mockup's CSS calc, so it holds on every tab and with the rail folded), and the audit visits the Inbox.

## 4. The page's width cap (`sheet-caps.png`, `capture-caps.mjs`)

The owner, after W1: the gaps either side of the page are big on a ~2000px screen. Gap each side / page width:

| Version | 2000 wide | 2560 wide |
| --- | --- | --- |
| A · now, 1440 | 204px / 1392 | 484px / 1392 |
| B · 1680 | 84px / 1632 | 364px / 1632 |
| C · 1920 | 24px / 1752 (fills) | 244px / 1872 |
| D · no cap | 24px / 1752 (fills) | 24px / 2312 |
| E · pinned left, 1440 | 24 left, 384 right | 24 left, 944 right |

**Built 2026-12-18:** C (owner: "Agreed"), on the tabs; the live job, the planning board and Save keep their caps.
