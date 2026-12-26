// ═══════════════════════════════════════════
//  CARD EFFECT: "Tarleinn's Floating Island"
//  Spell (Support Magic Lv0, Area)
//
//  Self-place into the caster's area zone on cast.
//
//  ① Inherent additional action when the casting
//     hero is "Tarleinn the Traveler".
//
//  ② Once per turn, when a target a player controls
//     has its HP healed, that player may draw 1 card.
//
//  „Once per turn" gilt JE SPIELER (Spielgestalter
//  25.12.2026, Nr. 104) und je Island; der Stempel
//  liegt an der Area-Instanz.
// ═══════════════════════════════════════════

const CARD_NAME = "Tarleinn's Floating Island";
const HOPT_KEY  = 'tarleinnIslandTriggeredOnTurn';

const { heldSeite } = require('./_hooks');   // Als Befund 29.9.: Brettseite geliehener Helden
module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'gold_sparkle' }, impactMs: 260,
  },

  // Live in 'hand' so the self-cast onPlay fires; live in 'area' so
  // afterHeal fires once placed.
  activeIn: ['hand', 'area'],

  /**
   * Inherent additional action when Tarleinn the Traveler is the caster.
   * The check runs per-hero — engine asks "is this hero allowed to play
   * this card without spending its turn action?" and we answer yes iff
   * the hero is Tarleinn.
   */
  inherentAction: (gs, pi, heroIdx /*, engine */) => {
    const hero = gs.players[heldSeite(gs, pi, heroIdx)]?.heroes?.[heroIdx];
    return hero?.name === 'Tarleinn the Traveler';
  },

  // ── CPU: Confirm-Prompts pauschal bejahen (Barker-Bugklasse) ──────
  // afterHeal-Confirm (kann im Gegner-Zug feuern, plan-los).
  // Ohne Intercept declined der Brain-Default cancellable Confirms in
  // plan-losen Kontexten und der Effekt verpufft still. Der generic-
  // Dispatch lädt dieses Skript nur für Prompts mit dem eigenen
  // Kartentitel — Pauschal-Confirm ist damit korrekt gescopet.
  cpuResponse(engine, kind, promptData) {
    if (kind !== 'generic') return undefined;
    if (promptData?.type === 'confirm') return { confirmed: true };
    return undefined;
  },

  hooks: {
    /**
     * Self-cast: drop into the caster's Area zone. The client-side
     * overlay uses a hardcoded layout, so no per-play seed is needed.
     */
    onPlay: async (ctx) => {
      if (ctx.cardZone !== 'hand') return;
      if (ctx.playedCard?.id !== ctx.card.id) return;
      await ctx._engine.placeArea(ctx.cardOwner, ctx.card);
    },

    /**
     * Triggered draw on heal. Fires on hero heals (afterHeal hook).
     * Creature heals fire `afterCreatureHeal` (W16g), same handler.
     */
    // W16g (R02-17): `afterCreatureHeal` (Engine: actionHealCreature) — Heilung einer KREATUR, die der Spieler kontrolliert,
    // loest dieselbe Frage aus; `afterHeal` bleibt der Held-Haken.
    afterCreatureHeal: (ctx) => module.exports.hooks.afterHeal(ctx),

    afterHeal: async (ctx) => {
      if (ctx.cardZone !== 'area') return;
      const engine = ctx._engine;
      const gs     = engine.gs;
      const turn   = gs.turn || 0;

      const target = ctx.target;
      const targetOwner = ctx.target && ctx.target.counters === undefined ? engine.heroSideOf(ctx.targetOwner, ctx.target) : ctx.targetOwner;   // Held: „a target a player CONTROLS"
      const healed = ctx.healedAmount || 0;
      if (!target || targetOwner == null || targetOwner < 0) return;
      if (healed <= 0) return;
      if (engine.spielerIstVonAreasAusgenommen(targetOwner)) return;   // W82 (Shipwrecked): er darf Area-Effekte nicht aktivieren (und ist von Areas ausgenommen)

      // Ensure target is alive (it is, we just healed it — defensive)
      if (target.hp !== undefined && target.hp <= 0) return;

      const ps = gs.players[targetOwner];
      if (!ps) return;
      const stempel = `${HOPT_KEY}_${targetOwner}`;
      if (ctx.card.counters?.[stempel] === turn) return;   // je Spieler einmal
      // Nothing to draw if their main deck is empty (skip the prompt
      // entirely — saves a "do nothing" Yes/No round-trip).
      if (!(ps.mainDeck || []).length || require('./_draw-block-shared').drawBlockedFor(engine, targetOwner, 1)) return;   // unter Hand-/Zieh-Sperre (Tuscan Artist: 2/3 Karten) zöge man nichts: kein Angebot, nichts verbraucht

      // Mark the per-turn slot BEFORE the prompt so a heal in the same
      // resolution chain can't double-trigger.
      if (!ctx.card.counters) ctx.card.counters = {};
      ctx.card.counters[stempel] = turn;   // engine-direkt-ok: Zugstempel an der Area selbst, kein Creature-Status

      const confirmed = await engine.promptGeneric(targetOwner, {
        type: 'confirm',
        title: CARD_NAME,
        message: `${target.name || 'Your hero'} was just healed. Draw 1 card from ${CARD_NAME}?`,
        showCard: CARD_NAME,
        confirmLabel: '📜 Draw 1!',
        confirmClass: 'btn-success',
        cancelLabel: 'No',
        cancellable: true,
      });
      if (!confirmed) {
        // Refund: not consuming the turn slot when the player declines.
        if (ctx.card.counters[stempel] === turn) delete ctx.card.counters[stempel];   // engine-direkt-ok: Zugstempel an der Area selbst
        return;
      }

      // Sparkle on the area zone for both players
      engine._broadcastEvent('play_zone_animation', {
        type: 'gold_sparkle', owner: ctx.cardOwner,
        heroIdx: -1, zoneSlot: -1, zoneType: 'area',
      });

      await engine.actionDrawCards(targetOwner, 1);
      engine.log('tarleinn_island_draw', {
        player: ps.username, healed: target.name,
      });
      engine.sync();
    },
  },
};
