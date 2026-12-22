'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Bishop of Kings [B]"  (v818)
//  Creature — Summoning Magic Lv2, 1 HP
//
//  "While you control at least 1 "Knight of Kings" and "Board of Kings"
//   is on the board, the effects of all Heroes your opponent controls
//   are negated. This counts as a negative status effect."
//
//  Umsetzung (Als Ruling 6.9., Frage 19): der Helden-Status `negated`
//  (⚡), dauerhaft gehalten wie das Paraseed-Gift — `sourceBound`
//  (ueberlebt das Zugende), `noAbsorb` (Resistance verbrennt nichts),
//  `_bishopOfKings`-Stempel zum Wiedereinsammeln. Faellt weg, sobald
//  Knight oder Board fehlen oder der Bishop stummgeschaltet ist.
//  Abgleich nach jedem Zonenwechsel, Zugbeginn/-ende und Kreaturentod.
//  Passive Heldeneffekte sind mit negiert (Tempeste-Ruling 1.9.).
// ═══════════════════════════════════════════
const { KNIGHT, controlsNamed, boardOfKingsOnBoard, ofKingsCpuAnswer } = require('./_of-kings-shared');

const CARD_NAME = 'Bishop of Kings [B]';

function conditionHolds(engine, inst) {
  if (!inst || inst.zone !== 'support') return false;
  if (engine.isCreatureEffectSuppressed(inst)) return false;
  const pi = inst.controller ?? inst.owner;
  return boardOfKingsOnBoard(engine) && controlsNamed(engine, pi, KNIGHT);
}

/** Abgleich fuer alle Bishops [B] auf dem Brett — je Gegnerseite. */
async function syncBishopNegation(engine, ignoreInstId) {
  // Der abgehende Bishop zählt auch in den Abgleichen nicht, die das Abnehmen der Negierung selbst auslöst (`onStatusRemoved` ruft ohne `ignoreInstId`): sonst legte er sie
  // sofort neu an, und sie blieb für immer (Playtest 22.12.2026).
  const gehend = ignoreInstId ? engine.cardInstances.find(i => i.id === ignoreInstId) : null;
  if (gehend && !gehend._bishopGeht) {
    gehend._bishopGeht = true;
    try { return await syncBishopNegation(engine, ignoreInstId); }
    finally { delete gehend._bishopGeht; }
  }
  const gs = engine.gs;
  for (let pi = 0; pi < (gs.players || []).length; pi++) {
    const bishops = engine.cardInstances.filter(i =>
      i.name === CARD_NAME && i.zone === 'support' && !i.faceDown && !i._bishopGeht && i.id !== ignoreInstId && engine.liegtInZone(i)
      && (i.controller ?? i.owner) === pi);
    const active = bishops.some(b => conditionHolds(engine, b));
    const opp = engine.opponentOf(pi);
    for (const { physOwner, heroIdx, hero } of engine.heroesControlledBy(opp)) {
      if (!hero?.name || hero.hp <= 0) continue;
      const st = hero.statuses?.negated;
      if (active) {
        if (st?._bishopOfKings) continue;
        if (st) {
          // Engine-direkt (2.12.2026): die Übernahme der liegenden Negierung ist eine Wirkung des Bishops auf den Helden — erst das Tor wie
          // beim frischen Anlegen (Kontroll-Schutz, Effekt-Immunität; Resistance nicht: `noAbsorb`), sonst bleibt die fremde Negierung unberührt.
          if (engine.heldWirkungWuerdeAbprallen?.(physOwner, heroIdx, { sourceOwner: pi, source: CARD_NAME, resistance: false })) continue;
          // engine-direkt-ok: Übernahme der liegenden Negierung NACH dem Tor `heldWirkungWuerdeAbprallen` (Stempel, quellgebunden, `noAbsorb`)
          st._bishopOfKings = true; st.sourceBound = true; st.noAbsorb = true;
          engine.sync(); continue;
        }
        await engine.addHeroStatus(physOwner, heroIdx, 'negated', {
          _bishopOfKings: true, sourceBound: true, noAbsorb: true, permanent: true,
          effectOnly: true,   // W4a (Al): Text sagt nur "effects ... negated" -> leichte Form, Abilities laufen weiter
          appliedBy: pi, source: { name: CARD_NAME, owner: pi }, _skipReactionCheck: true,
        });
      } else if (st?._bishopOfKings) {
        // Engine-direkt (1.12.2026): Quelle angeben — aber als ENDE der eigenen Wirkung (`natuerlichesEnde`, ungesperrt): ein inzwischen
        // geschützter Held (Golden Apple & Co.) behielte sonst eine Negierung ohne Quelle.
        await engine.removeHeroStatus(physOwner, heroIdx, 'negated', { bypassUnhealable: true, natuerlichesEnde: true, sourceOwner: pi, source: CARD_NAME });
      }
    }
  }
}

module.exports = {
  cpuResponse(engine, kind, payload) { return ofKingsCpuAnswer(engine, kind, payload); },
  activeIn: ['support'],
  // ★ W7a (A06-11, Al): die Negation ist ein laufender Passiv des Bishops und ruht, solange er gefroren/betäubt/negiert ist
  // (`conditionHolds` fragt `isCreatureEffectSuppressed`). Damit der Abgleich den Zustandswechsel mitbekommt, laufen die
  // Hooks auch im stillgelegten Zustand — sie rufen nur den Abgleich, der die Stilllegung selbst prüft.
  bypassStatusFilter: true,

  // W16c (A06-32): Wiederbelebung OHNE Hooks (Rewrite History, ...): die Negation gleicht sich sofort ab, nicht erst am Zugende.
  onRevive: async (ctx) => { await syncBishopNegation(ctx._engine); },

  hooks: {
    onStatusApplied: async (ctx) => { if (ctx.card?.zone === 'support') await syncBishopNegation(ctx._engine); },
    onStatusRemoved: async (ctx) => { if (ctx.card?.zone === 'support') await syncBishopNegation(ctx._engine); },
    onPhaseStart: async (ctx) => { await syncBishopNegation(ctx._engine); },
    onCardEnterZone: async (ctx) => { await syncBishopNegation(ctx._engine); },
    onCardLeaveZone: async (ctx) => {
      const geht = ctx.leavingCard || ctx.card;   // ohne `leavingCard`: Umzug der eigenen Karte (`_onlyCard`)
      await syncBishopNegation(ctx._engine, geht.name === CARD_NAME ? geht.id : undefined);
    },
    onTurnStart: async (ctx) => { await syncBishopNegation(ctx._engine); },
    onTurnEnd: async (ctx) => { await syncBishopNegation(ctx._engine); },
    onCreatureDeath: async (ctx) => { await syncBishopNegation(ctx._engine); },
    onCreatureSacrificed: async (ctx) => { await syncBishopNegation(ctx._engine); },
  },
};
module.exports.syncBishopNegation = syncBishopNegation;
