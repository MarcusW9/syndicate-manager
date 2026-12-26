// Job report summary: Joss's opening line, the turning point, the standout and what hurt
// us, worked out from the run's recorded events (mission.js, am.events). Pure logic.
//
// Every claim points back to a recorded event: no invented weaknesses, no random praise.
// A heading with nothing behind it is left out (drafts/mission-log-prototype.md).

import { PARTNER } from '../data/partner.js';
import { PEOPLE_WORDS as W, QUIET_LINES, PEOPLE_LINES as L, BADGE_ORDER, BADGE_LINES } from '../data/reportPeople.js';
import { statLabel } from '../data/stats.js';

export const REPORT_LOGS_KEPT = 15; // reports that keep their full log; older ones keep the summary (20 until 2026-12-02: owner, to keep saves under tests/inbox.test.js's budget)

// What a stored fight line keeps: what the report's log draws (ui/messages.js renderFullLog: the sentence, its tone from
// kind, success and damage, and rollDetail's dice). The rest (the text's key and slots, who and whom, heal, kit) is for
// the live fight view, which reads the run's own events, never the report (2026-11-15: a fight report was 30% bigger).
const LINE_KEEPS = ['kind', 'text', 'success', 'damage', 'die', 'need', 'value', 'stat', 'notes'];
const leanLine = (l) => Object.fromEntries(LINE_KEEPS.filter((k) => l[k] != null && l[k] !== 0).map((k) => [k, l[k]]));

/**
 * A run's event as the report stores it. A fight's event drops the live view's staging (the map, the director's beats,
 * both sides' pips) and keeps its lines lean; every other event is kept as it is.
 */
export function reportEvent(e) {
  if (e.kind !== 'battle') return e;
  const { stage, beats, guards, runners, ...rest } = e;
  return rest.lines ? { ...rest, lines: rest.lines.map(leanLine) } : rest;
}

