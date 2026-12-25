// ═══════════════════════════════════════════
//  CARD EFFECT: "Cloud Pillow"
//  Artifact (Normal, 4 Gold) — Choose a living
//  target (Hero or Creature) you control. That
//  target gets "Cloudy" buff until the start of
//  your next turn (after Poison/Burn).
//
//  Cloudy: all damage taken is halved (rounded
//  up). Damage that cannot be reduced (Ida) is
//  NOT affected.
//
//  Uses the generic buff system:
//  - Heroes: hero.buffs.cloudy
//  - Creatures: inst.counters.buffs.cloudy
// ═══════════════════════════════════════════

/** Der Buff endet zu Beginn des NÄCHSTEN Zuges des Wirkers. */
const fristZug = (gs, pi) => gs.turn + (gs.activePlayer === pi ? 2 : 1);

module.exports = {
  // evaluateThroughTurnEnd (Al-Diagnose: 614× verfügbar, 4× gespielt):
  // Pillows Wert liegt im RESTZUG — es halbiert den Recoil der danach
  // gespielten Selbstschadens-Karten (Phoenix Tackle, Victory Phoenix
  // Cannon, Fire Bolts) plus den Schaden im Gegnerzug. Das Sofort-Gate
  // sah nur "−4 Gold, −1 Handkarte, Buff-Marker" und lehnte ab. Mit
  // Bewertung bis Zugende spielt der Rollout die Attacken MIT halbem
  // Recoil und der Wert wird sichtbar. (Der Pass-Zeitpunkt stimmt
  // bereits: Artifacts laufen in MP1, VOR der Action Phase.)
  cpuMeta: { evaluateThroughTurnEnd: true },
  isTargetingArtifact: true,

  canActivate(gs, pi, engine) {
    // Ausgegraut, wenn es kein wählbares Ziel gibt (alle eigenen Helden und Creatures schon ebenso lange „Cloudy").
    const eng = engine || gs._engineRef;
    if (eng) return module.exports.getValidTargets(gs, pi, eng).length > 0;
    // Kontrolle statt Seite (Styx 28.9.) — wie engine.heroSideOf
    for (let p = 0; p < (gs.players || []).length; p++) {
      for (const hero of (gs.players[p]?.heroes || [])) {
        if (!hero?.name || hero.hp <= 0) continue;
        const seite = hero.charmedBy ?? hero.permaControlBy ?? p;
        if (seite === pi) return true;
      }
    }
    return false;
  },

  getValidTargets(gs, pi, engine) {
    if (!engine) return [];
    // Kontrolle statt Seite (Styx 28.9.) — „a target you control"
    const schonSoLange = (buff) => !!buff && !(buff.expiresAtTurn < fristZug(gs, pi));   // „Cloudy" nur bis Zugende (Cloud in a Bottle): das Kissen verlängert es
    const heroes = engine.heroesControlledBy(pi)
      .filter(({ hero }) => hero.hp > 0 && !schonSoLange(hero.buffs?.cloudy))
      .map(({ physOwner, heroIdx, hero }) => ({
        id: `hero-${physOwner}-${heroIdx}`, type: 'hero', owner: physOwner, heroIdx, cardName: hero.name,
      }));
    // Schon „Cloudy“ = kein Ziel, wie bei den Helden (ein zweites Kissen bewirkt nichts).
    const creatures = engine.getCreatureTargets(pi).filter(t => !schonSoLange(t.cardInstance?.counters?.buffs?.cloudy));
    return [...heroes, ...creatures];
  },

  targetingConfig: {
    description: 'Choose a target you control to give Cloudy (half damage).',
    confirmLabel: '☁️ Cloud Up!',
    confirmClass: 'btn-success',
    cancellable: true,
    greenSelect: true,
    exclusiveTypes: true,
    maxPerType: { hero: 1, equip: 1 },
  },

  validateSelection: (selectedIds) => selectedIds && selectedIds.length === 1,

  animationType: 'cloud_gather',

  resolve: async (engine, pi, selectedIds, validTargets) => {
    if (!selectedIds || selectedIds.length === 0) return false;

    const target = validTargets.find(t => t.id === selectedIds[0]);
    if (!target) return false;

    const gs = engine.gs;
    const expiresTurn = fristZug(gs, pi);

    if (target.type === 'hero') {
      const hero = gs.players[target.owner]?.heroes?.[target.heroIdx];   // physische Spalte
      if (!hero?.name || hero.hp <= 0) return false;

      await engine.actionAddBuff(hero, target.owner, target.heroIdx, 'cloudy', {
        sourceOwner: pi,   // v1067: Quelle ist Pflicht (siehe _affected-shared)
        expiresAtTurn: expiresTurn,
        expiresForPlayer: pi,
        fristBeginn: true,   // W68a: „until the beginning of your next turn"
        source: 'Cloud Pillow',
        addAnim: 'cloud_gather',
        removeAnim: 'cloud_disperse',
      });
    } else if (target.type === 'equip') {
      // Die Creature steht dort, wo das ZIEL liegt (`target.owner` = Brettseite) — nicht zwingend auf der eigenen Seite: eine kontrollierte
      // Creature kann in der gegnerischen Spalte stehen. Mit `c.owner === pi` traf der Schutz dann die eigene Creature am gleichen Platz oder niemanden.
      const seite = target.owner ?? pi;
      const inst = engine.cardInstances.find(c => target.cardInstance && c.id === target.cardInstance.id && c.zone === 'support')
        || engine.cardInstances.find(c =>
          c.zone === 'support' && engine.physicalSide(c) === seite &&
          c.heroIdx === target.heroIdx && c.zoneSlot === target.slotIdx
        );
      if (!inst) return false;

      await engine.actionAddCreatureBuff(inst, 'cloudy', {
        sourceOwner: pi,
        expiresAtTurn: expiresTurn,
        expiresForPlayer: pi,
        fristBeginn: true,
        source: 'Cloud Pillow',
        addAnim: 'cloud_gather',
        removeAnim: 'cloud_disperse',
      });
    }

    engine.log('cloud_pillow', { player: gs.players[pi].username, target: target.cardName });
    await engine._delay(800);
    return true;
  },
};
