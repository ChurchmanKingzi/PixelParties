const { areaTargetId } = require('./_targeting-shared');
const { hasCardType } = require('./_hooks');
// ═══════════════════════════════════════════
//  CARD EFFECT: "Hammer Skeleton"
//  Creature (Summoning Magic Lv1, Skeletons) — 50 HP
//
//  You may once per turn choose a Spell attached to a Hero or an Area
//  in play and send it to the discard pile.
//
//  Targets:
//    • Attachment-subtype Spells living in any Hero's Support Zone
//      (either side).
//    • Area-zone cards (subtype: 'Area'), either side, any card type.
//
//  Resolution: actionDestroyCard, which routes the card through the
//  ON_CREATURE_DEATH / onCardLeaveZone pipeline → discard pile (NOT
//  the deleted pile, since the text says "send to the discard pile").
// ═══════════════════════════════════════════

const CARD_NAME = 'Hammer Skeleton';

/**
 * Walks both sides for valid Hammer Skeleton targets:
 *   • Attachment-subtype Spells (zone='support').
 *   • Areas of any card type in `gs.areaZones` (zone='area').
 * Skips immovable instances and ability-zone cards (those aren't
 * Spells and the rules text restricts to Spells + Areas).
 */
function collectTargets(engine) {
  const gs = engine.gs;
  const cardDB = engine._getCardDB();
  const targets = [];
  for (const inst of engine.cardInstances) {
    if (inst.counters?.immovable) continue;
    const cd = cardDB[inst.name];
    if (!cd) continue;
    const sub = (cd.subtype || '').toLowerCase();
    // W16c (A05-24): jeder Spell in einer Support Zone IST an den Helden angehaengt - nicht nur Subtyp 'Attachment', auch angehaengte
    // Surprises (Crimson Web: "attach this card to the attacker", Subtyp 'Surprise').
    if (inst.zone === 'support' && sub !== 'area') {
      if (!hasCardType(cd, 'Spell') || inst.faceDown) continue;
      const seite = engine.physicalSide(inst);   // Brettseite: eine an MEINEN Hero gelegte Crimson Web gehört dem Gegner
      targets.push({
        id: `equip-${seite}-${inst.heroIdx}-${inst.zoneSlot}`,
        type: 'equip',
        owner: seite, heroIdx: inst.heroIdx, slotIdx: inst.zoneSlot,
        cardName: inst.name, _cardInstance: inst,
      });
    } else if (inst.zone === 'area' && sub === 'area') {   // „an Area in play": jeder Kartentyp (Blood Rock: Attack, Smuggler's Pier: Artifact)
      // ★ v1054: JEDE Area der Zone ist ihr eigenes Ziel. Der frühere
      // Filter auf den obersten Eintrag stammt aus der Zeit, als eine
      // Seite nur eine Area halten konnte — seit „Spatial Crevice"
      // machte er die unteren unauswählbar, und die Wahl landete
      // stumm auf der obersten. Die ID trägt den Stapelplatz.
      const arr = gs.areaZones?.[inst.owner] || [];
      const stapelPlatz = arr.indexOf(inst.name);
      if (stapelPlatz < 0 || engine.areaUnentfernbar(inst)) continue;
      targets.push({
        id: areaTargetId(inst.owner, stapelPlatz),
        type: 'area', owner: inst.owner, heroIdx: -1,
        cardName: inst.name, _cardInstance: inst,
      });
    }
  }
  return targets;
}

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'hammer_skeleton_smash' }, impactMs: 800,   // Treffer des kleinen Hammers (app-fx-57: Bild 24 bei 30 Hz)
  },

  activeIn: ['support'],
  creatureEffect: true,
  requiresTarget: true,
  blindedEigeneZiele: ({ engine, pi }) => collectTargets(engine).some(t => engine.zielSeite(t, t.owner) === pi),

  canActivateCreatureEffect(ctx) {
    return collectTargets(ctx._engine).length > 0;
  },

  async onCreatureEffect(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    const targets = collectTargets(engine);
    if (targets.length === 0) return false;

    const picked = await engine.promptEffectTarget(pi, targets, {
      maxTotal: 1,   // Einfachauswahl: ein Klick TAUSCHT das Ziel
      title: CARD_NAME,
      description: 'Pick a Spell attached to a Hero or an Area in play. Send it to the discard pile.',
      confirmLabel: '🔨 Smash!',
      confirmClass: 'btn-danger',
      cancellable: true,
      exclusiveTypes: true,
      maxPerType: { equip: 1, area: 1 },
    });
    if (!picked || picked.length === 0) return false;
    const sel = targets.find(t => t.id === picked[0]);
    if (!sel?._cardInstance) return false;

    // Eigene Hammer-Animation (app-fx-57, `hammer_skeleton_smash`): kleiner rostiger Hammer mit Knochenstiel, von rechts, Heftigkeit 0,35 — gleiche Nagel-Mechanik
    // wie Magic Hammer (untere Zonenkante = Bodenlinie). Das Ziel (Support-Slot bzw. Area-Zone) löst `play_zone_animation` über (owner, heroIdx, zoneSlot) bzw. `zoneType: 'area'` auf.
    // (Der frühere `h: 40`-Kniff für Areas entfällt: die Animation setzt auf der Oberkante des Ziels auf.)
    if (sel.type === 'area') {
      engine._broadcastEvent('play_zone_animation', {
        type: 'hammer_skeleton_smash',
        owner: sel.owner,
        heroIdx: -1, zoneSlot: -1,
        zoneType: 'area',
      });
    } else {
      engine._broadcastEvent('play_zone_animation', {
        type: 'hammer_skeleton_smash',
        owner: sel.owner,
        heroIdx: sel.heroIdx,
        zoneSlot: sel.slotIdx,
      });
    }
    // Der Schlag landet bei ca. 0,8 s, danach der Hit-Stop: Schaden/Zerstörung bei ca. 1,0 s (inkl. Vorlauf des Mountens).
    await engine._delay(1000);

    // Area protection window — Wowhalla & any future Area protector
    // gets a chance to negate before the destroy lands.
    if (sel.type === 'area') {
      const negated = await engine.tryAreaProtection(
        sel._cardInstance,
        { name: CARD_NAME, owner: pi, heroIdx: ctx.cardHeroIdx },
        pi,
      );
      if (negated) {
        engine.log('hammer_skeleton_negated_by_area', { card: sel.cardName });
        engine.sync();
        return true;
      }
    }

    await engine.actionDestroyCard(
      { name: CARD_NAME, owner: pi, heroIdx: ctx.cardHeroIdx },
      sel._cardInstance,
    );
    engine.log('hammer_skeleton', {
      player: engine.gs.players[pi]?.username,
      destroyed: sel.cardName,
      zone: sel._cardInstance.zone,
    });
    engine.sync();
    return true;
  },
};
