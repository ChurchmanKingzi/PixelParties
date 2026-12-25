// ═══════════════════════════════════════════
//  CARD EFFECT: „Off Duty"
//  Spell (Reaction, Decay Magic Lv 2, PP WAW)
//
//  „Play this card immediately when your opponent summons a Creature.
//   Negate the summoning and shuffle the Creature back into the deck.
//   If the Creature was their Action, your opponent may immediately
//   perform a different Action afterwards."
//
//  BAUART — Vorbild „Lunar Eclipse" (dieselbe Textform: negieren,
//  anders entsorgen, Ersatzaktion anbieten).
//
//  • ★ „NEGATE THE SUMMONING" HEISST: DAS SPIEL ERKENNT DIE
//    BESCHWOERUNG GAR NICHT AN (Als Vorgabe 12.9.) — kein On-Summon-
//    Effekt, kein Hook, kein Trigger. Genau das leistet das
//    KETTENFENSTER: `executeCardWithChain` laeuft, BEVOR die Kreatur
//    ueberhaupt auf dem Brett landet (`_runBeforeSummon` und die
//    Platzierung kommen erst danach). Eine Negierung dort laesst die
//    Beschwoerung nie stattfinden, statt sie hinterher
//    zurueckzudrehen.
//    Ausnahme (Spielgestalter 23.12.2026): fuer „the first Creature you
//    summon this turn" (Aggressive Town Guard …) hat die negierte
//    Beschwoerung STATTGEFUNDEN (`_zaehleNegierteBeschwoerung`).
//
//    Daraus folgt Als Reihenfolge von selbst: Off Dutys Trigger liegt
//    VOR allen anderen On-Summon-Reaktionen, denn die haengen an der
//    gelandeten Karte (`_checkPostSummonHandReactions` am
//    `onCardEnterZone`) und werden nie erreicht.
//
//  • ★ ZURUECK INS DECK statt in die Ablage: neue Option
//    `negateChainLink(…, { toDeck: true })` (v1017). Der Weg fliegt
//    sichtbar zum Deckstapel und MISCHT danach — sonst laege die
//    Kreatur obenauf und der Gegner zoege sie sofort wieder.
//
//  • Die Ersatzaktion nur, wenn die Beschwoerung wirklich eine Aktion
//    war (nicht inhaerent, nicht aus einer Reaktion). Sie wird NACH
//    der ganzen Kette angeboten (`queuePostChainAction`) — waehrend
//    der Kette sperrt der Reaktionsriegel noch jedes Kartenspiel, das
//    Angebot liefe also ins Leere. Ein zweites Off Duty gegen die
//    Ersatzaktion bietet wieder eine an (Spielgestalter 23.12.2026).
// ═══════════════════════════════════════════

const { loadCardEffect } = require('./_loader');
const { kostetteAktion } = require('./_level-bump-shared');
const { hasCardType } = require('./_hooks');

const CARD_NAME = 'Off Duty';

module.exports = {
  // ★★ v1181 — ENTKOPPELTE ZAUBERBILDER (Al 17.9.): Wird der Zauber
  // NEGIERT, laeuft sein Effekt-Rumpf nie — die Engine spielt dann diese
  // Bilder, damit der abgewehrte Zauber trotzdem zu sehen ist. Im
  // normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: { impact: { type: 'deepsea_idol_negate' }, impactMs: 260 },

  isReaction: true,
  requiresTarget: false,
  // Reagiert auch auf das PLATZIEREN einer Creature per Effekt
  // (`actionPlaceCreature` oeffnet das Fenster nur, wenn der Gegner so
  // eine Karte auf der Hand hat).
  reactsToPlacement: true,

  /**
   * Nur auf die BESCHWOERUNG EINER GEGNERISCHEN KREATUR aus der Hand.
   * Ohne eigene Bedingung fragte das generische Kettenfenster bei
   * JEDEM Kartenspiel (Lehre v830).
   */
  reactionCondition: (gs, pi, engine, chainCtx) => {
    if (!chainCtx?.chain || chainCtx.chain.length < 1) return false;
    const letzter = chainCtx.chain[chainCtx.chain.length - 1];
    if (!letzter) return false;
    if (letzter.owner === pi) return false;            // muss der Gegner sein
    // nur Beschwoerungen — auch „Artifact Creatures" (Pollution Spewer): sie laufen als Artifact durch die Kette, werden aber beschworen (Spielgestalter 23.12.2026)
    if (letzter.cardType !== 'Creature' && !(letzter.cardType === 'Artifact' && hasCardType(engine._getCardDB()[letzter.cardName], 'Creature'))) return false;
    if (letzter.fromBoard && !letzter.isPlacement) return false;   // aus der HAND — oder Platzierung
    return true;
  },

  /**
   * Aufloesung (LIFO): den Link direkt unter uns negieren und die
   * Kreatur ins Deck zurueckmischen.
   */
  resolve: async (engine, pi, selectedIds, validTargets, chain, myIndex) => {
    if (!chain || myIndex === undefined) return;
    const gs = engine.gs;
    const zielIndex = myIndex - 1;
    if (zielIndex < 0) return;
    const ziel = chain[zielIndex];
    if (!ziel) return;

    const selfLink = chain[myIndex];
    const casterHeroIdx = selfLink?.casterHeroIdx ?? selfLink?.heroIdx ?? 0;
    engine._broadcastEvent('play_zone_animation', {
      // Vorhandener Negierungs-Effekt (deepsea_idol_negate) statt eines
      // neuen: er zeigt genau das, was hier passiert — ein Effekt wird
      // abgewuergt. Ein eigener Typ waere Zierde ohne Zusatznutzen.
      type: 'deepsea_idol_negate', owner: selfLink?.heroOwner ?? selfLink?.casterOwner ?? pi, heroIdx: casterHeroIdx, zoneSlot: -1,   // Als Befund 29.9.: Brettseite des Wirkers (geliehener Held)
    });
    await engine._delay(420);

    engine.negateChainLink(chain, zielIndex, { toDeck: true });   // ★ ins Deck
    engine.log('off_duty', {
      player: gs.players[pi]?.username,
      negated: ziel.cardName, owner: ziel.owner,
    });

    // ── Ersatzaktion — nur bei einer ECHTEN Aktion ────────────────
    const cd = engine._getCardDB()[ziel.cardName];
    if (!cd || !hasCardType(cd, 'Creature')) return;
    if (!kostetteAktion(engine, ziel, loadCardEffect, hasCardType)) return;

    // NACH der Kette anbieten: waehrend der Aufloesung sperrt der
    // Reaktionsriegel noch jedes Kartenspiel.
    const gegner = ziel.owner;
    engine.queuePostChainAction(async () => {
      await engine.performImmediateActionAnyHero(gegner, {
        title: CARD_NAME,
        ersatzhandlung: true,   // „a different Action" ersetzt die negierte (Mission of the Light Brigade sperrt sie nicht)
        mitUebernommenenAktionen: true,   // W36a (Al, 22.10.2026): auch Abilities/Heldeneffekte eines UEBERNOMMENEN Helden des Opfers (allgemeine Regel: Klau-Effekte hindern das Handeln nicht)
        description: 'Your summon was negated and the Creature was shuffled back into your deck. '
          + 'You may perform a different Action with any Hero — or skip.',
        cancellable: true,
      });
      engine.sync();
    }, { ersatzaktion: true });
  },
};
