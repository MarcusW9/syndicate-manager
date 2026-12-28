// The Save screen (slots, difficulty, look), and a new game's first screen (picking founders).
import { keyBtn } from './keybtn.js';
import { BORN_LEADER_LINE } from '../core/recruits.js';
import { NAMES } from '../config/names.js';
import { TRAITS } from '../data/traits.js';
import { jossIcon } from './art.js';
import { money } from '../core/money.js';
import { unreadableSave, listSlots, getActiveSlot, loadBackup, SLOT_COUNT, backupDue, getPref } from '../save/save.js';
import { FOUNDERS_TO_PICK } from '../core/recruits.js';
import { ratedStat } from '../core/crew.js';
import { esc, statName } from './shared.js';
import { polaroid } from './board.js';
import { TONG_NAME_MAX } from '../core/tongname.js';
import { state, V } from './view.js';
import { STATS } from '../core/development.js';
import { soundMode } from './sound.js';
import { musicMode } from './music.js';
import { FONTS, oflText } from './fontLicences.js';

// --- founders ------------------------------------------------------------
const FOUNDER_TILTS = ['-1.2deg', '0.8deg', '-0.6deg', '1deg', '-0.9deg', '0.5deg'];
const FOUNDER_PINS = ['#ff4f7b', '#36d6c3', '#f5b942', '#b48cff', '#5fe0a5', '#ff9a5a'];
/**
 * A new game's first screen: six candidates, pick three (DESIGN.md, 2026-10-28). Each one is a
 * polaroid (as on the squad board), with what the scouts and Joss know below.
 */
export function renderFounding() {
  const cands = state.founding.candidates;
  const picked = V.founderPick.filter((id) => cands.some((c) => c.id === id));
  const n = picked.length;
  const wages = cands.filter((c) => picked.includes(c.id)).reduce((sum, c) => sum + c.wage, 0);
  const names = picked.map((id) => cands.find((c) => c.id === id).handle);
  // The rated numbers, traits counted (core/crew.js ratedStat, the same the Crew tab shows), so a pick reads the same after it is made (2026-11-26).
  const best = (r) => STATS.filter((k) => r.stats[k] !== undefined).map((k) => [k, ratedStat(r, k)]).sort((a, b) => b[1] - a[1]).slice(0, 3);
  return `
    <section class="panel founding">
      <h1>Who's in?</h1>
      <div class="joss">
        <span class="joss__badge">${jossIcon({ mood: 'happy', size: 32 })}</span>
        <div class="joss__body">
          <span class="joss__name">${esc(NAMES.partner)}</span>
          <p class="joss__line">Six people are willing to work for street wages, but our room above the noodle shop only sleeps three. Pick the three you want to start the crew with. Once we have more beds, we can hire more.</p>
        </div>
      </div>
      <label class="tongname">
        <span class="tongname__label">Name your tong</span>
        <input id="tongname" class="tongname__input" type="text" maxlength="${TONG_NAME_MAX}" autocomplete="off" placeholder="${esc(NAMES.defaultTong)}" value="${esc(V.foundingTongName)}">
      </label>
      <ul class="founders" role="group" aria-label="Candidates: pick ${FOUNDERS_TO_PICK}">
        ${cands.map((r, i) => {
          const on = picked.includes(r.id);
          const full = !on && n >= FOUNDERS_TO_PICK;
          return `<li><button class="founder ${on ? 'is-on' : ''}" data-action="founder-toggle" data-id="${esc(r.id)}" aria-pressed="${on}" ${full ? 'disabled' : ''}>
            <span class="founder__file" style="--tilt:${FOUNDER_TILTS[i % 6]};--pin:${FOUNDER_PINS[i % 6]}">
              ${polaroid({ esc }, r)}
              ${on ? '<span class="founder__in">In</span>' : ''}
            </span>
            <span class="founder__about">
              <span class="founder__role">${esc(r.role)} · ${r.age}</span>
              <span class="founder__stats">${best(r).map(([k, v]) => `<span><b>${v}</b> ${esc(statName(k))}</span>`).join('')}</span>
              <span class="founder__line">${esc(r.origin)}</span>
              ${(r.scoutReport ?? '').includes(BORN_LEADER_LINE) ? `<span class="founder__line small">${esc(BORN_LEADER_LINE)}</span>` : ''}
              <span class="founder__traits muted small">${esc(r.traits.map((t) => TRAITS[t]?.name ?? t).join(' · '))}</span>
              <span class="founder__wage muted small">${money(r.wage)}/wk</span>
            </span>
          </button></li>`;
        }).join('')}
      </ul>
      ${founderTraits(cands)}
      <div class="planbar founding__bar">
        <p class="small">${n ? `<strong>${esc(names.join(', '))}</strong><br>` : ''}${n === FOUNDERS_TO_PICK ? `Wages ${money(wages)} a week. Rent ${money(state.rent)}, due Sunday.` : `Picked ${n} of ${FOUNDERS_TO_PICK}.`}</p>
        ${keyBtn(n === FOUNDERS_TO_PICK ? 'Start with these three' : `Pick ${FOUNDERS_TO_PICK - n} more`, 'data-action="found-crew"', { disabled: n !== FOUNDERS_TO_PICK })}
      </div>
    </section>`;
}

