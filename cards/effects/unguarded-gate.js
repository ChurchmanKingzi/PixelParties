// ═══════════════════════════════════════════
//  CARD EFFECT: "Unguarded Gate"
//  Spell (Reaction, Lv 1) — Magic Arts
//
//  „Play this card immediately when your opponent would negate one of your cards or effects or any damage one or more targets would take.
//   Negate your opponent's negation effect."
//
//  ── Wann die Karte angeboten wird ──
//  Als reine Kettenkarte (`isReaction` + `reactionCondition`, Schwester von Misfire/Silence): das OBERSTE Kettenglied ist ein Negations-Effekt des
//  GEGNERS (`_negation-shared.js`: Liste der Karten, deren Aktivierung eine Karte/einen Effekt/Schaden negiert; neue Negations-Karten dort eintragen).
//    • Kette: Silence, The Master's Plan, No Retreat!, Rusty Touch … — das Glied darunter muss EINE EIGENE Karte/ein eigener Effekt sein.
//    • Hand-Reaktionen in den Zielwahl-/Schadensfenstern (Invisibility Cloak, Storm Ring, Dream Dust, Bamboo Shield, Strong Shield, Sculpture Guards,
//      Homerun!, Escape …): das zentrale Kettenfenster (`_zentralesKettenfenster`) stellt sie als Platzhalter-Glied hin; `link.sourceOwner` sagt, wessen
//      Karte sie abwehren würde (nur eigene zählen). SCHADENS-Negationen (`SCHADEN_NAMEN`) beantwortet die Karte immer — „any damage … targets would take".
//    • Surprises (Flooding, Booby Trap, Spike Trap, Rolling Boulder, Frost Rune …): das „performs"-Fenster ihrer Aktivierung.
//    • Ausgelöste „you may negate"-Passive auf dem Brett (Cool Rescuer Monia, Diamond, Elusive Hind, Priest of Tempeste …): Glied `TriggeredEffect` nach
//      bezahlten Kosten (`engine._passivAusloesungNegiert(…, { quelle, negiert })`).
//    • Freiwillige Schadens-Umleitungen (`SCHADENSUMLEITER_NAMEN`: Johanna, Bubbles, Mean Cute Cat, Gigantisaur Brachion, Prophecy of Tempeste) ebenso.
//  Auch eine EIGENE Negation/Umleitung darf man so zurücknehmen (Spielgestalter 24.12.2026).
//  Rein passive Dauer-Negationen öffnen kein Fenster; auf sie gibt es keine Antwort.
//
//  ── Wirkung ──
//  Das Glied des Gegners wird negiert (`negateChainLink`): seine Negation findet nicht statt, die ursprüngliche Karte/der Schaden läuft normal weiter.
//  Der Gegner darf selbst wieder mit Unguarded Gate antworten (die Karte steht in der Negations-Liste) — Kette auf Kette, LIFO.
// ═══════════════════════════════════════════

const { SCHADENSUMLEITER_NAMEN, istNegationsEffekt, negiertSchaden, wuerdeGeradeNegieren } = require('./_negation-shared');

const CARD_NAME = 'Unguarded Gate';

module.exports = {
  // Entkoppeltes Bild: wird die Karte selbst negiert, läuft ihr Rumpf nie — die Engine spielt dann diese Bilder (CARD_API „Entkoppelte Bilder").
  spellVisual: { impact: { type: 'gate_open' }, impactMs: 300 },

  // Hauptwirkung ist eine Negation, keine Stapel-Bewegung (wie Misfire).
  blockedByPileLock: false,
  isReaction: true,
  reagiertAufEigeneReaktion: true,   // auch die eigene Hand-Reaktion darf man zurücknehmen (Spielgestalter 24.12.2026)
  canActivate: () => false,

  reactionCondition: (gs, pi, engine, chainCtx) => {
    const chain = chainCtx?.chain;
    if (!chain || chain.length < 1) return false;
    const letzte = chain[chain.length - 1];
    if (!letzte || letzte.negated) return false;
    // Auch die EIGENE Negation/Umleitung darf der Spieler zurücknehmen, wenn er will (Spielgestalter 24.12.2026); die CPU tut es nie.
    if (letzte.owner === pi && engine.isCpuPlayer?.(pi)) return false;
    if (SCHADENSUMLEITER_NAMEN.has(letzte.cardName) && letzte.cardType === 'TriggeredEffect') return true;   // „you may redirect that damage" (Johanna, Bubbles, Mean Cute Cat …): das Ziel nähme ihn nicht
    if (!istNegationsEffekt(letzte.cardName) || !wuerdeGeradeNegieren(engine, letzte, chain[chain.length - 2])) return false;
    // Eine Karte, die gerade erst AUSGESPIELT wird (Spearman, Winged Skeleton, Energy Aura, Castling, Cool Tech Jetpack, eine frei gespielte See through the Ruse …), negiert damit noch nichts —
    // nur Reaktions-/Surprise-/Auslöse-Glieder tun es.
    if (letzte.isInitialCard && !letzte._zentral && !letzte.negiertGerade && !letzte.isSurpriseActivation
        && (letzte.cardType === 'Creature' || (!letzte.fromBoard && letzte.cardType !== 'TriggeredEffect'))) return false;
    if (letzte.negiertArt ? letzte.negiertArt === 'schaden' : negiertSchaden(letzte.cardName)) return true;                              // „any damage one or more targets would take"
    // Sonst muss es EINE EIGENE Karte/ein eigener Effekt sein, den sie negieren würde.
    const darunter = chain.length >= 2 ? chain[chain.length - 2] : null;
    if (darunter) return darunter.owner === pi;
    if (Number.isInteger(letzte.sourceOwner) && letzte.sourceOwner >= 0) return letzte.sourceOwner === pi;   // Platzhalter einer Hand-Reaktion: Besitzer der abgewehrten Quelle
    return true;                                                                   // Surprise-Fenster o. Ä.: Quelle unbekannt → ausgelöst durch eine eigene Handlung
  },

  resolve: async (engine, pi, selectedIds, validTargets, chain, myIndex) => {
    if (!chain || myIndex === undefined) return;
    const gs = engine.gs;
    const zielIdx = myIndex - 1;
    const ziel = chain[zielIdx];
    if (!ziel) return;

    const selbst = chain[myIndex];
    const wirker = selbst?.casterHeroIdx ?? selbst?.heroIdx ?? 0;
    engine._broadcastEvent('play_zone_animation', {
      type: 'gate_open', owner: selbst?.heroOwner ?? pi, heroIdx: wirker >= 0 ? wirker : 0, zoneSlot: -1, duration: 1100,
    });
    await engine._delay(700);

    engine.negateChainLink(chain, zielIdx);
    engine.log('unguarded_gate_negate', {
      player: gs.players[pi]?.username, negated: ziel.cardName, owner: gs.players[ziel.owner]?.username,
    });
    engine.sync();
  },
};
