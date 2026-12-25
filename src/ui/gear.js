// Gear screens (PLAN-CORE-LOOP.md, slice 5): the armoury (the stash and what you can buy) and a
// runner's loadout with the sheet that fills a slot. Markup only; app.js owns the clicks
// (data-action) and core/gear.js the rules.
//
// ui: helpers from app.js { esc, money, face, statusChip }.

import { keyBtn } from './keybtn.js';
import { GEAR, SLOTS, TIERS, APEX_GEAR, perkById, perksOf, apexSwapOut, carried, itemName, itemTitle, buyPrice, sellPrice, canChangeGear, kitsFor, sidearmStats, placeOf, cellsOf, fitsAt, firstFit, bagUsed, unseenGear } from '../core/gear.js';
import { bestTaker } from '../core/loot.js';
import { BAG, SOCKETS, BASE_TIER } from '../data/gear.js';
import { hitOf, soakOf } from '../core/fight.js';
import { lineText } from '../core/fighttext.js';
import { FIGHT, LINER } from '../data/fights.js';
import { HAS_LOOKS, lookText } from '../core/looks.js';
import { gearGlyph } from './icons.js';
import { gearArt } from './art.js';
import { statLabel } from '../data/stats.js';
import { money } from '../core/money.js';

/** What an item does, in a few words: "Combat +1", "On overwatch: 2 shots a job, using marksmanship". */
export function itemEffect(item) {
  const g = GEAR[item.type];
  const step = TIERS[item.tier]?.step ?? 0;
  if (g.overwatch) return `On overwatch: ${g.overwatch.everyRound ? 'every round of a fight' : `${g.overwatch.uses} ${item.type === 'rifle' ? 'shots' : 'actions'} a job`}, using ${statLabel(g.overwatch.stat).toLowerCase()}${step ? ` (+${step})` : ''}`;
  // A sidearm: its own strengths (frame and quirk): "Aim +2 · damage 2 · deals 10 HP (20 on a critical hit) · light and accurate · true sights".
  // A folding bow (2026-12-07): its fight numbers, then the stealth it gives and the fold.
  // A Liner (2026-12-10): its fight numbers, then Bank and the heat it draws.
  if (g.liner) return [`Marksmanship · damage ${g.damage + step}`, lineText('view.hit', { hit: hitOf(g.damage + step), strong: hitOf(g.damage + step) * FIGHT.strongMult }).replace(/^./, (c) => c.toLowerCase()), `pierces ${g.pierce}`, `banks into one more for ${hitOf(Math.max(1, g.damage + step - LINER.bankLess))} HP`, `heat +${g.heat} when fired`].join(' · ');
  // A shotgun (2026-12-16): its fight numbers, the cone, and the heat it draws.
  if (g.shotgun) return [`Shooting · damage ${g.damage + step}`, lineText('view.hit', { hit: hitOf(g.damage + step), strong: hitOf(g.damage + step) * FIGHT.strongMult }).replace(/^./, (c) => c.toLowerCase()), 'hits everyone in its cone, less further off', `heat +${g.heat} when fired`].join(' · ');
  if (g.bow) return [`Marksmanship · damage ${g.damage + step}`, lineText('view.hit', { hit: hitOf(g.damage + step), strong: hitOf(g.damage + step) * FIGHT.strongMult }).replace(/^./, (c) => c.toLowerCase()), `−${g.closeRange} up close`, `stealth +${(g.bonus?.stealth ?? 0) + step}`, 'folds to 1 space'].join(' · ');
  // An assault rifle (2026-12-10): its fight numbers.
  if (g.aim && !g.overwatch) return [`Marksmanship · damage ${g.damage + step}`, lineText('view.hit', { hit: hitOf(g.damage + step), strong: hitOf(g.damage + step) * FIGHT.strongMult }).replace(/^./, (c) => c.toLowerCase()), `−${g.closeRange} up close`, 'no overwatch'].join(' · ');
  const s = sidearmStats(item);
  if (s) return [`Aim ${s.aim >= 0 ? '+' : '−'}${Math.abs(s.aim)}`, `damage ${s.damage}`, lineText('view.hit', { hit: hitOf(s.damage), strong: hitOf(s.damage) * FIGHT.strongMult }).replace(/^./, (c) => c.toLowerCase()), s.pierce ? `pierces ${s.pierce}` : null, s.trait, s.quirk].filter(Boolean).join(' · ');
  const bonus = Object.entries(g.bonus ?? {}).map(([s, v]) => `${statLabel(s).toLowerCase()} +${v + step}`);
  if (g.armour) bonus.push(lineText('view.soak', { soak: soakOf(g.armour + step) }).replace(/^./, (c) => c.toLowerCase())); // armour as a flat soak (2026-11-19): the fight's own number
  return bonus.join(' · ').replace(/^./, (c) => c.toUpperCase());
}

/**
 * The item's tier as a short coloured tag (the tier's name is always in the text; the colour is
 * only extra: data/gear.js TIERS, --tier-* tokens in styles.css). An item with no tier is Standard.
 */
export function tierTag(item) {
  const id = TIERS[item?.tier] ? item.tier : BASE_TIER;
  const t = TIERS[id];
  return `<span class="tiertag tiertag--${t.colour}" data-tier="${id}">${t.name}</span>`;
}

/**
 * The tier as the colour of the picture's outline (owner, 2026-11-14): a picture carries its tier in
 * its frame, so the tag is only drawn where there is no picture (`tagIfBare`). Standard keeps the plain frame.
 */
export const tierFrame = (item) => `tierframe tierframe--${(TIERS[item?.tier] ?? TIERS[BASE_TIER]).colour}`;
const tagIfBare = (item, carrier = null) => (gearArt(item, { carrier, width: 96 }) ? '' : tierTag(item));

/**
 * An item's perks (Custom 1, Premium 2, or a named Apex piece's one unique perk; data/gearPerks.js, data/apexGear.js) as a
 * list under its row: each perk's name is always shown, and tapping it opens its line (a native <details>, so no hover,
 * and the tap target is the whole 44px row). Takes an item, or a list of perk ids (the report's loot line). Empty if none.
 */
export function perkList(source, tier = source?.tier) {
  const perks = (Array.isArray(source) ? source.map(perkById) : perksOf(source)).filter(Boolean);
  if (!perks.length) return '';
  const colour = TIERS[tier]?.colour ?? 'grey';
  return `<ul class="perks perks--${colour}" aria-label="Perks">${perks.map((p) => `<li><details class="perk"><summary><span class="perk__name">${p.name}</span></summary><p class="perk__desc small">${p.desc}</p></details></li>`).join('')}</ul>`;
}
/** A named Apex piece's history, as a line of plain text under its name (an item, or a piece's id). Empty for anything else. */
export function apexHistory(source) {
  const piece = APEX_GEAR[typeof source === 'string' ? source : source?.apex];
  return piece ? `<span class="apex__history small">${piece.history}</span>` : '';
}
/** Just the perk names, for a tile that is itself a button (nothing to open inside it). */
const perkNames = (item) => perksOf(item).map((p) => p.name).join(' · ');

