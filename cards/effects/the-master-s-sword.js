// ═══════════════════════════════════════════
//  CARD EFFECT: "The Master's Sword"
//  Artifact (Equipment, Cost 8) — BANNED
//
//  ① Equipped Hero gains +10 ATK.
//  ② While the Hero's HP equals its maximum HP,
//    any Attack that hits exactly 1 target deals
//    additional damage equal to the Hero's ATK
//    stat (added to the same damage instance via
//    beforeDamage, not a separate hit).
//
//  Single-target detection: gs._spellDamageLog
//  has exactly 1 entry by the time beforeDamage
//  fires, because targets are pushed to the log
//  when selected (before damage is dealt).
// ═══════════════════════════════════════════

const { verlaesstSelbst } = require('./_hooks');

const ATK_BONUS = 10;

module.exports = {
  // Ausdrückliche Seitenbindung des Kartentexts („… a Hero you control“): CARD_API `equipOwnSideOnly`. `canEquipToHero` allein bindet nicht mehr an die eigene Seite.
  equipOwnSideOnly: true,
  activeIn: ['support'],

  /** Schadensvorschau der Zielwahl: bei vollen HP zusätzlich der Angriffswert. */
  estimateDamageBonus(engine, seite, heroIdx, baseDamage, damageType, opts) {
    const hero = engine.gs.players[seite]?.heroes?.[heroIdx];
    if (damageType !== 'attack' || !opts?.isSingleTarget || !hero?.name || hero.hp < (hero.maxHp || hero.hp)) return baseDamage;
    return baseDamage + (hero.atk || 0);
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
      if (!verlaesstSelbst(ctx)) return;
      ctx.revokeAtk();
    },

    /**
     * When the equipped Hero deals attack damage, check:
     *   - damage type is 'attack'
     *   - source is this hero
     *   - hero is at full HP
     *   - exactly 1 target was selected for this attack
     * If all pass, add hero.atk to this damage instance.
     *
     * ctx.type        = damage type tag (lowercase: 'attack', 'destruction_spell', …)
     * spellCardData.cardType = card category from cards.json ('Attack', 'Spell', …) —
     *   only available in afterSpellResolved, not here.
     */
    beforeDamage: (ctx) => {
      if (ctx.type !== 'attack') return;
      if (ctx.sourceHeroIdx !== ctx.cardHeroIdx) return;
      // Styx 28.9.: „dieser Held" = Brettseite + Index (geliehener Held).
      if (!ctx._engine.quelleIstHeld(ctx.source, ctx.cardHeroOwner ?? ctx.cardOwner, ctx.cardHeroIdx)) return;

      const hero = ctx.attachedHero;
      if (!hero?.name || hero.hp <= 0) return;

      // Bonus requires full HP
      if (hero.hp < (hero.maxHp || hero.hp)) return;

      // Bonus requires exactly 1 selected target
      // _spellDamageLog is populated when targets are selected, before damage fires
      if (!ctx._engine.istEinzeltreffer({ nachWahl: true })) return;

      ctx.modifyAmount(hero.atk || 0);
    },

    // Attacks mit True Damage (Surefire Shot, Clash of Champions): „cannot be reduced or negated" verbietet nur Senken, Erhöhungen gelten (`angriffsBoni`, wie bei Darge).
    beforeTrueDamage: (ctx) => {
      if (ctx.angriffsBoni) module.exports.hooks.beforeDamage(ctx);
    },

    // Kreaturenseite (F03-14): ein Angriff auf eine Kreatur läuft über den Stapelpfad, nicht über `beforeDamage`.
    beforeCreatureDamageBatch: (ctx) => {
      const hero = ctx.attachedHero;
      if (!hero?.name || hero.hp <= 0) return;
      if (hero.hp < (hero.maxHp || hero.hp)) return;
      if (!ctx._engine.istEinzeltreffer({ nachWahl: true })) return;
      for (const e of (ctx.entries || [])) {
        if (e.cancelled || e.isStatusDamage || e.type !== 'attack') continue;
        if (e.source?.heroIdx !== ctx.cardHeroIdx) continue;
        if (!ctx._engine.quelleIstHeld(e.source, ctx.cardHeroOwner ?? ctx.cardOwner, ctx.cardHeroIdx)) continue;
        e.modifyAmount(hero.atk || 0);
      }
    },
  },
};
