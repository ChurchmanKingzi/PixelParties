// ═══════════════════════════════════════════
//  CARD EFFECT: "Healing Potion"
//  Potion (Normal) — Choose any target (either
//  player's) and heal it for HEAL_AMOUNT HP.
//
//  ★ Entscheidung 178, Spielgestalter 26.12.2026 (ersetzt
//  17.11.2026): ein Ziel mit vollen HP ist kein legales Ziel,
//  außer die Heilung wird dort zu Schaden (Overheal Shock,
//  Inverted Centaur, Anti Grav Trap); ohne legales Ziel ist der
//  Trank grau. Gemeinsame Regel: `engine.heilZielLegal`. Wo die
//  Heilung Schaden macht, sagt es der Hinweis am Ziel
//  (`hinweis`: „healing will deal 250 damage"). Die CPU sieht
//  weiter nur Ziele mit HP-Defizit (`cpuSicht`).
//
//  Animation: red/green hearts and pluses rising
//  from the healed target.
//
//  ★ v1065 (Als Balanceaenderung 14.9.): 200 → 250.
//  Der Wert stand an VIER Stellen als Literal —
//  Beschreibung, Helden-Heilung, Kreaturen-Heilung
//  und Log. Jetzt EINE Konstante, damit die
//  naechste Anpassung nicht drei Stellen vergisst
//  und der angezeigte Text vom echten Wert
//  abweicht.
// ═══════════════════════════════════════════


const { loadCardEffect } = require('./_loader');
const HEAL_AMOUNT = 250;

/**
 * CPU-Sicht: CPU und ihre Rollouts wählen nur Ziele mit HP-Defizit (nie eigene volle, deren Heilung zu Schaden würde).
 */
function cpuSicht(engine, pi) {
  return !!engine && !!(engine._inMctsSim || engine._fastMode || (typeof engine.isCpuPlayer === 'function' && engine.isCpuPlayer(pi)));
}

/** HP einer Creature; teilt sie sich den Pool mit ihrem Hero (Puppets, Bonded Companion), gelten dessen HP. */
function hpVon(engine, inst, cd) {
  if (loadCardEffect(inst.counters?._effectOverride || inst.name)?.sharesHpWithHero && !engine.isCardPassiveDormant(inst)) {
    const hero = engine.gs.players[engine.physicalSide(inst)]?.heroes?.[inst.heroIdx];
    if (hero?.name) return { cur: hero.hp, max: hero.maxHp || hero.hp };
  }
  const max = inst.counters?.maxHp ?? cd.hp ?? 0;
  return { cur: inst.counters?.currentHp ?? max, max };
}

