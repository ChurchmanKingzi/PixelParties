// ═══════════════════════════════════════════
//  CREATURE EFFECT: "Wowkyrie, Bringer of Coolness"
//  Once per turn: place the top card of your deck
//  on top of your Coolness Stack.
//  Damage immunity while the Stack has ≥3 cards.
// ═══════════════════════════════════════════

const CARD_NAME = 'Wowkyrie, Bringer of Coolness';
const STACK_THRESHOLD = 3;
const EINMAL = require('./_coolness-shared').einmalProZug('wowkyriePushedThisTurn');

module.exports = {
  activeIn: ['support'],
  // Creatures with active effects use the `creatureEffect` API —
  // `actionCost` is the Ability flag and the engine wouldn't surface
  // an activate option on the Creature.
  creatureEffect: true,

  creatureEffectHoptKeys: EINMAL.schluessel,   // Field Standard löst diese Sperre mit

  canActivateCreatureEffect(ctx) {
    // Soft once-per-turn (per Wowkyrie instance).
    if (EINMAL.benutzt(ctx)) return false;   // W12 (Q5): geliehene Verwendung ignoriert den Stempel
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    if (!engine.hasCoolnessStack(pi) || !engine.pileOutAllowed(pi, 'deck', {})) return false;   // Knight of Kings [B]: nichts verlässt das Deck
    const ps = engine.gs.players[pi];
    return Array.isArray(ps?.mainDeck) && ps.mainDeck.length > 0;
  },

  async onCreatureEffect(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    if (EINMAL.benutzt(ctx)) return false;
    if (!engine.hasCoolnessStack(pi)) return false;
    EINMAL.stempeln(ctx);   // W13 (Al, Rueckfrage 9): geliehen = Stempel bleibt
    await ctx.pushDeckTopToCoolnessStack(pi, { source: CARD_NAME, requireStack: true });
    return true;
  },

  /**
   * Stack-size-gated damage immunity: while the controller's Stack has 3+ cards, all damage Wowkyrie would take is negated.
   * Marke der Engine VOR der Hook-Runde (`_markCreatureDamageImmunity`): Diamond & Co. sehen, dass ihr kein Schaden droht. „Cannot be negated" und Ida kommen durch.
   */
  negatesOwnDamage: (engine, inst) => engine.getCoolnessStackSize(engine.kontrolleurVon(inst)) >= STACK_THRESHOLD,
};
