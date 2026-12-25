// ═══════════════════════════════════════════
//  CARD EFFECT: "Mr. Jiggles"
//  Creature (Summoning Magic Lv2) — 90 HP
//
//  Once per turn: choose up to 2 targets the
//  opponent controls and deal 100 damage to each.
// ═══════════════════════════════════════════

const CARD_NAME = 'Mr. Jiggles';
const DAMAGE    = 100;

module.exports = {
  creatureEffect: true,
  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status): der Effekt WÄHLT Ziele.

  canActivateCreatureEffect(ctx) { return ctx._engine.gegnerZielWaehlbar(ctx); },

  async onCreatureEffect(ctx) {
    const engine  = ctx._engine;
    const gs      = engine.gs;
    const pi      = ctx.cardOwner;
    const heroIdx = ctx.cardHeroIdx;
    // Physical render side — source-side animations must originate from
    // where the creature actually sits (cardHeroOwner), not from the
    // activator (cardOwner). For a temporarily stolen creature those
    // differ; for any normal creature they're equal.
    const sourceOwner = ctx.cardHeroOwner;

    const targets = await ctx.promptMultiTarget({
      types: ['hero', 'creature'],
      side: 'enemy',
      max: 2,
      min: 1,
      baseDamage: DAMAGE,
      title: CARD_NAME,
      description: `Deal ${DAMAGE} damage to up to 2 targets your opponent controls.`,
      confirmLabel: `🎉 ${DAMAGE} each!`,
      confirmClass: 'btn-danger',
      cancellable: true,
    });
    if (!targets || targets.length === 0) return false;

    // Fire all laser beams simultaneously (no await between broadcasts)
    for (const target of targets) {
      engine._broadcastEvent('play_beam_animation', {
        sourceOwner, sourceHeroIdx: heroIdx, sourceZoneSlot: ctx.card.zoneSlot,
        targetOwner: target.owner, targetHeroIdx: target.heroIdx,
        targetZoneSlot: target.type === 'equip' ? target.slotIdx : -1,
        color: '#ff2222',
        duration: 1200,
      });
    }
    await engine._delay(400); // Beams travel

    // ★★ v1185: Flaechenklammer + Anti-AoE-Fenster — „bis zu 2 Ziele,
    // 100 Schaden auf jedes" ist ein Schlag auf mehrere Ziele.
    await engine.beginAoeStrike(targets.length, {
      creatures: targets.filter(t => t.type !== 'hero').map(t => t.cardInstance).filter(Boolean),
      heroes: targets.filter(t => t.type === 'hero'),   // W78 (Pythia): Helden, die dieser Schlag faellt, sind todgeweiht
      source: { name: CARD_NAME, owner: pi, heroIdx },
      amount: DAMAGE, type: 'creature', sourceOwner: pi,
    });
    try {
    for (const target of targets) {
      if (target.type === 'hero') {
        const tgtHero = gs.players[target.owner]?.heroes?.[target.heroIdx];
        if (tgtHero && tgtHero.hp > 0) await ctx.dealDamage(tgtHero, DAMAGE, 'creature');
      } else if (target.cardInstance) {
        await engine.actionDealCreatureDamage(
          { name: CARD_NAME, owner: pi, heroIdx },
          target.cardInstance, DAMAGE, 'creature',
          { sourceOwner: pi, canBeNegated: true },
        );
      }
    }
    } finally {
      await engine.endMultiHit();
    }

    await engine._delay(600); // Beams finish
    engine.sync();
    return true;
  },
};
