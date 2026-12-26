// ═══════════════════════════════════════════
//  CARD EFFECT: "Cool Repair"
//  Artifact (Normal, Cost 1)
//
//  "Choose an equippable Artifact from your discard pile and equip it
//   to a Hero you control without paying its Cost. This Artifact's
//   Cost becomes half the equipped Artifact's Cost (rounded up)."
//   (Text v669, Al 30.8.: der „since the beginning of your last turn"-
//   Filter ist gestrichen — der Turn-Snapshot liess frisch abgelegte
//   Karten nie zu.)
//
//  Nicht mehr `isTargetingArtifact` (v669): der vorgeschaltete
//  Bestaetigungsdialog war ueberfluessig, die Galerie hat ihren
//  eigenen Cancel — ein Abbruch dort liefert `{ cancelled: true }`,
//  der Server laesst die Karte dann in der Hand und zahlt nichts.
//  `manualGoldCost`: den halben Preis zahlt die Karte selbst, erst
//  nachdem der Zielplatz steht.
//
//  Beim Anlegen setzt sie `inst.counters._viaCoolRepair` — Cool Tech
//  Jetpack bleibt nur ueber diesen Weg liegen.
// ═══════════════════════════════════════════
const { loadCardEffect } = require('./_loader');
const { getCardDB: _getCardDB } = require('./_card-db');
// W28a (Al, 21.10.2026: „'you control' = aktuelle Kontrolle, nicht Besitzer"): „a Hero you control" = die EINE Auslegungsstelle fuer Effekt-Ausruester
// (`_equip-shared.js`): eigene Helden ohne die abgegebenen, plus uebernommene Gegnerhelden mit Recht `ausruesten` (Regel 29.9.).
const { ausruestTraegerMitSeite, waehleAusruestPlatz, preisAmTraeger } = require('./_equip-shared');
const { ablageAusgangGesperrt } = require('./_pfad-shared');

// ─── MODULE-LEVEL CARD DB (cached) ───────

/** Count occurrences of a card name in an array. */
function _countIn(arr, name) {
  let n = 0;
  for (const x of arr) if (x === name) n++;
  return n;
}

// ─── EQUIP ELIGIBILITY ───────────────────

/** Check if a card name is an Equipment Artifact by card data. */
function _isEquipByData(cardName) {
  const cardDB = _getCardDB();
  const cd = cardDB[cardName];
  if (!cd) return false;
  return (cd.subtype || '').toLowerCase() === 'equipment';
}

/** Check if a player controls at least 1 living hero with a free base Support Zone (W28a: nach Kontrolle, `_equip-shared`). */
function _hasHeroWithFreeZone(ps, engine, pi) {
  if (engine) {
    for (const { physOwner, heroIdx, hero } of engine.heroesControlledBy(pi)) {
      if (!hero?.name || hero.hp <= 0) continue;
      for (let si = 0; si < require('./_hooks').grundZonen(engine.gs.players[physOwner], heroIdx); si++) if (!engine.supportSlotBelegt(physOwner, heroIdx, si)) return true;
      if (require('./_moana-shared').neueKarteDarf(engine) && (engine.gs.players[physOwner].supportZones[heroIdx] || []).some((z, si) => si >= 3 && !engine.supportSlotBelegt(physOwner, heroIdx, si))) return true;   // Tempeste Moana: auch eine Zusatzzone
      if (require('./_equip-stack-shared').hatStapelPlatz(engine, physOwner, heroIdx)) return true;   // Darion: der Equip-Stapel nimmt weitere auf
    }
    return false;
  }
  for (let hi = 0; hi < (ps.heroes || []).length; hi++) {
    const hero = ps.heroes[hi];
    if (!hero?.name || hero.hp <= 0) continue;
    for (let si = 0; si < require('./_hooks').grundZonen(ps, hi); si++) {
      if (((ps.supportZones[hi] || [])[si] || []).length === 0) return true;
    }
  }
  return false;
}

/** „This Artifact's Cost becomes half the equipped Artifact's Cost": an diesem Helden (Idej Swords kosten am passenden Lord 0, Fern halbiert, Tsu'Ki −10). Rusting Crystal verdoppelt diesen Preis von Cool Repair. */
function _halberPreis(engine, pi, cd, seite, heroIdx) {
  const halb = Math.ceil(preisAmTraeger(engine, pi, cd, cd.cost || 0, seite, heroIdx, { heldRabatte: true }) / 2);
  const preis = require('./_crystals-shared').applyRustingCrystalCostMultiplier(engine.gs, pi, 'Cool Repair', halb, engine);
  return Math.max(0, preis - engine.artefaktRabatt(pi, 'Cool Repair', require('./_hand-resolve').getResolvingHandIndex(engine.gs.players[pi])));   // Play Money, Shu'Chaku …
}

/**
 * Build deduplicated gallery of eligible equips from the player's discard pile.
 * Each entry: { name, cost, count } where count = eligible copies.
 */
