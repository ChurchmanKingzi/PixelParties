// ═══════════════════════════════════════════
//  CARD EFFECT: "Deepsea Poltergeister"
//  Creature (Summoning Magic Lv2) — 50 HP
//
//  Signature Deepsea bounce-placement.
//  On-summon (optional): pick any Artifact on
//  the board and send it to the discard pile.
//  1 per turn.
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');
const { areaTargetId } = require('./_targeting-shared');
const {
  inherentActionIfBounceable,
  canBypassLevelReqIfBounceable,
  canBypassFreeZoneIfBounceable,
  canPlaceOnOccupiedSlotIfBounceable,
  getBouncePlacementTargetsList,
  tryBouncePlace,
  canSummonPerTurnLimit,
  markSummonedPerTurnLimit,
  promptOptionalOnSummon,
} = require('./_deepsea-shared');

const CARD_NAME = 'Deepsea Poltergeister';

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'spooky_ghost' }, impactMs: 260,
  },

  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
  inherentAction: inherentActionIfBounceable,
  canBypassLevelReq: canBypassLevelReqIfBounceable,
  canBypassFreeZoneRequirement: canBypassFreeZoneIfBounceable,
  canPlaceOnOccupiedSlot: canPlaceOnOccupiedSlotIfBounceable,
  getBouncePlacementTargets: getBouncePlacementTargetsList,
  beforeSummon: tryBouncePlace,
  canSummon: (ctx) => canSummonPerTurnLimit(ctx, CARD_NAME),
  playLimitKey: `deepsea-summon:${CARD_NAME}`,   // „You can only summon 1 … per turn": jeder Eintritt zählt, auch negiert

  hooks: {
    onPlay: async (ctx) => {
      markSummonedPerTurnLimit(ctx, CARD_NAME);

      const engine = ctx._engine;
      const cardDB = engine._getCardDB();

      // Build direct-click targets for every Artifact on the board —
      // both own and opponent's. Targets use `type: 'equip'` with the
      // standard `equip-{pi}-{hi}-{si}` id so the client's generic
      // support-zone click highlight engages without a modal.
      const targets = [];
      for (const inst of engine.cardInstances) {
        if (inst.zone !== 'support') continue;
        if (inst.faceDown) continue;
        const cd = cardDB[inst.name];
        // Cloak of Edge & Co. zaehlen in der Support-Zone als ABILITY,
        // nicht mehr als Artifact (Als Ruling 5.8.).
        if (engine.countsAsAbilityInZone(inst.name, inst)) continue;
        if (!cd || !hasCardType(cd, 'Artifact')) continue;
        const ownerPi = inst.controller ?? inst.owner;
        // ★ Darion: ein Equip-Stapel (mehrere Karten, ein Platz) ist EIN Ziel; welche Karte gemeint ist, fragt die Engine nach (`_disambiguateStackedTargets`).
        targets.push({
          id: `equip-${ownerPi}-${inst.heroIdx}-${inst.zoneSlot}`,
          type: 'equip', owner: ownerPi,
          heroIdx: inst.heroIdx, slotIdx: inst.zoneSlot,
          cardName: inst.name, cardInstance: inst,
        });
      }
      targets.splice(0, targets.length, ...require('./_equip-stack-shared').gruppiereZiele(targets));   // … und zwar nur unter den Artifacts (Cloak of Edge zählt als Ability)
      // Auch Artifact Areas (Smuggler's Pier) sind „any Artifact on the board"; das Ziel trägt den Platz im Stapel der Seite.
      for (const inst of engine.cardInstances) {
        if (inst.zone !== 'area' || inst.faceDown || !hasCardType(cardDB[inst.name], 'Artifact')) continue;
        const platz = (engine.gs.areaZones?.[inst.owner] || []).indexOf(inst.name);
        if (platz >= 0) targets.push({ id: areaTargetId(inst.owner, platz), type: 'area', owner: inst.owner, heroIdx: -1, slotIdx: -1, cardName: inst.name, cardInstance: inst, _cardInstance: inst });
      }
      if (targets.length === 0) return ctx._engine.summonEffektFizzelt(ctx.card, ctx.cardName, { stumm: true });   // W11/R4: wirkt nicht → Blob stumm

      if (!(await promptOptionalOnSummon(ctx, CARD_NAME,
        'Destroy an Artifact on the board?'
      ))) return;

      const selectedIds = await engine.promptEffectTarget(ctx.cardOwner, targets, {
        title: CARD_NAME,
        description: 'Click an Artifact on the board to destroy it.',
        confirmLabel: '💥 Destroy',
        confirmClass: 'btn-danger',
        cancellable: true,
        maxTotal: 1,
      });
      if (!selectedIds || selectedIds.length === 0) return ctx._engine.summonEffektFizzelt(ctx.card, ctx.cardName, { stumm: true });   // W11/R4: wirkt nicht → Blob stumm
      const chosen = targets.find(t => t.id === selectedIds[0]);
      if (!chosen?.cardInstance) return ctx._engine.summonEffektFizzelt(ctx.card, ctx.cardName, { stumm: true });   // W11/R4: wirkt nicht → Blob stumm

      // Spooky ghost haunts the Artifact slot BEFORE it's destroyed so
      // the player sees the cause-and-effect.
      engine._broadcastEvent('play_zone_animation', {
        type: 'spooky_ghost', owner: chosen.owner,
        heroIdx: chosen.heroIdx, zoneSlot: chosen.slotIdx,
        ...(chosen.type === 'area' ? { zoneType: 'area' } : {}),
      });
      await engine._delay(900);

      await engine.actionDestroyCard(ctx.card, chosen.cardInstance);
      engine.sync();
    },
  },
};
