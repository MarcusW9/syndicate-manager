// Today as the dispatcher (2026-11-28; DESIGN.md decision log): the default Today, behind a device preference. What needs an
// answer is framed and the urgent one says so in words; reports to read never hold the day up; the main button is named for
// what it does; the week is a row with today marked; the feed turns between The Word and the crews on the map.
import { billDue } from '../src/core/week.js';
import { money } from '../src/core/money.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { boot } from './nav-harness.js';
import { createNewGame } from '../src/core/state.js';
import { addOffer, templateById } from '../src/core/jobs.js';
import { sendOff } from '../src/core/autorun.js';
import { advanceDay, calendar } from '../src/core/time.js';
import { needsAnswer, freshReport, isDecision, dispatchPrimary, decisionCount } from '../src/ui/nav.js';

/** A crew out with a call waiting (an urgent answer), and the day's other messages as news. */
function callWaiting() {
  let s = createNewGame({ seed: 1, startCrew: 'fresh' });
  s.jobs = [];
  addOffer(s, 'clinic');
  s = sendOff(s, s.jobs[0].id, s.crew.slice(0, templateById('clinic').crewSize).map((o) => o.id), 'stealth', 'steady', { callIn: 'every' });
  return advanceDay(s);
}

/** A quiet day: nothing to answer. */
function quiet() {
  const s = createNewGame({ seed: 2, startCrew: 'fresh' });
  s.inbox = s.inbox.filter((m) => !needsAnswer(s, m));
  return s;
}

test('a decision is what needs an answer, a fresh report is something to read; together they are the desk\'s decisions', () => {
  const s = callWaiting();
  const call = s.inbox.find((m) => m.kind === 'callin' && !m.resolved);
  assert.ok(needsAnswer(s, call) && !freshReport(s, call));
  const report = { id: 'r1', type: 'report', day: s.day, subject: 'Report', read: false };
  assert.ok(freshReport(s, report) && !needsAnswer(s, report), 'a report is read, not answered');
  for (const m of s.inbox) assert.equal(isDecision(s, m), needsAnswer(s, m) || freshReport(s, m));
  s.inbox.push(report);
  const p = dispatchPrimary(s);
  assert.equal(p.answers, s.inbox.filter((m) => needsAnswer(s, m)).length, 'reports never count toward the main button');
  assert.equal(p.first.id, call.id, 'the urgent one (the call) comes first');
});

test('the dispatcher is the default Today: framed Needs you, the urgent card says so, a week row, and the button reviews decisions', async () => {
  const s = callWaiting();
  const app = await boot({ state: s });
  app.click('nav', 'inbox');
  const html = app.html();
  assert.match(html, /class="dispatch[ "]/, 'the dispatcher is drawn');
  assert.match(html, /aria-label="Needs you"/);
  assert.match(html, /Urgent · Call-in/, 'the urgent one is named in words, not only coloured');
  const call = s.inbox.find((m) => m.kind === 'callin' && !m.resolved);
  assert.match(html, new RegExp(`data-action="take-call" data-id="${call.payload.jobId}"`), 'the call can be taken from the card');
  assert.match(html, /<ol class="dsp-days" aria-label="The week">/, 'the week as a row');
  assert.match(html, /class="dsp-day is-today[^"]*" aria-current="date"/, 'today is marked');
  const { answers } = dispatchPrimary(s);
  assert.match(html, new RegExp(`data-action="open-message" data-id="${call.id}" aria-describedby="dispatch-caption">\\s*<span class="continue__label">Review decisions \\(${answers}\\)`), 'the main button reviews decisions, the urgent one first');
  assert.match(html, /class="btn btn--primary continue continue--dispatch continue--review /, 'Review decisions is the red outline (the red key in the reader is the solid one)');
  assert.match(html, /id="dispatch-caption">Opens /, 'and the line under the day says what it will do');
  assert.equal(Number(html.match(/aria-label="(\d+) waiting on you"/)[1]), decisionCount(s), "Today's badge counts as the desk does");
  assert.doesNotMatch(html, /class="ticker"/, 'The Word is in the feed, not a ticker');
  app.click('open-message', call.id);
  assert.match(app.html(), /class="dispatch has-open"/, 'the message opens beside Needs you');
});

