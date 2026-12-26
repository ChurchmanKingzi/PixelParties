// ═══════════════════════════════════════════
//  CARD EFFECT: "Burning Finger"
//  Spell (Destruction Magic Lv1) — Deal
//  100/150/200 destruction damage to any
//  single target (Hero or Creature).
//
//  Damage scaling (Destruction Magic + Performance):
//    Lv 1 → 100
//    Lv 2 → 150
//    Lv 3+ → 200
// ═══════════════════════════════════════════

module.exports = {
  // ★ Als Ruling (Al 26.10., Flame Avalanche: „Wenn du andere Schadenskarten unspielbar machst, müssen das Vial und Rockfall auch sein!"): die Karte richtet NUR Schaden an Zielen an —
  // unter der Schadenssperre (`ps.damageLocked`) unspielbar (Karte bleibt auf der Hand, keine Aktion/Kosten; Sperr-Stutzen `engine._cardBlockedBySearchLock`).
  blockedByDamageLock: true,
  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const pi = ctx.cardOwner;
      const ps = ctx.players[pi];
      const heroIdx = ctx.cardHeroIdx;
      const hero = ctx.attachedHero || ps.heroes?.[heroIdx];   // Als Befund 29.9.: Brettseite des Wirkers
      if (!hero?.name || engine.wirkerBesiegt(hero)) return;

      // Caster-aware Destruction Magic level — honours engine overrides
      // (Demon's Gate "as if Destruction Magic 3").
      const dmLevel = engine.effectiveSchoolLevelForCaster('Destruction Magic', pi, heroIdx);

      const damage = dmLevel >= 3 ? 200 : dmLevel >= 2 ? 150 : 100;

      const target = await ctx.promptDamageTarget({
        side: 'any',
        types: ['hero', 'creature'],
        damageType: 'destruction_spell',
        baseDamage: damage,
        title: 'Burning Finger',
        description: `Deal ${damage} destruction damage to a target.`,
        confirmLabel: `🔥 ${damage} Damage!`,
        confirmClass: 'btn-danger',
        cancellable: true,
      });

      if (!target) return;

      // Der Hero stürmt bis ans Ziel und schneidet es mit dem brennenden Finger auf (Spielgestalter 26.12.2026); trifft er sich selbst, bleibt er stehen.
      const slot = target.type === 'hero' ? -1 : target.slotIdx;
      const heldSeite = ctx.cardHeroOwner ?? pi;
      if (!(target.type === 'hero' && target.owner === heldSeite && target.heroIdx === heroIdx)) {
        await engine.rammeBisKontakt({
          sourceOwner: heldSeite, sourceHeroIdx: heroIdx,
          targetOwner: target.owner, targetHeroIdx: target.heroIdx, targetZoneSlot: target.type === 'hero' ? undefined : target.slotIdx,
          cardName: hero.name, duration: 1100,
        });
      }
      engine._broadcastEvent('burning_finger_slash', {
        owner: target.owner, heroIdx: target.heroIdx, zoneSlot: slot,
      });
      await engine._delay(300);   // der zweite Schnitt sitzt (app-fx-148, `T.TREFFER_MS`)

      // Deal damage
      if (target.type === 'hero') {
        const tgtHero = ctx.players[target.owner]?.heroes?.[target.heroIdx];
        if (tgtHero && tgtHero.hp > 0) {
          await ctx.dealDamage(tgtHero, damage, 'destruction_spell');
        }
      } else if (target.cardInstance) {
        await engine.actionDealCreatureDamage(
          { name: 'Burning Finger', owner: pi, heroIdx, heroOwner: ctx.cardHeroOwner ?? pi },   // Als Befund 29.9.: Brettseite des Wirkers
          target.cardInstance, damage, 'destruction_spell',
          { sourceOwner: pi, canBeNegated: true },
        );
      }

      engine.sync();
    },
  },
};
