// ═══════════════════════════════════════════
//  CARD EFFECT: "Afflicted Pests"
//  Creature (Surprise) — Summoning Magic Lv1
//
//  Activate when the opponent equips or
//  attaches a card into a Hero's Support Zone.
//  (Welle 11, Al Q59/R1: Text so präzisiert — Spell-/Attack-
//  Anhängsel zählen, ABILITIES nicht: sie liegen in Ability-
//  Zonen, nicht in Support Zones.)
//  Choose a non-Creature card in any Hero's
//  Support Zone and destroy it, then summon
//  this Creature.
//
//  While in Support Zone: once per turn, if
//  the Hero's Surprise Zone is empty, may
//  move itself back face-down into that
//  Surprise Zone (re-set).
// ═══════════════════════════════════════════


module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'dark_swarm' }, impactMs: 260,
  },

  isSurprise: true,
  surpriseEquipTrigger: true,

  /**
   * Trigger condition: fires when the OPPONENT equips/attaches.
   * equipInfo: { equipOwner, equipHeroIdx, cardName, cardInstance }
   */
  surpriseTrigger: (gs, ownerIdx, heroIdx, equipInfo, engine) => {
    // Only trigger on opponent equips
    if (equipInfo.equipOwner === ownerIdx) return false;
    return true;
  },

  /**
   * On activation: prompt owner to pick a non-Creature card in any
   * Hero's Support Zone and destroy it with dark purple particles.
   */
  onSurpriseActivate: async (ctx, sourceInfo) => {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const cardDB = engine._getCardDB();

    // Build targets: all non-Creature, non-Token cards in ANY support zone (both sides)
    const karten = [];
    for (let pIdx = 0; pIdx < engine.playerCount(); pIdx++) {
      const ps = gs.players[pIdx];
      for (let hi = 0; hi < (ps.heroes || []).length; hi++) {
        if (!ps.heroes[hi]?.name) continue;
        for (let si = 0; si < (ps.supportZones[hi] || []).length; si++) {
          const slot = (ps.supportZones[hi] || [])[si] || [];
          if (slot.length === 0) continue;
          // jede Karte des Platzes einzeln (Darions Artifacts teilen sich einen)
          for (const inst of engine.cardInstances) {
            if (inst.zone !== 'support' || inst.heroIdx !== hi || inst.zoneSlot !== si || engine.physicalSide(inst) !== pIdx || !cardDB[inst.name]) continue;
            // Exclude immovable cards (Divine Gift, etc.)
            if (inst.counters?.immovable) continue;
            if (inst.faceDown) continue; // Face-down surprises are not targetable
            if (inst.id === ctx.card?.id) continue;   // unter Bakhm liegt sie beim Auflösen schon offen: sich selbst wählt sie nicht (wie Afflicted Vermin)

            karten.push({
              id: `equip-${pIdx}-${hi}-${si}`,
              type: 'equip',
              owner: pIdx,
              heroIdx: hi,
              slotIdx: si,
              cardName: inst.name,
              cardInstance: inst,
            });
          }
        }
      }
    }
    const targets = require('./_equip-stack-shared').gruppiereZiele(karten);

    if (targets.length === 0) return null; // No valid targets

    // Prompt the Pests owner to choose a target
    const selectedIds = await engine.promptEffectTarget(pi, targets, {
      title: 'Afflicted Pests',
      description: 'Choose a card in any Support Zone to destroy.',
      confirmLabel: '🐛 Destroy!',
      confirmClass: 'btn-danger',
      cancellable: false,   // pflichtwahl: die Surprise ist schon aufgedeckt
      allowNonCreatureEquips: true,
      maxTotal: 1,
    });

    if (!selectedIds || selectedIds.length === 0) return null;

    const target = targets.find(t => t.id === selectedIds[0]);
    if (!target) return null;

    const tOwner = target.owner;
    const tHeroIdx = target.heroIdx;
    const tSlot = target.slotIdx;
    const tCardName = target.cardName;
    const tInst = target.cardInstance;

    // Dark purple swarm animation on the target
    engine._broadcastEvent('play_zone_animation', {
      type: 'dark_swarm', owner: tOwner,
      heroIdx: tHeroIdx, zoneSlot: tSlot,
    });
    await engine._delay(500);

    // „destroy" über den zentralen Weg (wie Afflicted Vermin): Schutzfenster (Defending the Gate, Balloons, Cool Rescuer Monia …), Abgangs-Haken mit vollständiger
    // Herkunft (sonst behielt ein Hero den Bonus eines zerstörten Legendary Sword), Token, Ablage des Besitzers.
    // Spielgestalter 22.12.2026: eine Creature gilt dabei als besiegt („This counts as that Creature being defeated").
    if (tInst) {
      await engine.actionDestroyCard(
        { name: 'Afflicted Pests', owner: pi, heroIdx: ctx.cardHeroIdx, heroOwner: ctx.cardHeroOwner },
        tInst,
        { fireCreatureDeath: engine._istKreaturenInstanz(tInst) },
      );
    }

    if (tInst && tInst.zone !== 'support') engine.log('card_destroyed', { card: tCardName, by: 'Afflicted Pests', player: gs.players[pi]?.username });

    engine.sync();
    await engine._delay(125);

    return null;
  },

  // ── Support Zone creature effect: re-set into Surprise Zone ──
  activeIn: ['support'],
  creatureEffect: true,
  // PACMAN reset — see afflicted-vermin.js for rationale. Force-
  // commit because the MCTS rollout undervalues the move (no in-turn
  // impact, value lives on future turns).
  cpuMeta: { alwaysCommit: true },

  canActivateCreatureEffect(ctx) {
    return ctx._engine.canSurpriseCreatureReset(ctx);
  },

  async onCreatureEffect(ctx) {
    return ctx._engine.surpriseCreatureReset(ctx);
  },
};
