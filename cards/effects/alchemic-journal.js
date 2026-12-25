// ═══════════════════════════════════════════
//  CARD EFFECT: "Alchemic Journal"
//  Artifact (Normal, Cost 8) — Draw a Potion,
//  or pay 5 extra Gold to search Potion Deck
//  for a specific card (locked for the turn).
//  Hard once per turn.
// ═══════════════════════════════════════════

// v876: Namensvergleiche ueber den BASISNAMEN (siehe CARD_API).
const { baseCardName } = require('./_hooks');
const { deckAusgangGesperrt } = require('./_pfad-shared');
const { potionZugGesperrt } = require('./_draw-block-shared');

const CARD_NAME = 'Alchemic Journal';
const WAHL_KOSTEN = 5;

/** Grundpreis der gespielten Kopie samt Rabatten und Aufschlägen (Play Money, Rusting Crystal …); vor dem Ausspielen (`handIdx` fehlt) die billigste Kopie der Hand. */
function grundpreis(engine, pi, handIdx) {
  const preis = (i) => engine.artifactPlayCost(pi, CARD_NAME, i).cost;
  if (handIdx != null) return preis(handIdx);
  const kopien = (engine.gs.players[pi]?.hand || []).map((n, i) => (n === CARD_NAME ? preis(i) : null)).filter(p => p != null);
  return kopien.length ? Math.min(...kopien) : preis(-1);
}

/** Ist die Suche („pay 5 additional Gold") bezahlbar (samt Kents Kredit) und sinnvoll? Unter einer Zieh-Sperre genügt eine Potion im Deck, sonst wären Ziehen und Suchen dasselbe. */
function kannWaehlen(engine, pi, handIdx) {
  const ps = engine.gs.players[pi];
  // Siege, Cats of the Pharaoh, Knight of Kings [B]: das Potion Deck zählt als Deck — gesucht wird nicht, nur Ziehen bleibt
  if (engine._isSearchBlocked(pi, {}, 'deck') || deckAusgangGesperrt(engine, pi)) return false;
  const namen = new Set((ps.potionDeck || []).map(baseCardName));   // v876
  return namen.size >= (potionZugGesperrt(engine, pi) ? 1 : 2) && engine.canAffordGold(pi, grundpreis(engine, pi, handIdx) + WAHL_KOSTEN, CARD_NAME);
}

