'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Rook of Kings [B]"  (v818)
//  Creature — Summoning Magic Lv3, 1 HP
//
//  "While you control at least 1 "Bishop of Kings" and "Board of Kings"
//   is on the board, targets you control are unaffected by your
//   opponent's cards and effects that would affect more than 1 target
//   you control."
//
//  Brett-Post-Target-Fenster (v818): sobald ein gegnerischer Effekt
//  mindestens ZWEI eigene Ziele (Helden und/oder Kreaturen) traegt,
//  bekommen ALLE eigenen Ziele Effekt-Immunitaet fuer diese Aufloesung
//  (`grantEffectImmunity` fuer Helden, `grantCreatureEffectImmunity`
//  fuer Kreaturen). Reichweite wie Escape Device / Storm Ring (Als
//  Ruling 6.9., Frage 8). Queen [B] zaehlt als Bishop. Passiv — der
//  Auftritt zeigt beiden Spielern, was gewirkt hat.
// ═══════════════════════════════════════════
const { BISHOP, controlsNamed, boardOfKingsOnBoard, ofKingsCpuAnswer } = require('./_of-kings-shared');

const CARD_NAME = 'Rook of Kings [B]';

function active(engine, inst) {
  const pi = inst.controller ?? inst.owner;
  return boardOfKingsOnBoard(engine) && controlsNamed(engine, pi, BISHOP);
}

module.exports = {
  cpuResponse(engine, kind, payload) { return ofKingsCpuAnswer(engine, kind, payload); },
  activeIn: ['support'],
  isPostTargetBoardReaction: true,
  brauchtWeitereZiele: true,   // Attacks, die ihre Ziele einzeln treffen (Ricochet, Ultimate Destroyer Punch), melden sich über `engine.mehrzielFenster`

  // Entscheidung 196 (Spielgestalter 26.12.2026): „Steht im Moment des Schadens/Effekts fest, dass noch ein eigenes Ziel betroffen würde, gilt der Schutz [unten]. Wurde bereits Schaden/ein
  // Effekt zugefügt, KANN dieselbe Quelle kein weiteres Ziel mehr wählen, sie wird dazu gezwungen, single-target zu sein" (`engine.markiereEinzelzielSperre`).
  erzwingtEinzelziel(engine, inst) { return active(engine, inst); },

  postTargetBoardCondition(gs, pi, engine, targets, source, inst, info) {
    if (info.sourceOwner == null || info.sourceOwner === pi) return false;
    if (!active(engine, inst)) return false;
    const mine = targets.filter(t => engine.zielSeite(t, t.owner) === pi);   // Kontrolle statt Brettseite
    return mine.length >= 2;
  },

  async postTargetBoardResolve(engine, pi, targets, source, inst) {
    const mine = targets.filter(t => engine.zielSeite(t, t.owner) === pi);   // Kontrolle statt Brettseite
    let granted = 0;
    for (const t of mine) {
      // Flaechenschlaege (`dealDamageToTargets`) reichen Kreaturen als `type: 'creature'` mit Platz statt `cardInstance` — Instanz nachschlagen.
      const kreatur = t.cardInstance || (t.type === 'creature'
        ? engine.cardInstances.find(i => i.zone === 'support' && !i.faceDown && engine.physicalSide(i) === t.owner && i.heroIdx === t.heroIdx && i.zoneSlot === t.slotIdx)
        : null);
      if ((t.type === 'equip' || t.type === 'creature') && kreatur) {
        if (engine.grantCreatureEffectImmunity(kreatur, source, { ueberFenster: true, unberuehrt: true })) granted++;   // Spielgestalter-Entscheidung 17.11.2026: für die ganze Auflösung dieser einen Karte/dieses Effekts, danach vorbei
      } else if (t.heroIdx != null && t.heroIdx >= 0 && t.type !== 'equip' && t.type !== 'creature') {
        if (engine.grantEffectImmunity(t.owner, t.heroIdx, source, { ueberFenster: true })) granted++;
      }
    }
    // Unberührt sind ALLE eigenen Targets, auch die, die gerade nicht in der Liste stehen: eine von Board of Kings gedeckte Creature fehlt dort, und ihre Deckung fällt weg,
    // sobald ihr Nachbar durch den Rook selbst unberührt ist (Heat Wave).
    for (const inst of engine.cardInstances) {
      if (inst.zone !== 'support' || inst.faceDown || (inst.controller ?? inst.owner) !== pi) continue;
      if (!engine.istTarget(inst) || engine.creatureHasEffectImmunity(inst, false, source)) continue;
      if (engine.grantCreatureEffectImmunity(inst, source, { ueberFenster: true, unberuehrt: true })) granted++;
    }
    if (granted === 0) return;
    await engine.showTriggeredEffect(CARD_NAME, { playerIdx: pi, source });
    engine.log('rook_of_kings_shield', {
      player: engine.gs.players[pi]?.username, source: source?.name || 'effect', targets: granted,
    });
  },

  hooks: {},
};
