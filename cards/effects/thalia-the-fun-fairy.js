// ═══════════════════════════════════════════
//  CARD EFFECT: "Thalia, the Fun Fairy"
//  Hero — Friendship / Friendship
//
//  PASSIVE 1: While this Hero is on the board,
//  every Support Magic Spell in your hand has
//  its level reduced by Thalia's Friendship
//  level. Applies to plays by ANY of your
//  Heroes, not just Thalia herself.
//
//  PASSIVE 2: While this Hero is alive on your
//  side, you do not draw cards through the
//  effect of Friendship. Friendship's Lv2/3
//  draw rider checks `hasActiveThaliaOnSide`
//  on the same side before drawing, and skips
//  the entire sparkle+draw block if Thalia is
//  active. Independent of Thalia owning a
//  Friendship herself — the negation is a
//  side-wide rule whenever Thalia is active.
//
//  IMPLEMENTATION: hooks the engine's per-side
//  `reduceCardLevel` pass — the engine walks
//  every card instance the player controls
//  during a level check (`heroMeetsLevelReq`)
//  and sums their reductions, regardless of
//  which Hero is doing the check. Reading
//  Friendship from Thalia's own ability slot
//  matches Friendship's `getFriendshipLevel`
//  helper (counts stacked copies + Performance
//  wildcards layered on top).
//
//  PASSIVE 3 (W49a, Al 22.10.2026): „You can only activate 1 copy of
//  each Support Spell per turn." — pro Zug und Support-Magic-Spell
//  (Kartenname) nur eine Kopie wirkbar, solange Thalia aktiv ist.
//  Gate: `sperrtSupportKopie` (Engine `thaliaSupportSperre` in
//  `validateActionPlay`/Spielbarkeitslisten/Reaktions-Wirker), Stempel:
//  `notiereSupportKopie` (nach dem Abbruch-Tor in `doPlaySpell`, im
//  Sofort-Guss und bei Hand-Reaktionen).
//
//  STATUS GATE: both passives are silenced if
//  Thalia is dead, Frozen, Stunned, or Negated —
//  matching the standard hero-effect filter.
//  No bypassStatusFilter (both effects ARE
//  hero-typed passives, so they follow the
//  normal silenced-while-disabled rules).
// ═══════════════════════════════════════════

// Doppelschul-Karten gehoeren BEIDEN Schulen an (Als Ruling 16.8.).
// Nie `spellSchool1 === …` vergleichen — siehe Helferkommentar.
const { hasSpellSchool } = require('./_hooks');
const { hatEffekt, istHeldenTraeger } = require('./_gained-effects-shared');

const CARD_NAME = 'Thalia, the Fun Fairy';

/** Alle wirkenden (nicht ruhenden) Thalias, die `pi` KONTROLLIERT — eigene wie uebernommene, auch gewonnene Effekte: `[{ physOwner, heroIdx }]`. */
function wirkendeThalias(engine, pi) {
  if (!engine?.gs?.players?.[pi] || typeof engine.heroesControlledBy !== 'function') return [];
  return engine.heroesControlledBy(pi).filter(({ physOwner, heroIdx, hero }) =>
    hatEffekt(hero, CARD_NAME) && hero.hp > 0 && !engine.isHeroPassiveDormant(physOwner, heroIdx));
}

/** Friendship-Stufe (0-3) dieses Helden: Stapelhoehe samt Performance-Kopien. */
function friendshipStufe(engine, physOwner, heroIdx) {
  for (const slot of engine.gs.players[physOwner]?.abilityZones?.[heroIdx] || []) {
    if ((slot || []).includes('Friendship')) return Math.min(3, slot.length);
  }
  return 0;
}

/** Hat `ownerIdx` eine wirkende Thalia? Friendship zieht dann keine Karten (Friendship an Thalia selbst ist nicht noetig). */
function hasActiveThaliaOnSide(engine, ownerIdx) {
  return wirkendeThalias(engine, ownerIdx).length > 0;
}

/**
 * ★ W49a (Al, 22.10.2026): „You can only activate 1 copy of each Support Spell per turn."
 * Eine Kopie je Kartenname (Basisname) und Zug, solange ein Thalia-Held auf der Seite von `pi` aktiv ist (lebt, kein Frost/Betäubung/
 * Negierung — Beschränkungen ruhen wie alle Helden-Passiven, W8: `isHeroPassiveDormant`). Gilt für den Kontrolleur/Spieler `pi`, der
 * den Spell wirkt (Hand, Sofort-Guss, Zusatzaktion, Support-Reaktion aus der Hand). Der Stempel liegt in `gs.hoptUsed`
 * (`thalia-support:<Basisname>:<pi>` = Zugnummer). Abbruch stempelt nie; gespielt und verpufft oder negiert stempelt (Spielgestalter-Entscheidung
 * 16.11.2026; die Stempel-Aufrufer sitzen hinter dem Abbruch-Tor, die Kettennegation stempelt über `_noteFizzledPlay`).
 */
function aktiveThalia(engine, pi) {
  return wirkendeThalias(engine, pi).length > 0;
}

function supportKey(engine, pi, cardName) {   // eslint-disable-line no-unused-vars
  return `thalia-support:${require('./_hooks').baseCardName(cardName)}:${pi}`;
}

function istSupportSpell(cardData) {
  return !!cardData && cardData.cardType === 'Spell' && hasSpellSchool(cardData, 'Support Magic');
}

module.exports = {
  activeIn: ['hero'],

  /** True = diese Kopie darf nicht gewirkt werden (Thalia aktiv, gleichnamiger Support Spell schon gewirkt). */
  sperrtSupportKopie(engine, pi, cardData) {
    if (!istSupportSpell(cardData)) return false;
    if (engine.gs.hoptUsed?.[supportKey(engine, pi, cardData.name)] !== engine.gs.turn) return false;
    return aktiveThalia(engine, pi);
  },

  /** Bucht eine gewirkte Support-Spell-Kopie (nur wenn eine aktive Thalia auf der Seite steht — sonst gibt es nichts zu zählen). */
  notiereSupportKopie(engine, pi, cardName) {
    const cd = engine._getCardDB()[cardName];
    if (!istSupportSpell(cd) || !aktiveThalia(engine, pi)) return;
    if (!engine.gs.hoptUsed) engine.gs.hoptUsed = {};
    engine.gs.hoptUsed[supportKey(engine, pi, cardName)] = engine.gs.turn;
  },

  /**
   * Stufensenker: die Engine ruft ihn je TRAEGERINSTANZ auf (eigener Heldenplatz oder gewonnener Effekt) und summiert — jede Thalia senkt um IHRE Friendship-Stufe.
   * Kontrolle, Tod und Stilllegung hat die Engine vorher geprueft; `wirkendeThalias` bestaetigt es fuer den Platz der Instanz.
   */
  reduceCardLevel(cardData, engine, ownerIdx, inst) {
    if (!cardData || cardData.cardType !== 'Spell' || !hasSpellSchool(cardData, 'Support Magic')) return 0;
    if (!istHeldenTraeger(inst)) return 0;
    const seite = engine.physicalSide(inst);
    if (!wirkendeThalias(engine, ownerIdx).some(t => t.physOwner === seite && t.heroIdx === inst.heroIdx)) return 0;
    return friendshipStufe(engine, seite, inst.heroIdx);
  },

  // Exported for Friendship's afterSpellResolved draw gate.
  hasActiveThaliaOnSide,
};
