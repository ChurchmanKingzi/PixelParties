// ═══════════════════════════════════════════
//  Shared helpers for the Cosmic Depths
//  archetype.
//
//  CHANGE COUNTERS
//  ───────────────
//  A generic numeric counter used by Analyzer,
//  Gatherer, and Argos as accumulators, and read
//  by Cosmic Manipulation, Cosmic Malfunction,
//  and Invader Token. Stored as:
//    • `inst.counters.changeCounter` on every other
//      card on the board (Creatures, Equipments,
//      Attachments, open Surprises, Areas)
//    • `hero._changeCounters` on Heroes
//  Both surfaces use the same `getChangeCounters`
//  / `setChangeCounters` helpers so callers don't
//  have to branch on hero vs creature.
//
//  COSMIC CARD GATE
//  ────────────────
//  Some cards (Invader, Life-Searcher) only fire
//  their on-summon trigger when summoned BY a
//  "Cosmic" card. The gate now checks membership
//  in the Cosmic Depths archetype family
//  (COSMIC_DEPTHS_ANY), which includes Argos
//  ("Cosmos") — Argos's hero effect can therefore
//  be the legitimate summoner that places Invader.
//  Effects that summon CD Creatures should pass
//  `_summonedByCosmic: true` and `_summonedBy:
//  <sourceCardName>` in their summon helper's
//  hookExtras so the target can detect it.
//
//  Invader's hand-summon block is enforced by
//  `canSummonInvaderViaSource` — every CD card
//  that places/summons checks this BEFORE
//  including Invader in its picker.
// ═══════════════════════════════════════════

const { hatName, hatNameIn, namenIn } = require('./_alias-name');   // Shroomasaur: Zusatzname zählt
const { hasCardType, kreaturZonenZahl } = require('./_hooks');

// ─── ARCHETYPE NAMES ────────────────────────

// Living card names in the archetype. Used by Argos's "place a CD
// Creature" picker, Arrival's eligibility scan, Life-Searcher's tutor,
// etc.
const COSMIC_DEPTHS_CREATURES = new Set([
  'Analyzer from the Cosmic Depths',
  'Gatherer from the Cosmic Depths',
  'Life-Searcher from the Cosmic Depths',
  'Invader from the Cosmic Depths',
]);

// All non-token Cosmic Depths cards (used by Life-Searcher's "search
// any CD card" tutor).
const COSMIC_DEPTHS_ANY = new Set([
  ...COSMIC_DEPTHS_CREATURES,
  'Argos, the Eye of the Cosmos',
  'Arrival from the Cosmic Depths',
  'Cosmic Manipulation',
  'Cosmic Malfunction',
  'The Cosmic Depths',
  // 'Invader Token' is a Token spawned by effects — never in deck.
]);

const INVADER_NAME = 'Invader from the Cosmic Depths';
const INVADER_TOKEN_NAME = 'Invader Token';

// Cards that can place Change Counters onto themselves via their own
// passive trigger (opp draws/adds → +1). Cosmic Manipulation's payoff
// "place a Change Counter on a card you control that can place Change
// Counters onto itself" routes to this set.
const SELF_COUNTERING_CARDS = new Set([
  'Analyzer from the Cosmic Depths',
  'Gatherer from the Cosmic Depths',
  'Argos, the Eye of the Cosmos',
]);

// ─── PREDICATES ─────────────────────────────

/**
 * Cosmic Depths archetype membership test. Returns true for any card
 * in the family — including Argos, the Eye of the Cosmos (whose name
 * uses "Cosmos" rather than "Cosmic"). Argos was previously excluded
 * by the prior literal-substring check, which made his hero effect
 * unable to count as a "Cosmic" summoner for Invader's gate. Routing
 * the check through the canonical `COSMIC_DEPTHS_ANY` set fixes that
 * and naturally extends to any future Cosmic Depths card added to
 * the archetype.
 */
