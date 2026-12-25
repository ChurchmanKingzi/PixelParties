// ═══════════════════════════════════════════
//  CARD EFFECT: "Arcane Lamp"
//  Artifact (Normal, Cost 6)
//
//  Choose a target your opponent controls and
//  Burn it for the rest of the game. "Target"
//  covers both Heroes and face-up Creatures on
//  the opponent's side. Burn is permanent —
//  doesn't auto-expire at end of turn — but is
//  still cleansable by Beer / Tea / Cure (same
//  rule Heat Wave / Mountain Tear River apply).
//
//  Wiring:
//    • Targeting Artifact — `getValidTargets`
//      enumerates opponent heroes (alive, not
//      already burned) and opponent face-up
//      Creatures (not already burned).
//    • Already-Burned targets are filtered out
//      so the player can't waste the play.
//    • ★ Spielgestalter-Entscheidung 17.11.2026
//      (Warnungsprinzip): gegen Brand immune Ziele
//      (burn_immune, Charme, Cardinal Beasts …,
//      Helden UND Kreaturen) bleiben WAEHLBAR — die
//      Zielwahl warnt („… is immune to burning and
//      will not be affected."), der Brand verpufft,
//      die Karte ist verbraucht. Die CPU waehlt sie
//      nicht (`engine.markiereStatusWirkungslos`).
//    • Hero burn applies via `addHeroStatus(...,
//      { permanent: true })` — fires
//      `onStatusApplied` so Luna Pele's
//      draw-on-burn picks it up.
//    • Creature burn writes `inst.counters.burned
//      = true` directly, matching Heat Wave's
//      creature path. (Creature status writes
//      don't fire `onStatusApplied` today, so
//      Luna Pele's hook won't trigger on creature
//      targets — same scope limitation noted in
//      her file.)
// ═══════════════════════════════════════════

const { opponentOfGs } = require('./_opp');

const CARD_NAME = 'Arcane Lamp';

// Spielgestalter-Entscheidung 17.11.2026: Immunitaeten (burn_immune, Charme, Tearing-Mountain-Ausnahme …) nehmen den Helden NICHT mehr aus der Liste — nur tot/schon brennend.
// Ob der Brand landen wird, meldet `engine.statusWirkungslosHinweis` (Warnung im Picker); `addHeroStatus` weist ihn bei Immunitaet ab (verpufft).
// W16e (F01-20): `statuses.immune` (Auftau-Puffer) schuetzt nur vor Frozen/Stunned/Negated/Bound (`CC_STATUSES`), nicht vor Brand.
function heroCanBeBurned(hero) {
  if (!hero?.name || hero.hp <= 0) return false;
  if (hero.statuses?.burned) return false;
  return true;
}

/** Helden, die `oi` kontrolliert (ohne Engine: physische Spalte). */
function gegnerHelden(gs, oi, engine) {
  if (engine?.heroesControlledBy) return engine.heroesControlledBy(oi);
  return (gs.players[oi]?.heroes || []).map((hero, heroIdx) => ({ physOwner: oi, heroIdx, hero }));
}

