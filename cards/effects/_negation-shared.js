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
//    • Ausgelöste Passive (Vinny, Winged Skeleton, Cool Tech Jetpack, Cool Rescuer Monia …): das Kettenglied `TriggeredEffect` (`engine._passivAusloesungNegiert`,
//      NACH den Kosten, VOR der Wirkung; `{ quelle, negiert: 'schaden' | 'effekt' }` mitgeben). Negiert ein Kartenskript in einem Hook, ruft es das selbst auf.
//  Rein passive Dauer-Negationen („all damage this Creature would take is negated") öffnen kein Fenster — auf sie gibt es keine Antwort.
//
//  Stubborn Getaway erweitert die Liste um UMLEITER und SENKER (`UMLEITUNG_NAMEN`, `SENKUNG_NAMEN`, `vereiteltAttackSpell`) — wer eine neue Umleit-/Senk-Karte baut, trägt sie dort ein.
//
//  WER EINE NEUE NEGATIONS-KARTE BAUT (Reaktion/Surprise/Passiv, das eine Karte, einen Effekt oder Schaden NEGIERT), trägt sie hier ein
//  (`NEGATION_NAMEN`; reiner Schaden → zusätzlich `SCHADEN_NAMEN`) oder setzt im Skript `negationEffect: true` (bzw. `negationEffectDamage: true`).
//  Wirkungen, die nur senken, umleiten, einfrieren oder immun machen (Spectral Armor, Cloud in a Bottle, Golden Wings …), sind KEINE Negation; ebenso wenig eine, die den Effekt der Karte durch
//  einen anderen ERSETZT (Flesh-Eating Swarm Trap, Spielgestalter 24.12.2026).
// ═══════════════════════════════════════════

const { loadCardEffect } = require('./_loader');

/** Karten, deren Aktivierung eine Karte/einen Effekt/Schaden negiert (Kartentext „Negate …"). */
const NEGATION_NAMEN = new Set([
  'Accidental Dodge', 'Ambush the Scout', 'Anti Magic Shield', 'Assault for Teocuilatl', 'Balta, the Ancestral Student', 'Bamboo Shield', 'Barrier of Faith',
  'Blessing of the Sun', 'Booby Trap', 'Boots of Hermes', 'Castling', 'Celia, the Class Clown', 'Chaorc Interception', 'Cool Rescuer Monia', 'Cool Tech Jetpack',
  'Cosmic Malfunction', 'Crash Landing', 'Creepy Clown in the Box', 'Crimson Web', 'Cute Camera', 'Cybug LADYBUG', 'Deepsea Idol',
  'Defending the Gate', 'Diamond, the Keeper of Peace', 'Divine Gift of Rain', 'Divine Gift of the Guardian', 'Divine Punishment', 'Dream Dust',
  'Drowned Remains', 'Elusive Hind', 'Energy Aura', 'Enhanced Guard Dog', 'Escape', 'Flooding', 'Frost Rune', 'Front Soldier',
  'Future Tech Escape Device', 'Future Tech Weathercock', 'Ghostly Warning', 'Glass Wall', 'Guardian of Teocuilatl', 'Homerun!', 'Idej Projection',
  'Intrude', 'Invisibility Cloak', 'Key, the Cursed Thief', 'Last Second Escape', 'Local Idol', 'Lunar Eclipse',
  'Magic Mirror', 'Man-Eater Birds', 'Mary Crestmas', 'Misfire', 'MOE Shield', 'No Retreat!', 'Off Duty', 'Party Crasher', 'Preserving Puppet Vinny', 'Priest of Tempeste',
  'Ragnarock', 'Rebelliokai Courtly Kirin', 'Reverse Trap', 'Rolling Boulder', 'Rusty Touch', 'Sculpture Guards', 'See through the Ruse', 'Shamanic Curse', 'Silence',
  'Spearman', 'Spike Trap', 'Storm Ring', 'Strong Shield', 'Stubborn Getaway', 'Test Flight', 'Tharxian Horse',
  "The Master's Plan", 'Tool Freezer', 'True Fairy Crestina, the Primordial Goddess', 'Unguarded Gate', 'Warrior of Teocuilatl', 'Winged Skeleton', 'Wowhalla, the Hall of the Cool',
]);