function isCosmicCard(name) {
  if (!name) return false;
  return COSMIC_DEPTHS_ANY.has(name);
}

/**
 * Whether a CD Creature can be summoned/placed via this source. Right
 * now only Invader is restricted (must be summoned by a Cosmic card),
 * but the helper centralizes the rule so future restrictions slot in
 * cleanly. `sourceCardName` is the name of the card whose effect is
 * doing the placing/summoning.
 */
function canSummonInvaderViaSource(targetName, sourceCardName) {
  if (targetName !== INVADER_NAME) return true;
  return isCosmicCard(sourceCardName);
}

/**
 * Das Ein-Invader-Limit („You can only control 1 Invader … at a time")
 * VOR der Auswahl: Placer wie Argos / Life-Searcher bieten einen zweiten
 * Invader gar nicht erst an — `Invader.beforeSummon` würde ihn erst NACH
 * dem Herausnehmen aus Hand/Deck ablehnen (Karte und Kosten wären weg).
 * Gleiche Zählweise wie `countOwnInvaders` im Invader-Skript.
 */
function invaderLimitAllows(engine, pi, targetName) {
  if (targetName !== INVADER_NAME) return true;
  for (const inst of engine.cardInstances) {
    if (inst.zone !== 'support' || inst.faceDown) continue;
    if ((inst.controller ?? inst.owner) !== pi) continue;
    if (hatName(inst, INVADER_NAME)) return false;
  }
  return true;
}

/** Deckplatz einer Kopie von `name` mit GENAU diesem Level (-1 = keine): eine Kopie kann dauerhaft gesenkt sein (Rocky Slime). Entnahme mit `genauDiese: true`. */
function deckPlatzMitLevel(engine, pi, name, lvl) {
  return (engine.gs.players[pi]?.mainDeck || []).findIndex((n, i) => n === name && engine.kreaturStufeIn(pi, n, 'deck', i) === lvl);
}

/**
 * Live, non-face-down Cosmic Depths Creature instances controlled by pi.
 */
function ownCosmicCreatures(engine, pi) {
  const out = [];
  for (const inst of engine.cardInstances) {
    if (inst.zone !== 'support') continue;
    if (inst.faceDown) continue;
    const owner = inst.controller ?? inst.owner;
    if (owner !== pi) continue;
    if (!hatNameIn(inst, COSMIC_DEPTHS_CREATURES)) continue;   // Shroomasaur: Zusatzname zählt
    out.push(inst);
  }
  return out;
}

// ─── CHANGE COUNTER HELPERS ─────────────────

/**
 * Get the current Change Counter total on a target. Target may be a
 * Hero object (uses `_changeCounters`) or a CardInstance (uses
 * `counters.changeCounter`).
 */
function getChangeCounters(target) {
  if (!target) return 0;
  // Heroes have a `name` and a `hp` field but no `counters` bag at the
  // root. Use the presence of `hp` as the discriminator.
  if (target.hp !== undefined && !target.counters) {
    return target._changeCounters || 0;
  }
  if (target.counters) {
    return target.counters.changeCounter || 0;
  }
  return 0;
}

function setChangeCounters(target, n) {
  if (!target) return;
  const safe = Math.max(0, n | 0);
  if (target.hp !== undefined && !target.counters) {
    if (safe === 0) delete target._changeCounters;
    else target._changeCounters = safe;
    return;
  }
  if (target.counters) {
    if (safe === 0) delete target.counters.changeCounter;
    else target.counters.changeCounter = safe;
  }
}

/**
 * Add `n` Change Counters to a target. Plays the "+counter" zone
 * animation on the target's slot. Targets that aren't a Hero or
 * Creature inst are silently ignored (defensive).
 */
function addChangeCounters(engine, target, n, opts = {}) {
  if (!target || n <= 0) return;
  const cur = getChangeCounters(target);
  setChangeCounters(target, cur + n);

  const ort = counterOrt(engine, target);
  if (!ort) return;
  engine._broadcastEvent('play_zone_animation', { type: 'cosmic_counter_add', ...ort });
  if (!opts.skipLog) {
    engine.log('cosmic_counter_add', {
      target: target.name, amount: n, total: cur + n,
    });
  }
}

