# Today's Updates: where they sit and how a row reads (2026-11-30, mockup, not decided)

Owner: "is it a bit too tight right now down there ... or should I have a separate inbox tab". The real game on the busy day-14
save (seed 11), restyled in the page by `capture.mjs`; nothing here is in the game. The heavy-day shots clone the urgent card three
times to stand in for a busy day.

| Shot | What |
| --- | --- |
| `A-now.png` | As it is: four rows under the feed, grey tags, titles only |
| `B-under-needs-you.png` | Updates moved under Needs you on the left, each row with a preview line and a coloured tag |
| `B-under-needs-you-heavy.png` | The same on a busy day: Needs you grows and pushes Updates off the screen |
| `C-right-shorter-feed.png` | Updates stay on the right; the feed picture is shorter so the rows (with previews, coloured tags) fit |
| `C-right-shorter-feed-heavy.png` | The same on a busy day: Needs you grows on the left, Updates don't move |
| `C-phone.png` | C on a phone, full page |
| `D-all-news-view.png` | All news as a view in the right column: Back, filter chips (All, Crew, Street, Money, Jobs, Reports), each row with its day |

Seen in the captures: B breaks on a busy day (the owner's worry); C holds. The feed keeps empty space under a short headline (every
slide is as tall as the tallest), worth trimming. On a phone the tag column is too wide; the tag should sit above the title there.
Regenerate: `node docs/mockups/2026-11-30-today-updates/capture.mjs`
