// ═══════════════════════════════════════════
//  CARD EFFECT: "Deepsea Stein"
//  Creature (Summoning Magic Lv1) — 100 HP
//
//  Signature Deepsea bounce-placement.
//  On-summon (optional): pick up to 3 cards
//  with different names from your discard
//  pile and shuffle them back into your deck.
//  1 per turn.
// ═══════════════════════════════════════════

// v876: Namensvergleiche ueber den BASISNAMEN (siehe CARD_API).
const { baseCardName } = require('./_hooks');

const {
  inherentActionIfBounceable,
  canBypassLevelReqIfBounceable,
  canBypassFreeZoneIfBounceable,
  canPlaceOnOccupiedSlotIfBounceable,
  getBouncePlacementTargetsList,
  tryBouncePlace,
  canSummonPerTurnLimit,
  markSummonedPerTurnLimit,
  promptOptionalOnSummon,
} = require('./_deepsea-shared');

const CARD_NAME = 'Deepsea Stein';
const MAX_PICKS = 3;

module.exports = {
  // Mischt aus HAND bzw. ABLAGE ins eigene Deck zurueck. Von
  // Distracting Crystal gesperrt und von Hatusbal, the Leader of
  // Tusca mitgelesen. Als Ruling 16.8.: der Krystall deckt NUR
  // Hand und Ablage ab — Brett/Loeschstapel ausdruecklich nicht.
  shufflesFromHandOrDiscardIntoDeck: true,   // Herkunft: Ablage
  shufflesIntoDeckIf: (gs, pi) => (gs.players[pi]?.discardPile || []).length > 0,   // No Retreat!: leere Ablage = es gibt nichts zu mischen

  inherentAction: inherentActionIfBounceable,
  canBypassLevelReq: canBypassLevelReqIfBounceable,
  canBypassFreeZoneRequirement: canBypassFreeZoneIfBounceable,
  canPlaceOnOccupiedSlot: canPlaceOnOccupiedSlotIfBounceable,
  getBouncePlacementTargets: getBouncePlacementTargetsList,
  beforeSummon: tryBouncePlace,
  canSummon: (ctx) => canSummonPerTurnLimit(ctx, CARD_NAME),
  playLimitKey: `deepsea-summon:${CARD_NAME}`,   // „You can only summon 1 … per turn": jeder Eintritt zählt, auch negiert

  hooks: {
    onPlay: async (ctx) => {
      markSummonedPerTurnLimit(ctx, CARD_NAME);

      const engine = ctx._engine;
      const pi = ctx.cardOwner;
      const ps = engine.gs.players[pi];
      if (!ps || (ps.discardPile || []).length === 0 || require('./_pfad-shared').ablageAusgangGesperrt(engine, pi)) return ctx._engine.summonEffektFizzelt(ctx.card, ctx.cardName, { stumm: true });   // W11/R4: wirkt nicht → Blob stumm
      // Al, Welle 10 (Q54): Distracting Crystal auf der Hand sperrt den
      // Einsatz-Effekt (Ablage ins Deck) — nicht angeboten.
      if (engine.shuffleBackIntoOwnDeckBlocked(pi, { fromHandOrDiscard: true })) return ctx._engine.summonEffektFizzelt(ctx.card, ctx.cardName, { stumm: true });   // W11/R4: wirkt nicht → Blob stumm

      if (!(await promptOptionalOnSummon(ctx, CARD_NAME,
        'Shuffle up to 3 different-named cards from discard back into your deck?'
      ))) return;

      // Build unique-name gallery from discard.
      const seen = new Set();
      const gallery = [];
      for (const n of require('./_future-tech-shared').ablageNamen(engine.gs, pi)) {   // umbenannte Prototypes unter ihrem geliehenen Namen
        if (seen.has(baseCardName(n))) continue;
        seen.add(baseCardName(n));
        gallery.push({ name: n, source: 'discard' });
      }
      if (gallery.length === 0) return ctx._engine.summonEffektFizzelt(ctx.card, ctx.cardName, { stumm: true });   // W11/R4: wirkt nicht → Blob stumm

      const picked = await ctx.promptCardGalleryMulti(gallery, {
        title: CARD_NAME,
        description: `Pick up to ${MAX_PICKS} different cards to shuffle into your deck.`,
        selectCount: Math.min(MAX_PICKS, gallery.length),
        minSelect: 1,
        cancellable: true,
      });
      const chosen = picked?.selectedCards || [];
      if (chosen.length === 0) return ctx._engine.summonEffektFizzelt(ctx.card, ctx.cardName, { stumm: true });   // W11/R4: wirkt nicht → Blob stumm

      const recycled = await engine.actionRecycleCards(pi, chosen, {
        source: CARD_NAME,
        shuffle: true,
      });
      engine.log('deepsea_stein_shuffle', {
        player: ps.username, cards: recycled, count: recycled.length,
      });
      engine.sync();
    },
  },
};
