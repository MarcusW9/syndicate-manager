# A name's page with tabs (2026-12-16)

The owner: should "View in Leads" really go to another tab when it is the same page plus a deal panel, and could a name's page be
tabbed like Football Manager's player screen (its Transfer menu)? Our own runners already have Overview · Skills · Gear · Career;
a name in another tong (or a free name) has none. Mocked on the real screen: a name's Crew › Leads page in a game 28 weeks in
(Hiu-tung Chan, with Hook Claw), its real panels rearranged in the browser; nothing in `src/` changed. The sidebar shows Roster
because the mock starts from Leads; built, the page would stay on the tab it was opened from (City, Runners or Leads).

Tabs: **Overview** (What we know; the empty Skills and Gear tiles become one line, since we never see them before signing) ·
**Deal** (What it would take, Sign, Send someone to watch them: replaces "View in Leads") · **Career** (standing, the Book, where
they run now and before; thin today: their record shows once they are ours).

| Version | Files | Where the tabs sit |
| --- | --- | --- |
| A | `A-*-desktop.png`, `A-*-phone.png` | Across the top of the page, like our runner's page; the name card stays on the left. |
| B | `B-*-desktop.png` | At the head of the right-hand panel; the name card unchanged. |
| C | `C-*-desktop.png`, `C-*-phone.png` | As B, plus a short price box under the name card (what they want, all in, Sign or why not), as FM shows value and wage under the player. On a phone the tabs would move up under the name card (the mock leaves them under the price). |

| A2 | `A2-*` | Round 2 (owner: "the other screens use this", City's head): A with City's own boxed sub-tabs at the top left and a status line on the right (their tong · can we sign today). |
| A2-price | `A2-price-*` | A2 plus C's price box under the name card. Built, the price box would hide on the Deal tab, where it repeats the full deal. |

`now-leads-desktop.png` is today's Leads page for the same name. Phone shots are whole-page captures, so the pinned bottom bar
shows partway down.

Built 2026-12-16: the owner picked A2 with the price box (`ui/tongs.js namePage`).
