// ═══════════════════════════════════════════
//  CARD EFFECT: "Toxic Trap"
//  Spell (Surprise) — Decay Magic Lv1
//
//  Activate when the host Hero is hit by an
//  Attack, Spell, or Creature effect.
//  Inflict 1 stack of Poison to the attacker.
//  The triggering effect is NOT negated.
//
//  Same trigger condition as Booby Trap,
//  different payoff (Poison instead of damage).
// ═══════════════════════════════════════════

const { isAttackSpellOrCreatureSource, istUngelegteCreatureSurprise, resolveAttacker } = require('./_hooks');

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'poison_vial' }, impactMs: 260,
  },

  isSurprise: true,

  /**
   * Trigger condition: identical to Booby Trap.
   * Fires when the host hero is targeted by any Attack, Spell, or Creature effect.
   */
  surpriseTrigger: (gs, ownerIdx, heroIdx, sourceInfo, engine) => {
    if (sourceInfo.owner < 0 || sourceInfo.heroIdx < 0) return false;
    // v666 (Sweep): „by an Attack, Spell or Creature effect“ — Helden-/
    // Artefakt-/Trank-Effekte als Quelle loesen NICHT aus.
    if (!isAttackSpellOrCreatureSource(engine, sourceInfo)) return false;
    if (istUngelegteCreatureSurprise(engine, sourceInfo)) return false;   // W46a: Creature-Surprise noch nicht auf dem Brett: kein Angreifer da (nicht ersatzweise ihr Träger-Held)

    // Befund 14.12.2026: „Poison the attacker" braucht den Angreifer auf dem Brett — lebende Creature (nicht im Abgang, nicht
    // abgelegt; nie ersatzweise ihr Träger-Held) oder lebender Held. Gemeinsamer Helfer `resolveAttacker`.
    return !!resolveAttacker(engine, sourceInfo);
  },

  /**
   * On activation: mushroom animation on defender, poison pollen on attacker,
   * then apply 1 stack of Poison to the attacker.
   */
  onSurpriseActivate: async (ctx, sourceInfo) => {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;

    // ── Telekinesis mode: pick any target to poison ──
    if (sourceInfo.telekinesis) {
      const target = await ctx.promptDamageTarget({
        side: 'any',
        types: ['hero', 'creature'],
        title: 'Toxic Trap',
        // Sagt dem CPU-Ziel-Gate, WELCHEN Status diese Abfrage anwendet
        // (Als Auftrag 9.8.). Ohne die Angabe lief das Gate nicht, und
        // die CPU verbrannte Status an Zielen, die Johanna schuetzt.
        appliesStatus: 'poisoned',
        description: 'Choose a target to Poison (1 stack).',
        confirmLabel: '☠️ Poison!',
        confirmClass: 'btn-danger',
        cancellable: false,   // pflichtwahl: die Surprise ist schon aufgedeckt
        noSpellCancel: true,
      });
      if (!target) return null;

      // Poison animation on target
      const tSlot = target.type === 'hero' ? -1 : target.slotIdx;
      engine._broadcastEvent('play_zone_animation', {
        type: 'poison_vial', owner: target.owner,
        heroIdx: target.heroIdx, zoneSlot: tSlot,
      });
      await engine._delay(500);

      if (target.type === 'hero') {
        await engine.addHeroStatus(target.owner, target.heroIdx, 'poisoned', {
          addStacks: 1, appliedBy: pi,
        });
      } else if (target.cardInstance) {
        await engine.applyCreatureStatus(target.cardInstance, 'poisoned', {
          stacks: 1, addStacks: true,
          sourceOwner: pi,
          source: 'Toxic Trap',
        });
      }
      engine.log('poison_applied', { target: target.cardName, stacks: 1, by: 'Toxic Trap' });
      engine.sync();
      return null;
    }

    // ── Normal mode: poison the attacker ──
    // Angreifer zentral auflösen (`resolveAttacker`); ist er fort, gibt es nichts zu vergiften.
    const angreifer = resolveAttacker(engine, sourceInfo);
    if (!angreifer) return null;
    const srcInst = angreifer.kreatur || null;
    const defenderHeroIdx = ctx.cardHeroIdx;

    // Mushroom animation on the defender (the hero being protected)
    engine._broadcastEvent('play_zone_animation', {
      type: 'mushroom_spore', owner: ctx.cardHeroOwner ?? pi,
      heroIdx: defenderHeroIdx, zoneSlot: -1,
    });
    await engine._delay(400);

    if (srcInst) {
      // ── Creature source: poison the creature ──
      const creatureHp = srcInst.counters?.currentHp ?? engine._getCardDB()[srcInst.name]?.hp ?? 1;
      if (creatureHp <= 0) return null;

      // Poison pollen animation on the creature
      engine._broadcastEvent('play_zone_animation', {
        type: 'poison_vial', owner: srcInst.owner,
        heroIdx: srcInst.heroIdx, zoneSlot: srcInst.zoneSlot,
      });
      await engine._delay(500);

      const applied = await engine.applyCreatureStatus(srcInst, 'poisoned', {
        stacks: 1, addStacks: true,
        sourceOwner: pi,
        source: 'Toxic Trap',
      });
      if (applied) {
        engine.log('poison_applied', {
          target: srcInst.name, stacks: srcInst.counters.poisonStacks,
          by: 'Toxic Trap',
        });
      }
    } else {
      // ── Hero source (spell/attack): poison the attacker hero ──
      const attackerOwner = sourceInfo.owner;
      const attackerHeroIdx = sourceInfo.heroIdx;
      const attacker = gs.players[attackerOwner]?.heroes?.[attackerHeroIdx];
      if (!attacker || attacker.hp <= 0) return null;

      // Poison pollen animation on the attacker
      engine._broadcastEvent('play_zone_animation', {
        type: 'poison_vial', owner: attackerOwner,
        heroIdx: attackerHeroIdx, zoneSlot: -1,
      });
      await engine._delay(500);

      await engine.addHeroStatus(attackerOwner, attackerHeroIdx, 'poisoned', {
        addStacks: 1, appliedBy: pi,
        festesZiel: true,   // Vergeltung trifft immer den Angreifer (Als Ruling 9.10.)
      });

      engine.log('poison_applied', {
        target: attacker.name, stacks: 1, by: 'Toxic Trap',
      });
    }

    engine.sync();

    // Effect is NOT negated — the attack/spell still resolves
    return null;
  },
};
