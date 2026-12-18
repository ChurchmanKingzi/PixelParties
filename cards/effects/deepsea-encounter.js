// ═══════════════════════════════════════════
//  CARD EFFECT: "Deepsea Encounter"
//  Spell (Decay Magic Lv2, Reaction)
//
//  Play immediately when your opponent chooses
//  a Creature in one of your Heroes' Support
//  Zones with an Attack, Spell or Creature
//  effect. Add the Creature back to your hand
//  and place a Creature with a different name
//  whose level is up to 1 higher than the
//  returned Creature's from your hand into the
//  same Support Zone. That Creature becomes
//  your opponent's new target.
//
//  Piggybacks on the engine's post-target hand
//  reaction mechanism (see anti-magic-shield.js
//  for precedent). The engine invokes:
//    • postTargetCondition(...) to gate the
//      prompt
//    • postTargetResolve(...) to execute,
//      returning { newTargets } to inform the
//      calling context about the redirect
// ═══════════════════════════════════════════

const { isSummonablePileCreature, hasCardType, baseCardName, isArtifactCreature } = require('./_hooks');
const { returnSupportCreatureToHand } = require('./_deepsea-shared');
const { canSummonInvaderViaSource, invaderLimitAllows } = require('./_cosmic-shared');

// ★ W16b (A02-deepsea-19): die Ersatz-Kreatur wird zwar „platziert", das ist aber eine Unterform der Beschwörung (Al, Welle 9 Q10) —
// die Beschwörungsbeschränkungen des Invaders gelten: nur durch den Effekt einer „Cosmic"-Karte (Encounter ist keine) und höchstens
// 1 kontrollierter Invader. Dieselben Helfer nutzen Argos und Life-Searcher.
function _platzierbar(engine, pi, name) {
  return canSummonInvaderViaSource(name, CARD_NAME) && invaderLimitAllows(engine, pi, name);
}

const CARD_NAME = 'Deepsea Encounter';

function _isCreatureTarget(t, engine) {
  if (!(t?.type === 'equip' && t.cardInstance)) return false;
  // Zweite Encounter im selben Zielfenster: der Hub reicht nach der ersten Umlenkung noch das ALTE Ziel weiter (die schon zurückgegebene Kreatur).
  // Ohne diese Prüfung gäbe die zweite Karte dieselbe Kreatur ein zweites Mal auf die Hand (Karte doppelt).
  if (t.cardInstance.zone !== 'support' || !engine?.cardInstances?.includes?.(t.cardInstance)) return false;
  // „level up to 1 higher than the returned Creature's": Artifact Creatures
  // haben kein Level (Als Ruling 9.10.) — sie sind hier kein Ziel.
  const cd = engine?.getEffectiveCardData?.(t.cardInstance) || engine?._getCardDB?.()[t.cardInstance.name];
  return !isArtifactCreature(cd);
}

