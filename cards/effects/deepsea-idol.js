// ═══════════════════════════════════════════
//  CARD EFFECT: "Deepsea Idol"
//  Reaction Artifact (cost 4)
//
//  TRIGGER: 2+ Creatures you control would take
//  damage from a single source. Detected via the
//  engine's universal `_checkCreatureDamageBatch
//  Reactions` window, which scans both players'
//  hands when a damage batch contains 2+ live
//  entries on a single side.
//
//  EFFECT: Negate all effects that damage source
//  would have on Creatures you control —
//  including damage. Implemented as: cancel
//  every entry in the batch that targets a
//  Creature on the activator's side. Subsequent
//  damage from the same batch (e.g., chained
//  reactions) doesn't re-trigger Idol because the
//  helper short-circuits on entries already
//  cancelled / immune.
//
//  ACTIVATION: HAND-ONLY VIA REACTION TRIGGER.
//  • `canActivate: () => false` — never proactively
//    playable.
//  • `neverPlayable: true` — surfaced in
//    `neverPlayableCards` so the client greys the
//    card out in hand.
//  • `subtype: 'Reaction'` (data file) — engine's
//    Reaction-subtype gate (no `proactivePlay`)
//    blocks any from-hand cast.
//  • Standard chain reaction window (`isReaction:
//    true`) is NOT used — Deepsea Idol fires only
//    via the batch helper, not in response to
//    arbitrary card plays.
// ═══════════════════════════════════════════

const CARD_NAME = 'Deepsea Idol';
const { Merker } = require('./_gedaechtnis');
const schlag = new Merker();   // engine → Schadenseinträge des offenen Fensters (nur für die CPU-Antwort)

module.exports = {
  // Custom flag — engine helper picks this up.
  isCreatureDamageBatchReaction: true,

  // Strictly reactive — never proactively playable. The neverPlayable
  // surface keeps it greyed out in hand.
  canActivate: () => false,
  neverPlayable: true,
  activeIn: ['hand'],

  /**
   * Trigger gate. The engine helper has already verified ≥2 of pi's
   * Creatures would actually take damage. We just defensive-check that
   * entries are non-empty.
   */
  creatureDamageBatchCondition(gs, pi, engine, entries) {
    if (!Array.isArray(entries) || entries.length === 0) return false;
    schlag.set(engine, entries.filter(e => e?.inst && !e.cancelled && (e.inst.controller ?? e.inst.owner) === pi));
    return true;
  },

  /**
   * CPU: „Deepsea Idol spielen?" direkt nach der Bedingung oben. Ohne eigene Antwort entschied der allgemeine Bestätiger und lehnte über die Hälfte der Fälle ab, auch
   * Flame Avalanche und Dark Deepsea God (150 auf jede Creature) — Befund 29.12.2026. Nein nur bei Kleinschaden, an dem niemand stirbt.
   */
  cpuResponse(engine, kind, promptData) {
    if (kind !== 'generic' || promptData?.type !== 'confirm') return undefined;
    const treffer = schlag.get(engine) || [];
    if (!treffer.length) return { confirmed: true };
    const rest = (inst) => inst.counters?.currentHp ?? engine.getEffectiveCardData?.(inst)?.hp ?? 50;
    const stirbt = treffer.some(e => (e.amount || 0) >= rest(e.inst));
    return stirbt || treffer.reduce((k, e) => k + (e.amount || 0), 0) >= 60 ? { confirmed: true } : null;
  },

  /**
   * Resolve: cancel every batch entry targeting a Creature on the
   * activator's side. The engine's damage-batch loop respects
   * `e.cancelled === true` and skips the HP reduction + downstream
   * effects (afterDamage hooks, status applications gated on
   * "this damage actually landed", etc.) for cancelled entries.
   *
   * Animation: a cosmic / wave burst on each saved creature so the
   * negation is visible.
   */
  async creatureDamageBatchResolve(engine, pi, entries) {
    let saved = 0;
    // „Negate ALL effects that damage source would have on Creatures you control": auch, was dieselbe Quelle danach noch täte (Yuki-Onnas verlängerter Frost).
    const quelle = entries.find(e => e.source && typeof e.source === 'object')?.source;
    if (quelle) for (const inst of engine.cardInstances) {
      if (inst.zone === 'support' && !inst.faceDown && (inst.controller ?? inst.owner) === pi && engine.zaehltAlsCreature(inst)) engine.grantCreatureEffectImmunity(inst, quelle, { ueberFenster: true });
    }
    for (const e of entries) {
      if (!e.inst) continue;
      // Controller-aware: protects "Creatures you control".
      if ((e.inst.controller ?? e.inst.owner) !== pi) continue;
      if (e.cancelled) continue;   // „negate all effects that damage source would have" hält auch unnegierbaren Schaden auf (Nr. 92)
      e.cancelled = true;
      saved++;
      engine._broadcastEvent('play_zone_animation', {
        type: 'deepsea_idol_negate',
        owner: engine.physicalSide(e.inst),
        heroIdx: e.inst.heroIdx,
        zoneSlot: e.inst.zoneSlot,
      });
    }
    if (saved > 0) await engine._delay(450);
    engine.log('deepsea_idol_negate', {
      player: engine.gs.players[pi]?.username,
      creaturesProtected: saved,
    });
    engine.sync();
  },
};
