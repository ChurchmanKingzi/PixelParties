'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Leprochaun Token"
//  Token (Creature, Lv 1, 50 HP) — gelegt von Disease Fairy Leprochaun
//
//  „When this Creature is defeated, inflict 1 Stack of Poison to all targets on the board."
//
//  ── AUSLEGUNG ───────────────────────────────────────────────────────────
//  • Auslöser: der eigene Tod (`onCreatureDeath`, Selbsttest über die Instanz) — gleich, wodurch der Token fällt (Schaden, Zerstörung, Opfer).
//  • „all targets on the board": alle lebenden Helden und alle offenen Creatures beider Seiten (Tokens und der sterbende Token selbst nicht mehr — er ist schon vom Brett).
//    Wie bei Poisoned Well: Gift-Immunitäten wirken normal (`addHeroStatus` / `applyCreatureStatus`), „hit by"-Surprises und Post-Target-Reaktionen öffnen sich EINMAL über alle Ziele
//    (`statusHitSurpriseWindow`, Typ `creature`); negiert eine Reaktion den Effekt, bleibt das Gift aus.
//  • Gift-Quelle/Kontrolleur: der Spieler, der den Token kontrolliert (`appliedBy`).
//
//  ── Bild und Klang ─────────────────────────────────────────────────────
//  `poisoned_well` (Pixelart, lila Wasser + Dampf) auf allen Zielen; Banner „Leprochaun Token".
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');

const CARD_NAME = 'Leprochaun Token';
const ANIM_MS = 600;

/** Alle Ziele des Bretts: lebende Helden und offene Creatures beider Seiten (ohne `ausser`). */
function alleBrettZiele(engine, ausser) {
  const ziele = [];
  for (let side = 0; side < engine.playerCount(); side++) {
    (engine.gs.players[side]?.heroes || []).forEach((h, hi) => {
      if (h?.name && h.hp > 0) ziele.push({ type: 'hero', owner: side, heroIdx: hi, cardName: h.name });
    });
  }
  const db = engine._getCardDB();
  for (const inst of engine.cardInstances) {
    if (inst.zone !== 'support' || inst.faceDown || (ausser && inst.id === ausser.id)) continue;
    const cd = engine.getEffectiveCardData(inst) || db[inst.name];
    if (!cd || !hasCardType(cd, 'Creature')) continue;
    ziele.push({ type: 'creature', owner: engine.physicalSide(inst), heroIdx: inst.heroIdx, slotIdx: inst.zoneSlot, cardName: inst.name, inst });
  }
  return ziele;
}

module.exports = {
  activeIn: ['support'],
  creatureEffect: true,
  // „all targets on the board": trifft 2+ Ziele in EINEM Schlag, aber ohne Schaden — von Hand als AoE deklarieren (CARD_API ⑦).
  hitsMultipleTargets: true,

  hooks: {
    onCreatureDeath: async (ctx) => {
      const engine = ctx._engine;
      const ich = ctx.card;
      const tot = ctx.creature;
      if (!engine || !ich || !tot) return;
      if ((tot.instId ?? tot.id) !== ich.id) return;                       // nur der eigene Tod

      // Jeder Tod ist ein EIGENER Effekt: ein Defending the Gate, das an den Tod des ersten Tokens gekettet wurde, gilt nur für diesen (nicht für gleichzeitig sterbende Geschwister).
      await engine.mitEigenemTorFenster(async () => {
        const gs = engine.gs;
        const pi = ich.controller ?? ich.owner;
        await engine.showTriggeredEffect(CARD_NAME, { playerIdx: pi });

        const ziele = alleBrettZiele(engine, ich);
        if (ziele.length === 0) return;

        const sr = await engine.statusHitSurpriseWindow(ich, ziele.filter(z => z.type === 'hero'), 'creature', { ziele });
        if (sr?.effectNegated) { engine.sync(); return; }

        for (const z of ziele) {
          engine._broadcastEvent('play_zone_animation', { type: 'poisoned_well', owner: z.owner, heroIdx: z.heroIdx, zoneSlot: z.type === 'creature' ? z.slotIdx : -1 });
        }
        await engine._delay(ANIM_MS);

        for (const z of ziele) {
          if (z.type === 'hero') {
            await engine.addHeroStatus(z.owner, z.heroIdx, 'poisoned', { addStacks: 1, appliedBy: pi, source: CARD_NAME });
          } else if (z.inst && z.inst.zone === 'support' && engine.cardInstances.includes(z.inst)) {
            const ok = await engine.applyCreatureStatus(z.inst, 'poisoned', { stacks: 1, addStacks: true, sourceOwner: pi, source: CARD_NAME });
            if (ok) engine.log('poison_applied', { target: z.inst.name, stacks: z.inst.counters.poisonStacks, by: CARD_NAME });
          }
        }
        engine.log('leprochaun_token_poison', { player: gs.players[pi]?.username, targets: ziele.length });
        engine.sync();
      });
    },
  },
};
