// ═══════════════════════════════════════════
//  CARD EFFECT: "Elixir of Recovery"
//  Potion — Remove any number of status effects
//  from any number of targets you control. Then,
//  draw a card for each effect removed from each
//  Hero (max 5).
//
//  Status scope mirrors Juice / Beer
//  (`getCleansableStatuses` from _hooks.js): all
//  negative statuses except `negated` and `nulled`
//  (those are intentionally non-cleansable per the
//  registry's `cleansable: false` flag).
//
//  Draw count rule: only Hero status removals
//  contribute. Removing two effects from one Hero
//  and one from another is 3 draws; removing
//  three statuses from a Creature is 0 draws.
//  Hard-capped at 5 across the whole resolution.
// ═══════════════════════════════════════════

const { STATUS_EFFECTS, getCleansableStatuses } = require('./_hooks');

const MAX_DRAWS = 5;

function getTargetStatuses(target, engine) {
  if (target.type === 'hero') {
    const hero = engine.gs.players[target.owner]?.heroes?.[target.heroIdx];
    if (!hero?.statuses) return [];
    // v1101: gemeinsamer Bauer — kennt auch Anhaengsel, die „als
    // negativer Statuseffekt zaehlen" (Decisive Defeat, Curse of Aging).
    return engine.cleansableHeroEntries(target.owner, target.heroIdx);
  }
  if (target.type === 'equip') {
    const inst = engine.cardInstances.find(c =>
      c.owner === target.owner && c.zone === 'support' &&
      c.heroIdx === target.heroIdx && c.zoneSlot === target.slotIdx
    );
    if (!inst) return [];
    // Instance-aware: also includes per-instance-cleansable negation
    // (Unwanted Audience) on top of the global cleansable set.
    return engine.getCleansableCreatureStatusKeys(inst)
      .map(k => ({ key: k, label: STATUS_EFFECTS[k].label, icon: STATUS_EFFECTS[k].icon }));
  }
  return [];
}

function getOwnTargetsWithStatuses(gs, pi, engine) {
  const negKeys = getCleansableStatuses();
  const targets = [];
  const ps = gs.players[pi];
  if (!ps) return targets;

  // Kontrolle statt Seite (Styx 28.9.) — „targets you control"
  for (const { physOwner, heroIdx: hi, hero } of engine.heroesControlledBy(pi)) {
    if (!hero?.name || hero.hp <= 0) continue;
    if (!hero.statuses) continue;
    // 18.11.2026: auch ein RUHENDES Status-Anhaengsel (`attach:`-Eintrag der Heil-Liste) macht den Helden zum Ziel
    if (!negKeys.some(k => hero.statuses[k]) && !engine.heroHatRuhendesAnhaengsel(physOwner, hi)) continue;
    targets.push({
      id: `hero-${physOwner}-${hi}`,
      type: 'hero',
      owner: physOwner,
      heroIdx: hi,
      cardName: hero.name,
    });
  }

  for (const inst of engine.cardInstances) {
    if ((inst.controller ?? inst.owner) !== pi) continue;
    if (inst.zone !== 'support') continue;
    if (inst.faceDown) continue;
    if (!inst.counters) continue;
    // Instance-aware: also includes per-instance-cleansable negation
    // (Unwanted Audience) on top of the global cleansable set.
    if (engine.getCleansableCreatureStatusKeys(inst).length === 0) continue;
    targets.push({
      id: `equip-${pi}-${inst.heroIdx}-${inst.zoneSlot}`,
      type: 'equip',
      owner: pi,
      heroIdx: inst.heroIdx,
      slotIdx: inst.zoneSlot,
      cardName: inst.name,
      cardInstance: inst,
    });
  }

  return targets;
}

