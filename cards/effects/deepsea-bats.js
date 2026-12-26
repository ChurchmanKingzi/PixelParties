// ═══════════════════════════════════════════
//  CARD EFFECT: "Deepsea Bats"
//  Creature (Summoning Magic Lv1) — 50 HP
//
//  Signature Deepsea bounce-placement.
//  On-summon (optional): pick a Lv1-or-lower
//  Deepsea Creature from your discard pile and
//  place it into the free Support Zone of any
//  Hero you control, but negate its effects.
//  1 per turn.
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
  isDeepseaCreature,
  promptOptionalOnSummon,
} = require('./_deepsea-shared');

const CARD_NAME = 'Deepsea Bats';

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'deep_sea_bubbles' }, impactMs: 260,
  },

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
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const ps = gs.players[pi];
      if (!ps) return;

      // Build list of eligible creatures in discard (level 1 or lower, Deepsea).
      const cardDB = engine._getCardDB();
      const seen = new Set();
      const eligible = [];
      if (ps.summonLocked) return engine.summonEffektFizzelt(ctx.card, ctx.cardName, { stumm: true });   // Infected Squirrel sperrt sofort (Entscheidung 201)
      for (const name of (require('./_pfad-shared').ablageAusgangGesperrt(engine, pi) ? [] : ps.discardPile || [])) {   // The Eye of Ren, Stäbe, Knight of Kings [B]: nichts verlässt die Ablage
        if (!engine.darfAusAblageAufsFeld(name)) continue;   // v1389: Gigantisaur, Ifrit
        if (seen.has(name)) continue;
        const cd = cardDB[name];
        if (!cd || cd.cardType !== 'Creature') continue;
        const lvl = engine.effectiveCardLevel(cd, pi, { pileSide: 'discard' });
        if (lvl > 1) continue;
        if (!isDeepseaCreature(name, engine)) continue;
        seen.add(name);
        eligible.push({ name, source: 'discard', cost: lvl });
      }
      if (eligible.length === 0) return ctx._engine.summonEffektFizzelt(ctx.card, ctx.cardName, { stumm: true });   // W11/R4: wirkt nicht → Blob stumm

      // Any free support zone on any hero we control (living OR dead).
      // Kontrolle statt Seite (Styx 28.9.) — Zonen tragen `owner`.
      // W62a: je Karte — mit Alice-Teilung zaehlt auch die Zone einer GLEICHNAMIGEN Creature (`beschwoerZonenFuer`).
      const zonenOpts = { nachKontrolle: true, auchGeloeschte: true, platzAus: 'discard' };   // PLATZIER-REGEL (engine.platzierbar): Pflichtkosten und Beschränkungen der Creature gelten
      for (let i = eligible.length - 1; i >= 0; i--) {
        if (!engine.hatBeschwoerZone(pi, eligible[i].name, zonenOpts)) eligible.splice(i, 1);
      }
      if (eligible.length === 0) return ctx._engine.summonEffektFizzelt(ctx.card, ctx.cardName, { stumm: true });   // W11/R4: wirkt nicht → Blob stumm

      if (!(await promptOptionalOnSummon(ctx, CARD_NAME,
        'Revive a Lv1-or-lower Deepsea Creature from your discard pile (its effects will be negated)?'
      ))) return ctx._engine.summonEffektFizzelt(ctx.card, ctx.cardName, { stumm: true });   // W11/R4: wirkt nicht → Blob stumm

      const picked = await ctx.promptCardGallery(eligible, {
        title: CARD_NAME,
        description: 'Pick a Lv1-or-lower Deepsea Creature to place (effects negated).',
        cancellable: true,
      });
      if (!picked?.cardName) return ctx._engine.summonEffektFizzelt(ctx.card, ctx.cardName, { stumm: true });   // W11/R4: wirkt nicht → Blob stumm

      const freeZones = engine.beschwoerZonenFuer(pi, picked.cardName, zonenOpts);
      if (freeZones.length === 0) return ctx._engine.summonEffektFizzelt(ctx.card, ctx.cardName, { stumm: true });
      const zone = await ctx.promptZonePick(freeZones, {
        title: CARD_NAME,
        description: `Place ${picked.cardName} into which free Support Zone?`,
        cancellable: true,
      });
      if (!zone) return ctx._engine.summonEffektFizzelt(ctx.card, ctx.cardName, { stumm: true });   // W11/R4: wirkt nicht → Blob stumm

      await engine.actionPlaceCreature(picked.cardName, pi, zone.heroIdx, zone.slotIdx, {
        heldSeite: zone.owner ?? pi,
        source: 'discard',
        sourceName: CARD_NAME,
        negateEffects: true,
        animationType: 'deep_sea_bubbles',
      });
      engine.sync();
    },
  },
};