/**
 * Remove `n` Change Counters from a target. Clamps to current count.
 * Returns the actual number removed.
 */
function removeChangeCounters(engine, target, n, opts = {}) {
  if (!target || n <= 0) return 0;
  const cur = getChangeCounters(target);
  const removed = Math.min(cur, n);
  if (removed <= 0) return 0;
  setChangeCounters(target, cur - removed);

  const ort = counterOrt(engine, target);
  if (ort) engine._broadcastEvent('play_zone_animation', { type: 'cosmic_counter_remove', ...ort });
  if (!opts.skipLog) {
    engine.log('cosmic_counter_remove', {
      target: target.name, amount: removed, remaining: cur - removed,
    });
  }
  return removed;
}

/**
 * Move up to `n` Change Counters from one target to another. Clamps to
 * the source's current count. Returns the number moved.
 */
function moveChangeCounters(engine, fromTarget, toTarget, n) {
  if (!fromTarget || !toTarget || n <= 0) return 0;
  const removed = removeChangeCounters(engine, fromTarget, n, { skipLog: true });
  if (removed <= 0) return 0;
  addChangeCounters(engine, toTarget, removed, { skipLog: true });
  engine.log('cosmic_counter_move', {
    from: fromTarget.name, to: toTarget.name, amount: removed,
  });
  return removed;
}

/** Zone einer Karte für die Zähler-Animation: Hero, Support Zone, Area-Zone oder Surprise Zone. */
function counterOrt(engine, target) {
  if (!target) return null;
  if (target.hp !== undefined && !target.counters) return engine._heldOrt(target);
  const owner = engine.physicalSide(target);
  if (target.zone === 'area') return { owner, heroIdx: -1, zoneSlot: -1, zoneType: 'area' };
  if (target.zone === 'surprise') return { owner, heroIdx: target.heroIdx, zoneSlot: -1, zoneType: 'surprise' };
  return { owner, heroIdx: target.heroIdx, zoneSlot: target.zoneSlot };
}

/**
 * „Another card on the board" / „a card you control" für Change Counters (Analyzer, Gatherer, Invader Token, Life-Searcher; Spielgestalter 25.12.2026, Nr. 109): Heroes und alle OFFENEN Karten in
 * Support Zones (Creatures, Equipments, Attachments, Abilities), offene Surprises und Areas — nicht Abilities in Ability Zones, nicht verdeckte Surprises. Die Counter liegen an der Instanz
 * (`counters.changeCounter`, Hero `_changeCounters`) und verfallen mit ihr, sobald die Karte das Brett verlässt. `owner` = BRETTSEITE: am übernommenen Hero zeigt `inst.owner` während der
 * Aktivierung auf den Kontrolleur — die Ziel-Id passte dann nicht zur Antwort der Zielwahl.
 */
function brettKarten(engine) {
  const out = [];
  for (let pi = 0; pi < engine.playerCount(); pi++) {
    (engine.gs.players[pi]?.heroes || []).forEach((h, hi) => { if (h?.name && h.hp > 0) out.push({ kind: 'hero', owner: pi, heroIdx: hi, ref: h }); });
  }
  for (const inst of engine.cardInstances) {
    if (inst.faceDown) continue;
    const owner = engine.physicalSide(inst);
    if (inst.zone === 'support') {
      if (engine.istAbilityImSupport?.(inst) && engine.supportAbilitySpitze(inst) !== inst) continue;   // Ability-Stapel: die oberste Kopie
      out.push({ kind: 'creature', owner, heroIdx: inst.heroIdx, slotIdx: inst.zoneSlot, ref: inst });
    } else if (inst.zone === 'surprise') {
      out.push({ kind: 'surprise', owner, heroIdx: inst.heroIdx, ref: inst });
    } else if (inst.zone === 'area') {
      const platz = (engine.gs.areaZones?.[inst.owner] || []).indexOf(inst.name);
      if (platz >= 0) out.push({ kind: 'area', owner: inst.owner, heroIdx: -1, slotIdx: platz, ref: inst });
    }
  }
  return out;
}