const glyphFor = (item) => gearGlyph(item.type, GEAR[item.type].slot);

/** The item's picture for a row: its drawing (ui/art.js) where it has one, else its line icon. */
const thumb = (item, carrier = null) => {
  const art = gearArt(item, { carrier, width: 96 });
  return art ? `<span class="gearrow__art ${tierFrame(item)}" aria-hidden="true">${art}</span>` : `<span class="gearrow__icon" aria-hidden="true">${glyphFor(item)}</span>`;
};

/** One item as a row: name, what it does, and an action button. */
function itemRow(ui, item, { action, label, sub = '', disabled = false, id = item.uid, carrier = null }) {
  const { esc } = ui;
  return `
    <li class="gearrow">
      ${thumb(item, carrier)}
      <span class="gearrow__main"><span class="gearrow__head"><strong>${esc(itemTitle(item))}</strong>${tagIfBare(item, carrier)}</span>
        <span class="gearrow__eff">${esc(itemEffect(item))}</span>
        ${apexHistory(item)}
        ${lookText(item) ? `<span class="gearrow__sub muted small">${item.name ? `${esc(itemName(item))} · ` : ''}${esc(lookText(item))}</span>` : ''}
        ${sub ? `<span class="gearrow__sub ${item.apex ? 'apex__swap' : 'muted'} small">${sub}</span>` : ''}</span>
      ${action ? `<button class="btn gearrow__btn" data-action="${action}" data-id="${esc(id)}" ${action === 'open-op' ? 'data-tab="gear"' : ''} ${item.tier ? `data-tier="${esc(item.tier)}"` : ''} ${disabled ? 'disabled' : ''}>${esc(label)}</button>` : ''}
      ${perkList(item)}
    </li>`;
}

/** An item for sale: what it does, then a button per tier ("Standard ¥2,500", "Verified +1 ¥6,250"). */
function buyRow(ui, state, type) {
  const { esc, money } = ui;
  const g = GEAR[type];
  return `
    <li class="gearrow gearrow--buy">
      ${thumb({ type, tier: BASE_TIER })}
      <span class="gearrow__main"><span class="gearrow__head"><strong>${esc(g.name)}</strong></span>
        <span class="gearrow__eff">${esc(itemEffect({ type, tier: BASE_TIER }))}</span>
        <span class="gearrow__sub muted small">${esc(g.desc)}</span></span>
      <span class="gearrow__buy">${Object.entries(TIERS).filter(([, t]) => t.sold).map(([tier, t]) => `<button class="btn gearrow__btn gearrow__btn--tier tiertag--${t.colour}" data-action="buy" data-id="${esc(type)}" data-tier="${esc(tier)}" ${state.cash < buyPrice(state, type, tier) ? 'disabled' : ''} aria-label="Buy a ${esc(t.name.toLowerCase())} ${esc(g.name.toLowerCase())} for ${esc(money(buyPrice(state, type, tier)))}">${esc(t.name)}${t.step ? ` +${t.step}` : ''} ${esc(money(buyPrice(state, type, tier)))}</button>`).join('')}</span>
    </li>`;
}

/** One of this week's rifles: drawn under the safehouse lamp, its name, and one price. */
function offerRow(ui, state, offer) {
  const { esc, money } = ui;
  const price = buyPrice(state, offer.type, offer.tier, offer);
  return `
    <li class="gearrow gearrow--buy">
      ${thumb(offer)}
      <span class="gearrow__main"><span class="gearrow__head"><strong>${esc(offer.name)}</strong>${tagIfBare(offer)}</span>
        <span class="gearrow__eff">${esc(itemEffect(offer))}</span>
        <span class="gearrow__sub muted small">${esc(itemName(offer))} · ${esc(lookText(offer))}</span></span>
      <span class="gearrow__buy"><button class="btn gearrow__btn" data-action="buy-offer" data-id="${esc(offer.oid)}" ${state.cash < price ? 'disabled' : ''} aria-label="Buy the ${esc(offer.name)} for ${esc(money(price))}">${esc(money(price))}</button></span>
    </li>`;
}

// The armoury's groups for the stash (2026-11-21): guns split by kind, then the slots.
const STASH_GROUPS = [
  ['rifles', 'Rifles', (i) => i.type === 'rifle' || i.type === 'assault'], // long and assault (2026-12-10)
  ['sidearms', 'Sidearms', (i) => i.type === 'pistol'],
  ['bows', 'Bows', (i) => i.type === 'bow'], // the folding bow (2026-12-07)
  ['liners', 'Liners', (i) => i.type === 'liner'], // the laser blaster (2026-12-10)
  ['shotguns', 'Shotguns', (i) => i.type === 'shotgun'], // 2026-12-16
  ['close', 'Close weapons', (i) => !!GEAR[i.type]?.close], // the nunchaku (2026-12-02)
  ['armour', 'Armour', (i) => GEAR[i.type]?.slot === 'armour'],
  ['tools', 'Tools and kit', (i) => !['rifle', 'assault', 'pistol', 'bow', 'liner', 'shotgun'].includes(i.type) && !GEAR[i.type]?.close && ['weapon', 'tool'].includes(GEAR[i.type]?.slot)],
  ['implants', 'Implants', (i) => GEAR[i.type]?.slot === 'implant'],
];
const TIER_ORDER = Object.keys(TIERS);
const bestFirst = (a, b) => TIER_ORDER.indexOf(b.tier ?? BASE_TIER) - TIER_ORDER.indexOf(a.tier ?? BASE_TIER) || sellPrice(b) - sellPrice(a);
export const ARMOURY_TABS = ['stash', 'carried', 'shop'];

/**
 * The armoury (owner, 2026-11-21: sub-tabs). Stash: what nobody carries, by kind, best first (sell it, or
 * put it on someone from their page). Carried: each runner and what they have on them (their Gear tab
 * one tap away). Shop: this week's guns, then the rest by slot. ui.tab picks the sub-tab.
 */
