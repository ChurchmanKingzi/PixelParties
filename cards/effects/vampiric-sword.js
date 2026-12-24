// ═══════════════════════════════════════════
//  CARD EFFECT: "Vampiric Sword"
//  Artifact (Equipment, Cost 50)
//
//  ① Equipped Hero gains +10 ATK.
//  ② Whenever the equipped Hero deals damage to
//    a target with an Attack, heal the Hero for
//    half the amount dealt (rounded up). „Amount" = die wirklich verlorenen HP
//    (`realDealt`, Spielgestalter 24.12.2026): 110 Schaden auf 30 HP heilen 15;
//    verhinderter oder gesenkter Schaden zählt so ebenfalls nicht.
//  ③ Maximum 1 Vampiric Sword per Hero
//    (canEquipToHero blocks a second copy).
// ═══════════════════════════════════════════

const ATK_BONUS = 10;
const { offeneSupportNamen } = require('./_hooks');

const CARD_NAME = 'Vampiric Sword';

module.exports = {
  // Ausdrückliche Seitenbindung des Kartentexts („… a Hero you control“): CARD_API `equipOwnSideOnly`. `canEquipToHero` allein bindet nicht mehr an die eigene Seite.
  equipOwnSideOnly: true,
  activeIn: ['support'],

  /**
   * Block placement if this hero already has a Vampiric Sword equipped.
   * Called by the play_artifact handler before placement.
   */
  canEquipToHero(gs, playerIdx, heroIdx, engine) {
    return !offeneSupportNamen(gs, playerIdx, heroIdx, engine).includes(CARD_NAME);
  },

  hooks: {
    onPlay: (ctx) => {
      ctx.grantAtk(ATK_BONUS);
    },

    onGameStart: (ctx) => {
      if ((ctx.card.counters.atkGranted || 0) > 0) return;
      ctx.grantAtk(ATK_BONUS);
    },

    onCardLeaveZone: (ctx) => {
      if (ctx.fromZone !== 'support') return;
      if ((ctx.fromOwner !== ctx.cardOwner && ctx.fromOwner !== ctx.cardHeroOwner) || ctx.fromHeroIdx !== ctx.card.heroIdx || ctx.fromZoneSlot !== ctx.card.zoneSlot) return;   // Styx 28.9.: Brettseite
      ctx.revokeAtk();
    },

    /**
     * After the equipped Hero deals attack damage, heal the Hero for half.
     * ctx.type = damage type tag ('attack', 'destruction_spell', …) — lowercase.
     */
    afterDamage: async (ctx) => {
      if (ctx.type !== 'attack') return;
      if (ctx.sourceHeroIdx !== ctx.cardHeroIdx) return;
      // Styx 28.9.: „dieser Held" = Brettseite + Index (geliehener Held).
      if (!ctx._engine.quelleIstHeld(ctx.source, ctx.cardHeroOwner ?? ctx.cardOwner, ctx.cardHeroIdx)) return;
      const verloren = ctx.realDealt ?? ctx.amount ?? 0;
      if (verloren <= 0) return;

      const hero = ctx.attachedHero;
      if (!hero?.name || hero.hp <= 0) return;

      const healAmount = Math.ceil(verloren / 2);
      await ctx.healHero(hero, healAmount);

      ctx._engine.log('vampiric_heal', {
        hero: hero.name, healed: healAmount, from: verloren,
      });
    },

    /** Kreaturenseite (F03-14): Schaden an einer Kreatur läuft über den Stapelpfad, nicht über `afterDamage`. */
    afterCreatureDamageBatch: async (ctx) => {
      const hero = ctx.attachedHero;
      if (!hero?.name || hero.hp <= 0) return;
      for (const e of (ctx.entries || [])) {
        if (e.cancelled || e.isStatusDamage || e.type !== 'attack') continue;
        if (e.source?.heroIdx !== ctx.cardHeroIdx) continue;
        if (!ctx._engine.quelleIstHeld(e.source, ctx.cardHeroOwner ?? ctx.cardOwner, ctx.cardHeroIdx)) continue;
        const verloren = e.realDealt ?? e.amount ?? 0;
        if (verloren <= 0) continue;
        if (hero.hp <= 0) return;
        const healAmount = Math.ceil(verloren / 2);
        await ctx.healHero(hero, healAmount);
        ctx._engine.log('vampiric_heal', {
          hero: hero.name, healed: healAmount, from: verloren,
        });
      }
    },
  },
};
