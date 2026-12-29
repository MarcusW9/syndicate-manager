# Today without the banner (2026-12-28)

The owner: "Why is old town at the top of the first screen and it takes up space". Three versions were drawn: a slim strip with the
picture, a slim strip without it, and no banner with the week in the top bar. The owner asked for the third ("there's no need for the
other information really"). **Built 2026-12-29.**

`shots/index.html` flips between Today, the bill tapped, a scouting message and the screen before, on an iPad and a phone. `build.mjs`
swaps text in the source of commit 1752184, so it no longer runs on the built version.

Changed in the build: the lead's line says "Sign Bruiser by Wednesday" instead of "Bruiser walks on Wednesday", since they can still be
signed that day; and the whole date is the button, not only the small "due Sun".
