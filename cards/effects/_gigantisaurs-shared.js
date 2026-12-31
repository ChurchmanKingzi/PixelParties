// ═══════════════════════════════════════════
//  ARCHETYPE HELPER: "Gigantisaurs"
//
//  Shared logic for the "A Hero can only have 1
//  'Gigantisaur' Creature in its Support Zones
//  at a time" rule. Consumed by every Gigantisaur
//  Creature script via a single re-exported
//  `canSummon` reference.
//
//  The helper is dual-purpose, dispatching on
//  whether the canSummon ctx targets a SPECIFIC
//  Hero or a card-wide check:
//
//    • Per-Hero check (cardHeroIdx >= 0) — fired
//      by `isCreatureSummonable(name, pi, hi)`
//      inside `getHeroPlayableCards`. Rejects
//      when THIS Hero already hosts any
//      Gigantisaur. Self-excludes the just-being-
//      summoned dummy via `selfInstId`.
//
//    • Card-wide check (cardHeroIdx === -1) —
//      fired by `getSummonBlocked(pi)`, which
//      drives the in-hand greyout. Walks every
//      Hero on the player's side and returns true
//      iff at least ONE *capable* Hero (alive,
//      not Frozen/Stunned, meets the card's level
//      requirement) doesn't already host a
//      Gigantisaur. If every capable Hero has
//      one, the card is unplayable for the rest
//      of the turn (until something dies) and
//      `getSummonBlocked` collects it for grey-
//      out.
//
//  Note: free-zone availability is intentionally
//  NOT part of the capable-Hero gate here. The
//  engine's standard "no free Support Zone"
//  check already handles that orthogonally
//  (`getHeroPlayableCards`); this helper's job
//  is the archetype-specific "1 per Hero"
//  restriction only.
// ═══════════════════════════════════════════

const { anyName } = require('./_alias-name');   // Shroomasaur: Zusatzname zählt für Namensfamilien
const { hasCardType } = require('./_hooks');

const ARCHETYPE = 'Gigantisaurs';

/**
 * Does this Hero currently host any Gigantisaur Creature in its
 * Support Zones? Walks `engine.cardInstances` (the source of truth
 * for tracked support occupants) and matches by archetype +
 * Creature card-type.
 *
 * @param {object} engine
 * @param {number} pi          - Hero's board side (physical side, not controller)
 * @param {number} heroIdx     - Hero whose slots we're checking
 * @param {string} [selfInstId] - Optional inst-id self-exclusion so
 *   the just-being-summoned dummy isn't counted as occupant of its
 *   own destination slot.
 */
function heroHasGigantisaur(engine, pi, heroIdx, selfInstId = null) {
  for (const c of engine.cardInstances) {
    if (c.zone !== 'support' || c.faceDown) continue;
    if (engine.physicalSide(c) !== pi) continue;   // N5-03: die Zonen eines Helden sind seitengebunden (Brettseite), nicht kontrollgebunden - wie `uebernahmeUnzulaessig`
    if (c.heroIdx !== heroIdx) continue;
    if (selfInstId && c.id === selfInstId) continue;
    if (istGigantisaurInst(engine, c)) return true;
  }
  return false;
}

/** Zählt diese Kreatur als „Gigantisaur" Creature? Mit wirksamer Kartenidentität (Biomancy Token, Zusatznamen). */
function istGigantisaurInst(engine, inst) {
  const cd = inst && (engine.getEffectiveCardData(inst) || engine._getCardDB()[inst.name]);
  return !!cd && cd.archetype === ARCHETYPE && hasCardType(cd, 'Creature');
}

/** Helden, mit denen `pi` diese Creature gerade beschwören könnte (nach Kontrolle, auch übernommene): `[{ physOwner, heroIdx, hero }]`. */
function beschwoerHelden(engine, pi, cardData) {
  return engine.heroesControlledBy(pi).filter(({ physOwner, heroIdx, hero }) => hero.hp > 0
    && !hero.statuses?.frozen && !hero.statuses?.stunned
    && (physOwner === pi || engine.kontrollRechte(physOwner, heroIdx).beschwoeren)
    && engine.heroMeetsLevelReq(physOwner, heroIdx, cardData, physOwner !== pi ? { levelSourcePi: pi } : undefined));
}