module.exports = {
  isPotion: true,
  isTargetingArtifact: true,

  canActivate(gs, pi, engine) {
    // Mensch: spielbar, sobald es ein legales Ziel gibt
    if (!cpuSicht(engine, pi)) return module.exports.getValidTargets(gs, pi, engine).length > 0;
    // CPU: Need at least one target with HP < maxHP on either side
    for (let p = 0; p < gs.players.length; p++) {
      const ps = gs.players[p];
      for (let hi = 0; hi < (ps.heroes || []).length; hi++) {
        const hero = ps.heroes[hi];
        if (hero?.name && hero.hp > 0 && hero.hp < hero.maxHp) return true;
      }
    }
    // Check creatures too
    if (engine) {
      const cardDB = engine._getCardDB();
      for (const inst of engine.cardInstances) {
        if (inst.zone !== 'support' || inst.faceDown) continue;
        const cd = engine.getEffectiveCardData(inst) || cardDB[inst.name];
        if (!cd || !engine.isChoosableAsCreature(inst, cd)) continue;
        const { cur: curHp, max: maxHp } = hpVon(engine, inst, cd);
        if (curHp > 0 && curHp < maxHp) return true;
      }
    }
    return false;
  },

  getValidTargets(gs, pi, engine) {
    const targets = [];
    const cardDB = engine ? engine._getCardDB() : {};

    // CPU: nur Ziele mit HP-Defizit (s. `cpuSicht`); sonst entscheidet `engine.heilZielLegal`
    const nurDefizit = cpuSicht(engine, pi);
    // Heroes from BOTH sides (CPU: with HP < maxHP)
    for (let p = 0; p < gs.players.length; p++) {
      const ps = gs.players[p];
      for (let hi = 0; hi < (ps.heroes || []).length; hi++) {
        const hero = ps.heroes[hi];
        if (!hero?.name || hero.hp <= 0) continue;
        if (nurDefizit && hero.hp >= hero.maxHp) continue;
        const t = {
          id: `hero-${p}-${hi}`, type: 'hero', owner: p, heroIdx: hi, cardName: hero.name,
        };
        if (!engine?.heilZielLegal || engine.heilZielLegal(t, null, HEAL_AMOUNT)) targets.push(t);
      }
    }

    // Creatures from BOTH sides (CPU: with HP < maxHP) — auch die Kreaturen gefallener Helden (bleiben auf dem Brett)
    if (engine) {
      for (const inst of engine.cardInstances) {
        if (inst.zone !== 'support' || inst.faceDown) continue;
        const cd = engine.getEffectiveCardData(inst) || cardDB[inst.name];
        if (!cd || !engine.isChoosableAsCreature(inst, cd)) continue;
        const { cur: curHp, max: maxHp } = hpVon(engine, inst, cd);
        if (curHp <= 0 || (nurDefizit && curHp >= maxHp)) continue;
        const t = {
          id: `equip-${inst.owner}-${inst.heroIdx}-${inst.zoneSlot}`,
          type: 'equip', owner: inst.owner, heroIdx: inst.heroIdx,
          slotIdx: inst.zoneSlot, cardName: inst.name, cardInstance: inst,
        };
        if (engine.heilZielLegal(t, null, HEAL_AMOUNT)) targets.push(t);
      }
    }

    return targets;
  },

  targetingConfig() {
    return {
      description: `Choose a target to heal for ${HEAL_AMOUNT} HP.`,
      confirmLabel: '💚 Heal!',
      confirmClass: 'btn-success',
      cancellable: true,
      greenSelect: true,
      exclusiveTypes: true,
      maxPerType: { hero: 1, equip: 1 },
    };
  },

  validateSelection: (selectedIds) => selectedIds && selectedIds.length === 1,

  animationType: 'healing_hearts',

  resolve: async (engine, pi, selectedIds, validTargets) => {
    if (!selectedIds || selectedIds.length === 0) return false;

    const target = validTargets.find(t => t.id === selectedIds[0]);
    if (!target) return false;

    const gs = engine.gs;

    if (target.type === 'hero') {
      const hero = gs.players[target.owner]?.heroes?.[target.heroIdx];
      if (!hero?.name || hero.hp <= 0) return false;

      // Play healing animation
      engine._broadcastEvent('play_zone_animation', {
        type: 'healing_hearts', owner: target.owner, heroIdx: target.heroIdx, zoneSlot: -1,
      });
      await engine._delay(400);

      await engine.actionHealHero(
        { name: 'Healing Potion', owner: pi },
        hero, HEAL_AMOUNT
      );
    } else if (target.type === 'equip' && target.cardInstance) {
      engine._broadcastEvent('play_zone_animation', {
        type: 'healing_hearts', owner: target.owner, heroIdx: target.heroIdx, zoneSlot: target.slotIdx,
      });
      await engine._delay(400);

      await engine.actionHealCreature(
        { name: 'Healing Potion', owner: pi },
        target.cardInstance, HEAL_AMOUNT
      );
    }

    engine.log('healing_potion', {
      player: gs.players[pi].username,
      target: target.cardName,
      amount: HEAL_AMOUNT,
    });

    engine.sync();
    return true;
  },
};
