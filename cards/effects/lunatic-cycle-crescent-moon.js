// ═══════════════════════════════════════════
//  CARD EFFECT: "Lunatic Cycle - Crescent Moon"
//  Artifact (Equipment, Cost 12, Lunatic)
//
//  Play condition: ≥1 "Lunatic Cycle - New Moon"
//  on the board (either side).
//  Equip to a Hero you control. Any time the
//  equipped Hero performs an Action, you may
//  shuffle any number of cards from your hand
//  back into your deck and draw the same number.
//
//  Reacts on `onAnyActionResolved` (the broad
//  signal — fires for inherent / additional /
//  free plays too, unlike `onActionUsed`),
//  filtered to the equip's controller AND the
//  exact equipped Hero. Optional (cancellable),
//  free, every action.
// ═══════════════════════════════════════════

const { lunaticCycleCountByName } = require('./_lunatic-shared');
const { handlungsHooks } = require('./_action-shared');
const { drawBlockedFor, trotzTuscanArtist, nochmalWaehlen } = require('./_draw-block-shared');
const { nurAlsAusloesung, mischFenster } = require('./_misch-trigger-shared');

const CARD_NAME = 'Lunatic Cycle - Crescent Moon';
const PREREQ = 'Lunatic Cycle - New Moon';

module.exports = {
  trefferHooks: ['onAnyActionResolved', 'onReactionResolved'],   // gelten mit dem Stand VOR dem Treffer (Entscheidung 65, `engine._schlagBeginn`)
  // Ausdrückliche Seitenbindung des Kartentexts („… a Hero you control“): CARD_API `equipOwnSideOnly`. `canEquipToHero` allein bindet nicht mehr an die eigene Seite.
  equipOwnSideOnly: true,
  // Mischt aus HAND bzw. ABLAGE ins eigene Deck zurueck. Von
  // Distracting Crystal gesperrt und von Hatusbal, the Leader of
  // Tusca mitgelesen. Als Ruling 16.8.: der Krystall deckt NUR
  // Hand und Ablage ab — Brett/Loeschstapel ausdruecklich nicht.
  shufflesFromHandOrDiscardIntoDeck: true,   // Herkunft: Hand
  shufflesIntoDeckIf: nurAlsAusloesung,   // No Retreat!: der ausgelöste Effekt mischt, das Ausrüsten nicht (Spielgestalter 23.12.2026)

  isEquip: true,
  activeIn: ['support'],

  canEquipToHero(gs, playerIdx, heroIdx, engine) {
    return lunaticCycleCountByName(engine, PREREQ) >= 1;
  },

  hooks: {
    // v1157: auch Reaktionen dieses Helden (`_action-shared.js`)
    ...handlungsHooks(async (ctx) => {
      const inst = ctx.card;
      if (!inst || inst.zone !== 'support') return;
      // The equip's controller, and the EXACT equipped Hero, must be
      // the one that performed the Action.
      if (ctx.playerIdx !== ctx.cardOwner) return;
      if ((ctx.heroOwner ?? ctx.playerIdx) !== ctx._engine.physicalSide(inst)) return;   // Brettseite: ein übernommener Held am gleichen Platz drüben ist nicht der Träger
      if (ctx.heroIdx == null || ctx.heroIdx !== inst.heroIdx) return;
      // Reentrancy guard — the shuffle/draw below aren't Actions, but
      // be defensive against any nested action resolution.
      if (inst.counters?._crescentBusy) return;

      const engine = ctx._engine;
      const pi = ctx.cardOwner;
      const ps = engine.gs.players[pi];
      if (!ps || (ps.hand || []).length === 0) return;
      if (drawBlockedFor(engine, pi)) return; // can't draw → effect would be pointless
      // Al, Welle 10 (Q54): Distracting Crystal auf der Hand sperrt den Ausloeser
      // (Hand ins Deck mischen) — nicht angeboten, kein Auftritt.
      if (require('./_crystals-shared').shuffleIntoDeckBlocked(engine, pi)) return;

      inst.counters._crescentBusy = true;
      try {
        // Auftritt links am Feld (Als Regel 21.8.: beim Ausloesen).
        await engine.announceHookActivation(CARD_NAME, pi);

        // In-hand multi-select — the player clicks the cards in their
        // OWN hand to choose what to shuffle back (the `handPick`
        // prompt; same UX as Leadership), NOT a modal gallery.
        const waehlbar = new Set(engine.shuffleBackEligibleHandSlots(pi));
        const eligibleIndices = ps.hand
          .map((_, i) => i)
          .filter(i => waehlbar.has(i));
        if (eligibleIndices.length === 0) return;
        let result;
        for (;;) {
          result = await engine.promptGeneric(pi, {
            type: 'handPick',
            title: CARD_NAME,
            description: 'You may shuffle any number of cards from your hand back into your deck, then draw the same number.',
            eligibleIndices,
            maxSelect: ps.hand.length,
            minSelect: 1,
            confirmLabel: '🌙 Shuffle & Draw',
            cancellable: true,
          });
          if (!result || result.cancelled
            || !Array.isArray(result.selectedCards) || result.selectedCards.length === 0) return;
          if (await trotzTuscanArtist(engine, pi, result.selectedCards.length, CARD_NAME)) break;   // genau 2 oder 3 Karten zieht Tuscan Artist weg
          if (!nochmalWaehlen(engine, pi)) return;
        }

        // Kettenfenster vor dem Mischen (No Retreat!); liefert die Auswahl high→low sortiert, damit die Indizes stabil bleiben.
        const sortedByIdx = await mischFenster(engine, CARD_NAME, pi, inst.heroIdx, result.selectedCards);
        if (!sortedByIdx || sortedByIdx.length === 0) return;
        const namesToReturn = sortedByIdx.map(s => s.cardName);
        const count = namesToReturn.length;

        // actionMulliganCards handles shuffle-back animation, opponent
        // routing, deck shuffle, and reports how many were potions.
        const { potionCount, totalReturned } = await engine.actionMulliganCards(pi, namesToReturn, sortedByIdx.map(s => s.handIndex));
        engine.log('lunatic_crescent_cycle', { player: ps.username, count, returned: totalReturned });
        engine.sync();
        await engine._delay(400);

        // Draw the same number back: non-potions from main deck, any
        // potion slots from the potion deck (mirrors Leadership).
        // ★ Als Regel (17.8.): "the same number" meint ALLE
        // zurueckgemischten Karten — auch gestohlene, die ins
        // GEGNER-Deck gingen. `totalReturned` zaehlt beide Decks;
        // die frueher benutzte Auswahlmenge haette bei einem
        // fehlgeschlagenen Rueckweg zu viel gezogen.
        await engine.actionDrawMainAndPotion(pi, totalReturned - potionCount, potionCount, { source: CARD_NAME });   // Potion-Anteil ueber den normalen Ziehweg
        engine.sync();
      } finally {
        delete inst.counters._crescentBusy;
      }
    }),
  },
};