/** What the candidates' traits do, on a tap (the card itself is the pick button, so a trait can't open from it; 2026-11-26). */
function founderTraits(cands) {
  const ids = [...new Set(cands.flatMap((c) => c.traits))].filter((t) => TRAITS[t]);
  if (!ids.length) return '';
  return `<details class="pfold founding__traits">
        <summary>What their traits do</summary>
        <p class="muted small">The numbers on the cards already count them.</p>
        <dl class="founding__traitlist">${ids.map((t) => `<div><dt>${esc(TRAITS[t].name)}</dt><dd>${esc(TRAITS[t].desc)}</dd></div>`).join('')}</dl>
      </details>`;
}

// --- save --------------------------------------------------------------
const DIFFICULTIES = {
  story: { name: 'Story', desc: 'Nobody dies. Critically wounded runners always pull through.' },
  standard: { name: 'Standard', desc: 'Runners die only after a risk you were shown and took, such as pushing on with someone critically wounded. Backups can be restored.' },
  ironman: { name: 'Ironman', desc: 'As Standard, but no going back: no backups to restore, and older save files are refused.' },
};

/** A save that couldn't be opened, kept aside for slot n: what happened and the way back. */
function keptCard(n) {
  const kept = unreadableSave(n);
  if (!kept) return '';
  return `
      <div class="riskcard riskcard--kept">
        <p><strong>A saved game in slot ${n}${kept.day ? ` (day ${kept.day})` : ''} couldn't be opened.</strong> It's kept safe, apart from the game in the slot now.</p>
        <p class="muted small">${kept.newer ? 'It was saved by a newer version of the game than this one. Reload the page to update, then restore it.' : esc(kept.reason)}</p>
        <div class="kept__actions">
          <button class="btn btn--primary" data-action="kept-restore" data-id="${n}">Restore it</button>
          <button class="btn" data-action="kept-export" data-id="${n}">Download it</button>
          <button class="btn btn--danger" data-action="kept-discard" data-id="${n}">Throw away</button>
        </div>
      </div>`;
}

