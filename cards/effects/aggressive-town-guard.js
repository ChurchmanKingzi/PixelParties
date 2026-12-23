// ═══════════════════════════════════════════
//  CARD EFFECT: "Aggressive Town Guard"
//  Creature (Summoning Magic Lv0) — If this is
//  the first creature summoned this turn, it
//  counts as an additional Action. Active once
//  per turn: deal 50 damage to any target.
// ═══════════════════════════════════════════

// Schlaghagel (Client `app-fx-135.jsx`): die Figur der Wache läuft selbst zum Ziel, sechs schnelle Schläge, dann eine Riesenfaust. `SCHLAG_MS` = Einschlag der Riesenfaust (`T.EIN` dort):
// erst dann fällt der Schaden. Ohne Figur zeigt der Client zum selben Zeitpunkt die alte Faust.
const SCHLAG_MS = 1800;
// Auch der Weg der Engine bei einer NEGATION (`spellVisual`, CARD_API v1182):
// wehrt z.B. Divine Gift of the Guardian den Schlag ab, laeuft der Effekt-Rumpf nie — ohne `spellVisual` spielte die Engine dann das
// allgemeine Summoning-Geschoss statt des Schlags (und keinen Schlagklang).
// `quelle`: Platz der Wache auf dem Brett (Brettseite, nicht Kontrolleur).
async function schlagBilder(engine, quelle, ziele) {
  const targets = (ziele || []).filter(Boolean).map(t => ({ owner: t.owner, heroIdx: t.heroIdx, zoneSlot: t.type === 'hero' ? -1 : (t.slotIdx ?? -1) }));
  if (!targets.length) return;
  engine._broadcastEvent('play_guard_rush', { sourceOwner: quelle.owner, sourceHeroIdx: quelle.heroIdx, sourceZoneSlot: quelle.zoneSlot, targets, schlagMs: SCHLAG_MS });
  await engine._delay(SCHLAG_MS + 40);
}

module.exports = {
  spellVisual: async (engine, info) => { await schlagBilder(engine, { owner: info.heroOwner ?? info.owner, heroIdx: info.heroIdx, zoneSlot: info.zoneSlot ?? -1 }, info.targets); },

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

    // Schlaghagel; der Schaden fällt mit der Riesenfaust
    await schlagBilder(engine, { owner: ctx.cardHeroOwner ?? pi, heroIdx, zoneSlot: ctx.card?.zoneSlot ?? -1 }, [target]);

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
