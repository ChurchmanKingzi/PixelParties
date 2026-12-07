'use strict';
// ═══════════════════════════════════════════
//  Gemeinsamer Baustein „Negations-Effekt" (Unguarded Gate)
//
//  Unguarded Gate antwortet auf einen Effekt, der eine Karte/einen Effekt des Spielers ODER Schaden NEGIERT. Die Engine kennt keinen
//  allgemeinen „negiert gleich"-Zeitpunkt (jede Negation läuft in ihrem eigenen Fenster); zuverlässig greifbar ist nur das KETTENGLIED:
//    • Kette (Silence & Co.): die Negations-Karte ist das oberste Glied — das Glied darunter ist, was sie negieren würde.
//    • Hand-Reaktion in den Zielwahl-/Schadensfenstern (Invisibility Cloak, Bamboo Shield …): das zentrale Kettenfenster
//      (`_zentralesKettenfenster`) stellt sie als Platzhalter-Glied (`_zentral`) hin, `sourceOwner` = Besitzer der Quelle, die sie abwehrt.
//    • Surprise (Flooding, Booby Trap, Rolling Boulder …): das „performs"-Fenster ihrer Aktivierung (Glied `fromBoard`, Name der Surprise).
//    • Ausgelöste Passive (Vinny, Winged Skeleton, Cool Tech Jetpack …): das Kettenglied `TriggeredEffect`, wo die Engine es öffnet.
//  Rein passive Dauer-Negationen („all damage this Creature would take is negated") öffnen kein Fenster — auf sie gibt es keine Antwort.
//
//  WER EINE NEUE NEGATIONS-KARTE BAUT (Reaktion/Surprise/Passiv, das eine Karte, einen Effekt oder Schaden NEGIERT), trägt sie hier ein
//  (`NEGATION_NAMEN`; reiner Schaden → zusätzlich `SCHADEN_NAMEN`) oder setzt im Skript `negationEffect: true` (bzw. `negationEffectDamage: true`).
//  Wirkungen, die nur senken, umleiten, einfrieren oder immun machen (Spectral Armor, Cloud in a Bottle, Golden Wings …), sind KEINE Negation.
// ═══════════════════════════════════════════

const { loadCardEffect } = require('./_loader');

/** Karten, deren Aktivierung eine Karte/einen Effekt/Schaden negiert (Kartentext „Negate …"). */
const NEGATION_NAMEN = new Set([
  'Accidental Dodge', 'Ambush the Scout', 'Anti Magic Shield', 'Assault for Teocuilatl', 'Bamboo Shield', 'Barrier of Faith',
  'Blessing of the Sun', 'Booby Trap', 'Boots of Hermes', 'Castling', 'Chaorc Interception', 'Cool Tech Jetpack',
  'Cosmic Malfunction', 'Crash Landing', 'Creepy Clown in the Box', 'Crimson Web', 'Cute Camera', 'Deepsea Idol',
  'Defending the Gate', 'Divine Gift of Rain', 'Divine Gift of the Guardian', 'Divine Punishment', 'Dream Dust',
  'Drowned Remains', 'Energy Aura', 'Escape', 'Flesh-Eating Swarm Trap', 'Flooding', 'Frost Rune', 'Front Soldier',
  'Future Tech Escape Device', 'Future Tech Weathercock', 'Ghostly Warning', 'Glass Wall', 'Homerun!', 'Idej Projection',
  'Intrude', 'Invisibility Cloak', 'Key, the Cursed Thief', 'Last Second Escape', 'Local Idol', 'Lunar Eclipse',
  'Magic Mirror', 'Misfire', 'MOE Shield', 'No Retreat!', 'Off Duty', 'Party Crasher', 'Preserving Puppet Vinny',
  'Ragnarock', 'Reverse Trap', 'Rolling Boulder', 'Rusty Touch', 'Sculpture Guards', 'See through the Ruse', 'Silence',
  'Spearman', 'Spike Trap', 'Storm Ring', 'Strong Shield', 'Stubborn Getaway', 'Test Flight', 'Tharxian Horse',
  "The Master's Plan", 'Tool Freezer', 'Unguarded Gate', 'Winged Skeleton', 'Wowhalla, the Hall of the Cool',
]);

/** Negations-Karten, die SCHADEN negieren: „any damage one or more targets would take" — gilt für jeden Schaden, egal wem er droht. */
const SCHADEN_NAMEN = new Set([
  'Accidental Dodge', 'Bamboo Shield', 'Barrier of Faith', 'Deepsea Idol', 'Divine Gift of the Guardian', 'Escape',
  'Future Tech Escape Device', 'Future Tech Weathercock', 'Homerun!', 'Idej Projection', 'Last Second Escape',
  'Sculpture Guards', 'Strong Shield', 'Test Flight',
]);

/** Ist diese Karte (dieser Effekt) ein Negations-Effekt im Sinn von Unguarded Gate? */
function istNegationsEffekt(cardName) {
  if (!cardName) return false;
  if (NEGATION_NAMEN.has(cardName)) return true;
  const s = loadCardEffect(cardName);
  return !!(s && (s.negationEffect || s.negationEffectDamage || s.negatesWholeCard || s.isSurpriseNegation || s.isBoardNegation));
}

/** Negiert die Karte (auch) Schaden? */
function negiertSchaden(cardName) {
  if (!cardName) return false;
  if (SCHADEN_NAMEN.has(cardName)) return true;
  return !!loadCardEffect(cardName)?.negationEffectDamage;
}

module.exports = { NEGATION_NAMEN, SCHADEN_NAMEN, istNegationsEffekt, negiertSchaden };