/** Negations-Karten, die SCHADEN negieren: „any damage one or more targets would take" — gilt für jeden Schaden, egal wem er droht. */
const SCHADEN_NAMEN = new Set([
  'Accidental Dodge', 'Balta, the Ancestral Student', 'Bamboo Shield', 'Barrier of Faith', 'Deepsea Idol', 'Diamond, the Keeper of Peace', 'Divine Gift of the Guardian', 'Escape',
  'Future Tech Escape Device', 'Future Tech Weathercock', 'Homerun!', 'Idej Projection', 'Last Second Escape',
  'Mary Crestmas', 'Priest of Tempeste', 'Sculpture Guards', 'Strong Shield', 'Test Flight', 'True Fairy Crestina, the Primordial Goddess',
]);

/**
 * Karten, die auf Wunsch den SCHADEN eines Treffers auf ein anderes Ziel legen („you may redirect that damage"): das eigentliche Ziel nimmt ihn nicht — Unguarded Gate und Stubborn Getaway dürfen antworten
 * (Spielgestalter 24.12.2026). Neue Umleiter: hier eintragen und vor der Wirkung `engine._passivAusloesungNegiert(…, { quelle, negiert: 'schaden' })` fragen.
 */
const SCHADENSUMLEITER_NAMEN = new Set(['Bubbles, the Bouncy Bunny', 'Gigantisaur Brachion', 'Johanna, Crusader of Light', 'Mean Cute Cat', 'Prophecy of Tempeste']);

/** Karten, deren Aktivierung einen Attack/Spell UMLEITET („… is redirected to …", Stubborn Getaway). Neue Umleiter: hier eintragen oder im Skript `redirectEffect: true`. */
const UMLEITUNG_NAMEN = new Set([
  'Anti-Magnet', 'Challenge', 'Deepsea Encounter', 'Dream World Switcheroo', 'Martyry',
]);

/** Karten, deren Aktivierung den Schaden eines Attacks/Spells SENKT („Reduce / Halve that damage", Stubborn Getaway). Neue Senker: hier eintragen oder im Skript `reductionEffect: true`. */
const SENKUNG_NAMEN = new Set([
  'Aquatic Shield', 'Champion, the Eye of the Storm', 'Cloud in a Bottle', 'Hydra Blood Arrow', 'Mischief Militia - Banner Bearer', 'Mut-Ant Royal Guard', 'Spectral Armor',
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

/**
 * „Würde einen Attack/Spell negieren, umleiten oder seinen Schaden senken/negieren" (Stubborn Getaway): Negationen (`istNegationsEffekt`), Umleiter, Senker; dazu die Brett-/Surprise-Flaggen der Engine
 * (`isSurpriseRedirect`, `isBoardRedirect`, `heroRedirect`; auch an einem Eintrag von `boardGuards`: Laki, Tri Fecta, Tri Ad). Wirkungen, die nur Status setzen oder Karten bewegen, zählen nicht.
 */
function vereiteltAttackSpell(cardName) {
  if (!cardName) return false;
  if (istNegationsEffekt(cardName) || SCHADENSUMLEITER_NAMEN.has(cardName) || UMLEITUNG_NAMEN.has(cardName) || SENKUNG_NAMEN.has(cardName)) return true;
  const s = loadCardEffect(cardName);
  return !!(s && (s.redirectEffect || s.reductionEffect || s.isSurpriseRedirect || s.isBoardRedirect || s.heroRedirect
    || (Array.isArray(s.boardGuards) && s.boardGuards.some(g => g?.isBoardRedirect))));
}

/**
 * Negiert/vereitelt das Kettenglied `glied` sein Ziel (das Glied darunter) in DIESER Lage wirklich? Karten, deren Negation an einer Bedingung hängt (Shamanic Curse: nur, wenn die erhöhte Stufe zu hoch
 * ist; Booby Trap: nur, wenn ihr Schaden den Angreifer besiegt), sagen es im Skript: `wuerdeNegieren(engine, zielglied|null, glied)`; `glied._ausloeser` = `sourceInfo` einer Surprise. Ohne Angabe: ja.
 */
function wuerdeGeradeNegieren(engine, glied, ziel) {
  if (glied?._ausloeser?.telekinesis) return false;   // Telekinesis & Co.: ohne echten Auslöser entfällt das Negieren (Nr. 119)
  const s = loadCardEffect(glied?.cardName);
  if (typeof s?.wuerdeNegieren !== 'function') return true;
  try { return !!s.wuerdeNegieren(engine, ziel || null, glied); }
  catch (err) { console.error('[wuerdeNegieren]', glied.cardName, err.message); return true; }
}

module.exports = { wuerdeGeradeNegieren, NEGATION_NAMEN, SCHADEN_NAMEN, UMLEITUNG_NAMEN, SENKUNG_NAMEN, SCHADENSUMLEITER_NAMEN, istNegationsEffekt, negiertSchaden, vereiteltAttackSpell };
