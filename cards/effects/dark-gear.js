// ═══════════════════════════════════════════
//  CARD EFFECT: "Dark Gear"
//  Artifact (Normal, 5 Gold base)
//
//  Conditions:
//  - Player controls no opponent-original creatures
//  - Opponent controls 1+ creatures
//  - Player has a free support zone (any hero, even dead)
//  - Player has gold >= creature level × cost
//
//  Effect:
//  1. Select an opponent's creature
//  2. Select a free support zone on your side
//  3. Pay gold (base cost × creature level)
//  4. Move creature to your zone, transfer control
//  5. Apply un-removable "dark_gear_negated" debuff
//     for rest of turn (clears negated on expiry)
//
//  v1444 (Als Ruling 26.9.): Die Negation ist UNVERHINDERBAR
//  (`unpreventable`) — kein Statuseffekt, Lunatic Golems Immunitaet
//  hebt sie nicht auf. Defending the Gate darf dagegen reagieren: der
//  Server fragt das Tor vor dem Aufloesen (Ziel in gegnerischer Support
//  Zone), `actionTransferCreature` notfalls noch einmal. Steht der
//  Schild, ist der Effekt auf die Kreatur negiert — die Kosten sind
//  bezahlt, die Kreatur bleibt, wo sie ist.
//
//  Animation: gear spin CW → card flies across → gear spin CCW
// ═══════════════════════════════════════════

const { hasNumericCreatureLevel } = require('./_hooks');
const { opponentOfGs } = require('./_opp');


/**
 * Get all free support zones for a player. Dark Gear places a stolen
 * Creature into any free Support Zone on the controller's side — the
 * destination Hero isn't relevant to the effect, so a column with no
 * Hero (or a dead Hero) still exposes its empty slots as legal
 * destinations. Matches the engine-wide "Creatures are independent
 * of their Hero" rule.
 */
function getFreeZones(gs, playerIdx, uebernahmeInst = null, engine = null) {
  const ps = gs.players[playerIdx];
  const zones = [];
  const eng = engine || gs._engineRef;
  for (let hi = 0; hi < (ps.heroes || []).length; hi++) {
    // W16d (A07-31): „A Hero can only have 1 Gigantisaur" - Helden, die schon einen tragen, sind für einen Gigantisaurier kein Ziel.
    if (uebernahmeInst && eng && eng.uebernahmeUnzulaessig(uebernahmeInst, playerIdx, playerIdx, hi) === 'gigantisaur_per_hero') continue;
    // Mehrzonen-Kreatur (Land Sharks, Turtle): nur Helden mit genug freien Zonen für ALLE ihre Zonen.
    if (uebernahmeInst && eng && eng.mehrzonenPlatzFehlt(uebernahmeInst, playerIdx, playerIdx, hi)) continue;
    const hero = ps.heroes[hi];
    const heroLabel = hero?.name
      ? (hero.hp <= 0 ? `${hero.name} (KO)` : hero.name)
      : `Column ${hi + 1}`;
    for (let si = 0; si < (ps.supportZones[hi] || []).length; si++) {
      const slot = (ps.supportZones[hi] || [])[si] || [];
      if (slot.length === 0) {
        zones.push({ heroIdx: hi, slotIdx: si, label: `${heroLabel} — Slot ${si + 1}` });
      }
    }
  }
  // ★ W63a (Al, 22.10.2026: Alices Effekt gilt fuer ALLE Platzierungs-Effekte; „erst die geteilte Zone, DANN die erste leere"): mit Alice-Teilung des Spielers
  // zaehlt auch die Zone einer GLEICHNAMIGEN Creature als „free" fuer die uebernommene Kreatur — geteilte zuerst.
  if (uebernahmeInst && eng) {
    return require('./_alice-shared').mitGeteilten(eng, playerIdx, uebernahmeInst.name, zones, { nachKontrolle: false, livingHeroesOnly: false, nurBasis: true });
  }
  return zones;
}

