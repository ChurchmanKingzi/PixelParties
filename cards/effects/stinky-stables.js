// ═══════════════════════════════════════════
//  CARD EFFECT: "Stinky Stables"
//  Spell (Decay Magic Lv1, Area)
//
//  While this Area is in play, Poisoned targets
//  can't be healed (their HP AND their Poison).
//
//  The lockout is wired generically: this script
//  exports `blocksPoisonHeal: true`, and the
//  engine's `_isPoisonHealLocked()` scans every
//  Area instance for the flag. The actual gate
//  checks live in actionHealHero /
//  actionHealCreature / removeHeroStatus /
//  cleanseHeroStatuses / cleanseCreatureStatuses.
// ═══════════════════════════════════════════

module.exports = {
  // Active in 'hand' so the self-cast onPlay hook fires; 'area' keeps the
  // instance around while it's in play (no ongoing hooks needed — the
  // lockout is read at call-time from gs.areaZones).
  activeIn: ['hand', 'area'],
  // Engine-level opt-in: consulted by `_isPoisonHealLocked()`. Any
  // future Area that should block heals on Poisoned targets sets the
  // same flag and plugs in automatically.
  blocksPoisonHeal: true,

  hooks: {
    // Self-placement on cast: move the card from hand into the Area zone.
    onPlay: async (ctx) => {
      if (ctx.cardZone !== 'hand') return;
      if (ctx.playedCard?.id !== ctx.card.id) return;
      const engine = ctx._engine;
      // Energy Aura: ein Vergifteter wäre ab jetzt betroffen („cannot be healed") — sie fängt das ab, für ihn gelten diese Stables nicht (Entscheidung 240, Spielgestalter 26.12.2026)
      if (!engine.spielerIstVonAreasAusgenommen(ctx.cardOwner)) {
        for (const [seite, ps] of engine.gs.players.entries()) for (const [hi, h] of (ps.heroes || []).entries()) if (h?.statuses?.poisoned) await engine.areaSchildFaengtAb(seite, hi, ctx.card);
      }
      await engine.placeArea(ctx.cardOwner, ctx.card);
    },

    // … ebenso, wer erst später Poisoned wird
    onStatusApplied: async (ctx) => {
      if (ctx.cardZone !== 'area' || (ctx.statusName || ctx.status) !== 'poisoned' || ctx.heroOwner == null || !ctx.target?.statuses?.poisoned) return;
      await ctx._engine.areaSchildFaengtAb(ctx.heroOwner, ctx.heroIdx, ctx.card);
    },
  },
};
