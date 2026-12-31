// ═══════════════════════════════════════════
//  CARD EFFECT: "Shu'Chaku, the Blood Moon Projection"
//  Hero (400 HP, 40 ATK, Adventurousness + Magic Arts)
//
//  Once per turn: return any number of Artifacts
//  from your side of the board to your hand.
//  The next Artifact you play this turn has its
//  Cost reduced by the combined Costs of the
//  returned Artifacts.
//
//  Implementation:
//    • heroEffect opens an artifact-multi-pick
//      from this player's side of the board: Support
//      Zones, Areas, permanents and own Surprise
//      Zones (Spielgestalter 22.12.2026: „your side of
//      the board" meint jede Zone, z. B. Smuggler's Pier).
//    • Eine verdeckte Karte in einer Support Zone
//      (Rha'Bi) hat keinen Kartentyp und ist kein Artifact.
//    • Each bounced artifact is returned to hand
//      via the standard onCardLeaveZone / pile-
//      transfer path (actionMoveCard → hand).
//    • Combined cost accumulates into
//      ps._nextArtifactCostReduction (consumed
//      by the server's artifact-play path).
//    • Fires onCardsReturnedToHand AFTER all
//      bounces so Teppes and Siphem tally the
//      whole batch in a single event.
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');
const { areaTargetId } = require('./_targeting-shared');

const CARD_NAME = "Shu'Chaku, the Blood Moon Projection";

function _findOwnArtifactInstances(engine, pi) {
  const cardDB = engine._getCardDB();
  const out = [];
  for (const inst of engine.cardInstances) {
    if (inst.zone === 'support') {
      if (inst.faceDown) continue;   // verdeckt: keine Identität (Rha'Bi)
    } else if (inst.zone === 'surprise') {
      if (inst.owner !== pi || (inst.originalOwner ?? pi) !== pi) continue;   // nur eigene (bekannte) Surprises: Shield of Wisdom
    } else if (inst.zone === 'permanent') {
      if (inst.counters?._teleportalUntil != null) continue;   // Teleportal: die Karte wartet nur, sie liegt nicht auf dem Brett
    } else if (inst.zone !== 'area') continue;
    if ((inst.controller ?? inst.owner) !== pi || inst.counters?.immovable) continue;
    const cd = cardDB[inst.name];
    // Zaehlt in der Support-Zone als Ability -> kein Artifact-Ziel.
    if (engine.countsAsAbilityInZone(inst.name, inst)) continue;
    if (!cd || !(hasCardType(cd, 'Artifact') || engine.istEquipArtifact(inst))) continue;   // auch ein per Initiation Ritual angelegter Hero („treated as an equippable Artifact", Cost 0; Spielgestalter 31.12.2026)
    out.push(inst);
  }
  return out;
}

/** Ziel-ID und -Typ einer Karte, wie sie der Client für ihre Zone kennt (Support Zone: Brettseite). */
function zielFuer(engine, inst) {
  const basis = { owner: inst.owner, heroIdx: -1, cardName: inst.name, cardInstance: inst };
  if (inst.zone === 'area') {
    const platz = (engine.gs.areaZones?.[inst.owner] || []).indexOf(inst.name);
    return platz < 0 ? null : { ...basis, id: areaTargetId(inst.owner, platz), type: 'area', slotIdx: platz };
  }
  if (inst.zone === 'permanent') return { ...basis, id: `perm-${inst.owner}-${inst.counters?.permId || inst.id}`, type: 'perm' };
  if (inst.zone === 'surprise') return { ...basis, id: `surprise-${inst.owner}-${inst.heroIdx}`, type: 'surprise', heroIdx: inst.heroIdx };
  const seite = engine.physicalSide(inst);
  return { ...basis, id: `equip-${seite}-${inst.heroIdx}-${inst.zoneSlot}`, type: 'equip', owner: seite, heroIdx: inst.heroIdx, slotIdx: inst.zoneSlot, _erlaubteInstanzen: [inst.id] };
}