export function renderArmoury(ui, state) {
  const { esc, money } = ui;
  const stash = state.stash ?? [];
  const crew = state.crew.filter((op) => carried(op).length);
  const worn = crew.reduce((n, op) => n + carried(op).length, 0);
  const tab = ARMOURY_TABS.includes(ui.tab) ? ui.tab : 'stash';
  const groups = STASH_GROUPS.map(([k, name, test]) => [k, name, stash.filter(test).sort(bestFirst)]).filter(([, , l]) => l.length);
  const other = stash.filter((i) => !STASH_GROUPS.some(([, , test]) => test(i)));
  if (other.length) groups.push(['other', 'Other', other.sort(bestFirst)]);
  const tabs = ui.subTabs ? ui.subTabs('Armoury sections', 'armoury-tab', [['stash', 'Stash', stash.length], ['carried', 'Carried', worn], ['shop', 'Shop']], tab) : '';
  const body = {
    stash: () => {
      const pick = ui.sellPick; // sell mode (option C, 2026-11-22): rows become ticks, a bar sells them all
      return `
      <div class="stashhead">
        <p class="muted small">${pick ? 'Tick what to sell.' : 'Nobody is carrying these. Tap one to give it to someone or sell it.'}</p>
        ${stash.length ? `<button class="btn btn--ghost btn--small" data-action="sell-mode">${pick ? 'Done' : 'Sell…'}</button>` : ''}
      </div>
      ${groups.length ? groups.map(([k, name, list]) => `
        <h3 class="gear__slot">${esc(name)} <span class="muted">· ${list.length}</span></h3>
        <ul class="list list--plain stashlist">${list.map((item) => (pick ? stashTick(ui, item, pick.includes(item.uid)) : stashRow(ui, item))).join('')}</ul>`).join('')
        : '<p class="muted small">The stash is empty. What you buy, find or take off someone waits here.</p>'}
      ${pick ? sellBar(ui, stash.filter((i) => pick.includes(i.uid))) : ''}`;
    },
    carried: () => `
      <p class="muted small">Gear stays on whoever carries it, job after job. Tap someone to change what they carry.</p>
      ${crew.length ? `<ul class="list list--plain carriedlist">${crew.map((op) => `
        <li><button class="row carriedrow" data-action="open-op" data-tab="gear" data-id="${esc(op.id)}">
          ${ui.face ? ui.face(op, 'sm') : ''}
          <span class="row__main"><strong>${esc(op.handle)}</strong> <span class="muted small">${esc(op.role)}</span><br>
            <span class="small">${carried(op).map((i) => esc(itemTitle(i))).join(' · ')}</span></span>
          <span class="row__meta small">Gear ›</span></button></li>`).join('')}</ul>`
        : '<p class="muted small">Nobody is carrying anything yet.</p>'}
      ${state.crew.length > crew.length ? `<p class="muted small">Carrying nothing: ${state.crew.filter((op) => !carried(op).length).map((op) => esc(op.handle)).join(', ')}.</p>` : ''}`,
    shop: () => {
      const forSale = Object.keys(GEAR).filter((type) => !HAS_LOOKS[type]); // guns come from the weekly shelf
      const offers = state.armoury?.offers ?? [];
      const bySlot = (list, slotOf) => Object.entries(SLOTS).map(([slot, s]) => [s.name, list.filter((x) => slotOf(x) === slot)]).filter(([, l]) => l.length);
      return `
      <p class="muted small">${money(state.cash)} in hand. Overwatch needs a long rifle, a drone or a cyberdeck.</p>
      ${[[['rifle', 'assault'], "This week's rifles"], [['pistol'], "This week's sidearms"], [['bow'], "This week's bows"], [['liner'], "This week's Liners"], [['shotgun'], "This week's shotguns"]].map(([types, title]) => {
        const shelf = offers.filter((o) => types.includes(o.type)); // long and assault rifles on one shelf (2026-12-10)
        return `<h3 class="gear__slot">${title}</h3>
      ${shelf.length ? `<ul class="list list--plain gearlist">${shelf.map((o) => offerRow(ui, state, o)).join('')}</ul>` : '<p class="muted small">Sold out.</p>'}`;
      }).join('')}
      <p class="muted small">New guns, bows, Liners and shotguns come in every Monday, each one different.</p>
      ${bySlot(forSale, (type) => GEAR[type].slot).map(([name, list]) => `
        <h3 class="gear__slot">${esc(name)}</h3>
        <ul class="list list--plain gearlist">${list.map((type) => buyRow(ui, state, type)).join('')}</ul>`).join('')}`;
    },
  }[tab]();
  // On Tong › Armoury: the ledger in an instrument panel (owner's pick C, docs/mockups/2026-12-07-tong/, 2026-12-08).
  if (ui.embedded) return armouryPanel(ui, state, { tab, stash, groups, crew, worn });
  // Alone it keeps a heading.
  return `
    <section class="${ui.embedded ? 'armoury' : 'panel'}">
      ${ui.embedded ? '' : `<button class="btn btn--ghost" data-action="back">← ${ui.esc(ui.backLabel ?? 'Crew')}</button>
      <h1>Armoury</h1>`}
      ${tabs}
      <div class="armoury__body armoury__body--${tab}">${body}</div>
    </section>
    ${tab === 'stash' && ui.stashOpen ? stashSheet(ui, state, ui.stashOpen) : ''}`;
}

/**
 * Tong › Armoury as the ledger (2026-12-08, the owner's pick C of docs/mockups/2026-12-07-tong/): one instrument panel whose head
 * holds Stash · Carried · Shop as filter cells with their counts. Stash: rows grouped by kind (the picture, the name and what it does,
 * the tier and perks, what the fence pays); a tap opens the item's sheet as before. Carried: a row per runner. Shop: this week's guns,
 * then the rest by slot, as rows with their buy buttons.
 */