/**
 * Check if the player controls any creature originally owned by the opponent.
 *
 * IMPORTANT: must check `inst.originalOwner`, NOT `inst.owner`. When Dark
 * Gear's `actionTransferCreature` runs, it sets `inst.owner = toPlayerIdx`
 * so the creature physically renders on the new side (cardHeroOwner,
 * creatureCounters key, etc.). The "originally owned by the opponent"
 * test therefore needs the frozen `originalOwner` field — set in the
 * CardInstance constructor and never overwritten — to remain accurate
 * for chained Dark Gear plays.
 */
function hasOpponentCreatures(engine, playerIdx) {
  for (const inst of engine.cardInstances) {
    if (inst.controller !== playerIdx) continue;
    if (inst.zone !== 'support') continue;
    const origOwner = inst.originalOwner ?? inst.owner;
    if (origOwner !== playerIdx && engine._istKreaturenInstanz(inst)) return true;   // nur Creatures, keine ertauschten Ausrüstungen/Attachments
  }
  return false;
}

/**
 * Get opponent's creatures as targeting options.
 * Filtered by affordability (`engine.stufenArtefaktPreis`: level × 5 incl. Rusting Crystal, Rabatte, Kredit).
 */
function getStealableCreatures(engine, playerIdx, handIdx) {
  const oppIdx = engine.opponentOf(playerIdx);
  // Per-side non-damage shield (The Great Wall of Deri etc.). Dark
  // Gear is a non-damage targeting effect, so if opp controls any
  // shielder, NONE of opp's Creatures are valid targets — short-
  // circuit so the card is correctly grayed out in hand via
  // `getUnactivatableArtifacts` instead of opening an empty picker.
  if (engine._isSideNondamageShielded(oppIdx)) return [];
  const cardDB = engine._getCardDB();
  return engine.getCreatureTargets(oppIdx).filter(t => {
    const inst = t.cardInstance;
    if (inst && engine.isCreatureImmune(inst, 'targeting_immune')) return false;
    if (inst && engine.isCreatureImmune(inst, 'control_immune')) return false;
    // Als Ruling (Al 26.10., Dark Gear × Creepy Villager): „Control of this Creature cannot change" — ein Ziel, dessen Kontrolle feststeht, ist nicht waehlbar (statt Karte zu verbrauchen, ohne etwas zu uebernehmen).
    if (inst && engine.controlIsLocked(inst)) return false;
    if (inst && engine.uebernahmeUnzulaessig(inst, playerIdx) === 'only_control_1') return false;   // W16d (A07-31): „You can only control 1" (Brachion)
    if (inst && engine.mehrzonenPlatzFehlt(inst, playerIdx)) return false;   // Mehrzonen-Kreatur (Land Sharks, Turtle): ohne Held mit genug freien Zonen nicht uebernehmbar — nicht waehlbar, kein Verbrauch
    // Read the EFFECTIVE card data — instances may carry a per-instance
    // override (Biomancy Token: a Potion repurposed as a Creature/Token
    // with `_cardDataOverride.level = 0/1/2` based on its Biomancy
    // level). Without this, the lookup hits the static `cardDB` entry
    // for the underlying Potion (level: null), and `hasNumeric-
    // CreatureLevel` filters tokens out of the steal pool.
    const cd = (inst ? engine.getEffectiveCardData(inst) : null) || cardDB[t.cardName];
    // Dark Gear's cost scales with the target's level, so level-less
    // Creatures (Artifact-Creatures like Pollution Spewer) are NOT valid
    // targets — `hasNumericCreatureLevel` returns false for `level: null`,
    // filtering them out here and anywhere else that needs a numeric level.
    if (!hasNumericCreatureLevel(cd)) return false;
    const level = cd.level;   // stufe-ok: Kreatur (Kartentext: original level der Kreatur)
    const cost = engine.stufenArtefaktPreis(playerIdx, 'Dark Gear', level, handIdx);
    if (!engine.canAffordGold(playerIdx, cost, 'Dark Gear')) return false;   // Goldsperre, Kreditrahmen, Gratis-Rahmen
    t.level = level;   // stufe-ok: Kreatur (Zielwahl-Meta)
    t.cost = cost;
    return true;
  });
}

/** Preis abziehen (im Gratis-Rahmen 0) und melden. */
async function zahle(engine, pi, preis) {
  const gezahlt = await engine._payCardCost(pi, preis, { cardName: 'Dark Gear' });
  if (!(gezahlt > 0)) return;
  engine.log('gold_spent', { player: engine.gs.players[pi].username, amount: gezahlt, reason: 'Dark Gear' });
  engine._broadcastEvent('gold_change', { owner: pi, amount: -gezahlt });
}

