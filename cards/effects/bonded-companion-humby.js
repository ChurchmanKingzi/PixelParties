// ═══════════════════════════════════════════
//  SPELL (Attachment): "Bonded Companion Humby"
//
//  Gemeinsame Regeln (Startfenster, 1 pro Spiel, −200 HP): `_bonded-companions-shared.js`.
//  Eigener Satz:
//
//    „Once per turn, when you gain Gold through an effect, gain 10 additional Gold."
//
//  „durch einen Effekt" schließt das automatische Rundeneinkommen aus (`_isResourceGain`).
//  Kein „may": der Zuschlag kommt automatisch. Er ist ein zweiter, eigener Gewinn
//  (`actionGainGold`) NACH dem ursprünglichen; die Zugladung wird vorher verbraucht, der
//  Zuschlag löst sich also nicht selbst erneut aus.
// ═══════════════════════════════════════════

const { companionSpell, companionGlow, frei, verbrauche, meldeAusloesung } = require('./_bonded-companions-shared');

const CARD_NAME = 'Bonded Companion Humby';
const USE_KEY   = 'humbyBonus';
const BONUS     = 10;

module.exports = companionSpell({
  name: CARD_NAME,
  ability: 'Adventurousness',
  hooks: {
    afterResourceGain: async (ctx) => {
      if (ctx.playerIdx !== ctx.cardOwner) return;
      if (ctx._isResourceGain) return;              // Rundeneinkommen zählt nicht
      if ((ctx.amount || 0) <= 0) return;
      if (!frei(ctx, USE_KEY)) return;

      const engine = ctx._engine;
      verbrauche(ctx, USE_KEY);
      // Auftritt erst, wenn der Effekt wirklich feuert (CARD_API-Regel vom 1.9.).
      await engine.showTriggeredEffect(CARD_NAME);
      companionGlow(engine, ctx.card);
      await engine.actionGainGold(ctx.cardOwner, BONUS, { source: CARD_NAME });
      meldeAusloesung(engine, ctx.cardOwner, CARD_NAME, `gained ${BONUS} additional Gold`);
      engine.sync();
    },
  },
});
