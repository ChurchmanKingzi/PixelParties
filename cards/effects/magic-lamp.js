// ═══════════════════════════════════════════
//  CARD EFFECT: "Magic Lamp"
//  Potion — Choose 3 different cards from your
//  deck and reveal them. Your opponent chooses 1.
//  Add that card to opponent's hand, the other 2
//  to your hand. Deleted after use.
// ═══════════════════════════════════════════

const { jeNameEinmal } = require('./_hooks');
const { gegnerHandGesperrt } = require('./_gegnerhand-sperre');   // ★ 16.12.2026: Sperre der Gegnerhand (Slow & Co.)

module.exports = {
  blockedByHandLock: true,
  blockedBySearchLock: true,   // Z6 (M02-19): Deck-Suche ist der ganze Ertrag (Gruppe A, Al 14.9.) - unter der Such-Sperre unspielbar
  isPotion: true,
  // W64b: kein `deferBroadcast` mehr — der Auftritt kommt zentral; `commitAppearance()` unten = nach den Wahlen.

  canActivate(gs, pi) {
    // Not usable on the very first turn of the game (Spielgestalter 22.12.2026: der Erstrundenschutz verbietet es, dem Gegner in Runde 1 Karten auf die Hand zu geben)
    if ((gs.turn || 1) <= 1) return false;
    if (gegnerHandGesperrt(gs, pi)) return false;   // Gegnerhand gesperrt: der Gegner müsste eine Karte auf die Hand nehmen
    const ps = gs.players[pi];
    // Need 3+ cards with different names in deck
    return jeNameEinmal(ps.mainDeck).length >= 3;
  },

  resolve: async (engine, pi) => {
    const gs = engine.gs;
    const ps = gs.players[pi];
    const oppIdx = engine.opponentOf(pi);
    const oppPs = gs.players[oppIdx];
    if (!ps || !oppPs) return { cancelled: true };
    if (gegnerHandGesperrt(gs, pi)) return { cancelled: true };

    // Build deduplicated gallery from deck
    const seen = new Set();
    const galleryCards = [];
    for (const cardName of (ps.mainDeck || [])) {
      if (seen.has(cardName)) continue;
      seen.add(cardName);
      galleryCards.push({ name: cardName, source: 'deck' });
    }
    galleryCards.sort((a, b) => a.name.localeCompare(b.name));

    if (jeNameEinmal(galleryCards, c => c.name).length < 3) return { cancelled: true };

    // Step 1: Player picks exactly 3 different cards
    const result = await engine.promptGeneric(pi, {
      type: 'cardGalleryMulti',
      menuSource: 'Magic Lamp',
      cards: galleryCards,
      selectCount: 3, validCounts: [3], distinctNames: true,   // `validCounts`: GENAU drei — ohne ihn verzweigte die CPU-Suche über Einzelkarten, die Lampe brach jedes Mal ab und wurde endlos wieder versucht
      title: 'Magic Lamp',
      description: 'Choose 3 different cards from your deck to reveal. Your opponent will pick 1 to keep.',
      confirmLabel: '✨ Reveal!',
      confirmClass: 'btn-success',
      cancellable: true,
    });

    if (!result || result.cancelled || !Array.isArray(result.selectedCards) || result.selectedCards.length !== 3) {
      return { cancelled: true };
    }

    // Defensive: ensure every selectedCard is actually a name from the
    // gallery, dedupe, and bail if the player's response somehow ended
    // up with fewer than 3 distinct names. The gallery is always
    // dedup'd up front, so duplicates / stranger names here would
    // indicate a desync between the client's pick and the server's
    // gallery — drop the activation rather than splice nonsense out
    // of mainDeck or offer the opponent a card the player didn't
    // actually pick.
    const galleryNames = new Set(galleryCards.map(c => c.name));
    const chosenNames = jeNameEinmal(result.selectedCards.filter(name => galleryNames.has(name)));
    if (chosenNames.length !== 3) {
      engine.log('magic_lamp_invalid_pick', {
        player: ps.username,
        sent: result.selectedCards,
        accepted: chosenNames,
      });
      return { cancelled: true };
    }

    // Stream the card NOW (after player decisions finalized; W64b: zentral, auch für Zuschauer)
    engine.commitAppearance();
    await engine._delay(100);
    // W85c (Atta, Al 29.10.: „löschen STATT auf die Hand"): die 3 gewählten Karten sind EIN Aufdeck-Ereignis VOR dem Verschieben; eine von Atta gelöschte Karte kommt nie auf eine Hand
    // (der Gegner wählt dann unter den übrigen).
    const _ereignis = await engine.aufdeckEreignis(pi, chosenNames, { source: 'Magic Lamp', zone: 'deck' });
    if (_ereignis.geloescht.length) {
      for (const g of _ereignis.geloescht) { const k = chosenNames.indexOf(g); if (k >= 0) chosenNames.splice(k, 1); }
      if (chosenNames.length === 0) return { cancelled: true };
    }

    // Step 2: Opponent picks 1 of the 3
    const oppResult = await engine.promptGeneric(oppIdx, {
      type: 'cardGallery',
      cards: chosenNames.map(name => ({ name, source: 'revealed' })),
      title: 'Magic Lamp',
      description: 'Choose 1 card to add to your hand. The other 2 go to your opponent!',
      cancellable: false, // Opponent MUST choose
    });

    let oppChoice;
    if (oppResult && typeof oppResult.cardName === 'string'
        && chosenNames.includes(oppResult.cardName)) {
      oppChoice = oppResult.cardName;
    } else {
      // Safety fallback: opponent gets the first card. Log so a
      // recurring "CPU picked off-list" report has a paper trail —
      // the user's recent Magic Lamp report (CPU choosing a card
      // outside the offered 3) shouldn't be reachable from the
      // server side, but a logged hit here proves it.
      if (oppResult && oppResult.cardName) {
        engine.log('magic_lamp_off_list_pick', {
          player: oppPs.username,
          picked: oppResult.cardName,
          offered: chosenNames,
        });
      }
      oppChoice = chosenNames[0];
    }

    // Splice ONE matching name out of chosenNames so duplicates (which
    // shouldn't exist after the dedupe above, but defensive in case
    // future code paths skip it) don't drop multiple copies. The
    // remaining 2 are always exactly the cards the player picked
    // minus what the opponent kept.
    const playerCards = (() => {
      const out = chosenNames.slice();
      const idx = out.indexOf(oppChoice);
      if (idx >= 0) out.splice(idx, 1);
      return out;
    })();

    // Add opponent's choice to their hand. Broadcast a defensive
    // `card_reveal` to BOTH sides as well as the standard
    // `deck_search_add` flight animation. The reveal popup is
    // independent of the deck-search-add queue, so even if a stale
    // animation entry from an earlier effect somehow corrupts the
    // flight visual, the reveal popup will always show the correct
    // card the opponent ended up with.
    engine._broadcastEvent('card_reveal', { cardName: oppChoice });
    // Reaktionsfenster (Ambush the Scout), Kategorie 'insert'.
    // W5b-B2 (Al, Welle 5; wie Birthday Present): Negiert wird NUR die Gabe an den Gegner (Teileffekt) –
    // die eigenen 2 Karten kommen trotzdem auf die Hand, die entfallene Gabe bleibt im Deck; die Lampe
    // gilt als aufgelöst (nicht ganz negiert).
    const gabeNegiert = await engine.checkHandInteractionReaction(oppIdx, 'insert',
          { byPi: pi, count: 1, sourceName: 'Magic Lamp' });
    if (gabeNegiert) engine.log('magic_lamp_negated', { player: gs.players[pi]?.username });
    // Flug der Gabe: aus dem DECK des Nutzers auf die Hand des GEGNERS (beide sehen die aufgedeckte Karte). Vorher lief hier ein `deck_search_add` fuer den Gegner,
    // der Client animierte den Zuwachs der Gegnerhand dann von der Hand des Nutzers aus (Tester 30.10.). Vor der Entnahme, damit der Flug noch aus dem vollen Deck startet;
    // eine negierte Gabe fliegt nicht.
    if (!gabeNegiert) {
      engine._broadcastEvent('play_pile_transfer', {
        owner: pi, fromOwner: pi, toOwner: oppIdx, cardName: oppChoice, from: 'deck', to: 'hand', toHandIdx: oppPs.hand.length,
      });
      await engine._delay(700);
    }
    // Remove chosen cards from deck — erst NACH dem Reaktionsfenster (M02-18): wird das
    // Einfügen negiert, bleibt die Gabe im Deck, nichts geht verloren.
    for (const name of (gabeNegiert ? playerCards : chosenNames)) {
      await engine.takeFromPile(ps, 'deck', name, { source: 'magic-lamp' });   // v820: Stapel-Schicht
    }
    engine.shuffleDeck(pi, 'main');   // im Deck gesucht (Such-Konvention)
    engine.sync();
    if (!gabeNegiert) {
    const oppInst = await engine.handZugangFenster(oppPs, oppChoice, { originalOwner: pi });
    // Track the gifted card with a foreign-origin tag so when the
    // opponent plays it, the discard / deleted pile routes back to
    // the Magic Lamp activator (the card came out of THEIR deck).
    // The play handlers consume this tag via `_consumeHandCardOrigin`.
    if (oppInst) oppInst.originalOwner = pi;   // Vampire on Fire: null = gelöscht statt hinzugefügt
    // Menü-Kanal (Als Auftrag): Angebots-Trio + was der Gegner nahm.
    engine.log('magic_lamp_result', {
      player: ps.username,
      offered: chosenNames.slice(),
      oppTook: oppChoice,
    });
    engine.log('card_added_to_hand', { card: oppChoice, player: oppPs.username, by: 'Magic Lamp' });
    engine.sync();
    await engine._delay(600);
    }

    // Add remaining 2 to player's hand one at a time (face-up to both players)
    for (const name of playerCards) {
      if (await engine.suchkarteAbgefangen(pi, name, { entnommen: true })) continue;   // Cybug BEE
      // Expliziter Flug Deck → eigene Hand (wie die Gabe an den Gegner oben): `deck_search_add` zeigt auf der EIGENEN Seite nichts, die Hand-Animation des Clients leitet die Herkunft aus dem
      // Deck-Rückgang ab — der aber schon beim Entnehmen aller drei Karten kam und von der ERSTEN Karte verbraucht wurde; die zweite flog dann von der Gegnerhand („gestohlen") herein.
      engine._broadcastEvent('play_pile_transfer', {
        owner: pi, cardName: name, from: 'deck', to: 'hand', toHandIdx: ps.hand.length, finalHandSize: ps.hand.length + 1,
      });
      await engine._delay(600);
      await engine.handZugangFenster(ps, name, { vonStapel: 'deck' });
      engine.noteHandZugangAusStapel(pi, name, { pile: 'deck', source: 'Magic Lamp' });   // W72a: die 2 eigenen Karten kommen aus dem eigenen Deck (Control Monitors)
      // Self-routed cards: track for parity. originalOwner defaults to
      // pi (the holder), so no override needed.
      engine.log('card_added_to_hand', { card: name, player: ps.username, by: 'Magic Lamp' });
      engine.sync();
      await engine._delay(300);
    }
  },
};