module.exports = {
  // ★ Welle 12 (B-06, Al: „Eine Karte, deren Effekt komplett nutzlos wäre, ist nicht spielbar."): trifft NUR den Gegner — gegen den durch die
  // Erste-Runden-Immunität geschützten Spieler unspielbar (Karte bleibt auf der Hand, keine Aktion/Kosten/Einmal-Stempel; `engine.ersterZugGeschuetzt`).
  blockedByFirstTurnProtection: true,
  isTargetingArtifact: true,

  canActivate(gs, pi, engine) {
    const oi = opponentOfGs(gs, pi);
    const ops = gs.players[oi];
    if (!ops) return false;

    // At least one hero target? Kontrolle statt Seite (Styx 28.9.)
    for (const { hero: h } of gegnerHelden(gs, oi, engine)) {
      if (heroCanBeBurned(h)) return true;
    }
    // Or at least one creature target? Immune Creatures (Cardinal Beasts,
    // burn_immune, …) stay valid targets — the actual Burn application
    // fizzles in `resolve` via `canApplyCreatureStatus`.
    if (engine) {
      const cardDB = engine._getCardDB();
      for (const inst of engine.cardInstances) {
        if (inst.zone !== 'support') continue;
        if ((inst.controller ?? inst.owner) !== oi) continue;
        if (inst.counters?.burned) continue;
        const cd = engine.getEffectiveCardData(inst) || cardDB[inst.name];
        if (!cd || !engine.isChoosableAsCreature(inst, cd)) continue;
        if (!inst.faceDown) return true;   // Spielgestalter-Entscheidung 17.11.2026: Immunitaet filtert nicht mehr (`canTargetForStatus`)
      }
    }
    return false;
  },

  getValidTargets(gs, pi, engine) {
    const oi = opponentOfGs(gs, pi);
    const ops = gs.players[oi];
    const targets = [];
    if (!ops) return targets;

    // Kontrolle statt Seite (Styx 28.9.) — IDs bleiben physisch.
    for (const { physOwner, heroIdx: hi, hero: h } of gegnerHelden(gs, oi, engine)) {
      if (!heroCanBeBurned(h)) continue;
      targets.push({
        id: `hero-${physOwner}-${hi}`,
        type: 'hero', owner: physOwner, heroIdx: hi,
        cardName: h.name,
      });
    }
    if (engine) {
      const cardDB = engine._getCardDB();
      for (const inst of engine.cardInstances) {
        if (inst.zone !== 'support') continue;
        if ((inst.controller ?? inst.owner) !== oi) continue;
        if (inst.counters?.burned) continue;
        const cd = engine.getEffectiveCardData(inst) || cardDB[inst.name];
        if (!cd || !engine.isChoosableAsCreature(inst, cd)) continue;
        if (inst.faceDown) continue;   // verdeckte Karten sind kein Ziel (`canTargetForStatus`); Immunitaet filtert nicht mehr (Spielgestalter-Entscheidung 17.11.2026)
        targets.push({
          id: `equip-${inst.owner}-${inst.heroIdx}-${inst.zoneSlot}`,
          type: 'equip',
          owner: inst.owner, heroIdx: inst.heroIdx, slotIdx: inst.zoneSlot,
          cardName: inst.name, cardInstance: inst,
        });
      }
    }
    // Immune Ziele markieren (`wirkungslos`): der Picker warnt, die CPU wählt sie nicht.
    if (engine?.markiereStatusWirkungslos) engine.markiereStatusWirkungslos(targets, 'burned', pi, CARD_NAME);
    return targets;
  },

  targetingConfig: {
    description: "Choose a target your opponent controls to Burn for the rest of the game.",
    confirmLabel: '🔥 Burn!',
    confirmClass: 'btn-danger',
    cancellable: true,
    exclusiveTypes: false,
    maxPerType: { hero: 1, equip: 1 },
    maxTotal: 1,   // „a target": der zweite Klick wechselt das Ziel
  },

  validateSelection(selectedIds /*, validTargets */) {
    return Array.isArray(selectedIds) && selectedIds.length === 1;
  },

  animationType: 'flame_strike',

  async resolve(engine, pi, selectedIds, validTargets) {
    if (!selectedIds || selectedIds.length === 0) return { cancelled: true };
    const target = validTargets.find(t => t.id === selectedIds[0]);
    if (!target) return { cancelled: true };

    const ps = engine.gs.players[pi];

    if (target.type === 'hero') {
      const hero = engine.gs.players[target.owner]?.heroes?.[target.heroIdx];
      if (!heroCanBeBurned(hero)) return { cancelled: true };   // tot/schon brennend: abgebrochen; Immunitaet verpufft dagegen (`addHeroStatus` weist den Brand ab, Karte verbraucht)
      await engine.addHeroStatus(target.owner, target.heroIdx, 'burned', {
        permanent: true,
        appliedBy: pi,
      });
    } else if (target.cardInstance) {
      const inst = engine.cardInstances.find(c => c.id === target.cardInstance.id);
      if (!inst || inst.zone !== 'support') return { cancelled: true };
      // The `canApplyCreatureStatus` gate now includes the generic
      // omni-immune check (Cardinal Beasts, future omni-immune
      // creatures), so failed applications fizzle here without
      // cancelling the resolve. The standard `potion_resolved`
      // broadcast still plays the flame_strike animation on the picked
      // target — animation always happens, only the Burn write is
      // skipped on omni-immune targets.
      const burnApplied = await engine.applyCreatureStatus(inst, 'burned', {
        sourceOwner: pi,
        source: CARD_NAME,
      });
      if (burnApplied) {
        engine.log('creature_burned', {
          card: inst.name, owner: inst.owner, by: CARD_NAME,
        });
      } else {
        engine.log('arcane_lamp_fizzle', {
          card: inst.name, owner: inst.owner, by: CARD_NAME,
        });
      }
    }

    engine.log('arcane_lamp', {
      player: ps?.username, target: target.cardName,
    });
    engine.sync();
    return true;
  },

  cpuMeta: {
    // Welche Statuszustaende legt diese Karte an? Deckneutraler
    // Vertrag — Formen, die Zaehler aus einem Status ziehen
    // (Flamebathed/Burn, Swampborne/Poison), fragen darueber ab,
    // ob ein passender Applier zur Hand ist. Kartentext: "Choose a target your opponent controls and Burn it."
    appliesStatuses: ['burned'],
  },
};