function _buildEligibleGallery(gs, pi, engine) {
  const ps = gs.players[pi];
  const cardDB = _getCardDB();
  if (engine && ablageAusgangGesperrt(engine, pi)) return [];   // Knight of Kings [B] & Co.: nichts verlässt die Ablage — Karte grau
  const gold = ps.gold || 0;
  const seen = new Map(); // cardName → { cost, count }

  for (const cardName of (ps.discardPile || [])) {
    if (!_isEquipByData(cardName)) continue;
    const cd = cardDB[cardName];
    const equipCost = cd.cost || 0;
    if (!engine && Math.ceil(equipCost / 2) > gold) continue;

    // W16e (F01-01): nur Ausruestung, die irgendein eigener Held tragen darf (`canEquipToHero`: Crusader's, Grimoire, Cloak …).
    // Dazu muss der halbe Preis an ihm bezahlbar sein (inkl. Kreditrahmen).
    let repairCost = Math.ceil(equipCost / 2);
    if (engine) {
      const preise = ausruestTraegerMitSeite(engine, pi, cardName).map(h => _halberPreis(engine, pi, cd, h.seite, h.heroIdx)).filter(p => engine.canAffordGold(pi, p, 'Cool Repair'));
      if (preise.length === 0) continue;
      repairCost = Math.max(...preise);   // Anzeige: der übliche Preis; am passenden Lord ist er 0
    }

    if (seen.has(cardName)) continue; // Dedup — count handled below
    seen.set(cardName, { cost: equipCost, repairCost, count: _countIn(ps.discardPile, cardName) });
  }

  return [...seen.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([name, data]) => ({
      name,
      source: 'discard',
      cost: data.cost,
      repairCost: data.repairCost,
      count: data.count,
    }));
}

// ─── MODULE EXPORTS ──────────────────────

