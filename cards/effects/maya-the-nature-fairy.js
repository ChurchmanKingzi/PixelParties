// ═══════════════════════════════════════════
//  CARD EFFECT: "Maya, the Nature Fairy"
//  Hero — 350 HP, 40 ATK
//  Starting abilities: Friendship, Summoning Magic
//
//  Whenever a Creature is placed into one of
//  your Heroes' Support Zones, you may choose
//  a target you control and increase its
//  current and max HP by 50.
//
//  Heroes:   ctx.increaseMaxHp (increases both
//            current and max HP by default).
//  Creatures: counters.maxHp and counters.currentHp
//            increased directly (50 each).
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');

const HP_BOOST = 50;

module.exports = {
  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
  activeIn: ['hero'],

  // CPU threat assessment (damage supporter). Maya buffs her team's HP by
  // 50 per Creature summoned — effectively "defensive damage" that makes her
  // team harder to kill. Scales with the same summon-rate proxy as Pes'zet.
  supportYield(ctx) {
    const gs = ctx.engine.gs;
    let total = 0;
    for (const ps of gs.players) {
      for (const heroZones of (ps?.supportZones || [])) {
        for (const z of (heroZones || [])) if ((z || []).length > 0) total++;
      }
    }
    const avg = total / Math.max(1, gs.turn || 1);
    return { damagePerTurn: HP_BOOST * avg };
  },

  hooks: {
    onCardEnterZone: async (ctx) => {
      const engine  = ctx._engine;
      const gs      = engine.gs;
      const pi      = ctx.cardOwner;

      if (ctx.toZone !== 'support') return;

      // Only trigger for creatures entering this player's own support zones
      const entering = ctx.enteringCard;
      // „one of YOUR Heroes' Support Zones": es zählt, wer den Hero der Zone kontrolliert, nicht wer die Creature kontrolliert.
      if (!entering || engine.zonenHerr(entering) !== pi) return;

      const cd = engine.getEffectiveCardData(entering) || engine._getCardDB()[entering.name];
      if (!cd || !hasCardType(cd, 'Creature')) return;

      // Maya must be alive — Held ueber seine Brettseite (Styx 28.9.:
      // uebernommen steht sie beim Gegner, `cardOwner` ist der Uebernehmer).
      const hero = ctx.attachedHero;
      if (!hero?.name || hero.hp <= 0) return;

      // Prompt: choose any friendly target (cancellable — the boost is optional)
      const target = await ctx.promptDamageTarget({
        side: 'my',
        types: ['hero', 'creature'],
        damageType: null,
        dealsDamage: false, // HP buff only — no damage; don't wake damage-mitigation Reactions (Spectral Armor)
        title: 'Maya, the Nature Fairy',
        description: `A Creature was summoned! Choose a friendly target to increase its HP by ${HP_BOOST}.`,
        confirmLabel: `🌿 +${HP_BOOST} HP`,
        confirmClass: 'btn-success',
        cancellable: true,
        greenSelect: true,
      });
      if (!target) return;

      engine._broadcastEvent('play_zone_animation', {
        type: 'heart_burst',
        owner: target.owner,
        heroIdx: target.heroIdx,
        zoneSlot: target.type === 'hero' ? -1 : target.slotIdx,
      });
      await engine._delay(300);

      if (target.type === 'hero') {
        const tgtHero = gs.players[target.owner]?.heroes?.[target.heroIdx];
        // ★ Welle 14 (Al, Q7 aus W13b): „Ja, die prallen auch ab." — der HP-Gewinn auf einen Helden (auch Maya selbst) ist ein Nicht-Schaden-Effekt: Resistance blockt ihn.
        if (tgtHero && tgtHero.hp > 0
            && !(await engine.heroNonDamageEffectBlocked(target.owner, target.heroIdx, 'max_hp', { sourceOwner: pi, source: 'Maya, the Nature Fairy', amount: HP_BOOST }))) {
          ctx.increaseMaxHp(tgtHero, HP_BOOST);
          engine.log('maya_boost_hero', {
            player: gs.players[pi].username, target: tgtHero.name, amount: HP_BOOST,
          });
        }
      } else if (target.cardInstance && await engine.kreaturBetroffen(target.cardInstance, 'stats', { name: 'Maya, the Nature Fairy', owner: pi }, { sourceOwner: pi, detail: 'max_hp' })) {   // W71b: Schutzfenster (Cool Rescuer Monia & Co.)
        ctx.increaseMaxHp(target.cardInstance, HP_BOOST);
        engine.log('maya_boost_creature', {
          player: gs.players[pi].username, target: target.cardInstance.name, amount: HP_BOOST,
        });
      }

      engine.sync();
    },
  },
};