module.exports = {
  isPotion: true,

  canActivate(gs, pi, engine) {
    return getOwnTargetsWithStatuses(gs, pi, engine).length > 0;
  },

  getValidTargets(gs, pi, engine) {
    return getOwnTargetsWithStatuses(gs, pi, engine);
  },

  targetingConfig(gs, pi) {
    // maxTotal = number of own targets with cleansable statuses (so
    // "any number of targets" up to all eligible ones).
    return {
      title: 'Elixir of Recovery',
      description: 'Choose any of your targets. You will pick which status effects to remove from each.',
      confirmLabel: '💧 Cleanse',
      confirmClass: 'btn-success',
      cancellable: true,
      maxTotal: 6, // generous upper bound; UI just shows the count
      minRequired: 1,
    };
  },

  validateSelection(selectedIds) {
    return selectedIds && selectedIds.length >= 1;
  },

  animationType: 'recovery_drops',

  async resolve(engine, pi, selectedIds, validTargets) {
    if (!selectedIds || selectedIds.length === 0) return;
    const targets = selectedIds.map(id => validTargets.find(t => t.id === id)).filter(Boolean);
    if (targets.length === 0) return;

    let heroStatusesRemoved = 0;

    for (const target of targets) {
      const statuses = getTargetStatuses(target, engine);
      if (statuses.length === 0) continue;

      // Per-target status picker — same UI Juice uses.
      const result = await engine.promptGeneric(pi, {
        type: 'statusSelect',
        targetName: target.cardName,
        statuses,
        title: `Elixir of Recovery — ${target.cardName}`,
        description: `Choose status effects to remove from ${target.cardName}.`,
        confirmLabel: '💧 Cleanse',
        cancellable: false,
      });

      if (!result) continue;
      const selectedStatuses = result.selectedStatuses || [];
      if (selectedStatuses.length === 0) continue;

      if (target.type === 'hero') {
        const hero = engine.gs.players[target.owner]?.heroes?.[target.heroIdx];
        if (hero?.statuses) {
          const entfernt = await engine.cleanseHeroStatuses(hero, target.owner, target.heroIdx, selectedStatuses, 'Elixir of Recovery', { sourceOwner: pi });   // Engine-direkt 1.12.2026: Quellen-Seite
          // „draw a card for each effect removed": nur was WIRKLICH entfernt wurde zählt (Stinky Stables hält Gift fest, unentfernbare Status …).
          // 18.11.2026: ein gewaehltes RUHENDES Status-Anhaengsel (`attach:`-Schluessel) zaehlt als ein entfernter Effekt (wie bei Cure); `entfernt` fuehrt nur echte Status.
          const nAnhaengsel = selectedStatuses.filter(k => String(k).startsWith('attach:')).length;
          heroStatusesRemoved += (Array.isArray(entfernt) ? entfernt.length : selectedStatuses.length - nAnhaengsel) + nAnhaengsel;
        }
        engine._broadcastEvent('play_zone_animation', {
          type: 'recovery_drops', owner: target.owner, heroIdx: target.heroIdx, zoneSlot: -1,
        });
      } else if (target.type === 'equip') {
        const inst = engine.cardInstances.find(c =>
          c.owner === target.owner && c.zone === 'support' &&
          c.heroIdx === target.heroIdx && c.zoneSlot === target.slotIdx
        );
        if (inst) {
          await engine.cleanseCreatureStatusesGefragt(inst, selectedStatuses, 'Elixir of Recovery');
        }
        engine._broadcastEvent('play_zone_animation', {
          type: 'recovery_drops', owner: target.owner, heroIdx: target.heroIdx, zoneSlot: target.slotIdx,
        });
      }

      engine.sync();
      await engine._delay(150);
    }

    const draws = Math.min(MAX_DRAWS, heroStatusesRemoved);
    if (draws > 0) {
      await engine.actionDrawCards(pi, draws);
    }

    engine.log('elixir_of_recovery', {
      player: engine.gs.players[pi]?.username,
      heroStatusesRemoved,
      draws,
    });
    engine.sync();
  },
};