function armouryPanel(ui, state, { tab, stash, groups, crew, worn }) {
  const { esc, money } = ui;
  const cell = (k, name, n) => `<button class="${k === tab ? 'is-on' : ''}" data-action="armoury-tab" data-id="${k}" aria-pressed="${k === tab}">${esc(name)}${n != null ? `<small>${n}</small>` : ''}</button>`;
  const title = { stash: `${stash.length} in the stash`, carried: `${worn} carried`, shop: `${money(state.cash)} in hand` }[tab];
  const grp = (name, n) => `<h3 class="tx-grp"><b>${esc(name)}</b>${n != null ? ` // ${n}` : ''}</h3>`;
  const pick = ui.sellPick;
  const body = {
    stash: () => `
      <div class="tx-intro tx-intro--row"><p>${pick ? 'Tick what to sell.' : 'Nobody is carrying these. Tap one to give it to someone or sell it.'}</p>
        ${stash.length ? `<button class="tx-btn tx-btn--ghost" data-action="sell-mode">${pick ? 'Done' : 'Sell…'}</button>` : ''}</div>
      ${groups.length ? groups.map(([, name, list]) => `${grp(name, list.length)}
        <ul class="tx-tbl">${list.map((item) => (pick ? stashTick(ui, item, pick.includes(item.uid)) : stashRow(ui, item))).join('')}</ul>`).join('')
        : '<p class="tx-intro">The stash is empty. What you buy, find or take off someone waits here.</p>'}
      ${pick ? sellBar(ui, stash.filter((i) => pick.includes(i.uid))) : ''}`,
    carried: () => `
      <p class="tx-intro">Gear stays on whoever carries it, job after job. Tap someone to change what they carry.</p>
      ${crew.length ? `<ul class="tx-tbl">${crew.map((op) => `
        <li><button class="tx-crow" data-action="open-op" data-tab="gear" data-id="${esc(op.id)}">
          ${ui.face ? ui.face(op, 'sm') : ''}
          <span class="tx-crow__who"><span class="tx-cap">${esc(op.handle)}</span><span class="tx-sub">${esc(op.role)}</span></span>
          <span class="tx-chips">${carried(op).map((i) => `<span class="tx-chip tx-chip--tier stashrow--${(TIERS[i.tier] ?? TIERS[BASE_TIER]).colour}">${esc(itemTitle(i))}</span>`).join('')}</span>
          <span class="tx-go">Gear ›</span></button></li>`).join('')}</ul>`
        : '<p class="tx-intro">Nobody is carrying anything yet.</p>'}
      ${state.crew.length > crew.length ? `<p class="tx-intro">Carrying nothing: ${state.crew.filter((op) => !carried(op).length).map((op) => esc(op.handle)).join(', ')}.</p>` : ''}`,
    shop: () => {
      const forSale = Object.keys(GEAR).filter((type) => !HAS_LOOKS[type]);
      const offers = state.armoury?.offers ?? [];
      const bySlot = (list, slotOf) => Object.entries(SLOTS).map(([slot, s]) => [s.name, list.filter((x) => slotOf(x) === slot)]).filter(([, l]) => l.length);
      return `
      <p class="tx-intro">Overwatch needs a long rifle, a drone or a cyberdeck. New guns, bows, Liners and shotguns come in every Monday, each one different.</p>
      ${[[['rifle', 'assault'], "This week's rifles"], [['pistol'], "This week's sidearms"], [['bow'], "This week's bows"], [['liner'], "This week's Liners"], [['shotgun'], "This week's shotguns"]].map(([types, t]) => {
        const shelf = offers.filter((o) => types.includes(o.type)); // long and assault rifles on one shelf, as in the other look
        return `${grp(t, shelf.length)}${shelf.length ? `<ul class="tx-tbl tx-shop">${shelf.map((o) => offerRow(ui, state, o)).join('')}</ul>` : '<p class="tx-intro">Sold out.</p>'}`;
      }).join('')}
      ${bySlot(forSale, (type) => GEAR[type].slot).map(([name, list]) => `${grp(name)}
        <ul class="tx-tbl tx-shop">${list.map((type) => buyRow(ui, state, type)).join('')}</ul>`).join('')}`;
    },
  }[tab]();
  return `
    <section class="jx-panel armoury tx-arm" aria-label="Armoury">
      <div class="jx-ph"><h2 class="jx-ph__t"><span class="jx-ph__pre" aria-hidden="true">Armoury // </span>${esc(title)}</h2>
        <nav class="tx-filter" aria-label="Armoury sections">${cell('stash', 'Stash', stash.length)}${cell('carried', 'Carried', worn)}${cell('shop', 'Shop')}</nav></div>
      <div class="armoury__body armoury__body--${tab}">${body}</div>
    </section>
    ${tab === 'stash' && ui.stashOpen ? stashSheet(ui, state, ui.stashOpen) : ''}`;
}

/** A stash item as one short row (owner's pick A, 2026-11-21): picture, name, the key line; its tier on the left edge. Tap: the sheet. */
function stashRow(ui, item) {
  const { esc } = ui;
  const perks = perksOf(item).length;
  return `<li><button class="row stashrow stashrow--${(TIERS[item.tier] ?? TIERS[BASE_TIER]).colour}" data-action="stash-open" data-id="${esc(item.uid)}" aria-label="${esc(itemTitle(item))}: ${esc(itemEffect(item))}. Tap to give it to someone or sell it.">
    ${thumb(item)}
    <span class="stashrow__main"><strong class="stashrow__name">${esc(itemTitle(item))}${item.unseen ? ' <span class="newtag">New</span>' : ''}</strong>
      <span class="stashrow__eff small">${esc(itemEffect(item))}${perks ? `<span class="stashrow__perksin"> · ${perks} perk${perks > 1 ? 's' : ''}</span>` : ''}</span></span>
    <span class="stashrow__tier" aria-hidden="true"><b>${esc((TIERS[item.tier] ?? TIERS[BASE_TIER]).name)}</b>${perks ? `<br>${perks} perk${perks > 1 ? 's' : ''}` : ''}</span>
    <span class="stashrow__price" aria-hidden="true">${esc(ui.money(sellPrice(item)))}</span>
    <span class="stashrow__go" aria-hidden="true">›</span>
  </button></li>`;
}

/** A stash row in sell mode: a tick, the picture, name and key line, and what the fence pays. */
function stashTick(ui, item, on) {
  const { esc, money } = ui;
  return `<li><button class="row stashrow stashrow--tick stashrow--${(TIERS[item.tier] ?? TIERS[BASE_TIER]).colour} ${on ? 'is-on' : ''}" data-action="sell-tick" data-id="${esc(item.uid)}" aria-pressed="${on}" aria-label="${esc(itemTitle(item))}, sells for ${esc(money(sellPrice(item)))}. ${on ? 'Ticked' : 'Tap to tick'}.">
    <span class="stashrow__box" aria-hidden="true">${on ? '✓' : ''}</span>
    ${thumb(item)}
    <span class="stashrow__main"><strong class="stashrow__name">${esc(itemTitle(item))}${item.unseen ? ' <span class="newtag">New</span>' : ''}</strong>
      <span class="stashrow__eff small">${esc(itemEffect(item))}</span></span>
    <span class="stashrow__price small">${esc(money(sellPrice(item)))}</span>
  </button></li>`;
}

/** The sell bar under the stash in sell mode: how many are ticked and Sell them for the total. */
function sellBar(ui, picked) {
  const { money } = ui;
  const total = picked.reduce((n, i) => n + sellPrice(i), 0);
  return `<div class="planbar sellbar">
      <div class="planbar__read"><span class="planbar__why">${picked.length ? `${picked.length} picked` : 'Nothing ticked yet'}</span></div>
      ${keyBtn(picked.length ? `Sell ${picked.length} · ${money(total)}` : 'Sell', 'data-action="sell-picked"', { disabled: !picked.length })}
    </div>`;
}

