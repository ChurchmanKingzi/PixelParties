// ═══════════════════════════════════════════
//  CARD EFFECT: "Deepsea Skeleton"
//  Creature (Summoning Magic Lv1) — 50 HP
//
//  Signature Deepsea bounce-placement.
//  On-summon (optional): choose up to 2 cards
//  in your deck and send them directly to
//  your discard pile (targeted self-mill — no
//  shuffle). Patterned after Cute Nerd
//  Magenta's hero effect. 1 per turn.
// ═══════════════════════════════════════════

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
const { loadCardEffect } = require('./_loader');
const { deckAusgangGesperrt } = require('./_pfad-shared');

const CARD_NAME = 'Deepsea Skeleton';

module.exports = {
  inherentAction: inherentActionIfBounceable,
  canBypassLevelReq: canBypassLevelReqIfBounceable,
  canBypassFreeZoneRequirement: canBypassFreeZoneIfBounceable,
  canPlaceOnOccupiedSlot: canPlaceOnOccupiedSlotIfBounceable,
  getBouncePlacementTargets: getBouncePlacementTargetsList,
  beforeSummon: tryBouncePlace,
  canSummon: (ctx) => canSummonPerTurnLimit(ctx, CARD_NAME),
  playLimitKey: `deepsea-summon:${CARD_NAME}`,   // „You can only summon 1 … per turn": jeder Eintritt zählt, auch negiert

  /**
   * CPU prompt response for Deepsea Skeleton's deck-mill multi-picker.
   * The default `cardGalleryMulti` picker scores each candidate via
   * `pickBestGalleryCard` and greedily takes the top scorers — but
   * its eval-delta scoring doesn't simulate the engine's
   * `selfDeleteOnExternalDiscard` redirect (Rebelliokai archetype).
   * That means the scorer would happily target a Rebelliokai, even
   * though the actual mill routes the card straight to the deleted
   * pile — wasted from any "feed the discard pile" perspective.
   *
   * Mutate `promptData.cards` to drop self-deleting candidates, then
   * return `undefined` so the engine's default picker takes over
   * with the filtered pool. Mutation is the simplest way to feed a
   * pre-filtered list into the existing scorer without re-implementing
   * its `estimateHandCardValueFor` valuation logic in this file.
   */
  cpuResponse(engine, kind, promptData) {
    if (kind !== 'generic') return undefined;
    if (promptData?.type !== 'cardGalleryMulti') return undefined;
    if (promptData?.title !== CARD_NAME) return undefined;
    const cards = promptData.cards || [];
    if (!cards.length) return undefined;
    const filtered = cards.filter(c => {
      const cs = loadCardEffect(c.name);
      return !cs?.selfDeleteOnExternalDiscard;
    });
    // If every candidate was self-deleting, leave the prompt
    // unchanged — the prompt is `cancellable: true` with `minSelect: 0`,
    // so the default picker can also legitimately pick zero. Better
    // to let the engine handle the empty-after-filter case via its
    // own logic than to forcibly skip.
    if (filtered.length === 0) return undefined;
    if (filtered.length < cards.length) {
      promptData.cards = filtered;
    }
    return undefined; // defer to engine default with filtered pool
  },

  hooks: {
    onPlay: async (ctx) => {
      markSummonedPerTurnLimit(ctx, CARD_NAME);

      const engine = ctx._engine;
      const pi = ctx.cardOwner;
      const ps = engine.gs.players[pi];
      if (!ps || (ps.mainDeck || []).length === 0 || deckAusgangGesperrt(engine, pi)) return ctx._engine.summonEffektFizzelt(ctx.card, ctx.cardName, { stumm: true });   // W11/R4: wirkt nicht → Blob stumm

      if (!(await promptOptionalOnSummon(ctx, CARD_NAME,
        'Choose up to 2 cards in your deck to send to the discard pile?'
      ))) return;

      // Build a gallery of the deck's cards — same shape as
      // Magenta's effect. Sorted alphabetically (actionMillCards with targetCardName
      // pulls a specific copy per call, so two picks of the same name
      // mill two copies).
      const cardDB = engine._getCardDB();
      // ★ W16b (A02-deepsea-08, Text „choose up to 2 cards from your deck"): EINE Kachel je Karte (auch gleichnamige) — der Client
      // wählt nach Galerie-Index, so lassen sich beide Exemplare derselben Karte gemeinsam in die Ablage schicken.
      const gallery = [];
      for (const cn of ps.mainDeck) {
        if (!cardDB[cn]) continue;
        gallery.push({ name: cn, source: 'deck' });
      }
      gallery.sort((a, b) => a.name.localeCompare(b.name));
      if (gallery.length === 0) return ctx._engine.summonEffektFizzelt(ctx.card, ctx.cardName, { stumm: true });   // W11/R4: wirkt nicht → Blob stumm

      const picked = await engine.promptGeneric(pi, {
        type: 'cardGalleryMulti',
        cards: gallery,
        title: CARD_NAME,
        description: 'Choose up to 2 cards in your deck to send to the discard pile.',
        selectCount: Math.min(2, ps.mainDeck.length),
        minSelect: 0,
        confirmLabel: '🗑️ Mill!',
        confirmClass: 'btn-danger',
        cancellable: true,
      });
      if (!picked || picked.cancelled) return ctx._engine.summonEffektFizzelt(ctx.card, ctx.cardName, { stumm: true });   // W11/R4: wirkt nicht → Blob stumm
      const chosen = Array.isArray(picked.selectedCards) ? picked.selectedCards : [];
      if (chosen.length === 0) return ctx._engine.summonEffektFizzelt(ctx.card, ctx.cardName, { stumm: true });   // W11/R4: wirkt nicht → Blob stumm

      // Mill both cards in a SINGLE batch so the deck→discard animation
      // staggers them 200ms apart (via the batch handler's `i * 200`
      // delay) instead of waiting the full hold+fade between cards.
      // selfInflicted bypasses first-turn protection (voluntary self-
      // mill); holdDuration matches Magenta's 2s face-up reveal.
      await engine.actionMillCards(pi, chosen.length, {
        targetCardNames: chosen,
        holdDuration: 2000,
        source: CARD_NAME,
        selfInflicted: true,
      });

      engine.sync();
    },
  },
};