module.exports = {
  // ── CPU: Ziel-Intercept (Shield-of-Life-Klasse) ──────────────────
  // Cancellable Utility-Ziel ohne baseDamage fällt sonst auf den
  // Engine-Decline durch. Politik: Equip-Ziel = erster eigener Held (Standard-Equip-Bias greift über die Galerie davor)
  cpuResponse(engine, kind, payload) {
    if (kind !== 'effectTarget') return undefined;
    const vt = payload?.validTargets || [];
    if (vt.length === 0) return undefined;
    const pick = vt[0];
    return [typeof pick === 'object' ? pick.id : pick];
  },


  manualGoldCost: true,
  activeIn: ['hand'],

  canActivate(gs, pi, engine) {
    const ps = gs.players[pi];
    // X-Kosten (halber Preis der ausgerüsteten Karte): ein kostenloses Artefakt kostet 0 - die Hand graut die Karte darum nicht am
    // Grundpreis 1 aus (`selfPricedArtifacts`, server.js); die Galerie unten filtert nach den echten Kosten.
    if (!_hasHeroWithFreeZone(ps, engine, pi)) return false;
    const gallery = _buildEligibleGallery(gs, pi, engine);
    return gallery.length > 0;
  },

  resolve: async (engine, pi) => {
    const gs = engine.gs;
    const ps = gs.players[pi];
    const cardDB = _getCardDB();

    // ── Step 1: Build eligible equip gallery ──
    const gallery = _buildEligibleGallery(gs, pi, engine);
    if (gallery.length === 0) return { cancelled: true };

    // Show card gallery with cost info
    const result = await engine.promptGeneric(pi, {
      type: 'cardGallery',
      cards: gallery,
      title: 'Cool Repair',
      description: 'Choose an Equipment Artifact to recover from your discard pile.',
      cancellable: true,
    });

    if (!result || result.cancelled || !result.cardName) return { cancelled: true };

    const equipName = result.cardName;
    const cd = cardDB[equipName];
    if (!cd) return { cancelled: true };
    if (!ps.discardPile.includes(equipName)) return { cancelled: true };
    if (!_isEquipByData(equipName)) return { cancelled: true };

    // ── Step 2: Calculate and check dynamic cost ──
    // Der Preis hängt am Träger (Idej Swords): wählbar sind nur Helden, an denen er bezahlbar ist (inkl. Kreditrahmen).
    const preisAn = (seite, hi) => _halberPreis(engine, pi, cd, seite, hi);
    const bezahlbar = (seite, hi) => engine.canAffordGold(pi, preisAn(seite, hi), 'Cool Repair');
    const preise = [...new Set(ausruestTraegerMitSeite(engine, pi, equipName).filter(h => bezahlbar(h.seite, h.heroIdx)).map(h => preisAn(h.seite, h.heroIdx)))].sort((a, b) => a - b);
    if (preise.length === 0) {
      engine.log('cool_repair_no_gold', { player: ps.username, needed: Math.ceil((cd.cost || 0) / 2), have: ps.gold || 0 });
      return { cancelled: true };
    }

    // ── Step 3: Select destination hero + support zone ──
    // W28a: Traeger = Helden, die `pi` KONTROLLIERT (`_equip-shared`: abgegebener eigener Held nein, uebernommener Gegnerheld mit Recht `ausruesten` ja);
    // `platz.seite` = Brettseite des Traegers. (Titel bleibt „Cool Repair" fuer den Skript-Dispatch der CPU.)
    const negVorher = engine.negationsStand();
    const platz = await waehleAusruestPlatz(engine, pi, equipName, {
      title: 'Cool Repair',
      description: `Select a Support Zone to equip ${equipName} to. (Cost: ${preise.join('G or ')}G${preise.length > 1 ? ', depending on the Hero' : ''})`,
      filter: bezahlbar,
      confirmLabel: '🔧 Equip!',
    });
    if (!platz) {
      if (!engine.negiertSeit(negVorher)) return { cancelled: true };
      if (preise[0] > 0) await engine._payCardCost(pi, preise[0], { cardName: 'Cool Repair' });   // in der Zielwahl negiert (Party Crasher): gespielt, der Preis bleibt bezahlt
      return true;
    }
    const destHeroIdx = platz.heroIdx;
    const destSlot = platz.slot;
    const destSeite = platz.seite;
    const repairCost = preisAn(destSeite, destHeroIdx);
    const dps = gs.players[destSeite];

    // Final validation: slot still free? (Darion: der Equip-Stapel des Helden nimmt weitere Equips auf — dort ist „belegt" der Normalfall.)
    if (((dps.supportZones[destHeroIdx] || [])[destSlot] || []).length > 0
        && engine.equipPflichtPlatz(destSeite, destHeroIdx, equipName) !== destSlot) return { cancelled: true };

    // ── Step 4: Deduct dynamic gold cost ──
    if (repairCost > 0) {
      await engine.mitReservierterZone(destSeite, destHeroIdx, destSlot, () => engine._payCardCost(pi, repairCost, { cardName: 'Cool Repair' }));   // der Platz ist vergeben (Criminal Monkee)
      engine.log('gold_spend', { player: ps.username, amount: repairCost, total: ps.gold, for: 'Cool Repair' });
    }

    // ★ W15a (Al, R3 und Regel W14a Q5): Ausrüsten PER EFFEKT — Resistance des Trägers fängt es ab (vor jeder Kartenbewegung; die Ausrüstung bleibt in der Ablage).
    // Cool Repair ist gespielt, die Kosten sind bezahlt.
    if (await engine.heroNonDamageEffectBlocked(destSeite, destHeroIdx, 'equip', { sourceOwner: pi, source: 'Cool Repair' })) {
      engine.log('cool_repair_blocked', { player: ps.username, equip: equipName, hero: dps.heroes[destHeroIdx]?.name, goldPaid: repairCost });
      engine.sync();
      return true;
    }

    // ── Step 5: Remove equip from discard pile ──
    const _taken_discardIdx = await engine.takeFromPile(ps, 'discard', equipName, { source: 'cool-repair' });   // v820: Stapel-Schicht
    if (!_taken_discardIdx) return { cancelled: true };

    // ── Step 6: Place equip in support zone ──
    engine.zoneEinsetzen(dps, destHeroIdx, destSlot, equipName);

    // Track as card instance (W28a: auf der Brettseite des Traegers; die Karte gehoert weiter `pi`, Regel 29.9.)
    const inst = engine._trackCard(equipName, destSeite, 'support', destHeroIdx, destSlot);
    if (destSeite !== pi) inst.originalOwner = pi;
    engine.einmalProSpielStempeln(pi, equipName);   // „You can only play 1 … per game": auch das Anlegen per Effekt (die Prüfung steht in `istAusruestTraeger`)
    // v668: Herkunftsmarke — Cool Tech Jetpack bleibt NUR liegen, wenn es
    // ueber Cool Repair kam („except with the effect of Cool Repair").
    inst.counters._viaCoolRepair = true;

    engine.sync();

    // ── Step 7: Staggered 💥 explosion animation on the equipped zone ──
    // Awaited rather than scheduled via setTimeout so the broadcasts
    // can't leak past an MCTS rollout boundary (see Treasure Hunter's
    // Backpack for the full rationale — same pattern, same bug class).
    const broadcastExplosion = () => engine._broadcastEvent('play_zone_animation', {
      type: 'explosion', owner: destSeite,
      heroIdx: destHeroIdx, zoneSlot: destSlot,
    });
    broadcastExplosion();
    await engine._delay(200);
    broadcastExplosion();
    await engine._delay(250);
    broadcastExplosion();
    await engine._delay(250);
    broadcastExplosion();
    await engine._delay(700);

    // ── Step 8: Fire entry hooks for the equipped card ──
    await engine.runHooks('onPlay', {
      _onlyCard: inst, playedCard: inst, cardName: equipName,
      zone: 'support', heroIdx: destHeroIdx, zoneSlot: destSlot,
    });
    await engine.runHooks('onCardEnterZone', {
      enteringCard: inst, toZone: 'support', toHeroIdx: destHeroIdx,
    });

    engine.log('cool_repair', {
      player: ps.username,
      equip: equipName,
      hero: dps.heroes[destHeroIdx]?.name || '?',
      slot: destSlot,
      goldPaid: repairCost,
    });

    engine.sync();
    return true;
  },
};