/** Who could take this item now, and what it would do (armour swaps with what they wear). */
function takers(state, item) {
  const where = placeOf(item.type);
  return state.crew.filter((op) => !op.freelance).map((op) => {
    const g = op.gear ?? {};
    const can = canChangeGear(state, op);
    let fit = { ok: true, note: '' };
    if (!can.ok) fit = { ok: false, note: `${can.reason}` };
    else if (where === 'bag' && !firstFit(op, item)) fit = { ok: false, note: 'no room in their bag' };
    else if (where === 'implant' && ((g.implants ?? []).length >= SOCKETS || (g.implants ?? []).some((i) => i.type === item.type))) fit = { ok: false, note: (g.implants ?? []).some((i) => i.type === item.type) ? 'already has one' : 'no free socket' };
    else if (where === 'armour' && g.armour) fit = { ok: true, note: `swaps for their ${itemTitle(g.armour).toLowerCase()}` };
    return { op, ...fit };
  }).sort((a, b) => b.ok - a.ok);
}

/** The stash item's sheet: the full look and perks, Give to… (anyone it fits), and Sell. */
function stashSheet(ui, state, uid) {
  const { esc, money } = ui;
  const item = (state.stash ?? []).find((i) => i.uid === uid);
  if (!item) return '';
  const who = takers(state, item);
  return `
    <div class="scrim" data-action="stash-close"></div>
    <div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(itemTitle(item))}">
      <div class="sheet__head">
        <div><h2 class="sheet__title">${esc(itemTitle(item))}</h2></div>
        <button class="btn btn--ghost sheet__x" data-action="stash-close" aria-label="Close">✕</button>
      </div>
      <ul class="list list--plain gearlist">${itemRow(ui, item, {})}</ul>
      <button class="btn btn--ghost btn--block" data-action="sell" data-id="${esc(item.uid)}">Sell for ${esc(money(sellPrice(item)))}</button>
      <h3 class="sheet__group">Give to <span>it goes on them now</span></h3>
      <ul class="list list--plain givelist">${who.map(({ op, ok, note }) => `<li><button class="row giverow" data-action="stash-give" data-id="${esc(`${item.uid}|${op.id}`)}" ${ok ? '' : 'disabled'}>
        ${ui.face ? ui.face(op, 'sm') : ''}<span class="row__main"><strong>${esc(op.handle)}</strong> <span class="muted small">${esc(op.role)}</span>${note ? `<br><span class="small ${ok ? 'muted' : 'giverow__no'}">${esc(note)}</span>` : ''}</span>
        <span class="row__meta small">${ok ? 'Give' : ''}</span></button></li>`).join('')}</ul>
    </div>`;
}

/** One worn tile (armour, or an implant socket): its drawing, name and effect, or empty. */
function wornTile(ui, op, { id, label, item, can }) {
  const { esc } = ui;
  const art = item ? gearArt(item, { carrier: op, width: 96 }) : null;
  return `<li><button class="loadout__tile loadout__tile--worn ${item ? '' : 'is-empty'}" data-action="gear-slot" data-id="${can.ok ? id : item ? `item:${item.uid}` : id}" ${can.ok || item ? '' : 'disabled'} aria-label="${esc(label)}: ${esc(item ? `${TIERS[item.tier]?.name ?? TIERS[BASE_TIER].name} ${itemTitle(item)}` : 'empty')}. ${can.ok ? 'Tap to change.' : 'Tap to see it.'}">
      <span class="loadout__name">${esc(label)}</span>
      <span class="loadout__cell ${art ? tierFrame(item) : 'loadout__pic--icon'}" aria-hidden="true">${item ? art ?? glyphFor(item) : '+'}</span>
      <strong class="loadout__item">${item ? esc(itemTitle(item)) : 'Empty'}</strong>
      ${item && !art ? tierTag(item) : ''}
      ${item ? `<span class="loadout__eff">${esc(itemEffect(item))}</span>` : ''}
      ${item && perksOf(item).length ? `<span class="loadout__perks perks--${TIERS[item.tier]?.colour ?? 'blue'}">${esc(perkNames(item))}</span>` : ''}
    </button></li>`;
}

/**
 * A runner's gear on their page (the carry grid, 2026-11-06; mock-up drafts/prototypes/carry-grid.html):
 * worn (armour, two implant sockets) and the bag of BAG.cols × BAG.rows cells. Tap an empty cell to
 * put something there; tap an item to pick it up, then a free cell to move it, or take it off.
 * picked: the uid of the bag item picked up, or null.
 */
