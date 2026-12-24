// ═══════════════════════════════════════════
//  CARD EFFECT: "Phoenix Tackle"
//  Spell (Destruction Magic Lv1) — Choose a
//  target and deal 100/200/300 damage based on
//  the caster's Destruction Magic level (with
//  Performance). Then the caster takes half that
//  damage as recoil (type 'other'). Caster CAN
//  die to recoil.
//
//  Damage scaling:
//    Lv 0 → 100  (shouldn't happen, needs Lv1)
//    Lv 1 → 100
//    Lv 2 → 200
//    Lv 3+ → 300
// ═══════════════════════════════════════════

const { isSeat } = require('./_opp');   // N-Spieler: gültiger Sitzindex

module.exports = {
  // ★ Als Ruling (Al 26.10., Flame Avalanche: „Wenn du andere Schadenskarten unspielbar machst, müssen das Vial und Rockfall auch sein!"): die Karte richtet NUR Schaden an Zielen an (der Rückstoß ist nur Nachteil) —
  // unter der Schadenssperre (`ps.damageLocked`) unspielbar (Karte bleibt auf der Hand, keine Aktion/Kosten; Sperr-Stutzen `engine._cardBlockedBySearchLock`).
  blockedByDamageLock: true,
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'flame_strike' }, impactMs: 260,
  },

  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
  // Damage scales with Destruction Magic (100/200/300). Lets the CPU's
  // ability-stacking scoring keep Destruction Magic worth stacking when
  // the deck has Phoenix Tackle even after the cast threshold is met.
  cpuMeta: { scalesWithSchool: 'Destruction Magic' },
  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const pi = ctx.cardOwner;
      const oppIdx = engine.opponentOf(pi);
      const ps = ctx.players[pi];
      const heroIdx = ctx.cardHeroIdx;
      const hero = ctx.attachedHero || ps.heroes?.[heroIdx];   // Als Befund 29.9.: Brettseite des Wirkers
      if (!hero?.name || hero.hp <= 0) return;

      // Destruction Magic level on the caster — caster-aware so an
      // override (Demon's Gate "as if Destruction Magic 3") wins over
      // the host hero's actual stack count.
      const dmLevel = engine.effectiveSchoolLevelForCaster('Destruction Magic', pi, heroIdx);

      // Calculate damage: 100/200/300
      const damage = dmLevel >= 3 ? 300 : dmLevel >= 2 ? 200 : 100;
      const recoil = Math.floor(damage / 2);

      // Target picker
      const target = await ctx.promptDamageTarget({
        side: 'any',
        types: ['hero', 'creature'],
        damageType: 'destruction_spell',
        baseDamage: damage,
        title: 'Phoenix Tackle',
        description: `Deal ${damage} damage to a target. You take ${recoil} recoil damage.`,
        confirmLabel: `🔥 ${damage} Tackle!`,
        confirmClass: 'btn-danger',
        cancellable: true,
      });

      if (!target) return;

      // Play phoenix ram animation: hero engulfed in flames, charges to target, returns
      const tgtOwner = target.owner;
      const tgtHeroIdx = target.heroIdx;
      const tgtZoneSlot = target.type === 'hero' ? undefined : target.slotIdx;

      // Engulf caster in flames
      engine._broadcastEvent('play_zone_animation', { type: 'flame_strike', owner: ctx.cardHeroOwner, heroIdx, zoneSlot: -1 });
      await engine._delay(200);

      // Rammen bis zum Aufprall (Spielgestalter 24.12.2026: „Der volle Schaden, inklusive Recoil, soll beim Aufprall auf dem Gegner passieren!"):
      // Ziel und Wirker nehmen ihren Schaden im Kontakt-Moment, während die Figur noch am Ziel steht (`halt`); erst danach fliegt sie zurück.
      await engine.rammeBisKontakt({
        sourceOwner: ctx.cardHeroOwner, sourceHeroIdx: heroIdx,
        targetOwner: tgtOwner, targetHeroIdx: tgtHeroIdx,
        targetZoneSlot: tgtZoneSlot,
        cardName: hero.name, duration: 1200, halt: 240,
      });

      // Fire impact on target at moment of contact
      if (target.type === 'hero') {
        engine._broadcastEvent('play_zone_animation', { type: 'flame_engulf', owner: tgtOwner, heroIdx: tgtHeroIdx, zoneSlot: -1 });
      } else {
        engine._broadcastEvent('play_zone_animation', { type: 'flame_engulf', owner: tgtOwner, heroIdx: tgtHeroIdx, zoneSlot: target.slotIdx });
      }

      // „If all Heroes both players control are defeated after this Spell resolves, you lose the game."
      // Spielende-Pruefung bis NACH dem Rueckstoss anhalten (Bauform Last Resort / Bunny Bombs) und den
      // Verlierer eines Gleichstands benennen: der Wirker (S03-21 / B-08).
      const gs = engine.gs;
      gs._deferGameOverCheck = (gs._deferGameOverCheck || 0) + 1;
      const vorherigerVerlierer = gs._drawLoserIdx;
      gs._drawLoserIdx = pi;
      try {
        // Deal damage to target
        if (target.type === 'hero') {
          const tgtHero = ctx.players[tgtOwner].heroes?.[tgtHeroIdx];
          if (tgtHero && tgtHero.hp > 0) {
            await ctx.dealDamage(tgtHero, damage, 'destruction_spell');
          }
        } else if (target.type === 'equip') {
          const inst = target.cardInstance || engine.cardInstances.find(c =>
            c.owner === tgtOwner && c.zone === 'support' &&
            c.heroIdx === tgtHeroIdx && c.zoneSlot === target.slotIdx
          );
          if (inst) {
            await engine.actionDealCreatureDamage(
              { name: 'Phoenix Tackle', owner: pi, heroIdx, heroOwner: ctx.cardHeroOwner ?? pi },   // Als Befund 29.9.: Brettseite des Wirkers
              inst, damage, 'destruction_spell',
              { sourceOwner: pi, canBeNegated: true }
            );
          }
        }

        engine.sync();

        // Recoil damage to caster — im selben Moment, in derselben Flamme (die Figur klebt am Ziel; ihr eigener Platz ist gerade leer)
        if (hero.hp > 0) {
          // `festesZiel`: Rueckstoss trifft immer den Wirker — kein Schutz der Bauart
          // „solange es andere Ziele gibt" (Submerged, Dive Down, …) greift.
          await ctx.dealDamage(hero, recoil, 'other', { festesZiel: true });
          engine.sync();
        }
      } finally {
        gs._deferGameOverCheck = Math.max(0, (gs._deferGameOverCheck || 1) - 1);
      }

      // Jetzt EINMAL auswerten, Hinweis noch gesetzt
      try {
        await engine.checkAllHeroesDead();
      } finally {
        if (isSeat(gs, vorherigerVerlierer)) gs._drawLoserIdx = vorherigerVerlierer;
        else delete gs._drawLoserIdx;
      }
    },
  },
};
