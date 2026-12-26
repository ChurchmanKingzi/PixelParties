// ═══════════════════════════════════════════
//  CARD EFFECT: "Loot the Leftovers"
//  Spell (Reaction, Decay Magic Lv1)
//
//  Triggers when ANY player defeats a Hero
//  controlled by their opponent.
//  The Loot player picks 2 face-down cards
//  from the opponent's hand (blind pick) and
//  steals them. Routed through the shared
//  hand-steal helper so all stealing effects
//  stay in sync.
//
//  Condition: opponent must have 2+ cards in hand. „Choose 2 random cards" heißt nicht „up to 2": sinkt die Gegnerhand zwischen Aktivieren und Auflösen
//  (Kettenfenster, Ambush the Scout) unter 2, fizzelt die Karte sichtbar und nimmt nichts (Entscheidung 176, Spielgestalter 26.12.2026).
// ═══════════════════════════════════════════

const { opponentOfGs } = require('./_opp');
const { gegnerHandGesperrt } = require('./_gegnerhand-sperre');   // Slow, Spreading Rumor, At the Source of the Light
module.exports = {
  // BORIS-SPERRE (Klausel 1): holt Karten des Gegners auf die eigene Seite
  // Solange der Gegner einen wirksamen Boris hat, ist diese Karte
  // gar nicht erst aktivierbar. Siehe engine.borisBlockIdx.
  stealsOpponentCards: true,

  isReaction: true,

  /**
   * Reaction condition: only prompt when a hero was just killed
   * by a player who is NOT that hero's owner, and the Loot
   * owner's opponent has 2+ cards in hand.
   */
  reactionCondition: (gs, pi, engine, chainCtx) => {
    // Must be reacting to a hero KO event
    const koCtx = gs._heroKOContext;
    if (!koCtx) return false;

    // The kill must be cross-player (killer ≠ hero owner)
    if (koCtx.killerOwner < 0) return false;
    if (koCtx.killerOwner === koCtx.heroOwner) return false;

    // Opponent must have 2+ cards in hand
    const oppIdx = opponentOfGs(gs, pi);
    const oppPs = gs.players[oppIdx];
    // ★ Z4 (R02-07): die Karte, die der Gegner gerade spielt, ist keine Handkarte mehr.
    if (!oppPs || (engine ? engine._handIndizesOhneAufloesende(oppPs).length : (oppPs.hand || []).length) < 2) return false;

    // Spielgestalter-Entscheidung 17.11.2026 (ANG-13): der ganze Nutzen ist ein Hand-Zugang — unter der Hand-Sperre ("cannot draw or add cards to your hand", `handLocked`) nicht anbieten.
    if (engine?.handZugangGesperrt?.(pi) || gegnerHandGesperrt(gs, pi)) return false;
    // Boris beim Gegner: es käme keine Karte auf unsere Hand — nicht anbieten (Reaktionen laufen nicht durch die Aktivierungssperre, die `stealsOpponentCards` liest).
    if (engine?.isBorisBlocked?.(module.exports, pi)) return false;

    // At least 1 hero must be able to cast this (Decay Magic Lv1)
    if (engine) {
      // W20c: auch ein uebernommener Held der Gegenspalte wirkt (`reaktionsWirkerFuer`: eigene + kontrollierte).
      if (engine.reaktionsWirkerFuer(pi, 'Loot the Leftovers').length === 0) return false;
    }

    return true;
  },

  /**
   * Resolve: prompt the player to blind-pick 2 cards from opponent's
   * face-down hand, then steal them. Uses the shared helper, which
   * handles the animation, state mutation, and the first-turn
   * protection + empty-hand fizzle branches automatically.
   */
  resolve: async (engine, pi) => {
    const gs = engine.gs;
    const oppIdx = engine.opponentOf(pi);
    const oppPs = gs.players[oppIdx];
    if (!oppPs) return;
    const fizzelt = async () => {
      engine.log('loot_the_leftovers_fizzle', { player: gs.players[pi].username });
      await engine.zeigeFizzle('Loot the Leftovers', { playerIdx: pi, grund: 'not_enough_cards' });
    };
    if (engine._handIndizesOhneAufloesende(oppPs).length < 2) return fizzelt();

    // Show card to both players
    engine._broadcastEvent('card_reveal', {
      cardName: 'Loot the Leftovers', playerIdx: pi,
    });

    const r = await engine.actionStealFromHand(pi, {
      count: 2, genau: true,
      title: 'Loot the Leftovers',
      sourceName: 'Loot the Leftovers', verschachtelt: true,   // mitten im Reaktionsfenster: Ambush the Scout darf antworten
      cancellable: false, // Reaction resolves once — no backing out.
    });
    if (r?.fizzled && !r.negated && !engine.handZugangGesperrt(pi) && engine._handIndizesOhneAufloesende(oppPs).length < 2) await fizzelt();   // im Reaktionsfenster unter 2 gefallen
  },
};