export function renderLoadout(ui, state, op, { picked = null } = {}) {
  const { esc } = ui;
  const can = canChangeGear(state, op);
  const g = op.gear ?? {};
  const bag = g.bag ?? [];
  const held = bag.find((b) => b.item.uid === picked)?.item ?? null;
  const cells = [];
  for (let y = 0; y < BAG.rows; y++) for (let x = 0; x < BAG.cols; x++) {
    const free = !bag.some((b) => b.y === y && x >= b.x && x < b.x + cellsOf(b.item.type));
    if (!free) continue;
    const ok = held ? fitsAt(op, held, x, y) : true;
    cells.push(`<button class="bag__cell ${held && ok ? 'is-free' : ''}" style="grid-column:${x + 1};grid-row:${y + 1}" data-action="bag-cell" data-id="${x},${y}" ${can.ok && ok ? '' : 'disabled'} aria-label="${held ? `Move ${esc(itemTitle(held))} here` : 'Empty space: put something here'}"></button>`);
  }
  const items = bag.map((b) => `<button class="bag__item ${tierFrame(b.item)} ${b.item.uid === picked ? 'is-picked' : ''}" style="grid-column:${b.x + 1} / span ${cellsOf(b.item.type)};grid-row:${b.y + 1}" data-action="${can.ok ? 'bag-pick' : 'gear-slot'}" data-id="${can.ok ? esc(b.item.uid) : `item:${esc(b.item.uid)}`}" aria-pressed="${b.item.uid === picked}" aria-label="${esc(TIERS[b.item.tier]?.name ?? TIERS[BASE_TIER].name)} ${esc(itemTitle(b.item))}: ${can.ok ? 'tap to move it or take it off' : 'tap to see it'}">${gearArt(b.item, { carrier: op, width: 96, folded: cellsOf(b.item.type) === 1 }) ?? `<span class="bag__icon">${glyphFor(b.item)}</span>`}</button>`).join('');
  // Three columns as on the runner's Overview (2026-12-11, the owner's pick G-A of docs/mockups/2026-12-11-person-tabs/): what
  // they wear, the bag, and what each carried thing does with the notes on why gear can't change.
  const col = (label, inner, right = '') => `<div class="opcol"><div class="opcol__h"><h2>${label}</h2>${right}</div>${inner}</div>`;
  return `<div class="opcols gearcols">
      ${col('Worn', `<ul class="list list--plain loadout loadout--worn">
        ${wornTile(ui, op, { id: 'armour', label: 'Armour · worn', item: g.armour ?? null, can })}
        ${Array.from({ length: SOCKETS }, (_, i) => wornTile(ui, op, { id: `implant:${i}`, label: `Implant socket ${i + 1}`, item: (g.implants ?? [])[i] ?? null, can })).join('')}
      </ul>
      ${(g.implants ?? []).length > 1 ? '<p class="muted small">Two implants: their neural load stays higher between jobs (both count).</p>' : ''}`)}
      ${col('Carried', `<div class="bag" style="--cols:${BAG.cols};--rows:${BAG.rows}">${cells.join('')}${items}</div>
      ${held ? `<div class="bag__bar"><span><strong>${esc(itemTitle(held))}</strong> · tap a free space to move it</span>
        <button class="btn btn--ghost" data-action="bag-off">Take it off</button><button class="btn btn--ghost" data-action="bag-pick" data-id="${esc(held.uid)}">Done</button></div>` : ''}`, `<span class="opcol__count bag__head">${bagUsed(op)} of ${BAG.cols * BAG.rows} cells</span>`)}
      ${col('What they carry', `${bag.length ? `<ul class="list list--plain bag__list">${bag.map((b) => `<li><strong>${esc(itemTitle(b.item))}</strong> ${tierTag(b.item)} <span class="loadout__eff">${esc(itemEffect(b.item))}</span>${apexHistory(b.item) ? `<br>${apexHistory(b.item)}` : ''}${perkList(b.item)}</li>`).join('')}</ul>`
        : '<p class="muted small">Nothing carried. Tap a space to pack a weapon or a tool.</p>'}
      ${can.ok ? '' : `<p class="muted small">Their gear can't change while they're ${esc(can.reason)}.</p>`}
      ${kitsFor(op).length ? '' : '<p class="muted small">No long rifle, drone or cyberdeck: they can\'t take overwatch.</p>'}`)}
    </div>`;
}

/** What a place on a runner takes, from the sheet's id: 'armour', 'implant:1' or 'bag:2,0'. */
export function gearPlace(id) {
  const [kind, rest = ''] = String(id).split(':');
  if (kind === 'item') return { kind, uid: rest, title: 'Carried' };
  if (kind === 'add') return { kind, title: 'Gear' }; // an empty cell on the squad board: anything from the stash that goes on them
  if (kind === 'implant') return { kind, socket: Number(rest), title: `Implant socket ${Number(rest) + 1}` };
  if (kind === 'bag') { const [x, y] = rest.split(',').map(Number); return { kind, x, y, title: 'Carried' }; }
  return { kind: 'armour', title: 'Armour' };
}

/**
 * itemRow options for putting this item on this runner. A second Apex piece is not refused: its button reads "Swap in"
 * and the row says which piece goes back to the stash, so a new find can always be tried (the sheet's top notice,
 * `apexConflict`, says why).
 */
function apexBlock(esc, op, item, replacing, label, disabled = false) {
  const out = apexSwapOut(op, item, replacing);
  return out
    ? { label: label === 'Pack' || label === 'Carry' ? 'Swap in' : `Swap in · ${label.toLowerCase()}`, disabled, sub: `Swaps out ${esc(itemTitle(out))}, back to the stash.` }
    : { label, disabled };
}

/** The notice above a sheet that lists a second Apex piece (owner's wording, 2026-11-14): what is in the way, and what swapping does. */
const apexConflict = (esc, out) => `<div class="apex__conflict" role="note">
        <strong class="apex__conflict-head">Apex equipment conflict</strong>
        <p>Already carrying ${esc(itemTitle(out))}. A runner can carry only one Apex piece. Swapping puts it back in the stash.</p>
        <p class="apex__flavour">Street wisdom says a runner carrying two pieces of legend-grade iron is just walking target practice for the fixers who lost them.</p>
      </div>`;

/**
 * One item a runner has on them, opened from the board or their page: what it is and does, and, if their gear
 * can change right now, a way to take it off or go to their page to swap it; if not, why not (owner, 2026-11-15).
 */
function renderItemSheet(ui, state, op, uid) {
  const { esc } = ui;
  const item = carried(op).find((i) => i.uid === uid);
  const can = canChangeGear(state, op);
  return `
    <div class="scrim" data-action="close-gear"></div>
    <div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(item ? itemTitle(item) : 'Gear')} on ${esc(op.handle)}">
      <div class="sheet__head">
        <div><h2 class="sheet__title">${item ? esc(itemTitle(item)) : 'Gone'} · ${esc(op.handle)}</h2>
        <p class="muted small">${can.ok ? 'Take it off, or change it from their page.' : `Their gear can't change while they're ${esc(can.reason)}. You can still look.`}</p></div>
        <button class="btn btn--ghost sheet__x" data-action="close-gear" aria-label="Close">✕</button>
      </div>
      ${item ? `<ul class="list list--plain gearlist">${itemRow(ui, item, { carrier: op })}</ul>` : ''}
      ${item && can.ok ? `<button class="btn btn--ghost btn--block" data-action="unequip" data-id="${esc(item.uid)}">Put it back in the stash</button>` : ''}
      <button class="btn btn--block" data-action="open-op" data-tab="gear" data-id="${esc(op.id)}">Open ${esc(op.handle)}'s page</button>
    </div>`;
}

/**
 * An empty cell on the squad board (owner, 2026-11-17): everything in the stash that can go on them, armour, implants
 * and bag things together; picking one puts it where it fits (core/gear.js equip with no target).
 */
