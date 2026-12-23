// ═══════════════════════════════════════════
//  CARD EFFECT: "Horn in a Bottle"
//  Potion (Normal) — Shuffle any number of
//  cards (0+) from hand back into deck, then
//  draw that many + 1. Follows the Leadership
//  pattern: handPick → shuffle back with
//  animation → draw replacements.
// ═══════════════════════════════════════════

const { drawBlockedFor, tuscanArtistHinweis } = require('./_draw-block-shared');

module.exports = {
  // Mischt aus HAND bzw. ABLAGE ins eigene Deck zurueck. Von
  // Distracting Crystal gesperrt und von Hatusbal, the Leader of
  // Tusca mitgelesen. Als Ruling 16.8.: der Krystall deckt NUR
  // Hand und Ablage ab — Brett/Loeschstapel ausdruecklich nicht.
  shufflesFromHandOrDiscardIntoDeck: true,   // Herkunft: Hand

  isPotion: true,

  // Distracting Crystal fuer JEDEN Weg (auch Leih-/Kopierwege wie Skeleton Wizard, Dajan, Tuscan Mystic, die nur diese Bedingung lesen).
  canActivate(gs, pi, engine) {
    if (!engine) return true;
    if (drawBlockedFor(engine, pi)) return false;   // „You cannot draw": nicht spielbar (Spielgestalter 22.12.2026)
    return !require('./_crystals-shared').shuffleIntoDeckBlocked(engine, pi);
  },
  // W64b: kein `deferBroadcast` mehr — der Auftritt kommt zentral (`commitAppearance()` unten).

  resolve: async (engine, pi) => {
    const gs = engine.gs;
    const ps = gs.players[pi];
    if (!ps) return { cancelled: true };

    // Find the resolving Horn in a Bottle's index to exclude it from selection
    let resolvingIdx = -1;
    if (ps._resolvingCard) {
      for (let i = 0; i < ps.hand.length; i++) {
        if (ps.hand[i] !== ps._resolvingCard.name) continue;
        const nth = ps.hand.slice(0, i + 1).filter(c => c === ps._resolvingCard.name).length;
        if (nth === ps._resolvingCard.nth) { resolvingIdx = i; break; }
      }
    }

    // Build eligible indices (all hand cards except the resolving potion)
    const waehlbar = new Set(engine.shuffleBackEligibleHandSlots(pi));
    const eligibleIndices = ps.hand
      .map((_, i) => i)
      .filter(i => i !== resolvingIdx && waehlbar.has(i));

    // If no cards to pick from (hand is just the potion), skip picking and draw 1
    if (eligibleIndices.length === 0) {
      // Reveal now — player can't cancel at this point
      engine.commitAppearance();
      await engine._delay(200);
      await engine.actionDrawCards(pi, 1);
      engine.log('horn_in_a_bottle', { player: ps.username, shuffled: 0, drawn: 1 });
      engine.sync();
      return true;
    }

    // Tuscan Artist negiert NUR das Ziehen (genau 2 oder 3 Karten), das Zurückmischen läuft (Spielgestalter 22.12.2026, wie Leadership): vorher warnen, „Back" führt zur Auswahl zurück.
    let result;
    for (;;) {
      result = await engine.promptGeneric(pi, {
        type: 'handPick',
        title: 'Horn in a Bottle',
        description: `Select any number of cards to shuffle back into your deck. You'll draw that many + 1.`,
        eligibleIndices,
        maxSelect: eligibleIndices.length,
        minSelect: 0,
        confirmLabel: '🔄 Shuffle & Draw!',
        cancellable: true,
      });
      if (!result || result.cancelled) return { cancelled: true };
      const hinweis = tuscanArtistHinweis(engine, pi, (result.selectedCards || []).length + 1);
      if (!hinweis) break;
      const frage = await engine.promptGeneric(pi, {
        type: 'confirm', title: 'Horn in a Bottle', message: `${hinweis} Shuffle anyway?`,
        confirmLabel: '🔄 Shuffle!', cancelLabel: 'Back', cancellable: true, _nutzlos: true,
      });
      if (engine._confirmSaidYes(frage)) break;
      if (engine.isCpuPlayer?.(pi) || engine._inMctsSim || engine._fastMode) return { cancelled: true };
    }

    // Reveal card to opponent now that the player has committed
    engine.commitAppearance();
    await engine._delay(200);

    const selectedCards = result.selectedCards || [];
    const count = selectedCards.length;
    // Ausserhalb des Blocks, weil das Protokoll unten beides zeigt:
    // die AUSWAHL (`count`) und das, was wirklich zurueckging.
    let totalReturned = 0;
    if (count > 0) {
      // Sort indices descending so splicing doesn't shift later indices
      const sortedByIdx = [...selectedCards].sort((a, b) => b.handIndex - a.handIndex);
      const cardNamesToReturn = sortedByIdx.map(s => s.cardName);

      // Mulligan cards back to deck (handles animation, opponent routing, shuffling)
      const mulligan = await engine.actionMulliganCards(pi, cardNamesToReturn, sortedByIdx.map(s => s.handIndex));
      const potionCount = mulligan.potionCount || 0;
      totalReturned = mulligan.totalReturned || 0;

      engine.sync();
      await engine._delay(400);

      // Draw replacement cards: non-potions from main deck, potions from potion deck, +1 bonus from main
      // ★ Als Regel (17.8.): "the same number" meint ALLE
      // zurueckgemischten Karten — auch gestohlene, die ins
      // GEGNER-Deck gingen. `totalReturned` zaehlt beide Decks;
      // die frueher benutzte Auswahlmenge haette bei einem
      // fehlgeschlagenen Rueckweg zu viel gezogen.
      // Der Potion-Anteil kommt ueber den normalen Ziehweg (Zieh-Sperre, Tuscan Mystic, Philosopher's Stone, onDraw); Tuscan Artist
      // sieht die Gesamtzahl (`actionDrawMainAndPotion`).
      const mainToDraw = totalReturned - potionCount + 1;
      await engine.actionDrawMainAndPotion(pi, mainToDraw, potionCount);
    } else {
      // 0 cards selected — just draw 1
      await engine.actionDrawCards(pi, 1);
    }

    engine.log('horn_in_a_bottle', {
      player: ps.username,
      shuffled: count, returned: totalReturned,
      drawn: count + 1,
    });

    engine.sync();
    return true;
  },
};
