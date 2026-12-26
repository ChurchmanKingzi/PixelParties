// ═══════════════════════════════════════════
//  Shared "Cute" archetype helpers.
//
//  Several cards (Cute Princess Mary, future
//  Cute synergy cards) need to differentiate
//  Creatures whose name contains "Cute" as a
//  WHOLE WORD from those where the substring
//  "Cute" is part of a larger word. Examples:
//    • "Cute Phoenix"      → matches  ✓
//    • "Cute Bird"         → matches  ✓
//    • "Cuteness Drone"    → does NOT match
//    • "Acute Vision"      → does NOT match
//
//  `\bCute\b` is the right regex — `\b`
//  enforces a word boundary on both sides, so
//  the embedded substrings ("Cuteness",
//  "Acute") fail. Case-sensitive on purpose:
//  every card in cards.json that opts into the
//  Cute archetype starts with capital "Cute".
// ═══════════════════════════════════════════

const { anyName } = require('./_alias-name');   // Shroomasaur: Zusatzname zählt für Namensfamilien
const { hasCardType } = require('./_hooks');

const CUTE_RE = /\bCute\b/;

// ★ Al, Welle 9 (Q24): „Cute" Creature = der NAME zaehlt (das Wort „Cute"),
// nicht das Archetyp-Feld. Cute Spider (Archetyp Spiders) ist damit ueberall
// eine Cute Creature. Alle Stellen pruefen ueber `hasCuteInName` /
// `isCuteCreatureCard` / `isCuteCreatureInst` — nie `archetype === 'Cute'`.
const CUTE_WINGS = 'Cute Wings';

function hasCuteInName(cardName) {
  if (!cardName) return false;
  return CUTE_RE.test(cardName);
}

/** Kartendaten einer „Cute" Creature (Name enthaelt das Wort „Cute"; ohne Wings-Kontext). */
function isCuteCreatureCard(cd) {
  return !!cd && hasCardType(cd, 'Creature') && anyName(cd, (n) => hasCuteInName(n));
}

// ── Dynamic "Cute" membership via "Cute Wings" ─────────────────────
//  "Cute Wings" (Artifact / Equipment): "All Creatures that Hero summons
//  count as 'Cute' Creatures." Like Diver Helmet, Cute Wings is a passive
//  equip whose rule is enforced by every consumer:
//   • SUMMON-DECISION gates (Cute Princess Mary's summon restriction /
//     level bypass; Army of the Cute's "Cute" target pick) add
//     `|| heroHasCuteWings(engine, pi, heroIdx)` for the summoning Hero,
//     so a Wings Hero may summon / pick ANY Creature.
//   • BOARD membership (Pink Sky, Cute Conversion …) uses
//     `isCuteCreatureInst`: nur Creatures, die dieser Hero selbst mit
//     angelegten Wings beschworen hat (Entscheidung 149, Spielgestalter
//     26.12.2026), nicht alles in seinen Zonen (gestohlen, durch einen
//     fremden Effekt gelegt, vor den Wings beschworen). Die Engine merkt
//     es sich bei der Landung (`beschwoererSetzen` → `wingsStempeln`).
//  Never read `cardData.archetype === 'Cute'` directly for these — the
//  Wings grant would be silently ignored.

/**
 * Is the Hero at (playerIdx, heroIdx) equipped with a "Cute Wings"?
 * Matches on the physical side (owner) AND controller so a
 * control-transferred equip still grants membership on the Hero it sits
 * on. Mirror of `heroHasDiverHelmet`.
 */
function heroHasCuteWings(engine, playerIdx, heroIdx) {
  return wingsAm(engine, playerIdx, heroIdx).length > 0;
}

const wingsLiegen = (inst) => inst?.name === CUTE_WINGS && inst.zone === 'support' && !inst.faceDown;

/** Die an diesem Hero angelegten Wings. */
function wingsAm(engine, playerIdx, heroIdx) {
  if (!engine || playerIdx == null || playerIdx < 0 || heroIdx == null || heroIdx < 0) return [];
  return (engine.cardInstances || []).filter(inst => wingsLiegen(inst) && inst.heroIdx === heroIdx
    && (inst.owner === playerIdx || (inst.controller ?? inst.owner) === playerIdx));
}

/** Dieser Hero hat `inst` eben beschworen: sie zählt als „Cute", solange (eine) seine(r) heutigen Wings liegt — auch gestohlen oder in einer anderen Zone. */
function wingsStempeln(engine, inst, seite, heroIdx) {
  const wings = wingsAm(engine, seite, heroIdx);
  if (wings.length) inst.counters._cuteWings = wings.map(w => w.id);
}

/**
 * Does this Creature INSTANCE count as a "Cute" Creature right now?
 * True when EITHER (a) its NAME contains the word "Cute" (Q24), OR (b) a Hero
 * wearing "Cute Wings" summoned it and those Wings are still on the board.
 * Non-Creature instances (equips, etc.) are never "Cute".
 */
function isCuteCreatureInst(engine, inst) {
  if (!engine || !inst) return false;
  const cd = engine._getCardDB?.()[inst.name];
  if (!cd || !hasCardType(cd, 'Creature')) return false;
  if (hasCuteInName(cd.name || inst.name) || anyName(inst, (n) => hasCuteInName(n))) return true; // Name zaehlt (Al, Welle 9, Q24); W73c: auch ein Zusatzname (Shroomasaur)
  const wings = inst.counters?._cuteWings;
  return !!wings && inst.zone === 'support' && engine.cardInstances.some(w => wingsLiegen(w) && wings.includes(w.id));
}

/**
 * W16c (A04-29): Stufe einer Schule am Helden INKLUSIVE der Ability-Stapel in seinen Support Zones (Xal) - wie
 * `heroSchoolLevel` (harte Negierung -> 0), nur mit `heroSupportAbilityStacks` dazu (derselbe Griff wie
 * `effectiveSchoolLevelForCaster`, ohne dessen Zauber-Overrides).
 */
function schoolLevelMitSupport(engine, school, seite, heroIdx) {
  if (engine.abilityStufeNegiert(seite, heroIdx, school)) return 0;
  const ps = engine.gs.players[seite];
  return engine.countAbilitiesForSchool(school, [
    ...(ps?.abilityZones?.[heroIdx] || []),
    ...engine.heroSupportAbilityStacks(seite, heroIdx),
  ]);
}

module.exports = { hasCuteInName, isCuteCreatureCard, CUTE_WINGS, heroHasCuteWings, wingsStempeln, isCuteCreatureInst, schoolLevelMitSupport };