function renderAddSheet(ui, state, op) {
  const { esc } = ui;
  const g = op.gear ?? {};
  const can = canChangeGear(state, op);
  const fits = (item) => {
    const where = placeOf(item.type);
    if (where === 'bag') return !!firstFit(op, item);
    if (where === 'implant') return (g.implants ?? []).length < SOCKETS && !(g.implants ?? []).some((i) => i.type === item.type);
    return true; // armour swaps with what is worn
  };
  const stash = (state.stash ?? []).filter(fits);
  return `
    <div class="scrim" data-action="close-gear"></div>
    <div class="sheet" role="dialog" aria-modal="true" aria-label="Gear for ${esc(op.handle)}">
      <div class="sheet__head">
        <div><h2 class="sheet__title">Gear for ${esc(op.handle)}</h2>
        <p class="muted small">${can.ok ? 'Anything in the stash that goes on them. Armour swaps with what they wear.' : `Their gear can't change while they're ${esc(can.reason)}.`}</p></div>
        <button class="btn btn--ghost sheet__x" data-action="close-gear" aria-label="Close">✕</button>
      </div>
      <button class="btn btn--block" data-action="open-armoury" data-tab="${stash.length ? 'stash' : 'shop'}">Go to the armoury</button>
      <ul class="list list--plain gearlist">${stash.length ? stash.map((item) => itemRow(ui, item, { action: 'equip', label: 'Carry', disabled: !can.ok })).join('') : '<li class="muted small">Nothing in the stash that fits. Buy it in the armoury.</li>'}</ul>
      <button class="btn btn--ghost btn--block" data-action="open-op" data-tab="gear" data-id="${esc(op.id)}">Open ${esc(op.handle)}'s page</button>
    </div>`;
}

/** The sheet for one place: what's in the stash that goes there, what others carry, or take it off. */
export function renderGearSheet(ui, state, op, slot) {
  const { esc } = ui;
  const place = gearPlace(slot);
  const g = op.gear ?? {};
  if (place.kind === 'item') return renderItemSheet(ui, state, op, place.uid);
  if (place.kind === 'add') return renderAddSheet(ui, state, op);
  const current = place.kind === 'armour' ? g.armour ?? null : place.kind === 'implant' ? (g.implants ?? [])[place.socket] ?? null : null;
  const otherImplant = place.kind === 'implant' ? (g.implants ?? []).find((_, i) => i !== place.socket) : null;
  const fits = (item) => {
    if (placeOf(item.type) !== place.kind) return false;
    if (place.kind === 'implant') return item.type !== otherImplant?.type;
    if (place.kind === 'bag') {
      const out = apexSwapOut(op, item, current); // a swapped-out piece frees the cells it holds
      return fitsAt(out ? { ...op, gear: { ...g, bag: (g.bag ?? []).filter((b) => b.item.uid !== out.uid) } } : op, item, place.x, place.y);
    }
    return true;
  };
  const stash = (state.stash ?? []).filter(fits);
  const others = state.crew.filter((o) => o.id !== op.id).flatMap((o) => carried(o).filter(fits).map((item) => ({ item, o })));
  const why = place.kind === 'bag' ? 'Weapons and tools that fit here: a long rifle, drone or deck takes 3 spaces, a sidearm 2, a trauma kit or ghost kit 1.'
    : place.kind === 'implant' ? `${otherImplant ? `Not a second ${esc(itemName(otherImplant).toLowerCase())}: wearing the same implant twice adds nothing. ` : ''}Each implant keeps neural load up; two keep it higher.`
    : current ? `Wearing: ${esc(itemTitle(current))}. Whatever you pick swaps with it.` : 'Nothing worn.';
  const swapOut = [...stash, ...others.map((x) => x.item)].map((i) => apexSwapOut(op, i, current)).find(Boolean) ?? null;
  return `
    <div class="scrim" data-action="close-gear"></div>
    <div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(place.title)} for ${esc(op.handle)}">
      <div class="sheet__head">
        <div><h2 class="sheet__title">${esc(place.title)} for ${esc(op.handle)}</h2>
        <p class="muted small">${why}</p>
        ${current ? perkList(current) : ''}</div>
        <button class="btn btn--ghost sheet__x" data-action="close-gear" aria-label="Close">✕</button>
      </div>
      <button class="btn btn--block" data-action="open-armoury" data-tab="${stash.length ? 'stash' : 'shop'}">Go to the armoury</button>
      ${swapOut ? apexConflict(esc, swapOut) : ''}
      <ul class="list list--plain gearlist">${stash.length ? stash.map((item) => itemRow(ui, item, { action: 'equip', ...apexBlock(esc, op, item, current, place.kind === 'bag' ? 'Pack' : 'Carry') })).join('') : `<li class="muted small">Nothing in the stash ${place.kind === 'bag' ? 'fits here' : 'for this'}. Buy it in the armoury.</li>`}</ul>
      ${others.length ? `<details class="sheet__others"><summary class="sheet__group">Carried by others (${others.length}) <span>takes it off them</span></summary>
      <ul class="list list--plain gearlist">${others.map(({ item, o }) => itemRow(ui, item, { action: 'equip', carrier: o, ...apexBlock(esc, op, item, current, `From ${o.handle}`, !canChangeGear(state, o).ok) })).join('')}</ul>` : ''}
      ${current ? `<button class="btn btn--ghost btn--block" data-action="unequip" data-id="${esc(current.uid)}">Put it back in the stash</button>` : ''}
    </div>`;
}

/**
 * The report's spoils card (owner, 2026-11-24, drafts/PROPOSAL-rewards-visibility.md A1): a dropped piece Verified or
 * better, as one short tappable row (2026-12-03): the piece in its slot, what it does and its perks; a tap opens it in the stash. It was Give to (core/loot.js bestTaker) or the
 * stash. Once given, it says who has it. line: the report's loot line ({ uid, tier }). Empty when the item is gone.
 */