/** W20b: leert die Rückgabe dieser Kreatur ihre Zone ganz (kein Alice-Stapel)? */
function _zoneLeerNachRueckgabe(engine, t) {
  const i = t.cardInstance;
  return !!i && engine.zoneFreiNachKostenzahlung(engine.physicalSide(i), i.heroIdx, i.zoneSlot, i);
}

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'deep_sea_bubbles' }, impactMs: 260,
  },

  isPostTargetReaction: true,
  // Spielgestalter 16.12.2026: Auslöser ist das WÄHLEN eines Ziels („is chosen by …“) — Schläge ohne Zielwahl (Duel) bieten diese Reaktion nicht an.
  reagiertAufWahl: true,

  postTargetCondition(gs, pi, engine, targetedHeroes, sourceCard, opts) {
    if (!targetedHeroes?.length) return false;

    // Source must belong to the opponent.
    const srcOwner = sourceCard?.controller ?? sourceCard?.owner ?? -1;
    if (srcOwner === pi || srcOwner < 0) return false;

    // Source type gate: Attack, Spell, Creature effect, OR a Hero
    // effect whose runtime damage tag matches one of those families
    // (Alice the Puppeteer Girl's "treated as a Destruction Magic
    // Spell", etc.).
    const cardDB = engine._getCardDB();
    const srcData = cardDB[sourceCard?.name];
    if (!srcData) return false;
    const isAttack = hasCardType(srcData, 'Attack');
    const isSpell = hasCardType(srcData, 'Spell');
    const isCreatureEffect = hasCardType(srcData, 'Creature') && (sourceCard?.zone === 'support' || sourceCard?.zone === 'surprise');   // W46a: auch die auflösende Creature-Surprise (Zone 'surprise') ist ein Creature effect
    const dmgType = opts?.damageType;
    const dmgTypeMatches = dmgType === 'attack'
      || /_spell$/.test(dmgType || '')
      || dmgType === 'creature_effect';
    if (!isAttack && !isSpell && !isCreatureEffect && !dmgTypeMatches) return false;

    // At least one target must be a Creature in one of OUR Support Zones.
    // W20b (Al, 20.10.2026: Opfer-Zonen-Regel für jede Beschwörung/Platzierung, die über das Entfernen EINER Karte eine Zone freimacht):
    // der Ersatz kommt in die Zone der Kreatur - nur Zonen, die ihre Rückgabe leert (kein Alice-Stapel).
    const ownCreatureTargets = targetedHeroes.filter(t =>
      _isCreatureTarget(t, engine) && t.owner === pi && _zoneLeerNachRueckgabe(engine, t)
    );
    if (ownCreatureTargets.length === 0) return false;

    // Must have at least one eligible replacement in hand. For each eligible
    // bounced creature, find a different-named Creature in hand with
    // level ≤ bouncedLevel + 1.
    const ps = gs.players[pi];
    if (!ps) return false;
    // ★ 12.11. (Al: „Crestina-Karten werden immer behandelt wie echte Handkarten“): auch Kreaturen in Crestinas Vorrat (Extra-Hand) kommen als Ersatz in Frage.
    const handNames = new Set([...(ps.hand || []), ...(engine.isCreationZoneUsable(pi) ? (ps.creationZone || []) : [])]);
    for (const tgt of ownCreatureTargets) {
      const bouncedName = tgt.cardName;
      const bouncedLevel = cardDB[bouncedName]?.level || 0;   // stufe-ok: Kreatur (Zielwahl nur Kreaturen)
      const maxLevel = bouncedLevel + 1;
      for (const name of handNames) {
        if (baseCardName(name) === baseCardName(bouncedName)) continue;   // v876
        if (name === CARD_NAME) continue;
        const cd = cardDB[name];
        if (!cd || !isSummonablePileCreature(cd)) continue;
        if (!_platzierbar(engine, pi, name)) continue;
        // Effective level honours hand-active reducers (Whoolmoth, …).
        if (engine.effectiveCardLevel(cd, pi) > maxLevel) continue;
        return true;
      }
    }
    return false;
  },

  async postTargetResolve(engine, pi, targetedHeroes, sourceCard) {
    const gs = engine.gs;
    const ps = gs.players[pi];
    if (!ps) return null;
    const cardDB = engine._getCardDB();

    // Pick the first own creature-target from the list.
    const tgt = targetedHeroes.find(t => _isCreatureTarget(t, engine) && t.owner === pi && _zoneLeerNachRueckgabe(engine, t));
    if (!tgt) return null;
    const bouncedInst = tgt.cardInstance;
    const bouncedName = bouncedInst.name;
    const bouncedLevel = cardDB[bouncedName]?.level || 0;   // stufe-ok: Kreatur (Zielwahl nur Kreaturen)
    const maxLevel = bouncedLevel + 1;
    const bouncedHeroIdx = bouncedInst.heroIdx;
    const bouncedSlotIdx = bouncedInst.zoneSlot;

    // Pseudo-ctx for prompting the reactor.
    const promptCtx = engine._createContext(
      { id: 'encounter-pseudo', name: CARD_NAME, owner: pi, controller: pi, zone: 'hand', heroIdx: -1, zoneSlot: -1, counters: {}, faceDown: false },
      {}
    );

    // Build replacement list.
    const seen = new Set();
    const replacements = [];
    for (const n of [...(ps.hand || []), ...(engine.isCreationZoneUsable(pi) ? (ps.creationZone || []) : [])]) {
      if (seen.has(baseCardName(n))) continue;
      if (n === bouncedName) continue;
      if (n === CARD_NAME) continue;
      const cd = cardDB[n];
      if (!cd || !isSummonablePileCreature(cd)) continue;
      if (!_platzierbar(engine, pi, n)) continue;
      const lvl = engine.effectiveCardLevel(cd, pi);
      if (lvl > maxLevel) continue;
      seen.add(n);
      replacements.push({ name: n, source: 'hand', cost: lvl });
    }
    if (replacements.length === 0) return null;

    // Bounce the target.
    const bounceRes = await returnSupportCreatureToHand(engine, bouncedInst, CARD_NAME, { sourceOwner: pi });
    if (!bounceRes?.returned) return null;   // W71b: ein Schutzfenster (Cool Rescuer Monia & Co.) hat das Zurücknehmen negiert — die Kreatur bleibt, es wird nichts platziert

    // v1360 (Audit „same Support Zone"): Austritts-Listener (Rider Warg →
    // „als geopfert" → Corpse Cannibal) koennen den Platz sofort fuellen.
    if (engine.supportSlotBelegt(pi, bouncedHeroIdx, bouncedSlotIdx)) {
      await engine.zeigeFizzle(CARD_NAME, { playerIdx: pi, grund: 'zone_taken' });
      return null;
    }
    // Prompt replacement.
    const picked = await promptCtx.promptCardGallery(replacements, {
      title: CARD_NAME,
      description: `Pick a different-named Creature with level ${maxLevel} or lower to place.`,
      cancellable: false,
    });
    if (!picked?.cardName) return null;
    const newName = picked.cardName;
    const quelle = engine._rxQuelleFuer(ps, newName);   // Hand zuerst, dann nutzbarer Vorrat
    if (!quelle) return null;
    engine.rxNimm(ps, quelle);

    if (engine.supportSlotBelegt(pi, bouncedHeroIdx, bouncedSlotIdx)) {   // v1360
      engine.handZugangRueckgabe(ps, newName, { von: 'brett', source: CARD_NAME, ohneInstanz: true });   // W64c: unverrichtet zurück — Herkunft einer gestohlenen Handkarte bleibt
      await engine.zeigeFizzle(CARD_NAME, { playerIdx: pi, grund: 'zone_taken' });
      return null;
    }
    const result = await engine.actionPlaceCreature(newName, pi, bouncedHeroIdx, bouncedSlotIdx, {
      source: 'external',
      sourceName: CARD_NAME,
      animationType: 'deep_sea_bubbles',
      fireHooks: true,
    });
    if (!result) return null;

    // Redirect: new target is the replacement creature. Patch gs._spellDamageLog
    // so downstream damage/effect code refers to the new creature. The engine's
    // post-target logic (see _engine.js around line 1392) swaps selected to
    // the returned target object.
    const newTarget = {
      id: `equip-${pi}-${bouncedHeroIdx}-${bouncedSlotIdx}`,
      type: 'equip',
      owner: pi,
      heroIdx: bouncedHeroIdx,
      slotIdx: bouncedSlotIdx,
      cardName: newName,
      cardInstance: result.inst,
    };

    engine.log('deepsea_encounter_redirect', {
      player: ps.username, bounced: bouncedName, placed: newName,
    });
    engine.sync();
    return { newTargets: [newTarget] };
  },
};