export function renderSettings() {
  const slots = listSlots();
  const active = getActiveSlot();
  const backup = state.difficulty === 'ironman' ? null : loadBackup();
  const lastExport = state.lastBackupDay ? `day ${state.lastBackupDay} (${state.day - state.lastBackupDay} days ago)` : 'never';

  const picker = V.newGameSlot ? `
      <div class="riskcard">
        <h2 class="nomargin">New game in slot ${V.newGameSlot}</h2>
        <p class="muted small">You start by picking three runners from six nobodies off the street. Pick a difficulty first.</p>
        <div class="segmented">
          ${Object.entries(DIFFICULTIES).map(([k, d]) => `
            <button class="seg" data-action="difficulty" data-id="${k}"><strong>${esc(d.name)}</strong><span>${esc(d.desc)}</span></button>`).join('')}
        </div>
        <button class="btn btn--ghost" data-action="cancel-new">Cancel</button>
      </div>` : '';

  return `
    <section class="panel">
      <h1>Save</h1>
      <p class="body">The game saves automatically after every action, in this browser only.</p>
      ${Array.from({ length: SLOT_COUNT }, (_, i) => keptCard(i + 1)).join('')}

      <div class="cols2">
      <div>
      <h2>Slots</h2>
      <ul class="list">
        ${slots.map((sl) => `
          <li class="slot ${sl.slot === active ? 'is-active' : ''}">
            <div class="slot__info">
              <strong>Slot ${sl.slot}${sl.slot === active ? ' · playing' : ''}</strong>
              <span class="muted small">${sl.empty ? 'Empty' : `${esc(DIFFICULTIES[sl.difficulty]?.name ?? sl.difficulty)} · day ${sl.day} · ${money(sl.cash)} · ${sl.crew} crew`}</span>
            </div>
            <div class="slot__actions">
              ${!sl.empty && sl.slot !== active ? `<button class="btn" data-action="slot-load" data-id="${sl.slot}">Play</button>` : ''}
              <button class="btn" data-action="slot-new" data-id="${sl.slot}">New</button>
              ${!sl.empty && sl.slot !== active ? `<button class="btn btn--danger" data-action="slot-delete" data-id="${sl.slot}">Delete</button>` : ''}
            </div>
          </li>`).join('')}
      </ul>
      ${picker}
      </div>

      <div>
      <h2>Backups</h2>
      <div class="riskcard">
        <p>Last exported: <strong>${lastExport}</strong>.${backupDue(state) ? ' <span class="warntext">Time for a backup.</span>' : ''}</p>
        <p class="muted small">Browsers can clear stored data, especially Safari on iPhone after about a week away. An exported file is the only safe copy.</p>
        <button class="btn btn--block" data-action="export">Export save file</button>
        <button class="btn btn--block" data-action="import">Load save file into this slot</button>
      </div>
      ${state.difficulty === 'ironman'
        ? '<p class="muted small">Ironman: no automatic backups, and older copies of this run are refused.</p>'
        : backup ? `
      <div class="riskcard">
        <p>Automatic backup: <strong>day ${backup.day}</strong> (taken at the start of each in-game week).</p>
        <button class="btn btn--block" data-action="restore-backup" ${backup.day === state.day ? 'disabled' : ''}>Restore backup from day ${backup.day}</button>
      </div>` : ''}
      </div>
      </div>

      <h2>Look</h2>
      <div class="riskcard">
        <p>Colours: <strong>${getPref('theme-red') ? 'red channel' : 'cyan'}</strong></p>
        <p class="muted small">Cyan is the standard look. Red channel turns the frame red (headings, lines, tabs) and keeps cyan for what is picked and for money. This only changes how the game looks, and is kept on this device, not in the save.</p>
        <div class="segmented segmented--grid">
          <button class="seg ${getPref('theme-red') ? '' : 'is-on'}" data-action="theme" data-id="cyan" aria-pressed="${!getPref('theme-red')}"><strong>Cyan</strong><span>Standard</span></button>
          <button class="seg ${getPref('theme-red') ? 'is-on' : ''}" data-action="theme" data-id="red" aria-pressed="${getPref('theme-red')}"><strong>Red channel</strong><span>Red frame</span></button>
        </div>
      </div>
      <div class="riskcard">
        <p>Today: <strong>${getPref('today-classic') ? 'classic inbox' : getPref('today-desk') ? 'the desk' : 'the dispatcher'}</strong></p>
        <p class="muted small">The dispatcher highlights what needs an answer and lists unread reports separately. It shows the week in a row and your crews on the map. The desk shows the same as cards with a news log. The classic inbox lists every message as mail. This only changes how Today looks, and is kept on this device, not in the save.</p>
        <div class="segmented segmented--grid">
          <button class="seg ${!getPref('today-classic') && !getPref('today-desk') ? 'is-on' : ''}" data-action="today-layout" data-id="dispatch" aria-pressed="${!getPref('today-classic') && !getPref('today-desk')}"><strong>The dispatcher</strong><span>New</span></button>
          <button class="seg ${!getPref('today-classic') && getPref('today-desk') ? 'is-on' : ''}" data-action="today-layout" data-id="desk" aria-pressed="${!getPref('today-classic') && getPref('today-desk')}"><strong>The desk</strong><span>Cards and a log</span></button>
          <button class="seg ${getPref('today-classic') ? 'is-on' : ''}" data-action="today-layout" data-id="classic" aria-pressed="${getPref('today-classic')}"><strong>Classic inbox</strong><span>Every message</span></button>
        </div>
      </div>
      <div class="riskcard">
        <p>New fight look: <strong>${getPref('fight-look') ? 'on' : 'off'}</strong></p>
        <p class="muted small">Shows jobs in the Docks, in Old Town and inside Glass Heights towers with small people in place of the round portraits, on a map seen from a slight tilt. Jobs everywhere else look the same as before. It is still being built. This only changes how fights look, and is kept on this device, not in the save.</p>
        <div class="segmented segmented--grid">
          <button class="seg ${getPref('fight-look') ? '' : 'is-on'}" data-action="fight-look" data-id="old" aria-pressed="${!getPref('fight-look')}"><strong>Off</strong><span>Portraits</span></button>
          <button class="seg ${getPref('fight-look') ? 'is-on' : ''}" data-action="fight-look" data-id="new" aria-pressed="${!!getPref('fight-look')}"><strong>On</strong><span>Small people</span></button>
        </div>
      </div>
      <div class="riskcard">
        <p>Fight sound: <strong>${{ on: 'on', big: 'big moments only', off: 'off' }[soundMode()]}</strong></p>
        <p class="muted small">Shots, hits and falls as a fight plays on the map. Big moments are the long rifle, explosions, critical hits, falls, the alarm and the fight's end. At Fast speed you only hear those, and at Resolve only the end. Kept on this device, not in the save.</p>
        <div class="segmented segmented--grid">
          ${[['on', 'On', 'Everything'], ['big', 'Big moments', 'Only the big ones'], ['off', 'Off', 'Silent']].map(([id, name, sub]) => `<button class="seg ${soundMode() === id ? 'is-on' : ''}" data-action="sound-mode" data-id="${id}" aria-pressed="${soundMode() === id}"><strong>${name}</strong><span>${sub}</span></button>`).join('')}
        </div>
      </div>
      <div class="riskcard">
        <p>Music: <strong>${{ on: 'on', quiet: 'quiet', off: 'off' }[musicMode()]}</strong></p>
        <p class="muted small">Slow, quiet music behind the tabs, with its own track while your runners are on a job. Drums join in when a fight starts. Kept on this device, not in the save.</p>
        <div class="segmented segmented--grid">
          ${[['on', 'On', 'Normal volume'], ['quiet', 'Quiet', 'In the background'], ['off', 'Off', 'Silent']].map(([id, name, sub]) => `<button class="seg ${musicMode() === id ? 'is-on' : ''}" data-action="music-mode" data-id="${id}" aria-pressed="${musicMode() === id}"><strong>${name}</strong><span>${sub}</span></button>`).join('')}
        </div>
      </div>

      <h2>Credits</h2>
      <div class="riskcard credits">
        <p class="small">Sound effects: <a href="https://developers.meta.com/vr/downloads/package/oculus-audio-pack-1/" target="_blank" rel="noopener">"Oculus Audio Pack 01"</a> by Oculus VR, LLC, licensed under <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>. Mixed into this game's own sounds. The guns, the rest of the effects and the music were made for this game.</p>
        <p class="small">Fonts: ${FONTS.map((f) => `<strong>${esc(f.name)}</strong>${f.note ? ` (${esc(f.note)})` : ''}, ${esc(f.copyright)}`).join('<br>')}</p>
        <details class="credits__licence"><summary>Read the font licence</summary><pre>${esc(oflText())}</pre></details>
      </div>

      <p class="muted small">Playing: ${esc(DIFFICULTIES[state.difficulty]?.name ?? state.difficulty)} · Save format v${state.version} · ${SLOT_COUNT} slots</p>
    </section>`;
}