export function spoilsCard(ui, state, line, { reveal = false, still = false } = {}) {
  const { esc } = ui;
  const inStash = (state.stash ?? []).find((i) => i.uid === line?.uid);
  const holder = inStash ? null : state.crew.find((op) => carried(op).some((i) => i.uid === line?.uid));
  const item = inStash ?? (holder && carried(holder).find((i) => i.uid === line.uid));
  if (!item) return '';
  const colour = (TIERS[item.tier] ?? TIERS[BASE_TIER]).colour;
  const art = gearArt(item, { width: 160 });
  const power = Math.max(0, Object.keys(TIERS).indexOf(item.tier ?? BASE_TIER)); // 0 Standard .. 4 Apex: how big the landing is
  const cells = Math.min(BAG.cols, cellsOf(item.type)); // a long piece takes three cells (a sidearm two), like the carry grid
  const sparks = power >= 4 ? Array.from({ length: 10 }, (_, i) => `<i class="spoils__spark" style="--a:${i * 36 + 12}deg; --d:${58 + (i % 3) * 14}px"></i>`).join('') : '';
  const perks = perksOf(item).filter(Boolean).map((p) => p.name).join(' · ');
  const act = holder ? `data-action="open-armoury" data-tab="carried"` : `data-action="spoils-open" data-id="${esc(item.uid)}"`;
  // One short, tappable row (owner, 2026-12-03: "as short as possible so the main detail is the crew"): the piece in its slot and its words;
  // a tap opens it in the stash (or the Armoury when someone carries it). No Give to here: that is on its stash sheet.
  // still: drawn where a tap could not open the stash (the end of a job, ui/jobscreen.js), so a plain block (2026-12-09).
  const tag = still ? 'div' : 'button';
  return `
    <${tag} class="spoils spoils--${colour} spoils--p${power}${reveal ? ' spoils--drop' : ''}" ${still ? `aria-label="Spoils: ${esc(itemTitle(item))}."` : `${act} aria-label="Spoils: ${esc(itemTitle(item))}. Opens it in the stash."`}>
      <span class="spoils__slot ${tierFrame(item)}" style="--n:${cells}" aria-hidden="true">
        <span class="spoils__rays"></span><span class="spoils__ring"></span><span class="spoils__ring spoils__ring--b"></span>${sparks}
        <span class="spoils__item">${art ?? glyphFor(item)}</span>
      </span>
      <span class="spoils__text"><span class="spoils__kicker">Spoils ${tierTag(item)}${holder ? ` <span class="muted">· ${esc(holder.handle)} carries it</span>` : ''}</span>
        <strong class="spoils__name">${esc(itemTitle(item))}</strong>
        <span class="spoils__eff small">${esc(itemEffect(item))}${perks ? ` · ${esc(perks)}` : ''}</span>${apexHistory(item)}</span>
      ${still ? '' : '<span class="spoils__go" aria-hidden="true">›</span>'}
    </${tag}>`;
}

/**
 * The spoils at the end of a job (owner, 2026-12-10: "on a row doesnt need to be showing all the details … the box around it isnt
 * needed just the picture, the colour (rarity) and text"; "we could see if they get lucky multiple loot on a row"): no panel, each
 * piece its picture in its tier's frame with its name and tier in the tier's colour, side by side, wrapping when there are many.
 * lines: the report's loot lines ({ uid }); a line whose item is gone is left out. Not tappable (the job's page is drawn meanwhile).
 * scrap: the no-drop line's amount, said in words when nothing came. Empty when there is neither.
 */
export function spoilsStrip(ui, state, lines = [], scrap = 0) {
  const { esc } = ui;
  const all = [...(state.stash ?? []), ...state.crew.flatMap((op) => carried(op))];
  const items = lines.map((l) => all.find((i) => i.uid === l.uid)).filter(Boolean);
  if (!items.length) return scrap ? `<div class="spoilrow"><span class="spoilrow__kick">Spoils</span><span class="spoilrow__none">No gear, scrap fenced for ${esc(money(scrap))}</span></div>` : '';
  // Destiny's reward squares (owner, 2026-12-10: "Can they fit into the squares like destiny"): every piece in a square of the same size,
  // filled with the rarity's colour (bare: no dark box of its own), a long gun laid corner to corner so it stays big; the name in that
  // colour and the tier and kind under each; side by side, so a lucky haul is a row of squares. They rise in one after another.
  const one = (item, i) => {
    const t = TIERS[item.tier] ?? TIERS[BASE_TIER];
    const kind = item.name ? `${t.name} · ${itemName({ ...item, tier: null })}` : t.name;
    const art = gearArt(item, { width: 120, bare: true });
    const long = !!art && art.includes('viewBox="0 0 96 32"');
    return `<span class="spoilrow__item spoilrow__item--${t.colour}" style="--i:${i}">
        <span class="spoilrow__pic${long ? ' spoilrow__pic--long' : ''}" aria-hidden="true">${art ?? glyphFor(item)}</span>
        <strong class="spoilrow__name">${esc(itemTitle(item))}</strong><small class="spoilrow__kind">${esc(kind)}</small></span>`;
  };
  return `<div class="spoilrow" aria-label="Spoils: ${esc(items.map(itemTitle).join(', '))}"><span class="spoilrow__kick">Spoils${items.length > 1 ? ` · ${items.length}` : ''}</span><span class="spoilrow__items">${items.map(one).join('')}</span></div>`;
}

/**
 * The dispatcher's loot line (2026-12-22): one quiet row, since loot is never urgent. A tap opens the newest piece's stash sheet, where
 * Give to is; the ✕ marks every new piece seen. The desk and the classic inbox keep newGearLine below.
 */
export function newGearRow(ui, state) {
  const { esc } = ui;
  const fresh = unseenGear(state);
  if (!fresh.length) return '';
  const item = fresh[0];
  const best = bestTaker(state, item);
  const more = fresh.length > 1 ? ` and ${fresh.length - 1} more` : '';
  return `
    <div class="lootrow">
      <button class="dsp-row lootrow__open" data-action="spoils-open" data-id="${esc(item.uid)}">${thumb(item)}
        <span class="dsp-row__text"><span class="dsp-row__title"><span class="muted">New loot:</span> ${esc(itemTitle(item))}${esc(more)}</span><span class="dsp-row__sub">${best ? `Best for ${esc(best.op.handle)}` : 'Not equipped yet'}</span></span>
        <span class="dsp-row__go" aria-hidden="true">›</span></button>
      <button class="lootrow__x" data-action="gear-seen" aria-label="Seen: hide this">✕</button>
    </div>`;
}

/**
 * Today's "New in the stash" line (2026-11-24, B1): the newest unseen piece, who it would help most, Give to,
 * the Armoury, and a dismiss that marks them all seen. Not a decision: it never counts on Today's badge.
 */
export function newGearLine(ui, state) {
  const { esc } = ui;
  const fresh = unseenGear(state);
  if (!fresh.length) return '';
  const item = fresh[0];
  const best = bestTaker(state, item);
  const more = fresh.length > 1 ? ` and ${fresh.length - 1} more` : '';
  return `
    <div class="newgear newgear--${(TIERS[item.tier] ?? TIERS[BASE_TIER]).colour}" role="status">
      ${thumb(item)}
      <p class="newgear__text"><strong>New loot:</strong> ${esc(itemTitle(item))}${esc(more)}.<span class="newgear__sub">Not equipped yet${best ? ` · best for ${esc(best.op.handle)}<span class="newgear__fx">, ${esc(best.text)}</span>` : ''}</span></p>
      <div class="newgear__go">
        ${best ? `<button class="btn" data-action="stash-give" data-id="${esc(`${item.uid}|${best.op.id}`)}">Give to ${esc(best.op.handle)}</button>` : ''}
        <button class="btn btn--ghost" data-action="open-armoury" data-tab="stash">Armoury</button>
        <button class="btn btn--ghost newgear__x" data-action="gear-seen" aria-label="Seen: hide this">✕</button>
      </div>
    </div>`;
}
