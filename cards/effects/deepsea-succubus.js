// ═══════════════════════════════════════════
//  CARD EFFECT: "Deepsea Succubus"
//  Creature (Summoning Magic Lv2) — 40 HP
//
//  Signature Deepsea bounce-placement.
//  On-summon: pick any target your opponent
//  controls and take control of it until the
//  end of the turn. The stolen target cannot
//  take damage and cannot be defeated while
//  under your control.
//
//  Heroes: uses stealHero (same mechanism as
//  Charme Lv3 — charm status, support-zone
//  lock, revert at turn-start). Ruling (Al, QA-Welle 1
//  Nr. 18): der übernommene Held ist nur gegen Schaden
//  und Besiegen geschützt (Text), NICHT zusätzlich gegen
//  negative Status (Marke `statuses.charmed.nurSchadenSchutz`,
//  `engine._charmBlocksFrom`).
//
//  Creatures: uses stealCreature — the
//  creature STAYS in its original Support Zone
//  but its `controller` is flipped to us, and
//  _stealImmortal blocks damage & destruction
//  while stolen. Revert at turn-start.
//  1 per turn.
// ═══════════════════════════════════════════

const {
  inherentActionIfBounceable,
  canBypassLevelReqIfBounceable,
  canBypassFreeZoneIfBounceable,
  canPlaceOnOccupiedSlotIfBounceable,
  getBouncePlacementTargetsList,
  tryBouncePlace,
  canSummonPerTurnLimit,
  markSummonedPerTurnLimit,
} = require('./_deepsea-shared');
const CARD_NAME = 'Deepsea Succubus';

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'heal_sparkle' }, impactMs: 260,
  },

  // BORIS (Klausel 2): uebernimmt die Kontrolle ueber ein gegnerisches Ziel. Gesperrt ist nur der Einsatz-Effekt (`onPlay` fragt selbst), nie die
  // Beschwörung der Creature („cannot activate effects that would take control").
  takesControlOfTargets: true,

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
      const pi = ctx.cardOwner;

      if (engine.isBorisBlocked({ takesControlOfTargets: true }, pi)) {
        await engine.borisGreiftEin(pi, { art: 'control', quelle: CARD_NAME });
        return engine.summonEffektFizzelt(ctx.card, ctx.cardName, { stumm: true });
      }

      const target = await ctx.promptDamageTarget({
        side: 'enemy', types: ['hero', 'creature'],
        dealsDamage: false,   // Bamboo Shield, Spectral Armor …: kein Schaden, kein Angebot
        title: CARD_NAME,
        description: "Take control of an enemy target until end of turn (untouchable while stolen).",
        confirmLabel: '💋 Charm!',
        confirmClass: 'btn-success',
        cancellable: true,
        // Als Ruling (Al 26.10., Dark Gear × Creepy Villager): eine Kreatur, deren Kontrolle sich nicht aendern kann, ist ausgegraut (nicht waehlbar).
        condition: (t) => !t.cardInstance || !engine.controlIsLocked(t.cardInstance),
        dimUnmetCondition: true,
      });
      if (!target) return ctx._engine.summonEffektFizzelt(ctx.card, ctx.cardName, { stumm: true });   // W11/R4: wirkt nicht → Blob stumm

      if (target.type === 'hero') {
        const ok = await engine.actionStealHeroGefragt(pi, target.owner, target.heroIdx, { sourceName: CARD_NAME });
        if (ok) {
          // Al, QA-Welle 1 Nr. 18: Succubus schützt vor Schaden/Besiegen (Text), NICHT vor negativen Status
          // (der `charmed`-Status trug bisher die Status-Immunität von Charme Lv3 mit) — Marke `nurSchadenSchutz`.
          const stolen = engine.gs.players[target.owner]?.heroes?.[target.heroIdx];
          if (stolen?.statuses?.charmed) stolen.statuses.charmed.nurSchadenSchutz = true;   // engine-direkt-ok: Kontroll-Zustand `charmed` selbst, NACH `actionStealHero`
          engine._broadcastEvent('play_zone_animation', {
            type: 'heal_sparkle', owner: target.owner, heroIdx: target.heroIdx, zoneSlot: -1,
          });
        }
      } else if (target.cardInstance) {
        // actionStealCreature marks controller and damage-immune flag. No move.
        await engine.actionStealCreatureGefragt(pi, target.cardInstance, {   // W71b: mit Schutzfenster ('control')
          damageImmune: true, sourceName: CARD_NAME,
        });
        engine._broadcastEvent('play_zone_animation', {
          type: 'heal_sparkle', owner: target.owner,
          heroIdx: target.heroIdx, zoneSlot: target.slotIdx,
        });
      }
      engine.sync();
    },
  },
};
