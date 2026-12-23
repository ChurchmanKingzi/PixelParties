const { waehleUndRuesteAus, vomStackGespielt } = require('./_coolness-shared');
// ═══════════════════════════════════════════
//  EQUIPMENT: "Modnir, Hammer of Coolness"
//  Has no effect from your hand.
//
//  When it is the top of your Coolness Stack, you
//  may equip it to one of your Heroes from there.
//  Equipped Hero gains +100 ATK.
// ═══════════════════════════════════════════

const CARD_NAME = 'Modnir, Hammer of Coolness';
const ATK_BONUS = 100;

module.exports = {
  isEquip: true,
  playableFromCoolnessStack: true,
  // Hand-grey: this card has no effect when played from hand, so dim
  // it in the hand row to signal "Stack-only". Stack-top play still
  // resolves via `play_from_coolness_stack`.
  neverPlayable: true,

  hooks: {
    onPlay: async (ctx) => {
      // Hand cast → no effect. The card hits discard via the normal funnel.
      if (ctx.cardZone === 'hand') return;
      // Equipped: grant +100 ATK to the holder.
      // Von einem anderen Effekt angelegt (Cool Repair, Lolek …) statt vom Coolness Stack gespielt: wirkungslos.
      if (ctx.cardZone === 'support' && vomStackGespielt(ctx.card)) {
        ctx.grantAtk(ATK_BONUS);
      }
    },
    onCardLeaveZone: async (ctx) => {
      if (ctx.fromZone !== 'support') return;
      // Nur der eigene Abgang nimmt den Bonus - nicht jede Karte, die irgendeine
      // Support Zone verlaesst (A04-cute-19). Muster wie Cute Crown.
      if (ctx.leavingCard && ctx.leavingCard.id !== ctx.card.id) return;
      if (!ctx.leavingCard && (ctx.fromHeroIdx !== ctx.card.heroIdx || ctx.fromZoneSlot !== ctx.card.zoneSlot)) return;
      ctx.revokeAtk();
    },
  },

  async resolveFromCoolnessStack(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    if (engine.getCoolnessStackTop(pi) !== CARD_NAME) return { aborted: true, reason: 'not_top' };

    const ok = await waehleUndRuesteAus(engine, pi, CARD_NAME, {
      beschreibung: 'Equip Modnir to a Hero (auto-leftmost-free) or click a specific empty Support Zone.',
    });
    return ok ? { played: true } : { aborted: true, reason: 'cancelled' };
  },
};