const hash = (str) => { let h = 0; for (const ch of str) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
const INJURY_WEIGHT = { light: 2, serious: 4, critical: 6 };
const statName = (s) => statLabel(s);
const pct = (n) => `${Math.round(n * 100)}%`;

/** How much a failed roll cost: injuries first, then heat, pay and cash. */
function damage(e) {
  const c = e.outcomeCost ?? {};
  return (INJURY_WEIGHT[e.injury?.severity] ?? 0) + (c.heat ?? 0) * 1.5 + (c.payCut ?? 0) * 3 + (c.cash ? 1 : 0) + 0.5;
}

/** A choice's own cost, paid whatever the roll: "Hide in an empty container" cost 20% of the pay. */
function choiceCostText(e) {
  const c = e.choiceCost ?? {};
  const parts = [];
  if (c.payCut > 0) parts.push(`${pct(c.payCut)} of the pay`);
  if (c.heat) parts.push(`${c.heat} heat`);
  if (c.cash < 0) parts.push(`¥${(-c.cash).toLocaleString('en-GB')}`);
  return parts.length ? `"${e.choice}" cost ${parts.join(' and ')} whatever the roll.` : null;
}

/**
 * Which of Joss's report openers fits: loss, aborted, hurt, messy (a roll failed), spent (every
 * roll held, but a choice you made cost pay, heat or cash) or clean.
 */
export function introKind(events, { outcome, deaths = 0 }) {
  if (deaths || outcome === 'loss') return 'loss';
  if (outcome === 'aborted') return 'aborted';
  if (events.some((e) => ['serious', 'critical'].includes(e.injury?.severity))) return 'hurt';
  if (events.some((e) => e.kind === 'roll' && !e.success)) return 'messy';
  return events.some((e) => choiceCostText(e)) ? 'spent' : 'clean';
}

/**
 * The summary at the top of a report. Returns { intro, introKind, turning, standout, hurt[], saves[], alert };
 * turning and standout are null when the run gives them nothing to point at; alert is null on runs
 * with no incidents (reports from before the squad run).
 */
export function summariseRun(events, { id = '', outcome, deaths = 0 }) {
  const kind = introKind(events, { outcome, deaths });
  const lines = PARTNER.reports?.[kind] ?? [];
  const intro = lines.length ? lines[hash(id) % lines.length] : null;

  const rolls = events.filter((e) => e.kind === 'roll' || (e.kind === 'critical' && e.action === 'stabilise'));
  const failures = rolls.filter((e) => !e.success).sort((a, b) => damage(b) - damage(a));
  const exit = events.find((e) => e.kind === 'exit' || (e.kind === 'critical' && e.action === 'extract'));

  // The turning point: the costliest failure; else the walk-out; else a close call that held
  // (2 or less to spare). A clean run with no close call has none: nothing to point at.
  let turning = null;
  if (failures.length) {
    const f = failures[0];
    turning = { text: `${f.actor.handle}'s ${statLabel(f.stat).toLowerCase()} let them down when it mattered. ${f.report ?? ''}`.trim(), event: events.indexOf(f) };
  } else if (exit) {
    turning = { text: exit.report ?? `The crew pulled out: ${exit.choice}.`, event: events.indexOf(exit) };
  } else if (rolls.length) {
    const close = [...rolls].sort((a, b) => (a.die + a.value - a.need) - (b.die + b.value - b.need))[0];
    if (close.die + close.value - close.need <= 2) turning = { text: `${close.actor.handle}'s ${statLabel(close.stat).toLowerCase()} only just held up. ${close.report ?? ''}`.trim(), event: events.indexOf(close) };
  }

  // The standout: whoever made the most rolls work (ties: the bigger margins).
  const byActor = new Map();
  for (const e of rolls.filter((x) => x.success)) {
    const a = byActor.get(e.actor.handle) ?? { handle: e.actor.handle, n: 0, margin: 0, stats: new Set() };
    a.n += 1; a.margin += e.die + e.value - e.need; a.stats.add(e.stat);
    byActor.set(e.actor.handle, a);
  }
  const best = [...byActor.values()].sort((a, b) => b.n - a.n || b.margin - a.margin)[0];
  const standout = best ? { text: `${best.handle} pulled off ${best.n === 1 ? 'one tricky moment' : `${best.n} tricky moments`}, using ${[...best.stats].map(statName).join(' and ')}.` } : null;

  // What hurt us: other failures, and costs paid whatever the roll (so they don't read as bad luck).
  const hurt = [
    ...failures.slice(1).map((f) => `${f.actor.handle}'s ${statLabel(f.stat).toLowerCase()} let them down: ${f.report ?? f.choice}`),
    ...events.filter((e) => e.kind !== 'exit').map(choiceCostText).filter(Boolean),
  ];

  // The squad run (slice 2): who got whom out of trouble, and how hot the alert ran.
  const saves = events.filter((e) => e.kind === 'save' && e.success && e.via !== 'patch').map((e) => ({ by: e.actor.handle, who: e.patient, via: e.via, kit: e.kit ?? null }));
  const alerts = events.filter((e) => typeof e.alert === 'number').map((e) => e.alert);
  const alert = alerts.length ? Math.max(...alerts) : null;

  // An engine-2 fight's one cause line (core/runfight.js records it on the fight's last event): past tense, the owner's wording.
  const cause = events.filter((e) => e.kind === 'battle' && e.cause).at(-1)?.cause ?? null;

  return { intro, introKind: kind, turning, standout, hurt, saves, alert, cause };
}

// --- the people-first report (owner's pick B, 2026-11-28; drafts/PROPOSAL-report-people.md) ---------------------------
// A line and a word for every runner on the job, judged only by what the run's events say they did: no hidden grade,
// and nothing here is read back into play. Worked out once in mission.js finish() from the run's own events (a fight's
// lines still carry who did what there) and stored on the report's timeline as `people`.

const actorOf = (x) => (typeof x?.actor === 'string' ? x.actor : x?.actor?.id ?? null);
const firstSentence = (s) => (s ?? '').match(/^.*?[.!?](?=\s|$)/)?.[0] ?? s ?? '';
const costly = (e) => Boolean(e.injury) || Object.values(e.outcomeCost ?? {}).some((v) => v);
const margin = (e) => (e.die ?? 0) + (e.value ?? 0) - (e.need ?? 0);

/** What one runner did on the job, from the events: their rolls, saves, the getaway, and their part in any fight. */
export function tallyFor(events, id) {
  const t = { ok: [], miss: [], saves: [], downs: 0, dealt: 0, took: 0, helps: [], hurt: false, cover: 0, coverHits: 0, covered: new Set() };
  for (const e of events) {
    if (e.injury?.id === id) t.hurt = true;
    if (e.kind === 'battle') {
      if ((e.hurt ?? []).some((h) => h.id === id)) t.hurt = true;
      for (const l of e.lines ?? []) {
        const by = actorOf(l);
        const hp = l.hpDamage ?? l.damage ?? 0; // engine 2 keeps HP beside its old units (core/runfight.js feedLine)
        if (by === id) {
          t.dealt += hp;
          if (l.dropped) t.downs += 1;
          if (['stabilise', 'patch', 'carry'].includes(l.rule ?? l.kind) && l.success !== false) t.helps.push(l);
        } else if (!by && l.targetId === id && hp > 0) {
          t.took += hp;
          if (l.shieldedBy === id) { t.cover += hp; t.coverHits += 1; if (l.covering?.handle) t.covered.add(l.covering.handle); } // a hit taken for a crewmate
        }
      }
      continue;
    }
    if (actorOf(e) !== id || typeof e.success !== 'boolean') continue;
    if (e.kind === 'save' && e.success) t.saves.push(e);
    else if (e.success) t.ok.push(e);
    else t.miss.push(e);
  }
  return t;
}

// Points towards a word: each thing done once, a save twice, each hit taken for a crewmate once (owner, 2026-11-29), and the
// crew's damage as a share (+1 for the most, +1 more for half or more), since enemies grow with threat and a fixed number wouldn't.
/**
 * The badges (owner, 2026-11-29; words and colours in data/reportPeople.js BADGES): each to whoever leads its number, shared on a
 * tie, and only when someone did it. Lifeline, Clean hands and Lost them go to everyone who earned them. A record, never read back.
 */
function badgesOf(rows, total) {
  const lead = (id, val, text) => {
    const top = Math.max(0, ...rows.map((r) => val(r.t)));
    if (top <= 0) return null;
    const holders = rows.filter((r) => val(r.t) === top);
    return { id, holders: holders.map((r) => r.id), value: top, text: text(top, holders[0].t) };
  };
  const all = (id, val, test, text) => {
    const holders = rows.filter((r) => test(r.t));
    return holders.length ? { id, holders: holders.map((r) => r.id), value: Math.max(...holders.map((r) => val(r.t))), text: text(Math.max(...holders.map((r) => val(r.t)))) } : null;
  };
  const okRolls = (t) => t.ok.filter((e) => e.kind !== 'getaway').length + t.saves.length;
  const found = {
    hitter: lead('hitter', (t) => t.dealt, (v) => BADGE_LINES.hitter(v, total)),
    shield: lead('shield', (t) => t.cover, (v, t) => BADGE_LINES.shield(v, andList([...t.covered]) || 'the crew')),
    most: lead('most', (t) => t.took, (v) => BADGE_LINES.most(v)),
    finisher: lead('finisher', (t) => t.downs, (v) => BADGE_LINES.finisher(v)),
    lifeline: all('lifeline', (t) => t.saves.length + t.helps.length, (t) => t.saves.length + t.helps.length > 0, (v) => BADGE_LINES.lifeline(v)),
    clean: all('clean', okRolls, (t) => okRolls(t) >= 3 && !t.miss.length, (v) => BADGE_LINES.clean(v)),
    lost: all('lost', (t) => t.ok.filter((e) => e.kind === 'getaway' && e.shed).length, (t) => t.ok.some((e) => e.kind === 'getaway' && e.shed), () => BADGE_LINES.lost()),
  };
  return BADGE_ORDER.map((id) => found[id]).filter(Boolean);
}

const scoreOf = (t) => t.ok.length + t.ok.filter((e) => e.kind === 'getaway' && e.shed).length + t.saves.length * 2 + t.downs + t.helps.length + t.coverHits;
const andList = (xs) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`);

/**
 * The people block of a report. crew: [{ id, handle, role, place: 'inside' | 'overwatch' | 'wheels' | 'standby' }] for
 * everyone who went and came back (the dead have the wall panel); standby: { id, handle } when someone waited and was
 * never called; hurt: { [id]: { severity, days, missing } } for those hurt on this job; grew: { [id]: [{ text, bad? }] }.
 * Returns { standout, people[] (each with badges: ids), badges[] ({ id, holders, value, text }), standby, counts[] }: words from data/reportPeople.js, lines from the events.
 */
export function peopleOf(events, { crew = [], standby = null, hurt = {}, grew = {} }) {
  const tallies = new Map(crew.map((c) => [c.id, tallyFor(events, c.id)]));
  const total = [...tallies.values()].reduce((n, t) => n + t.dealt, 0);
  const most = Math.max(0, ...[...tallies.values()].map((t) => t.dealt));
  const rows = crew.map((c) => {
    const t = tallies.get(c.id);
    const h = hurt[c.id] ?? null;
    const topDealer = total > 0 && t.dealt === most;
    const score = scoreOf(t) + (topDealer ? 1 : 0) + (topDealer && t.dealt * 2 >= total ? 1 : 0);
    const bad = t.miss.filter(costly);
    // Hurt is a bad night, unless they were hurt taking hits for a crewmate: then it is said, but not held against them (owner, 2026-11-29).
    const badnight = (Boolean(h) && !t.coverHits) || bad.length > score;
    const word = badnight ? 'badnight' : score >= 2 && t.miss.length <= Math.floor(score / 3) ? 'sharp' : 'steady';
    // The line: what went wrong and what it cost, said plainly (owner, 2026-11-28); else their best moments.
    const hurtText = h ? (h.missing ? L.missing : L.hurt(h.severity, h.days)) : null;
    let pieces;
    if (badnight) {
      const worst = [...(bad.length ? bad : t.miss)].sort((a, b) => damage(b) - damage(a))[0];
      pieces = [worst?.report ?? worst?.text, hurtText].filter(Boolean);
    } else {
      const best = [...t.ok].filter((e) => e.report ?? e.text).sort((a, b) => margin(b) - margin(a))[0];
      pieces = [
        t.cover ? L.covered(t.cover, andList([...t.covered]) || 'the crew') : null,
        t.saves[0]?.report ?? (t.saves.length ? L.saved(t.saves[0].patient) : null),
        best?.report ?? best?.text,
        t.downs ? L.downs(t.downs) : null,
        topDealer ? L.dealt(t.dealt, total) : null,
        !t.saves.length && !best && t.helps[0]?.text,
      ].filter(Boolean);
      if (!pieces.length && t.miss.length) pieces = [t.miss[0].report ?? t.miss[0].text].filter(Boolean);
      if (!pieces.length) pieces = [c.place === 'standby' ? L.calledIn : QUIET_LINES[c.place] ?? QUIET_LINES.inside];
    }
    if (c.place === 'uncalled' && pieces[0] !== QUIET_LINES.uncalled) pieces.unshift(QUIET_LINES.uncalled); // nobody sent for them (2026-12-25)
    if (!badnight && hurtText) pieces.push(hurtText); // a hurt protector: the injury, said plainly
    const short = !badnight && hurtText ? `${firstSentence(pieces[0])} ${hurtText}` : badnight ? [firstSentence(pieces[0]), hurtText && pieces[0] !== hurtText ? hurtText : null].filter(Boolean).join(' ') : firstSentence(pieces[0]);
    return { id: c.id, handle: c.handle, role: c.role ?? null, place: c.place, word, wordText: W[word], line: pieces.join(' '), short, grew: grew[c.id] ?? [],
      score, margin: t.ok.reduce((n, e) => n + margin(e), 0), t,
      count: { id: c.id, handle: c.handle, ok: t.ok.length + t.saves.length, miss: t.miss.length, dealt: t.dealt, took: t.took, downs: t.downs } };
  });
  // One standout at most: the most the job turned on, never someone who had a bad night, and only if it was more than their part.
  const star = rows.filter((r) => r.word !== 'badnight' && r.score >= 2).sort((a, b) => b.score - a.score || b.margin - a.margin)[0] ?? null;
  if (star) { star.word = 'standout'; star.wordText = W.standout; }
  const order = { standout: 0, sharp: 1, steady: 2, badnight: 3 };
  const badges = badgesOf(rows, total);
  for (const r of rows) r.badges = badges.filter((b) => b.holders.includes(r.id)).map((b) => b.id);
  const people = [...rows].sort((a, b) => order[a.word] - order[b.word]).map(({ score, margin: _m, count, t: _t, ...r }) => r);
  return {
    standout: star?.id ?? null, people, badges,
    standby: standby ? { id: standby.id, handle: standby.handle, line: QUIET_LINES.standby } : null,
    counts: rows.map((r) => r.count),
  };
}
