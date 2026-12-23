// ═══════════════════════════════════════════
//  CARD EFFECT: "Racket Arrow"
//  Artifact (Reaction, cost 2)
//
//  Play in reaction to an Attack by a Hero you
//  control. Choose a Creature your opponent
//  controls and return it to its original
//  owner's hand.
//
//  Does NOT arm the attacker with anything —
//  this Arrow is pure "bounce at reaction time."
//  Damage modification is absent; if the Attack
//  was aimed at the bounced creature, the Attack
//  fizzles against a no-longer-present target.
//  (`executeAttack` re-reads the target at
//  damage-time, so a bounced creature simply
//  isn't there when the attack lands.)
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');
const { arrowTriggerCondition, noteArrowActivated } = require('./_arrows-shared');
const { returnSupportCreatureToHand } = require('./_deepsea-shared');

const CARD_NAME = 'Racket Arrow';

/** Eligible bounce targets: opponent-controlled Creatures on the board.
 *  Cardinal-immune creatures are STILL legal targets per the card text —
 *  the fizzle happens inside `returnSupportCreatureToHand` (absolute
 *  `_cardinalImmune` guard). */
function opponentCreatureTargets(engine, pi) {
  const oppIdx = engine.opponentOf(pi);
  const cardDB = engine._getCardDB();
  const out = [];
  for (const inst of engine.cardInstances) {
    if ((inst.controller ?? inst.owner) !== oppIdx) continue;   // Kontrolle statt Seite (Styx 28.9.)
    if (inst.zone !== 'support') continue;
    if (inst.faceDown) continue;
    if (engine.handZugangGesperrt(engine.kartenBesitzerVon(inst))) continue;   // Hand-Sperre des Besitzers: sie käme nicht auf die Hand
    const cd = engine.getEffectiveCardData(inst) || cardDB[inst.name];
    if (!cd || !hasCardType(cd, 'Creature')) continue;
    out.push({
      id: `equip-${engine.physicalSide(inst)}-${inst.heroIdx}-${inst.zoneSlot}`,
      type: 'equip', owner: engine.physicalSide(inst), heroIdx: inst.heroIdx, slotIdx: inst.zoneSlot,
      cardName: inst.name, cardInstance: inst,
    });
  }
  return out;
}

module.exports = {
  isReaction: true,
  isArrow: true,
  canActivate: () => false,

  reactionCondition: (gs, pi, engine, chainCtx) => {
    if (!arrowTriggerCondition(gs, pi, engine, chainCtx, { effektOhneAngriffsschaden: true })) return false;   // Als Ruling (Al 28.10.): der Rückholteil hängt nicht am Attack-Schaden
    // Also need at least one bounceable opponent Creature — otherwise
    // the reaction has literally nothing to do.
    return opponentCreatureTargets(engine, pi).length > 0;
  },

  resolve: async (engine, pi, _sel, _val, chain, _idx) => {
    // Update Darge's arrow-count stash even though we don't arm anything.
    noteArrowActivated(engine, pi, chain);

    const targets = opponentCreatureTargets(engine, pi);
    if (targets.length === 0) return false;

    const picked = await engine.promptEffectTarget(pi, targets, {
      maxTotal: 1,   // Einfachauswahl: ein Klick TAUSCHT das Ziel
      title: CARD_NAME,
      description: "Choose one of your opponent's Creatures to return to its owner's hand.",
      confirmLabel: '🎾 Return to Hand!',
      confirmClass: 'btn-warning',
      cancellable: false, // Discard already paid (artifact consumed on reaction-add).
      exclusiveTypes: true,
      maxPerType: { equip: 1 },
      types: ['creature'],   // W16d (A09-03): Kreatur-only -> „unaffected by effects that can't affect Heroes" (Bonded Companion) fällt heraus
    });
    if (!picked || picked.length === 0) return false;
    const target = targets.find(t => t.id === picked[0]);
    if (!target?.cardInstance) return false;

    // W64c: Kartentext "original OWNER's hand" - ausdruecklich die Hand des Besitzers (der allgemeine Bounce geht seit Al 23.10.2026 an den Kontrolleur).
    await returnSupportCreatureToHand(engine, target.cardInstance, CARD_NAME, { sourceOwner: pi, toPlayer: engine.kartenBesitzerVon(target.cardInstance) });
    engine.log('racket_arrow_bounce', {
      player: engine.gs.players[pi]?.username, target: target.cardName,
    });
    engine.sync();
    return true;
  },
};
