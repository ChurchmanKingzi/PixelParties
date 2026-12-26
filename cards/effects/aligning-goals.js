// ═══════════════════════════════════════════
//  CARD EFFECT: "Aligning Goals"
//  Spell (Decay Magic + Magic Arts, Lv 1) —
//  Normal. Inherent additional Action.
//
//  Choose a Creature your opponent controls,
//  spend 5 Gold, and use its active effect for
//  the rest of the turn as if you controlled it.
//  Control does NOT change (Spielgestalter
//  23.12.2026): the Creature can't be sacrificed
//  by the borrower and never counts as theirs.
//  Same mark as Lovely Teddy (`_spy-shared.js`).
//
//  Cost is paid even when the loan fizzles on
//  an Omni-Immune (Cardinal Beast / Golden Wings)
//  target — same contract every other gold-paying
//  Spell honours.
// ═══════════════════════════════════════════

const { loadCardEffect } = require('./_loader');
const { leiheEffekte } = require('./_spy-shared');

const CARD_NAME = 'Aligning Goals';
const GOLD_COST = 5;

/**
 * Eligible targets — every face-up opp Creature with an active effect.
 *
 *   • `engine.getCreatureTargets` uses `hasCardType` under the hood, so
 *     Artifact-Creature hybrids (Powder Keg etc.) qualify.
 *   • `script.creatureEffect === true` is the engine's flag for "this
 *     Creature has an activatable effect" (matches the activatable-
 *     creatures scan at `_engine.js:17447`). Passive-only Creatures
 *     (Splashy Slime, Powder Keg, Sparkfly Worker, …) fail this check
 *     and drop out — the card text only lends the active effect,
 *     so a target with no active effect would just burn 5 Gold for no
 *     gameplay benefit.
 *   • `inst.counters._effectOverride` (Living Illusion, Megu's spell-
 *     transform, …) can redirect a Creature's active effect to a
 *     different script; honour the override so a transformed Creature
 *     remains targetable through its current effect's script.
 *   • Already-stolen Creatures filtered out so chained Aligning Goals
 *     can't try to re-steal the same Creature.
 */
function _getEligibleTargets(engine, pi) {
  const oppIdx = engine.opponentOf(pi);
  return engine.applyForcedTargetingFilter(engine.getCreatureTargets(oppIdx).filter(t => {
    const inst = t.cardInstance;
    if (inst && inst.stolenBy != null) return false;
    const effectName = inst?.counters?._effectOverride || t.cardName;
    const script = loadCardEffect(effectName);
    return !!script?.creatureEffect;
  }), pi, CARD_NAME);   // Doomed Town Guard: „can't choose other Creatures"
}

module.exports = {
  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
  inherentAction: true,

  /**
   * Play-time gate: the playing player must have at least 5 Gold AND
   * at least one un-stolen opp Creature available. The Gold check here
   * is what makes the card unplayable at <5 Gold per the card text;
   * `requiresTarget` + an empty target list would already hide it when
   * opp has no Creatures.
   */
  spellPlayCondition(gs, pi, engine) {
    const ps = gs.players[pi];
    if (!ps) return false;
    if (!engine.canAffordGold(pi, GOLD_COST)) return false;   // samt Kredit (Kent) und Goldsperre
    return _getEligibleTargets(engine, pi).some(t => engine.wirktAufKreatur(t.cardInstance, pi, CARD_NAME));   // nur ein Cardinal Beast: nichts zu nutzen
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const ps = gs.players[pi];
      if (!ps) { gs._spellCancelled = true; return; }

      // Re-validate gold + targets — state may have shifted between
      // the play gate and resolution (chained discard cost, reactive
      // gold loss, target died inside a chain, etc.).
      if (!engine.canAffordGold(pi, GOLD_COST)) {
        gs._spellCancelled = true;
        return;
      }
      const targets = _getEligibleTargets(engine, pi);
      if (targets.length === 0) {
        gs._spellCancelled = true;
        return;
      }

      const selectedIds = await engine.promptEffectTarget(pi, targets, {
        title: CARD_NAME,
        description: `Choose a Creature your opponent controls. For ${GOLD_COST} Gold, you may use its active effect as if you controlled it for the rest of the turn.`,
        confirmLabel: '⚖️ Align!',
        confirmClass: 'btn-info',
        cancellable: true,
        exclusiveTypes: true,
        maxPerType: { equip: 1 },
        maxTotal: 1,
        trefferWahl: true, zweitListe: () => (engine.canAffordGold(pi, GOLD_COST) ? _getEligibleTargets(engine, pi) : []),
      });
      if (!selectedIds || selectedIds.length === 0) {
        gs._spellCancelled = true;
        return;
      }

      const target = targets.find(t => t.id === selectedIds[0]);
      const inst = target?.cardInstance
        || engine.cardInstances.find(c =>
          c.owner === target?.owner && c.zone === 'support'
          && c.heroIdx === target?.heroIdx && c.zoneSlot === target?.slotIdx);
      if (!inst || inst.zone !== 'support') {
        gs._spellCancelled = true;
        return;
      }

      // Pay the 5-Gold cost up front. Done BEFORE the steal so a
      // post-steal failure path (rare) leaves the gold spent — that
      // matches the card text "Spend 5 Gold" reading as paid on cast,
      // not on success.
      await engine._payCardCost(pi, GOLD_COST);
      engine.log('gold_spent', {
        player: ps.username, amount: GOLD_COST, reason: CARD_NAME,
      });
      engine._broadcastEvent('gold_change', { owner: pi, amount: -GOLD_COST });

      // Nur der aktive Effekt wird geliehen, die Kontrolle wechselt nicht (Spielgestalter 23.12.2026): die Creature lässt sich nicht opfern und zählt
      // nicht als eigene. Derselbe Weg wie Lovely Teddy (`leiheEffekte`).
      const stolen = await leiheEffekte(engine, inst, pi, CARD_NAME);
      if (!stolen) {
        // Omni-immune fizzle (Cardinal Beast, Golden Wings wearer).
        // Gold already spent, card resolves to discard normally.
        engine.log('aligning_goals_fizzle', {
          player: ps.username, target: inst.name, reason: 'immune',
        });
        engine.sync();
        return;
      }

      // Dark control animation anchored on the stolen Creature's
      // slot — same visual Controlled Attack uses, just slot-targeted
      // (the client `dark_control` handler accepts an optional
      // `zoneSlot` and queries the Support Zone instead of the Hero
      // zone when set).
      engine._broadcastEvent('dark_control', {
        owner: target.owner, heroIdx: target.heroIdx,
        zoneSlot: inst.zoneSlot,
      });
      await engine._delay(900);

      engine.log('aligning_goals', {
        player: ps.username, target: inst.name,
        opponent: gs.players[target.owner]?.username,
      });
      engine.sync();
    },
  },
};
