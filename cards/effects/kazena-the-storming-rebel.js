// ═══════════════════════════════════════════
//  CARD EFFECT: "Kazena, the Storming Rebel"
//  Hero — Active effect (once per turn, Main Phase).
//  Draw until you have 7 cards in hand.
//  If you do, you cannot draw or add cards to
//  your hand for the rest of the turn.
//
//  Implementation:
//  - heroEffect activation draws (7 − handSize)
//  - Uses generic handLocked system (like summonLocked)
//    to block all further draws and hand additions
//  - Engine clears handLocked automatically on turn start
// ═══════════════════════════════════════════

const { drawBlockedFor } = require('./_draw-block-shared');   // D1: Regel von Al - reine Zieh-Aktivierungen unter Zieh-/Hand-Sperre gesperrt

module.exports = {
  // CPU: confirm this Hero's activated-effect "you may" prompt — the default
  // brain declines cancellable confirms raised outside a card-cast (Hero
  // effect activations don't set _resolvingCard), which would otherwise make
  // the effect a no-op even after the CPU chose to activate it. (Title must
  // equal the card name for this lookup.)
  cpuResponse(engine, kind, promptData) {
    // KEINE !showCard-Bedingung: promptConfirmEffect defaultet showCard
    // inzwischen IMMER auf den Kartennamen — die alte Bedingung war nie
    // erfüllt und der Confirm wurde still declined (Barker-Bugklasse).
    if (promptData?.type === 'confirm') return { confirmed: true };
    return undefined;
  },
  activeIn: ['hero'],
  heroEffect: true,

  /**
   * Suizid-Bremse (Deckout-Prävention, Als Heal-Burn-Befund): Der
   * Draw-to-7-Refill ist der Haupt-Deckverbraucher des Archetyps —
   * Konsum/Zug ≈ ausgegebene Handkarten. Überspringe die Aktivierung,
   * wenn der Refill das Restdeck (fast) leeren würde: dann ist der
   * nächste Pflicht-Draw der Deck-Out. Bewusst NUR der harte
   * Extremfall — die situative Abwägung ("lohnt Ziehen bei Deck=7?")
   * trifft der Deck-Nähe-Term in evaluateState über die MCTS-Arme,
   * inklusive der Lethal-Ausnahme.
   */
  cpuShouldUseHeroEffect(engine, pi) {
    const ps = engine.gs?.players?.[pi];
    if (!ps || engine.gs.skillTest) return true;   // Skill Test: keine Decks, gezogen wird aus dem Pool
    const deckLen = ps.mainDeck?.length;
    if (typeof deckLen !== 'number') return true;
    const wouldDraw = Math.max(0, 7 - (ps.hand?.length || 0));
    // Nach dem Refill müssen mindestens 2 Karten liegen bleiben
    // (der nächste Pflicht-Draw + eine Reserve).
    return deckLen - wouldDraw >= 2;
  },

  // CPU threat assessment: draws up to 7 cards, averaging ~3 net per turn
  // from mid-turn activation (hand typically at 3–4 before refill).
  supportYield() {
    return { drawsPerTurn: 3 };
  },

  /**
   * Can only activate if hand has fewer than 7 cards
   * and hand isn't already locked.
   */
  canActivateHeroEffect(ctx) {
    const ps = ctx.players[ctx.cardOwner];
    // D1 (H02-22): der Zug ist der einzige Nutzen (die Folgesperre ist nur sein Nachteil) - unter Hand-/Zieh-Sperre nicht aktivierbar.
    // W5b-Z4 (Al, Welle 5): gegen Tuscan Artist nur gesperrt, wenn genau 2 oder 3 Karten zu ziehen wären.
    if (drawBlockedFor(ctx._engine, ctx.cardOwner, 7 - ctx._engine.handSizeWithoutResolving(ctx.cardOwner))) return false;
    // W17a (H02-22, Al 19.10.2026): „Kazenas Effekt KANN bei leerem Deck aktiviert werden - und führt dann zu Niederlage durch Deck-Out." Ein leeres Deck sperrt
    // die Aktivierung also bewusst NICHT; `actionDrawCards` löst beim Ziehen aus dem leeren Deck das reguläre Deck-Out aus (bei Hand >= 7 wird nichts gezogen).
    return ctx._engine.handSizeWithoutResolving(ctx.cardOwner) < 7;
  },

  /**
   * Draw until 7, then lock all further draws/hand additions this turn.
   */
  async onHeroEffect(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    const heroIdx = ctx.cardHeroIdx;
    const ps = ctx.players[pi];

    const handSize = engine.handSizeWithoutResolving(pi);
    const drawCount = 7 - handSize;
    if (drawCount <= 0) return false;

    // Confirm — player should know about the draw lock
    const confirmed = await ctx.promptConfirmEffect({
      title: 'Kazena, the Storming Rebel',
      message: `Draw ${drawCount} card${drawCount !== 1 ? 's' : ''} (to 7)? You won't be able to draw or add cards to your hand for the rest of the turn.`,
    });
    if (!confirmed) return false;

    // Play storm animation on Kazena
    engine._broadcastEvent('play_zone_animation', {
      type: 'wind_burst', owner: ctx.cardHeroOwner ?? pi, heroIdx, zoneSlot: -1,   // Styx 28.9.: Brettseite
    });
    await engine._delay(700);   // der Sturm (Client `app-fx-134.jsx`, 2 s) steht, dann fliegen die Karten; er weht darunter weiter

    // Draw cards one by one for visual feedback
    const drawn = await engine.actionDrawCards(pi, drawCount, { bis: 7 });
    const totalDrawn = drawn.length;

    // "If you do" — only lock if at least one card was drawn
    if (totalDrawn > 0) {
      ctx.lockHand();
    }

    engine.log('kazena_storm', {
      player: ps.username, drawn: totalDrawn, handSize: (ps.hand || []).length,
    });

    engine.sync();
    return true;
  },
};
