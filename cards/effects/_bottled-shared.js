// ═══════════════════════════════════════════
//  Shared helper for Bottled Flame / Lightning
//  Alternating discard chain. Opponent goes first.
//  Returns the player index who "took it".
// ═══════════════════════════════════════════

const { loadCardEffect } = require('./_loader');

/**
 * Run an alternating discard chain between two players.
 * Opponent discards first. Players take turns discarding 1 card.
 * A player may choose "Take it!" to stop. If a player has 0 cards, they auto-take.
 * @returns {number} playerIdx of the player who "took it"
 */
/**
 * Wechselseitige Abwurfkette.
 * @returns {Promise<number|null>} Index des Spielers, der den Effekt
 *   nimmt — oder `null`, wenn die Kette (und damit die ganze Karte)
 *   negiert wurde.
 */
async function runDiscardChain(engine, potionOwner, potionName) {
  const gs = engine.gs;
  // Skill Test (mehrere Gegner): der Spieler wählt, mit wem er die Kette spielt.
  if (gs.skillTest && engine._stChooseOpponent) await engine._stChooseOpponent(potionOwner, potionName, 'Choose the player you want to play the chain with.');
  const oppIdx = engine.opponentOf(potionOwner);
  // Die Kette läuft zwischen dem Spieler und dem GEWÄHLTEN Gegner. (Normalspiel: wie immer `opponentOf`.)
  const gegenueber = (p) => (gs.skillTest ? (p === potionOwner ? oppIdx : potionOwner) : engine.opponentOf(p));

  // Opponent goes first
  let currentPlayer = oppIdx;

  while (true) {
    const ps = gs.players[currentPlayer];
    const hand = ps?.hand || [];

    // Auto-take if no cards left. ★ W77b (Al: „Eine Karte selbst zählt NIE als legales Abwurf-Material"): die gerade aufgelöste Bottled-Karte liegt beim Besitzer noch in der Hand,
    // zählt aber nicht mit — wer außer ihr nichts mehr hat, „cannot discard any more cards".
    const erlaubt = engine._handIndizesOhneAufloesende(ps);
    if (hand.length === 0 || erlaubt.length === 0) return currentPlayer;

    // ── BORIS, VOR DER ZIELWAHL (Als Praezisierung 5.8.) ──────────────
    // Frueher stand die Abfrage NACH dem Picker — man suchte erst eine
    // Karte aus, um dann zu sagen "doch nicht abwerfen". Jetzt zuerst.
    //
    // SICHERUNG gegen Endlosschleife (Als Vorgabe): haben BEIDE Spieler
    // einen wirksamen Boris, ist der Abwurf NICHT ueberspringbar —
    // sonst reichten sie die Kette unbegrenzt hin und her, weil keiner
    // je etwas abwerfen muesste.
    {
      const oppOf = gegenueber(currentPlayer);
      const boris = loadCardEffect('Boris, the Guardian of Blackport');
      const beideHabenBoris = !!boris?.borisActive
        && boris.borisActive(engine, currentPlayer) && boris.borisActive(engine, oppOf);
      if (!beideHabenBoris && boris?.offerDiscardSkip
          && await boris.offerDiscardSkip(engine, currentPlayer, 1, { sourceName: potionName })) {
        // Verzichtet — die Entscheidung zaehlt, die Kette laeuft weiter.
        currentPlayer = oppOf;
        continue;
      }
    }

    const result = await engine.promptGeneric(currentPlayer, {
      type: 'forceDiscardCancellable',
      title: potionName,
      eligibleIndices: erlaubt,   // W77b: ohne die aufzulösende Karte (Z4)
      description: `Discard a card or take the ${potionName} effect!`,
      instruction: 'Click a card to discard it, or press "Take it!" to accept the effect.',
      cancelLabel: '🔥 Take it!',
      cancellable: true,
      showOpponentWaiting: true,
      opponentTitle: `🍾 ${potionName} — Opponent is deciding...`,
      // v327: Kennzeichen für den CPU-Piloten. NUR bei einer WECHSEL-
      // SEITIGEN Kette ist ein gegnerischer Boris relevant — dort wirft
      // er nie etwas ab, die Kette kommt also immer zurück und lässt
      // sich nicht gewinnen. Ein gewöhnlicher Zwangsabwurf trifft nur
      // einen Spieler; dort sagt ein fremder Boris gar nichts.
      alternatingChain: true,
      chainOwner: potionOwner,
    });

    if (!result || result.cancelled) {
      // This player chose to "take it"
      return currentPlayer;
    }

    // Discard the chosen card — must fire the ON_DISCARD hook so effects
    // like Steam Dwarf that subscribe to hand discards see the event.
    const { cardName, handIndex } = result;

    // Reaktionsfenster (Ambush the Scout). Genau wie bei Spike Trap
    // (Als Ruling 4.8.): der Zielspieler hat sich fuer den Abwurf
    // ENTSCHIEDEN, erst dann geht das Fenster auf. Wird negiert,
    // bleibt die Entscheidung stehen — die Kette laeuft normal
    // weiter, nur die Karte bleibt auf der Hand. Kein Fenster, wenn
    // der Trank-Besitzer selbst abwirft: das sind eigene Kosten.
    // Wird negiert, ist die GANZE Karte negiert (Als Ruling 5.8.), nicht
    // nur dieser eine Abwurf: bei diesem Trank IST die Abwurfkette der
    // Effekt. Das unterscheidet ihn von Strong Ox Headbutt, wo der
    // Abwurf ein angehaengter Teileffekt nach dem Schaden ist.
    // `null` = komplett negiert, die Traenke brechen dann ab.
    if (currentPlayer !== potionOwner
        && await engine.checkHandInteractionReaction(currentPlayer, 'discard',
             { byPi: potionOwner, count: 1, sourceName: potionName })) {
      engine.log('bottled_negated', { potion: potionName, by: gs.players[currentPlayer]?.username });
      engine.sync();
      return null;
    }


    if (handIndex >= 0 && handIndex < hand.length && hand[handIndex] === cardName && erlaubt.includes(handIndex)) {
      // ★ Hammer Horse: jeder Schritt der Kette ist ein Abwurf von GENAU 1 Karte. Wer einen
      // eigenen, wirksamen Hammer Horse hat, darf die Karte stattdessen ins Deck mischen und 1 ziehen
      // (kein onDiscard, nichts in der Ablage); die Kette läuft danach normal beim anderen Spieler weiter.
      const ersetzt = await engine._hammerHorseErsatz?.(currentPlayer, cardName, { source: potionName, handIdx: handIndex });
      if (ersetzt) {
        engine.log('bottled_discard', { player: ps.username, card: cardName, by: potionName, replaced: 'Hammer Horse' });
        engine.sync();
        await engine._delay(engine.isCpuPlayer?.(currentPlayer) ? 1000 : 300);
        currentPlayer = gegenueber(currentPlayer);
        continue;
      }
      engine.takeFromPileSync(currentPlayer, 'hand', handIndex);   // v1394: Stapel-Schicht
      const _ablagePs = engine.handKartenBesitzerPs(ps, cardName);   // W63c: Ablage des permanenten Besitzers (gestohlene Handkarte)
      engine.legeInStapel(_ablagePs, 'discard', cardName);
      const inst = engine.findCards({ owner: currentPlayer, zone: 'hand', name: cardName })[0];
      if (inst) {
        inst.zone = 'discard';
        await engine.runHooks('onDiscard', {
          playerIdx: currentPlayer,
          card: inst,
          cardName,
          discardedCardName: cardName,
          _fromHand: true,
        });
      }
      engine.log('bottled_discard', { player: ps.username, card: cardName, by: potionName });
      engine.sync();
      // ★ v1263 (Als Befund 21.9.: „Bottled Flame hat den Benutzer als
      // erstes aufgefordert, abzuwerfen"). Die Reihenfolge stimmt —
      // `currentPlayer` beginnt beim Gegner —, aber die CPU wirft in
      // 0 ms ab, und nach 300 ms stand schon der eigene Kasten da: der
      // Abwurf des Gegners war nie zu sehen. Nach einem CPU-Abwurf
      // deshalb eine Lesepause, damit der Flug in die Ablage und die
      // Log-Zeile ankommen, bevor man selbst dran ist.
      await engine._delay(engine.isCpuPlayer?.(currentPlayer) ? 1000 : 300);
    }

    // Switch to other player
    currentPlayer = gegenueber(currentPlayer);
  }
}

module.exports = { runDiscardChain };
