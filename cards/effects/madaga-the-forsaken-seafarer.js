// ═══════════════════════════════════════════
//  CARD EFFECT: "Madaga, the Forsaken Seafarer"
//  Hero — Active effect (once per turn, Main Phase).
//
//  Reveal a card from your hand that has a copy
//  in your deck. Search your deck for that copy,
//  reveal it and add it to your hand.
//  Afterwards: "Forsaken" debuff — all cards that
//  would go to your discard pile for the rest of
//  the turn are deleted instead.
//
//  Uses the generic enableDiscardToDelete engine
//  method for the Forsaken redirect.
// ═══════════════════════════════════════════

const { sameCardName, gleichnamige } = require('./_hooks');

/**
 * Get card names in hand that also exist in deck.
 */
function getEligibleCardNames(ps) {
  const eligible = new Set();
  for (const cn of (ps.hand || [])) {
    if (gleichnamige(ps.mainDeck, cn).length > 0) eligible.add(cn);
  }
  return eligible;
}

module.exports = {
  effektBrauchtStapel: 'deck',   // Knight of Kings [B]: nichts verlässt das Deck → ausgegraut
  activeIn: ['hero'],
  heroEffect: true,

  // CPU threat assessment (draw supporter). Tutors a known card from deck
  // to hand once per turn — high-quality draw, counted as 2 regular draws.
  supportYield() {
    return { drawsPerTurn: 2 };
  },

  canActivateHeroEffect(ctx) {
    const ps = ctx.players[ctx.cardOwner];
    if (!ps) return false;
    if (ps.handLocked) return false;
    // Z6 (H03-03): Such-Sperre (Gruppe A, Al 14.9.: auch mit Nachteil daneben) - sonst gaebe es den Nachteil ohne Ertrag.
    if (ctx._engine._isSearchBlocked(ctx.cardOwner, {}, 'deck')) return false;
    return getEligibleCardNames(ps).size > 0;
  },

  async onHeroEffect(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const heroIdx = ctx.cardHeroIdx;
    const ps = gs.players[pi];

    const eligibleNames = getEligibleCardNames(ps);
    if (eligibleNames.size === 0) return false;
    if (engine._isSearchBlocked(pi, {}, 'deck')) return false;   // Z6 (H03-03)

    // ── Step 1: Player picks a card from hand to reveal ──

    const eligibleIndices = [];
    for (let i = 0; i < ps.hand.length; i++) {
      if (eligibleNames.has(ps.hand[i])) eligibleIndices.push(i);
    }

    const pickResult = await engine.promptGeneric(pi, {
      type: 'handPick',
      title: 'Madaga, the Forsaken Seafarer',
      description: 'Choose a card to reveal. A copy will be searched from your deck.',
      eligibleIndices,
      maxSelect: 1,
      minSelect: 1,
      confirmLabel: '🏴‍☠️ Reveal & Search!',
      cancellable: true,
    });

    if (!pickResult || pickResult.cancelled || !pickResult.selectedCards || pickResult.selectedCards.length === 0) {
      return false;
    }

    const chosenCard = pickResult.selectedCards[0].cardName;

    // Verify the card is still in hand and has a deck copy
    if (!ps.hand.includes(chosenCard)) return false;
    const kopie = gleichnamige(ps.mainDeck, chosenCard)[0];   // die andere Fassung ([B]/[W]) ist auch eine Kopie
    if (!kopie) return false;

    // ── Step 2: Reveal the chosen card to the opponent ──

    // Temporarily make the card visible in opponent's view of our hand
    ps._revealedCardCounts = { [chosenCard]: 1 };
    ps._revealedCardExpiry = Date.now() + 2000;
    engine.sync();
    await engine._delay(1200);
    // W85c (Atta, Al 29.10.): ZWEI getrennte Aufdeck-Ereignisse in Textreihenfolge: (1) die aufgedeckte Handkarte, (2) die gesuchte Kopie (unten, VOR dem Verschieben).
    await engine.aufdeckEreignis(pi, [chosenCard], { zone: 'hand', source: 'Madaga, the Forsaken Seafarer' });

    // ── Step 3: Search deck for copy, add to hand ──
    // Route through the canonical helper so ON_CARD_ADDED_TO_HAND
    // fires (Cosmic Depths Analyzer / Gatherer key off this hook for
    // any opponent search). Helper handles splice + push + tracking +
    // deck-search animation + log + hook + opp reveal.
    await engine.actionAddCardFromDeckToHand(pi, kopie, {
      source: 'Madaga, the Forsaken Seafarer',
      reveal: true,
      searchSpec: { label: `copy of ${chosenCard}`, filter: (cd, n) => sameCardName(n, chosenCard) },
    });

    // Clear the hand reveal
    delete ps._revealedCardCounts;
    delete ps._revealedCardExpiry;

    // ── Step 4: Apply Forsaken debuff ──

    engine.enableDiscardToDelete(pi);

    engine.log('madaga_forsaken', { player: ps.username });
    engine.sync();
    return true;
  },
};
