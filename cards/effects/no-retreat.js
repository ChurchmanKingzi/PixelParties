// ═══════════════════════════════════════════
//  CARD EFFECT: "No Retreat!"
//  Spell (Reaction, Lv1, Decay Magic)
//
//  Play immediately when your opponent activates
//  a card or effect that includes shuffling cards
//  from their hand, discard pile, or side of the
//  board back into the deck. Negate that card or
//  effect.
//
//  Detection: every card whose effect literally
//  recycles cards back into the deck declares
//  `shufflesFromHandOrDiscardIntoDeck: true` on its script. The
//  initial chain link is the activator (Spell /
//  Attack / Hero Effect / Ability), so we check
//  its script's flag. A new "shuffles back"
//  effect added to the codebase just needs the
//  flag for No Retreat! to start countering it.
//
//  ★ W5b-Z1 (Al, Welle 5: „generell sollen alle Effekte betroffen sein, die Karten auf der entsprechenden
//  Seite / von entsprechenden Händen shufflen würden"): zwei weitere Wege, alle nur für No Retreat!
//  (Distracting Crystal bleibt bei Hand/Ablage, `shufflesFromHandOrDiscardIntoDeck`):
//    • `shufflesFromBoardIntoDeck: true`  — mischt Karten der eigenen Brettseite ins Deck (statisch).
//    • `shufflesIntoDeckIf(gs, pi, engine, link) => bool` — dynamisch, zum Zeitpunkt des Fensters
//      (`pi` = Aktivierender): z. B. Mass Routing nur, wenn ≥ 1 Kreatur seiner Brettseite betroffen wäre.
//      Ist sie da, entscheidet sie ALLEIN (die statischen Marken bleiben für Distracting Crystal / Hatusbal): das Ausspielen einer Karte, die erst
//      später oder auf Knopfdruck mischt (The Cosmic Depths, The Stormblade, Leadership anlegen …), ist kein Ziel.
//      Der AUSGELÖSTE Effekt dagegen schon (Spielgestalter 23.12.2026: „No Retreat sollte auch Stormblades oder Crescent Moons Trigger negieren
//      können!"): er öffnet ein Kettenfenster mit `cardType: 'TriggeredEffect'` (`_passivAusloesungNegiert`, für Handkarten `_misch-trigger-shared.js`).
//  ★ W5b-Z1b (Al: „No Retreat soll die Priests erkennen"): Priest of Luna / Tempeste – Zusatzbeschwörung
//  („shuffle 5 Creatures … to summon this Creature as an additional Action"). Die Kosten werden in `beforeSummon`
//  bezahlt, das Reaktionsfenster (`executeCardWithChain`) liegt DAVOR; der Kettenkopf trägt `isInherentAction`, und
//  `shufflesIntoDeckIf` der Priests ist wahr, wenn der Kopf eine inhärente Beschwörung ist. Negiert No Retreat! sie,
//  bleibt die Karte auf der Hand (`_negatedKeepInHand` → `chainResult.negatedKeepInHand`, Rückabwicklung in
//  `doPlayCreature`): nichts gemischt, nichts bezahlt. Das passt zu W4b: Kosten, die VOR dem Fenster bezahlt werden
//  (`paySummonCost`), bleiben bei Ganz-Negierung bezahlt – hier IST das Mischen die Kostenzahlung, also bleibt sie
//  hinter dem Fenster (`beforeSummon`) und wird von No Retreat! vorher abgefangen. Neue Kreaturen mit
//  „shuffle … to summon"-Kosten setzen dasselbe `shufflesIntoDeckIf` (Kopf: `link.isInherentAction`).
//  ★ 25.12.2026: auch eine REACTION des Gegners zählt (Last Second Escape mischt die Support Zones ihres Wirkers zurück, Cosmic Manipulation Handkarten): sie steht im Fenster als letztes
//  Glied, nicht als Initialkarte — gefragt wird darum zuerst das letzte, dann das erste Glied (`zielIndex`).
//  Nicht dazu gehören rein deck-interne Mischungen und nachlaufende Rückgaben (Amazing Finding, Time Distortion,
//  Create Illusion, Ghazma/Hatusbal-Lage …) und Effekte, die die Hand des ANDEREN mischen (Treffer-Zyklus der Stormblade). Neue Skripte (Meditation, Expedition, Motharch Squire,
//  Priests …) tragen das passende Merkmal, sobald sie geschrieben werden.
// ═══════════════════════════════════════════

const { loadCardEffect } = require('./_loader');

const CARD_NAME = 'No Retreat!';

/** Mischt die Karte bzw. der Effekt dieses Kettenglieds des Gegners eigene Karten (Hand, Ablage, Brettseite) zurück ins Deck? */
function mischt(gs, pi, engine, glied) {
  if (!glied || glied.owner === pi || glied.negated) return false;   // "When your opponent activates ..." — only opp-initiated effects.
  const script = loadCardEffect(glied.cardName);
  if (!script) return false;
  // `shufflesIntoDeckIf` hat das letzte Wort: es weiß, was GERADE aktiviert wird (Ausspielen oder Effekt) und ob es etwas zu mischen gibt.
  if (typeof script.shufflesIntoDeckIf === 'function') {
    try { return !!script.shufflesIntoDeckIf(gs, glied.casterOwner ?? glied.owner, engine, glied); }
    catch (err) { console.error('[No Retreat!] shufflesIntoDeckIf', glied.cardName, err.message); return false; }
  }
  return !!(script.shufflesFromHandOrDiscardIntoDeck || script.shufflesFromBoardIntoDeck);
}

/** Das Glied, dem No Retreat! antwortet: die eben gespielte Reaction (Last Second Escape, Cosmic Manipulation) oder die Initialkarte der Kette; -1 = keines. */
function zielIndex(gs, pi, engine, kette) {
  const letztes = kette.length - 1;
  if (mischt(gs, pi, engine, kette[letztes])) return letztes;
  const initial = kette.findIndex(l => l.isInitialCard);
  return mischt(gs, pi, engine, kette[initial]) ? initial : -1;
}

module.exports = {
  isReaction: true,
  // Reaction-only — never proactively playable.
  canActivate: () => false,

  reactionCondition: (gs, pi, engine, chainCtx) => zielIndex(gs, pi, engine, chainCtx?.chain || []) >= 0,

  resolve: async (engine, pi, _selectedIds, _validTargets, chain, myIndex) => {
    const idx = zielIndex(engine.gs, pi, engine, chain.slice(0, myIndex ?? chain.length));
    if (idx < 0) return;
    const ziel = chain[idx];
    engine.negateChainLink(chain, idx);
    // W5b-Z1b: ist es die Zusatzbeschwörung einer Kreatur, deren Kosten das Mischen sind (Priests), betrifft die Negierung
    // nur diesen Weg – die Karte bleibt auf der Hand (kein Ablage-Weg einer negierten Kreaturenkarte).
    // Nur sie (`mischenIstKosten`): bei jeder anderen Creature (Deepsea Stein: das Mischen ist ihr Einsatz-Effekt) wird die Karte selbst negiert und geht in die Ablage.
    if (ziel.cardType === 'Creature' && ziel.isInherentAction && loadCardEffect(ziel.cardName)?.mischenIstKosten) ziel._negatedKeepInHand = true;
    engine.log('no_retreat_negate', {
      player: engine.gs.players[pi]?.username,
      negated: ziel.cardName,
    });
    engine.sync();
  },
};