/**
 * Shared `canSummon` for every Gigantisaur Creature. Drop-in:
 *
 *     const { gigantisaursCanSummon } = require('./_gigantisaurs-shared');
 *     module.exports = { canSummon: gigantisaursCanSummon, ... };
 */
function gigantisaursCanSummon(ctx) {
  const engine = ctx._engine;
  const pi = ctx.cardOwner;
  const ps = engine.gs?.players?.[pi];
  if (!ps) return false;

  const heroIdx = ctx.cardHeroIdx;
  const selfInstId = ctx.card?.id;

  // ── Per-Hero check ──
  if (typeof heroIdx === 'number' && heroIdx >= 0) {
    // Held einer geliehenen Seite: `cardHeroOwner` ist die Brettseite des Helden (der Beschwörer `cardOwner` steht ggf. auf der anderen).
    return !heroHasGigantisaur(engine, ctx.cardHeroOwner ?? pi, heroIdx, selfInstId);
  }

  // ── Card-wide check (greyout signal) ──
  // At least one capable Hero on this side must NOT already host a
  // Gigantisaur. Capable = alive, not Frozen/Stunned, level-eligible
  // for the card.
  const cardData = engine._getCardDB()[ctx.cardName];
  if (!cardData) return true; // unknown — let normal flow handle.
  return beschwoerHelden(engine, pi, cardData).some(h => !heroHasGigantisaur(engine, h.physOwner, h.heroIdx, selfInstId));
}

/**
 * Is this card name a Gigantisaur Creature (per cards.json)? Helper
 * used by every archetype consumer that needs to filter cards by
 * name (discard / hand / deck scans).
 */
function isGigantisaurCreature(cardName, engine) {
  if (!cardName) return false;
  const cd = engine._getCardDB()[cardName];
  if (!cd) return false;
  return cd.archetype === ARCHETYPE && hasCardType(cd, 'Creature');
}

/**
 * Count UNIQUE Gigantisaur Creature names in a pile array
 * (player.discardPile, player.hand, etc.). Returns `{ count, names }`
 * — names is an alphabetical-sorted list of the distinct names found.
 */
function countDistinctGigantisaursInPile(pile, engine) {
  const names = new Set();
  for (const n of (pile || [])) {
    if (isGigantisaurCreature(n, engine)) names.add(n);
  }
  return { count: names.size, names: [...names].sort() };
}

/**
 * Count Gigantisaur Creature INSTANCES in the player's support zones.
 * Returns the raw count of tracked support insts. Used by Raptoren's
 * activatable draw and any future "draw per Gigantisaur" effect.
 */
function countGigantisaursInSupport(pi, engine) {
  let n = 0;
  for (const c of engine.creaturesMitHeld()) {
    if (c.zone !== 'support') continue;
    if ((c.controller ?? c.owner) !== pi) continue;
    if (anyName(c, (n) => isGigantisaurCreature(n, engine))) n++;
  }
  return n;
}

/**
 * Find a Gigantisaur Creature instance you control (excluding an
 * optional self-id). Used by sacrifice-tribute summoning paths
 * (King Trex).
 */
function findOwnedGigantisaurs(pi, engine, opts = {}) {
  const exclude = opts.excludeInstId;
  const out = [];
  for (const c of engine.cardInstances) {
    if (c.zone !== 'support') continue;
    if ((c.controller ?? c.owner) !== pi) continue;
    if (exclude && c.id === exclude) continue;
    if (anyName(c, (n) => isGigantisaurCreature(n, engine))) out.push(c);
  }
  return out;
}

module.exports = {
  istGigantisaurInst,
  beschwoerHelden,
  ARCHETYPE,
  heroHasGigantisaur,
  gigantisaursCanSummon,
  isGigantisaurCreature,
  countDistinctGigantisaursInPile,
  countGigantisaursInSupport,
  findOwnedGigantisaurs,
};