/** Alle Karten auf dem Brett, auf denen gerade Change Counters liegen (`count`). */
function allChangeCounterTargets(engine) {
  const out = [];
  for (const t of brettKarten(engine)) { const count = getChangeCounters(t.ref); if (count > 0) out.push({ ...t, count }); }
  return out;
}

/** All cards `pi` CONTROLS that currently hold any Change Counters.
 *  ★ Welle 9 (Al, 15.10.2026, A02-deepsea-12): „cards you control" zählt nach KONTROLLE, nicht nach Brettseite — eine per Succubus
 *  geliehene Kreatur zählt für ihren Kontrolleur (Invader-Token-Strafe entfällt, Life-Searcher/Gatherer sehen ihre Counter);
 *  eine verliehene eigene Kreatur zählt nicht mehr. Heroes, Areas und offene Surprises ebenso nach Kontrolle. */
function changeCounterCardsOnSide(engine, pi) {
  return allChangeCounterTargets(engine).filter(t => (t.kind === 'hero' ? engine.heroSideOf(t.owner, t.ref) : t.kind === 'surprise' ? engine.surpriseKontrolleur(t.owner, t.heroIdx) : engine.kontrolleurVon(t.ref)) === pi);
}

/** Jede Karte, auf die Change Counters wandern dürfen (beide Seiten, auch ohne Counter): Analyzer „another card on the board". */
const allBoardTargets = brettKarten;

/** Find a target's display name for prompts/logs. */
function targetDisplayName(engine, t) {
  if (!t) return '?';
  if (t.kind === 'hero') return t.ref?.name || `Hero ${t.heroIdx + 1}`;
  return t.ref?.name || 'Creature';
}

/** Convert a counter target descriptor into a `promptEffectTarget` entry. */
function targetToPromptEntry(t) {
  if (t.kind === 'hero') {
    return { id: `hero-${t.owner}-${t.heroIdx}`, type: 'hero', owner: t.owner, heroIdx: t.heroIdx, cardName: t.ref?.name };
  }
  if (t.kind === 'area') return { id: `area-${t.owner}-${t.slotIdx}`, type: 'area', owner: t.owner, heroIdx: -1, slotIdx: t.slotIdx, cardName: t.ref?.name, cardInstance: t.ref };
  if (t.kind === 'surprise') return { id: `surprise-${t.owner}-${t.heroIdx}`, type: 'surprise', zoneType: 'surprise', owner: t.owner, heroIdx: t.heroIdx, cardName: t.ref?.name, cardInstance: t.ref };
  return {
    id: `equip-${t.owner}-${t.heroIdx}-${t.slotIdx}`, type: 'equip',
    owner: t.owner, heroIdx: t.heroIdx, slotIdx: t.slotIdx,
    cardName: t.ref?.name, cardInstance: t.ref,
  };
}

/**
 * ★ W64a (Al, 23.10.2026: Creature-Tokens gleichen Namens teilen bei aktiver Alice-Teilung eine Zone): BELEGTE Zonen beider Seiten, in die ein weiterer
 * Invader Token dazustossen darf (`canShareInto`: dort liegen nur gleichnamige Kreaturen/Creature-Tokens und die Brettseite — der Token gehoert ihr — teilt).
 * Gleiche Form wie die freien Eintraege von `allFreeSupportSlotsBothSides`, dazu `shared: true`, `stackDepth`.
 */