module.exports = {
  // BORIS-SPERRE (Klausel 2): uebernimmt die Kontrolle ueber ein gegnerisches Ziel
  // Solange der Gegner einen wirksamen Boris hat, ist diese Karte
  // gar nicht erst aktivierbar. Siehe engine.borisBlockIdx.
  takesControlOfTargets: true,

  isTargetingArtifact: true,
  // The card's cost in cards.json (5) is the BASE cost — text says "this
  // Artifact's Cost is multiplied by the Creature's original level". The
  // resolve handler computes the price (`stufenArtefaktPreis`) and deducts it manually,
  // so the engine must NOT auto-deduct the base cost on top.
  manualGoldCost: true,

  canActivate(gs, pi, engine) {
    // Need engine reference — passed by the server for targeting artifacts
    const eng = engine || gs._engineRef;
    if (!eng) {
      // Fallback: check basic conditions without engine
      const oppIdx = opponentOfGs(gs, pi);
      const oppPs = gs.players[oppIdx];
      let hasOppCreatures = false;
      for (let hi = 0; hi < (oppPs?.heroes || []).length; hi++) {
        for (let si = 0; si < (oppPs?.supportZones?.[hi] || []).length; si++) {
          if ((oppPs.supportZones[hi][si] || []).length > 0) { hasOppCreatures = true; break; }
        }
        if (hasOppCreatures) break;
      }
      if (!hasOppCreatures) return false;
      if (getFreeZones(gs, pi).length === 0) return false;
      return true;
    }
    // Full check with engine
    if (hasOpponentCreatures(eng, pi)) return false;
    const targets = getStealableCreatures(eng, pi);
    if (targets.length === 0) return false;
    if (getFreeZones(gs, pi).length === 0) {
      // W63a: keine freie Zone — mit Alice-Teilung reicht die Zone einer GLEICHNAMIGEN Creature fuer ein Ziel
      if (!targets.some(t => getFreeZones(gs, pi, t.cardInstance, eng).length > 0)) return false;
    }
    return true;
  },

  getValidTargets(gs, pi, engine, handIdx) {
    const eng = engine || gs._engineRef;
    if (!eng) return [];
    if (hasOpponentCreatures(eng, pi)) return [];
    return getStealableCreatures(eng, pi, handIdx);
  },

  targetingConfig: {
    description: 'Select an opponent\'s Creature to take control of.',
    confirmLabel: '⚙️ Steal!',
    confirmClass: 'btn-danger',
    cancellable: true,
    exclusiveTypes: true,
    maxPerType: { equip: 1 },
    // Genau EIN Ziel. Ohne eigenes `maxTotal` deckelt der Server X-Kosten-Karten auf floor(Gold / Grundpreis) - bei weniger als 5 Gold waere
    // das 0, und die (kostenlose) Stufe-0-Kreatur liesse sich nicht mehr anklicken. Die Kosten (Stufe x 5) prueft `getStealableCreatures`.
    maxTotal: 1,
  },

  validateSelection: (selectedIds) => selectedIds && selectedIds.length === 1,

  animationType: 'dark_gear_spin_cw',

  resolve: async (engine, pi, selectedIds, validTargets) => {
    if (!selectedIds || selectedIds.length === 0) return { aborted: true };

    const target = validTargets.find(t => t.id === selectedIds[0]);
    if (!target) return { aborted: true };

    const gs = engine.gs;
    const ps = gs.players[pi];
    const oppIdx = engine.opponentOf(pi);
    const oppPs = gs.players[oppIdx];
    const cardDB = engine._getCardDB();
    // Match the effective-card-data lookup used in `getStealableCreatures`
    // so the cost computed here agrees with the cost shown by the
    // targeting filter (Biomancy Token's per-instance level override
    // would otherwise fall back to the underlying Potion's null level
    // and silently round to the `|| 1` default).
    const targetInst = target.cardInstance;
    const cd = (targetInst ? engine.getEffectiveCardData(targetInst) : null) || cardDB[target.cardName];
    const level = cd?.level != null ? cd.level : 1;   // stufe-ok: Kreatur (original level)
    const totalCost = engine.stufenArtefaktPreis(pi, 'Dark Gear', level, require('./_hand-resolve').getResolvingHandIndex(ps));

    // Final gold check (may have changed since canActivate)
    // Bezahlbarkeit inkl. Kreditrahmen (16.8.): ohne den blockiert
    // diese Zeile genau die Zahlung, die der Ziel-Waehler oben
    // bereits erlaubt hat — Als Book-of-Doom-Report.
    if (!engine.canAffordGold(pi, totalCost, 'Dark Gear')) {
      engine.log('dark_gear_fizzle', { player: ps.username, reason: 'insufficient_gold', cost: totalCost, gold: ps.gold });
      return { aborted: true };
    }

    // ── Defending the Gate (v1444) ──
    // Hat das Tor den Effekt schon abgewehrt, gibt es nichts zu
    // uebernehmen. Die Kosten gehoeren zum Spielen der Karte.
    if (engine._isGateShielded(engine.torSeite(target.cardInstance, oppIdx), pi)) {
      await zahle(engine, pi, totalCost);
      engine.log('dark_gear_fizzle', { player: ps.username, reason: 'defending_the_gate', creature: target.cardName });
      engine.sync();
      return true;
    }

    // Prompt for a free support zone on the player's side
    const freeZones = getFreeZones(gs, pi, target.cardInstance, engine);
    if (freeZones.length === 0) {
      engine.log('dark_gear_fizzle', { player: ps.username, reason: 'no_free_zones' });
      return { aborted: true };
    }

    let chosenZone;
    if (freeZones.length === 1) {
      chosenZone = freeZones[0];
    } else {
      const picked = await engine.promptGeneric(pi, {
        type: 'zonePick',
        zones: freeZones,
        title: 'Dark Gear — Placement',
        description: `Choose a Support Zone to place ${target.cardName} into.`,
        cancellable: false,
      });
      chosenZone = (picked && freeZones.find(z => z.heroIdx === picked.heroIdx && z.slotIdx === picked.slotIdx)) || freeZones[0];
    }

    // ── Pay gold ──
    await zahle(engine, pi, totalCost);

    // ── Animation phase 1: Gear spin CW on source ──
    engine._broadcastEvent('play_zone_animation', {
      type: 'dark_gear_spin_cw', owner: target.owner,
      heroIdx: target.heroIdx, zoneSlot: target.slotIdx,
    });
    engine.sync();
    await engine._delay(1500);

    // ── Move creature ──
    const inst = target.cardInstance || engine.cardInstances.find(c =>
      c.owner === oppIdx && c.zone === 'support' &&
      c.heroIdx === target.heroIdx && c.zoneSlot === target.slotIdx
    );
    if (!inst) return;

    const destHi = chosenZone.heroIdx;
    const destSi = chosenZone.slotIdx;

    // Transfer creature to player's control (handles zone move, animation, hooks, guardian sync)
    const transferResult = await engine.actionTransferCreature(inst, pi, destHi, destSi,
      { sourceName: 'Dark Gear', sourceOwner: pi });
    if (!transferResult.success) return true;   // Kosten sind bezahlt — Karte ist verbraucht

    // ── Animation phase 2: Gear spin CCW on destination ──
    engine._broadcastEvent('play_zone_animation', {
      type: 'dark_gear_spin_ccw', owner: pi,
      heroIdx: destHi, zoneSlot: destSi,
    });
    await engine._delay(1500);

    // ── Apply un-removable effect negation ──
    await engine.actionNegateCreature(inst, 'Dark Gear', {
      expiresAtTurn: gs.turn + 1,
      expiresForPlayer: engine.opponentOf(pi), // expires at start of OPPONENT's next turn (= end of this turn cycle)
      selfInflicted: true,
      unpreventable: true,   // v1444: kann NICHT verhindert werden
    });

    engine.log('dark_gear', {
      player: ps.username,
      creature: target.cardName,
      cost: totalCost,
      fromHero: oppPs.heroes[target.heroIdx]?.name,
      toHero: ps.heroes[destHi]?.name,
    });

    engine.sync();
    return true;
  },
};
