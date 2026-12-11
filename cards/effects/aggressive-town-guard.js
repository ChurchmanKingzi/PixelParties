// ═══════════════════════════════════════════
//  CARD EFFECT: "Aggressive Town Guard"
//  Creature (Summoning Magic Lv0) — If this is
//  the first creature summoned this turn, it
//  counts as an additional Action. Active once
//  per turn: deal 50 damage to any target.
// ═══════════════════════════════════════════

// Schlag-Bilder (Faust + Klang am Client, `punch_impact`). Auch der Weg der Engine bei einer NEGATION (`spellVisual`, CARD_API v1182):
// wehrt z.B. Divine Gift of the Guardian den Schlag ab, laeuft der Effekt-Rumpf nie — ohne `spellVisual` spielte die Engine dann das
// allgemeine Summoning-Geschoss statt des Schlags (und keinen Schlagklang).
async function schlagBilder(engine, ziele) {
  for (const t of ziele || []) {
    if (!t) continue;
    engine._broadcastEvent('punch_impact', {
      owner: t.owner, heroIdx: t.heroIdx, zoneSlot: t.type === 'hero' ? -1 : (t.slotIdx ?? -1),
    });
  }
  await engine._delay(400);
}

module.exports = {
  spellVisual: async (engine, info) => { await schlagBilder(engine, info.targets); },

  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
  // Inherent additional action ONLY if no creatures have been summoned this turn
  inherentAction: (gs, pi, heroIdx, engine) => {
    const ps = gs.players[pi];
    return ps && (ps._creaturesSummonedThisTurn || 0) === 0;
  },

  // Active creature effect
  creatureEffect: true,

  canActivateCreatureEffect(ctx) {
    return true; // Always activatable (HOPT handled generically)
  },

  async onCreatureEffect(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    // Kontrolle statt Seite (Styx 28.9.): gestohlen/seitenfremd beschworen
    // handelt die Kreatur fuer ihren Kontrolleur, nicht fuer die Brettseite.
    const pi = ctx.cardOwner;
    const heroIdx = ctx.cardHeroIdx;

    const target = await ctx.promptDamageTarget({
      side: 'any',
      types: ['hero', 'creature'],
      damageType: 'creature',
      baseDamage: 50,
      title: 'Aggressive Town Guard',
      description: 'Deal 50 damage to a target.',
      confirmLabel: '👊 50 Damage!',
      confirmClass: 'btn-danger',
      cancellable: true,
    });

    if (!target) return false;

    // Punch impact animation
    await schlagBilder(engine, [target]);

    // Deal damage
    if (target.type === 'hero') {
      const tgtHero = gs.players[target.owner]?.heroes?.[target.heroIdx];
      if (tgtHero && tgtHero.hp > 0) {
        await ctx.dealDamage(tgtHero, 50, 'creature');
      }
    } else if (target.cardInstance) {
      await engine.actionDealCreatureDamage(
        { name: 'Aggressive Town Guard', owner: pi, heroIdx },
        target.cardInstance, 50, 'creature',
        { sourceOwner: pi, canBeNegated: true },
      );
    }

    engine.sync();
  },
};