function geteilteSlotsBeiderSeiten(engine, tokenName = INVADER_TOKEN_NAME) {
  const { canShareInto } = require('./_alice-shared');
  const out = [];
  for (let pi = 0; pi < engine.playerCount(); pi++) {
    const ps = engine.gs.players[pi];
    if (!ps) continue;
    for (let hi = 0; hi < (ps.heroes || []).length; hi++) {
      const h = ps.heroes[hi];   // auch die Spalte eines gelöschten Heroes („place", Nr. 117)
      const zones = ps.supportZones?.[hi] || [[], [], []];
      for (let zi = 0; zi < kreaturZonenZahl(zones); zi++) {
        if ((zones[zi] || []).length > 0 && canShareInto(engine, pi, hi, zi, tokenName, pi)) {
          out.push({ owner: pi, heroIdx: hi, slotIdx: zi, heroName: require('./_zonen-ziele-shared').spaltenName(h, hi), shared: true, stackDepth: zones[zi].length });
        }
      }
    }
  }
  return out;
}

/**
 * „Whenever your opponent draws or adds cards to their hand via an effect, place 1 Change Counter" (Analyzer, Gatherer): 1 Counter je EFFEKT, nicht je Karte. Alle Wege
 * auf die Hand melden sich hier; `ctx.effektNr` (Engine) sagt, welche Meldungen zu demselben Effekt gehören.
 */
function handZugangsZaehler() {
  const zaehle = (ctx, seite) => {
    if (seite === ctx.cardOwner) return;
    if (ctx.effektNr != null && ctx.card._letzterHandEffekt === ctx.effektNr) return;
    ctx.card._letzterHandEffekt = ctx.effektNr ?? null;
    addChangeCounters(ctx._engine, ctx.card, 1);
  };
  return {
    beforeDrawBatch: (ctx) => { if ((ctx.amount || 0) > 0) zaehle(ctx, ctx.playerIdx); },   // Ziehen in der Resource Phase feuert diesen Hook nicht
    onCardAddedToHand: (ctx) => zaehle(ctx, ctx.playerIdx),
    onCardAddedFromDiscardToHand: (ctx) => zaehle(ctx, ctx.playerIdx),
    onHandZugangPerEffekt: (ctx) => zaehle(ctx, ctx.playerIdx),   // aufgedeckte und erzeugte Karten (Magic Lamp, Birthday Present …)
    onCardTakenFromOpponent: (ctx) => { if (ctx.toZone == null || ctx.toZone === 'hand') zaehle(ctx, ctx.takerPi); },   // gestohlene Karten (Secret Entrance, Gather Intel …)
    // ★ Welle 9 (Al, 15.10.2026, A02-deepsea-21): auch die Rückgabe vom Brett auf die Hand des Gegners per Effekt (Deepsea-Bounce, Shapeshift, Castle …) ist „adds cards
    // to their hand". Tokens verschwinden beim Verlassen und zählen nicht.
    onCardsReturnedToHand: (ctx) => {
      if (ctx.zugangGemeldet) return;   // dieselbe Karte kam schon über `onCardAddedToHand` (Capture Net …)
      if ((ctx.returnedCards || []).length === 0) return;
      const insts = ctx.returnedInsts || [];
      if (insts.length > 0 && insts.every(i => ctx._engine.isTokenCard(i))) return;
      zaehle(ctx, ctx.ownerIdx);
    },
  };
}

module.exports = {
  handZugangsZaehler,
  geteilteSlotsBeiderSeiten,
  COSMIC_DEPTHS_CREATURES,
  COSMIC_DEPTHS_ANY,
  SELF_COUNTERING_CARDS,
  INVADER_NAME,
  INVADER_TOKEN_NAME,
  isCosmicCard,
  canSummonInvaderViaSource,
  invaderLimitAllows,
  deckPlatzMitLevel,
  ownCosmicCreatures,
  getChangeCounters,
  setChangeCounters,
  addChangeCounters,
  removeChangeCounters,
  moveChangeCounters,
  allChangeCounterTargets,
  changeCounterCardsOnSide,
  allBoardTargets,
  targetDisplayName,
  targetToPromptEntry,
};