test('with nothing to answer the main button advances the day, and says so', async () => {
  const s = quiet();
  const app = await boot({ state: s });
  app.click('nav', 'inbox');
  const html = app.html();
  const tomorrow = calendar(s.day + 1).weekday;
  assert.match(html, new RegExp(`data-action="continue"[^>]*>\\s*<span class="continue__label">Advance to ${tomorrow}`));
  // 2026-11-30 (owner): "Ends Friday." said nothing the date doesn't; with nothing to answer the caption only names reports left unread.
  assert.doesNotMatch(html, /id="dispatch-caption">Ends /);
});

test('the week marks only what costs you if ignored: the bills with their amount (a tap shows wages and rent), no job endings', async () => {
  const s = quiet();
  const app = await boot({ state: s });
  app.click('nav', 'inbox');
  let html = app.html();
  const week = html.slice(html.indexOf('<ol class="dsp-days"'), html.indexOf('</ol>', html.indexOf('<ol class="dsp-days"')));
  assert.doesNotMatch(week, /Last day/i, 'a job ending is on the board, not the week');
  const toSun = 7 - ((s.day - 1) % 7) - 1;
  if (toSun > 0) {
    const { total, wages, rent } = billDue(s);
    assert.match(week, new RegExp(`data-action="week-bills"[^>]*>[^<]*<span aria-hidden="true">◆ </span><span class="dsp-day__long">Bills </span>${money(total).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`), 'the bills cell carries the amount');
    // Owner, 2026-12-22 (docs/mockups/2026-12-22-today-tong/): on Today the week and the bill are right under the bar, so the bar drops its own.
    assert.doesNotMatch(html, /class="week__note"/, 'the bill is said once on Today');
    app.click('nav', 'tong');
    assert.match(app.html(), /class="week__note">[^<]*due Sun/, 'and the top bar says it on every other tab');
    app.click('nav', 'inbox');
    app.click('week-bills');
    html = app.html();
    assert.match(html, /class="dsp-billpop"/);
    assert.ok(html.includes(money(wages)) && html.includes(money(rent)), 'wages and rent');
  }
  assert.doesNotMatch(html, /class="dsp-next/, 'no Next line repeating the week');
});

test('the feed shows the crews out on the map; a dot holds a slide; the map is a glance, not City\'s taps', async () => {
  const s = callWaiting();
  const app = await boot({ state: s });
  app.click('nav', 'inbox');
  let html = app.html();
  assert.match(html, /aria-label="The feed"/);
  assert.match(html, /Out now · /, 'the crews-out slide (Out now since 2026-12-06)');
  assert.match(html, /class="citymap citymap--feed/, "City's own map drawing");
  assert.doesNotMatch(html.slice(html.indexOf('class="citymap citymap--feed'), html.indexOf('</svg>', html.indexOf('class="citymap citymap--feed'))), /data-action=/, 'no taps inside the feed map');
  const slides = Number(html.match(/data-slides="(\d+)"/)[1]);
  // The timer line (2026-11-29): one per feed that turns, none for a feed of one slide.
  assert.equal((html.match(/class="dfeed__timer"/g) ?? []).length, slides > 1 ? 1 : 0, 'a timer line only where the feed turns');
  if (slides > 1) {
    app.click('feed-go', String(slides - 1));
    html = app.html();
    assert.match(html, /aria-label="Play the feed"/, 'picking a slide holds it');
    app.click('feed-pause');
    assert.match(app.html(), /aria-label="Pause the feed"/);
  }
});

test('Save › Look › Today switches between the dispatcher, the desk and the classic inbox', async () => {
  const app = await boot({ state: callWaiting() });
  app.click('today-layout', 'desk');
  app.click('nav', 'inbox');
  assert.match(app.html(), /inbox--desk/, 'the desk');
  assert.equal(localStorage.getItem('syndicate-pref-today-desk'), '1', 'kept on the device');
  app.click('today-layout', 'classic');
  app.click('nav', 'inbox');
  assert.match(app.html(), /class="inboxfilter"/, 'the classic inbox');
  app.click('today-layout', 'dispatch');
  app.click('nav', 'inbox');
  assert.match(app.html(), /class="dispatch[ "]/, 'the dispatcher again');
});

// Owner, 2026-11-28: Today on a desktop should fit one screen. The week's days are drawn in the top bar too (CSS shows them there
// from 1100px), and On the board is a slide in the feed, a departure board of up to four jobs, each a tap to plan, not its own list.
test('the board is a slide in the feed with up to four jobs, and the week is a row on Today only', async () => {
  const s = quiet();
  s.jobs = [];
  for (const t of ['clinic', 'warehouse', 'quiet_hours', 'protection', 'data_pull']) addOffer(s, t);
  const app = await boot({ state: s });
  app.click('nav', 'inbox');
  const html = app.html();
  assert.match(html, /class="dsp-week"[\s\S]*?class="dsp-days"/, 'the week is a row on Today');
  assert.doesNotMatch(html, /topbar__dspweek/, 'and not in the top bar');
  assert.match(html, /class="dfeed__title[^"]*">On the board</, 'On the board is a feed slide');
  const rows = html.match(/class="dboard__row[^"]*" data-action="open-job"/g) ?? [];
  assert.equal(rows.length, 4, 'four jobs on the board slide');
  assert.match(html, /1 more on the board · All jobs ›/, 'the rest behind All jobs');
  assert.doesNotMatch(html, /class="dsp-list" aria-label="On the board"/, 'no separate On the board list');
  // Owner, 2026-12-16 ("takes up visual attention but I don't use it often"): the days left the top bar (it had them on every tab
  // since 2026-12-10); Today draws them as a row, and every other tab's bar has the seven blocks and the bills note.
  assert.equal((html.match(/class="dsp-days"/g) ?? []).length, 1, 'one week on Today');
  for (const tab of ['crew', 'city', 'tong', 'jobs']) {
    app.click('nav', tab);
    const h = app.html();
    assert.doesNotMatch(h, /topbar__dspweek|class="dsp-days"/, `no days in the top bar or the page on ${tab}`);
    assert.match(h, /class="week" role="img"/, `the bar's week blocks on ${tab}`);
  }
});

// Owner, 2026-11-29/30: Older news did nothing on wide screens, and the rows said too little. Each update row carries its first
// line; All news takes the side column (no feed), every update with its day, filter chips by kind, Back returns.
test('Updates: rows carry a first line; All news is a filterable view in place of the feed', async () => {
  const s = quiet();
  s.inbox.unshift({ id: 'n-old', type: 'rumour', day: s.day - 9, subject: 'An old rumour', body: 'Word on the street. More after.', read: true },
    { id: 'n-cash', type: 'finance', day: s.day, subject: 'Week settled', body: 'Money in. Bills paid.', read: false });
  const app = await boot({ state: s });
  const { V } = await import('../src/ui/view.js');
  V.openMessageId = null; app.click('nav', 'inbox'); // the tests share one page: close what an earlier test opened
  let html = app.html();
  assert.match(html, /Week settled<\/span><span class="dsp-row__prev">Money in\.<\/span>/, 'a row shows its first sentence');
  assert.doesNotMatch(html, /An old rumour/, 'old news waits behind All news');
  app.click('desk-news-all');
  html = app.html();
  assert.match(html, /An old rumour/, 'All news shows everything');
  assert.match(html, /class="dsp-row__day">Day \d+/, 'with the day on each row');
  assert.doesNotMatch(html, /class="dfeed/, 'and takes the feed\'s place');
  app.click('news-filter', 'money');
  html = app.html();
  assert.match(html, /Week settled/);
  assert.doesNotMatch(html, /An old rumour/, 'a chip shows one kind');
  app.click('desk-news-all');
  assert.match(app.html(), /class="dfeed/, 'Back brings the feed back');
});

// Owner, 2026-12-09: "can the unread on this screen be visually different from read. Can unread be a filter too", then "it can be
// a toggle". An unread row is marked (is-new, and "Unread:" for a screen reader); Unread only is a switch beside the kind chips,
// with its count, and works with any of them.
test('Updates: unread rows are marked, and Unread only is a toggle that works with any chip', async () => {
  const s = quiet();
  s.inbox.unshift({ id: 'u-seen', type: 'rumour', day: s.day, subject: 'A rumour already read', body: 'Old word.', read: true },
    { id: 'u-new', type: 'crew', day: s.day, subject: 'Fresh crew news', body: 'Something new.', read: false },
    { id: 'u-cash', type: 'finance', day: s.day, subject: 'Unread money news', body: 'Cash.', read: false });
  const app = await boot({ state: s });
  const { V } = await import('../src/ui/view.js');
  V.openMessageId = null; V.deskAllNews = false; app.click('nav', 'inbox');
  let html = app.html();
  assert.match(html, /dsp-row--news is-new" data-action="open-message" data-id="u-new"/, 'an unread row is marked');
  assert.match(html, /dsp-row--news " data-action="open-message" data-id="u-seen"/, 'a read one is not');
  assert.match(html, /<span class="sr-only">Unread: <\/span><span class="dsp-row__title">Fresh crew news/, 'and says so to a screen reader');
  assert.doesNotMatch(html, /data-action="news-unread"/, 'the toggle is only in All news');
  app.click('desk-news-all');
  html = app.html();
  assert.match(html, /role="switch" aria-checked="false" data-action="news-unread">.*Unread only <span class="dsp-toggle__n">\d+<\/span>/, 'off at first, with its count');
  assert.doesNotMatch(html, /data-action="news-filter" data-id="unread"/, 'not a chip');
  assert.match(html, /dsp-toggle--head[^>]*>/, 'drawn at the heading\'s end for a wide screen');
  assert.match(html, /data-id="jobs" aria-pressed="false">Jobs<\/button><button class="dsp-toggle dsp-toggle--chips/, 'and at the chip row\'s end for a phone');
  app.click('news-unread');
  html = app.html();
  assert.match(html, /aria-checked="true" data-action="news-unread"/);
  assert.match(html, /Fresh crew news/); assert.match(html, /Unread money news/);
  assert.doesNotMatch(html, /A rumour already read/, 'read news is left out');
  app.click('news-filter', 'crew');
  html = app.html();
  assert.match(html, /Fresh crew news/);
  assert.doesNotMatch(html, /Unread money news/, 'and a chip narrows it to one kind');
  assert.match(html, /aria-checked="true" data-action="news-unread"/, 'the toggle stays on across chips');
  app.click('desk-news-all');
  app.click('desk-news-all');
  assert.match(app.html(), /aria-checked="false" data-action="news-unread"/, 'and goes off when All news is closed');
  app.click('desk-news-all');
});

// Owner, 2026-11-30: "a toggle to expand the icons on the left for desktop size". The rail's fold is a device preference, drawn
// as html.nav-slim (CSS narrows the rail to icons from 1200px); the button says which way it goes.
test('the rail folds to icons and back, kept on the device', async () => {
  const app = await boot({ state: quiet() });
  assert.match(app.html(), /data-action="nav-fold" aria-pressed="false" aria-label="Narrow the sidebar to icons"/);
  app.click('nav-fold');
  assert.equal(localStorage.getItem('syndicate-pref-nav-slim'), '1', 'kept on the device');
  assert.match(app.html(), /aria-label="Widen the sidebar"/);
  app.click('nav-fold');
  assert.match(app.html(), /aria-label="Narrow the sidebar to icons"/, 'and back');
});

// Owner, 2026-12-16: Today and Inbox split on wide screens. The Inbox tab (screen 'mail') is every message beside a reader; a phone has
// no such tab, so its Today still does the job. The attention pill sits on Inbox on a wide screen (CSS shows one of the two).
test('the Inbox tab lists every message beside a reader, filters them, and reads one in place', async () => {
  const s = callWaiting();
  const app = await boot({ state: s });
  globalThis.matchMedia = () => ({ matches: true }); // a wide screen
  app.click('nav', 'mail');
  assert.equal(app.tab(), 'mail', 'the Inbox tab is lit');
  let html = app.html();
  assert.match(html, /<div class="mail">/, 'the Inbox page');
  assert.equal((html.match(/class="mail__row[ "]/g) ?? []).length, s.inbox.length, 'every message is a row');
  assert.match(html, /data-id="mail" /, 'the Inbox button is in the nav');
  assert.match(html, /Pick a message to read it here/, 'nothing open until one is picked');
  const first = s.inbox[0];
  app.click('open-message', first.id);
  html = app.html();
  assert.equal(app.tab(), 'mail', 'reading a message stays on the Inbox tab');
  assert.doesNotMatch(html.slice(html.indexOf('<div class="mail">')), /data-action="msg-close"/, 'a selection, not a page: no close button');
  assert.match(html, new RegExp(`data-msg="${first.id}"`), 'the message is in the reader');
  app.click('mail-filter', 'todo');
  html = app.html();
  const todo = s.inbox.filter((m) => m.id === first.id || !m.read || m.resolved === false).length;
  assert.ok((html.match(/class="mail__row[ "]/g) ?? []).length <= todo + 1, 'the To do chip narrows the list');
  assert.match(html, /aria-pressed="true"[^>]*>To do/, 'the chip is on');
  // Today is unchanged: its own reader opens in place, and the sidebar has both buttons.
  app.click('nav', 'inbox');
  assert.equal(app.tab(), 'inbox');
  assert.match(app.html(), /class="dispatch[ "]/, 'Today is still the dispatcher');
  globalThis.matchMedia = () => ({ matches: false });
});

test('a phone has no Inbox tab: the page falls back to Today', async () => {
  const app = await boot({ state: callWaiting() });
  app.click('nav', 'mail'); // matchMedia is false: narrow
  assert.match(app.html(), /class="dispatch[ "]/, 'Today draws instead');
  assert.doesNotMatch(app.html(), /<div class="mail">/);
});

// Owner, 2026-12-22 (A of docs/mockups/2026-12-22-today-priority/): too much on Today fought for attention. The call leads, then the raid,
// then loot as one row; reports sit under the frame; a job shows once while its report waits; a planned raid goes quiet.
test('Needs you is in priority order: the call, the raid, loot as a row, and reports under the frame', async () => {
  const s = callWaiting();
  const { followHome } = await import('../src/core/raids.js');
  const { makeItem } = await import('../src/core/gear.js');
  const district = s.halls[0].district;
  s.raidCallSeen = true;
  followHome(s, district, undefined, 'bad'); // unshifted: the raid warning is newer than the call
  const item = { ...makeItem(s, 'picks', 'standard'), unseen: true };
  s.stash = [...(s.stash ?? []), item];
  const ids = s.crew.slice(0, 1).map((o) => o.id);
  s.inbox.push({ id: 'r-seal', type: 'report', day: s.day, subject: 'Seal', body: '', read: false, back: { crewIds: ids, pay: 1500, away: true, templateId: 'eyes_on_the_seal' } },
    { id: 'talk-1', type: 'rumour', day: s.day, subject: 'A clean job', body: 'People are talking about the Eyes on the Seal run.', read: false });
  const call = s.inbox.find((m) => m.kind === 'callin' && !m.resolved);
  const warning = s.inbox.find((m) => m.kind === 'raid-warning');
  assert.equal(dispatchPrimary(s).first.id, call.id, 'a call comes before a raid warning');
  const app = await boot({ state: s });
  const { V } = await import('../src/ui/view.js');
  V.openMessageId = null; V.deskAllNews = false; app.click('nav', 'inbox');
  let html = app.html();
  const order = ['class="dsp-urgent ', 'threatline"', 'class="lootrow"', 'class="dsp-reports"'].map((x) => html.indexOf(x));
  assert.ok(order.every((x) => x > 0) && order.every((x, i) => !i || x > order[i - 1]), `in order: ${order}`);
  assert.match(html, /outnow is-raid threatline/); assert.match(html, /Set a plan&nbsp;›/);
  assert.doesNotMatch(html, new RegExp(`dsp-row[^>]*data-action="open-message" data-id="${warning.id}"`), 'the raid is its line, not a decision row too');
  assert.match(html, /Review decisions \(2\)/); assert.match(html, /then the raid\./);
  assert.doesNotMatch(html, /Where they went today/, 'its report is on the screen already');
  assert.doesNotMatch(html, /A clean job/, 'and so is the talk about it');
  app.click('raid-open', district);
  app.click('nav', 'inbox');
  html = app.html();
  assert.match(html, /Review decisions \(1\)/, 'looked at, the raid no longer holds the main button');
  assert.match(html, /outnow is-raid threatline/, 'but it stays red until it has a plan');
  app.click('raid-plan', `${warning.payload.raidId}|hold`);
  app.click('nav', 'inbox');
  html = app.html();
  assert.match(html, /outnow is-planned threatline/); assert.match(html, /Change&nbsp;›/);
  app.click('open-message', 'r-seal'); app.click('msg-close');
  html = app.html();
  assert.match(html, /Where they went today/, 'read, the job moves to the feed');
  assert.match(html, /A clean job/);
  app.click('gear-seen');
  assert.doesNotMatch(app.html(), /class="lootrow"/, 'the ✕ hides the loot row');
});

test('a fight call\'s card says who against how many in a line, with a +1 for a fourth face', async () => {
  const s = callWaiting();
  const call = s.inbox.find((m) => m.kind === 'callin' && !m.resolved);
  Object.assign(call, { blocking: false, payload: { ...call.payload, fight: true }, body: 'The long text.' });
  const am = s.awayJobs[0].mission;
  am.crewIds = s.crew.slice(0, 4).map((o) => o.id);
  am.battle = { ...(am.battle ?? {}), enemies: [{ id: 'e1' }, { id: 'e2' }, { id: 'e3' }] };
  const app = await boot({ state: s });
  const { V } = await import('../src/ui/view.js');
  V.openMessageId = null; app.click('nav', 'inbox');
  const html = app.html();
  assert.match(html, /against 3 enemies\. If you carry on, they fight it on their own orders\./);
  assert.match(html, /class="dsp-urgent__plus">\+1</);
});

// Owner, 2026-12-22 (docs/mockups/2026-12-22-today-tong/): the red frame is only for what waits on an answer.
test('with nothing waiting the card is calm and says so; a raid with no plan brings the red frame back', async () => {
  const s = quiet();
  s.raidCallSeen = true; s.cash = 90000;
  let app = await boot({ state: s });
  const { V } = await import('../src/ui/view.js');
  V.openMessageId = null; V.deskAllNews = false; app.click('nav', 'inbox');
  assert.match(app.html(), /class="dsp-needs is-calm" aria-label="(All quiet|Nothing urgent)"/);
  const { followHome } = await import('../src/core/raids.js');
  followHome(s, s.halls[0].district, undefined, 'bad');
  app = await boot({ state: s });
  V.openMessageId = null; app.click('nav', 'inbox');
  assert.match(app.html(), /class="dsp-needs " aria-label="Needs you"/);
});

test('the week counts the runners coming home, not crews, on the day they are back (#402)', async () => {
  const week = async (n, opts = {}) => {
    let s = quiet();
    s.jobs = [];
    addOffer(s, 'clinic');
    s = sendOff(s, s.jobs[0].id, s.crew.slice(0, n).map((o) => o.id), 'stealth', 'steady', { callIn: 'never', ...opts });
    const app = await boot({ state: s });
    app.click('nav', 'inbox');
    const html = app.html();
    const from = html.indexOf('<ol class="dsp-days"');
    const days = html.slice(from, html.indexOf('</ol>', from)).split('<li ').slice(1).map((d) => d.replace(/^[^>]*>/, '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim());
    const home = days.map((d, i) => [s.day + i, d]).filter(([, d]) => /return/.test(d));
    return { s, home, due: s.awayJobs[0].returnDay };
  };
  const two = await week(2);
  assert.equal(two.home.length, 1, 'one day, once');
  assert.equal(two.home[0][0], two.due);
  assert.match(two.home[0][1], /2 runners return$/);
  const one = await week(1);
  assert.ok(one.home[0][1].endsWith(`${one.s.crew[0].handle} returns`), one.home[0][1]);
  // Whoever drives comes home with them, on the same line.
  const driver = quiet().crew[2].id;
  const van = await week(2, { van: driver });
  assert.equal(van.s.awayJobs[0].mission.wheels, driver);
  assert.match(van.home[0][1], /3 runners return$/);
  const { upcoming } = await import('../src/core/upcoming.js');
  assert.ok(!upcoming(van.s).some((i) => i.kind === 'back'), 'nobody on the job gets a line of their own');
});