module.exports = {
  // Spielgestalter-Entscheidung 16.11.2026: wird die gespielte Karte in der Kette NEGIERT, läuft ihr `resolve` nie — das „1 pro Zug"-Limit ist trotzdem verbraucht (Engine: `_noteFizzledPlay`).
  onFizzledPlay: ({ engine, pi }) => { engine.claimHOPT('alchemic-journal', pi); },

  isTargetingArtifact: true,
  // W64b: kein `deferBroadcast` mehr — der Auftritt kommt zentral (Auftritts-Puffer) VOR dem ersten Effektschritt, nach der letzten abbrechbaren Wahl.
  // Both modes (draw + search) move a Potion from deck to hand —
  // hand-locked controllers can't do either. Blocks the artifact
  // entirely while the lock is active.
  blockedByHandLock: true,

  // Gerrymander redirect — pick `draw` (random) instead of `choose`
  // (search, +5G), denying opp the targeted Potion they wanted.
  cpuGerrymanderResponse(/* engine, gerryOwnerPi, promptData */) {
    return { optionId: 'draw' };
  },

  canActivate(gs, pi, engine) {
    if (gs.hoptUsed?.[`alchemic-journal:${pi}`] === gs.turn) return false;
    const ps = gs.players[pi];
    if (engine && potionZugGesperrt(engine, pi) && !kannWaehlen(engine, pi)) return false;   // „You cannot draw" bzw. „can never draw cards from your Potion Deck" (Pinta): nur die Suche bleibt (Spielgestalter 22.12.2026)
    return (ps?.potionDeck || []).length > 0;
  },

  async resolve(engine, pi, selectedIds, validTargets) {
    const gs = engine.gs;
    const ps = gs.players[pi];
    if (!ps || (ps.potionDeck || []).length === 0) return { cancelled: true };
    // Pre-check HOPT without claiming — claim only after the player
    // commits a mode so cancelling the picker doesn't burn the slot.
    if (gs.hoptUsed?.[`alchemic-journal:${pi}`] === gs.turn) return { cancelled: true };

    // Check if "Choose" option is available: 5+ extra gold AND 2+ different potions in deck
    const canChoose = kannWaehlen(engine, pi, require('./_hand-resolve').getResolvingHandIndex(ps));

    let mode = 'draw';
    if (potionZugGesperrt(engine, pi)) {
      if (!canChoose) return { cancelled: true };
      mode = 'choose';
    } else if (canChoose) {
      const choice = await engine.promptGeneric(pi, {
        type: 'optionPicker',
        title: 'Alchemic Journal',
        description: 'How would you like to get your Potion?',
        options: [
          { id: 'draw', label: '🎲 Draw 1 Potion', description: 'Draw the top card of your Potion Deck.', color: '#44bb44' },
          { id: 'choose', label: '🔍 Choose 1 Potion (+5G)', description: 'Search your Potion Deck for a specific card. It cannot be used this turn.', color: '#ddaa22' },
        ],
        cancellable: true,
        gerrymanderEligible: true, // Random draw vs targeted search are distinct effects.
      });
      if (!choice || choice.cancelled) return { cancelled: true };
      mode = choice.optionId || 'draw';
    }
    // Commit — claim HOPT now.
    engine.claimHOPT('alchemic-journal', pi);

    if (mode === 'choose') {
      // Deduct extra 5 gold
      await engine._payCardCost(pi, WAHL_KOSTEN, { cardName: CARD_NAME, teilzahlung: true });   // Rest der Zahlung (Grundpreis) rechnet gegen denselben Bezug

      // Build gallery of unique potions in deck
      const seen = new Set();
      const galleryCards = [];
      for (const cn of ps.potionDeck) {
        if (seen.has(baseCardName(cn))) continue;
        seen.add(baseCardName(cn));
        galleryCards.push({ name: cn, source: 'potion_deck' });
      }
      galleryCards.sort((a, b) => a.name.localeCompare(b.name));

      const result = await engine.promptGeneric(pi, {
        type: 'cardGallery',
        cards: galleryCards,
        title: 'Alchemic Journal — Choose a Potion',
        description: 'Select a Potion to add to your hand. It will be locked for this turn.',
        cancellable: false,
      });

      if (!result || !result.cardName) return;
      const chosenName = result.cardName;

      if (ps.potionDeck.indexOf(chosenName) < 0) return;
      // Krates (Spielgestalter 23.12.2026): auch diese Suche gilt als „search their deck for a card and add it to their hand".
      const _krates = { pile: 'potionDeck', source: CARD_NAME, searchSpec: { label: 'Potion Deck card', filter: null } };
      if (await engine.interceptDeckSearch(pi, chosenName, _krates)) {
        if (!ps._creationLockedNames) ps._creationLockedNames = new Set();
        for (const n of [chosenName, _krates.erhalten]) if (n) ps._creationLockedNames.add(baseCardName(n));
        engine.log('alchemic_journal_choose', { player: ps.username, card: _krates.erhalten || chosenName });
        engine.sync();
        return true;
      }
      // W85d (Atta, Al: das Potion Deck zählt als „your deck"): das Aufdecken ist ein Ereignis VOR dem Verschieben — Such-Fenster für den Gegner zuerst, dann Atta; löscht Atta die Karte,
      // kommt sie nie auf die Hand (die Namenssperre gilt trotzdem: gesucht ist gesucht).
      const _ereignis = await engine.aufdeckEreignis(pi, [chosenName], {
        source: 'Alchemic Journal', zone: 'potionDeck',
        fenster: () => engine.revealSearchedCards(pi, [chosenName], 'Alchemic Journal', { _aufdeckGemeldet: true }),
      });
      const _geloescht = _ereignis.geloescht.includes(chosenName);
      if (!_geloescht) {
        // Remove from potion deck
        // Engine-direkt: Entnahme über die Stapel-Schicht (Log, Herkunft) statt `splice`.
        if (!engine.takeFromPileSync(ps, 'potionDeck', chosenName, { source: 'Alchemic Journal' })) return;
        await engine.handZugangFenster(ps, chosenName, { ohneInstanz: true });
        // W72b (Al): das Potion Deck zählt als „their deck" — die SUCHE (+5 Gold) löst Control Monitors aus; das bloße Ziehen (Modus „draw") ist ein Draw und nicht.
        engine.noteHandZugangAusStapel(pi, chosenName, { pile: 'potionDeck', source: 'Alchemic Journal' });
      }

      // Lock chosen potion name for the turn
      if (!ps._creationLockedNames) ps._creationLockedNames = new Set();
      ps._creationLockedNames.add(baseCardName(chosenName));   // v876: Basisname

      // Reveal to opponent (opponent confirms)
      if (!_ereignis.fensterGezeigt) await engine.revealSearchedCards(pi, [chosenName], 'Alchemic Journal');
      engine.log('alchemic_journal_choose', { player: ps.username, card: chosenName });
    } else {
      // Draw 1 potion from top of deck
      const drawn = await engine.actionDrawFromPotionDeck(pi, 1);
      if (drawn.length > 0) {
        engine.log('alchemic_journal_draw', { player: ps.username, card: drawn[0] });
      }
      // Sync to trigger draw animation, then delay to let it finish
      engine.sync();
      await engine._delay(700);
    }

    return true;
  },
};
