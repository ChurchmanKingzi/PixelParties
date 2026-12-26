// ═══════════════════════════════════════════
//  CARD EFFECT: "Supply Chain"
//  Spell (Support Magic Lv2, Normal)
//  Draw until you have 7 cards in hand.
//  Cards are drawn one by one.
//  Can only be used while player has <7 cards.
// ═══════════════════════════════════════════

const { drawWouldBeBlocked } = require('./_draw-block-shared');
const { andereHandIndizes } = require('./_hand-resolve');

module.exports = {
  // Z6 (S03-24): der Zug ist der EINZIGE Nutzen - unter Hand-/Zieh-Sperre nicht spielbar (Praezedenz Brilliant Idea)
  // und, wie bei Haste/Wheels, gesperrt, wenn Tuscan Artist genau diesen 2er-/3er-Zug negieren wuerde.
  blockedByHandLock: true,
  blockedByDrawLock: true,
  canPlayWithHero(gs, pi, heroIdx, cardData, engine) {
    return !drawWouldBeBlocked(engine, pi, 7 - andereHandIndizes(gs.players[pi], 'Supply Chain').length);
  },

  // ★ v1288: spielbar nur, wenn danach wirklich gezogen wird — die Handkopie selbst zählt nicht mit; aus Crestinas Vorrat gespielt
  // zählen alle Handkarten (auch eine zweite Supply Chain).
  spellPlayCondition(gs, pi) {
    return andereHandIndizes(gs.players[pi], 'Supply Chain').length < 7;
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = ctx.gameState;
      const pi = ctx.cardOwner;
      const heroIdx = ctx.cardHeroIdx;
      const ps = gs.players[pi];

      // ★ v1288 (Befund 22.9.: „zieht mit Crestina bis 8 statt bis 7").
      // Bisher: pauschal „bis 8, weil Supply Chain selbst noch in der Hand
      // liegt". Aus der CREATION ZONE gewirkt (True Fairy Crestina legt
      // ihre Karte dorthin) liegt sie aber NICHT in der Hand — dann wurde
      // eine Karte zu viel gezogen. Jetzt zaehlt die Hand ohne die
      // aufloesende Karte, wo auch immer sie liegt.
      const handSize = engine.handSizeWithoutResolving(pi);
      const drawCount = 7 - handSize;
      if (drawCount <= 0) return;

      // Confirm
      const choice = await engine.promptGeneric(pi, {
        type: 'confirm',
        title: 'Supply Chain',
        message: `Draw ${drawCount} card${drawCount !== 1 ? 's' : ''} (to 7 in hand).`,
        confirmLabel: `📦 Deliver! (+${drawCount})`,
        confirmClass: 'btn-success',
        cancellable: true,
      });

      if (!choice || choice.cancelled) {
        gs._spellCancelled = true;
        return;
      }

      // Animated multi-draw — paces each card and settles the last
      // one before Supply Chain itself heads to the discard pile.
      const gezogen = await ctx.drawCardsAnimated(pi, drawCount, { bis: 7 });

      engine.log('supply_chain', { player: ps.username, drawn: gezogen?.length || 0 });
      engine.sync();
    },
  },
};