module.exports = {
  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
  activeIn: ['hero'],
  heroEffect: true,

  canActivateHeroEffect(ctx) {
    const engine = ctx._engine;
    return !engine.handZugangGesperrt(ctx.cardOwner) && _findOwnArtifactInstances(engine, ctx.cardOwner).length > 0;   // „cannot … add cards to your hand": nichts kann zurück
  },

  async onHeroEffect(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const ps = gs.players[pi];
    if (!ps) return false;
    const cardDB = engine._getCardDB();

    const artifacts = _findOwnArtifactInstances(engine, pi);
    if (artifacts.length === 0) return false;

    // Direct click-to-select on-board — highlight each own artifact's
    // support slot so the player clicks them individually. Confirm
    // button returns once 1+ are chosen.
    // Darion: ein Equip-Stapel ist EIN Platz (alle Karten teilen die Ziel-ID) — ein Ziel je Platz, dahinter alle seine Artefakte (`_erlaubteInstanzen`); die Rueckfrage der
    // Engine („welches?", bei „any number" Karte fuer Karte) setzt `cardInstance` und `_zusatzInstanzen` (`engine.gewaehlteInstanzen`). Gelesen wurde vorher nur EINE Karte je Platz.
    const targets = [];
    for (const inst of artifacts) {
      const neu = zielFuer(engine, inst);
      if (!neu) continue;
      const schon = targets.find(t => t.id === neu.id);
      if (schon) { schon._erlaubteInstanzen?.push(inst.id); continue; }
      targets.push(neu);
    }
    const selectedIds = await engine.promptEffectTarget(pi, targets, {
      title: CARD_NAME,
      description: 'Click your Artifacts on the board to return them to hand. Their combined Cost discounts your next Artifact this turn.',
      confirmLabel: '🌙 Recall!',
      confirmClass: 'btn-success',
      cancellable: true,
      maxTotal: artifacts.length,
      minRequired: 1,
    });
    if (!selectedIds || selectedIds.length === 0) return false;
    const chosenInsts = [];
    for (const id of selectedIds) {
      const ziel = targets.find(t => t.id === id);
      if (!ziel) continue;
      for (const inst of (ziel.type === 'equip' ? engine.gewaehlteInstanzen(ziel) : [ziel.cardInstance])) if (!chosenInsts.includes(inst)) chosenInsts.push(inst);
    }
    if (chosenInsts.length === 0) return false;

    let totalCost = 0;
    const returnedNames = [];
    const zurueck = [];
    for (const inst of chosenInsts) {
      const name = inst.name;
      const vorher = inst.zone;
      const cost = engine.getEffectiveCardData(inst)?.cost ?? cardDB[name]?.cost ?? 0;   // Race Boat Captain: 4 statt 12
      const platz = { inst, seite: engine.physicalSide(inst), heroIdx: inst.heroIdx, slot: inst.zoneSlot, zone: 'support' };
      // Bounce via actionMoveCard — flag _returnToHand routes it to hand.
      inst._returnToHand = true;
      await engine.actionMoveCard(inst, 'discard', -1, -1, { source: CARD_NAME, sourceOwner: pi, rueckgabeStapel: true });
      if (inst.zone === vorher) { delete inst._returnToHand; continue; }   // Bewegung verhindert: kein Rabatt für diese Karte
      if (inst.zone !== 'hand') continue;   // stattdessen gelöscht (Vampire on Fire …): nicht zurückgekehrt, kein Rabatt, keine Rückgabe
      totalCost += cost;
      returnedNames.push(name);
      zurueck.push(platz);
    }
    if (zurueck.length === 0) return true;

    // Apply / stack cost reduction.
    ps._nextArtifactCostReduction = (ps._nextArtifactCostReduction || 0) + totalCost;
    ps._nextArtifactCostReductionTurn = gs.turn;

    // Fire the batch hook so Teppes / Siphem tally once for the event.
    await engine.meldeRueckgabeAufHand(pi, zurueck, { returnedBy: pi, by: CARD_NAME });

    engine._broadcastEvent('play_zone_animation', {
      type: 'gold_sparkle', owner: ctx.cardHeroOwner ?? pi, heroIdx: ctx.cardHeroIdx, zoneSlot: -1,   // Styx 28.9.: Brettseite
    });
    engine.log('shu_chaku_discount', {
      player: ps.username, bounced: returnedNames, discount: totalCost,
    });
    engine.sync();
    return true;
  },
};
