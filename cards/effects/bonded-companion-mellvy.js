// ═══════════════════════════════════════════
//  SPELL (Attachment): "Bonded Companion Mellvy"
//
//  Gemeinsame Regeln: `_bonded-companions-shared.js`. Eigener Satz:
//
//    „Once per turn, when you draw a card from your Potion Deck, you may draw an additional card."
//
//  Auslöser: `afterDrawBatch` (Potion-Deck-Zug eines Effekts, einmal je Ziehvorgang — nicht je
//  Karte). Die zusätzliche Karte kommt ebenfalls aus dem Potion Deck (über `actionDrawFromPotionDeck`:
//  Sperren, Zieh-Hooks, Philosopher's Stone). Ohne Potion Deck / bei gesperrter Hand kein Angebot.
//  Verbraucht wird die Zugladung erst NACH dem Ja.
// ═══════════════════════════════════════════

const { companionSpell, companionGlow, frei, verbrauche, meldeAusloesung } = require('./_bonded-companions-shared');

const CARD_NAME = 'Bonded Companion Mellvy';
const USE_KEY   = 'mellvyPotion';

module.exports = companionSpell({
  name: CARD_NAME,
  ability: 'Alchemy',
  hooks: {
    afterDrawBatch: async (ctx) => {
      if (ctx.deckType !== 'potion' && !ctx.potionAnzahl) return;   // `potionAnzahl`: der Effekt zog aus beiden Decks (Leadership, Horn in a Bottle)
      if (ctx.playerIdx !== ctx.cardOwner) return;
      if (!frei(ctx, USE_KEY)) return;

      const engine = ctx._engine;
      const ps = engine.gs.players[ctx.cardOwner];
      if (!ps || (ps.potionDeck || []).length === 0) return;
      if (require('./_draw-block-shared').potionZugGesperrt(engine, ctx.cardOwner)) return;

      const ja = await ctx.promptConfirmEffect({
        title: CARD_NAME,
        message: 'Draw an additional card from your Potion Deck?',
      });
      if (!ja) return;

      verbrauche(ctx, USE_KEY);
      await engine.showTriggeredEffect(CARD_NAME);
      companionGlow(engine, ctx.card);
      engine.sync();
      await engine._delay(180);   // Zwischenstand vor dem Zug, damit die Karte sichtbar in die Hand fliegt
      const gezogen = await engine.actionDrawFromPotionDeck(ctx.cardOwner, 1, { source: CARD_NAME });
      meldeAusloesung(engine, ctx.cardOwner, CARD_NAME,
        (gezogen && gezogen.length) ? 'drew an additional card from the Potion Deck' : 'tried to draw an additional card (prevented)');
      engine.sync();
    },
  },
});
