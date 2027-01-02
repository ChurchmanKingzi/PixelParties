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
const { returnSupportCreatureToHand, ersatzErlaubt, schleimBild } = require('./_deepsea-shared');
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

/** „a Creature in one of YOUR Heroes' Support Zones": es zählt, wer den Hero der Zone kontrolliert (auch ein übernommener), nicht die Brettseite. */
function _inMeinerZone(engine, pi, t) {
  return engine.zonenHerr(t.cardInstance) === pi;
}

/** W20b: leert die Rückgabe dieser Kreatur ihre Zone ganz (kein Alice-Stapel)? */
function _zoneLeerNachRueckgabe(engine, t) {
  const i = t.cardInstance;
  return !!i && engine.zoneFreiNachKostenzahlung(engine.physicalSide(i), i.heroIdx, i.zoneSlot, i);
}

/** „level … up to 1 higher than the returned Creature's". */
function _maxStufe(engine, inst) {
  return engine.kreaturLevelJetzt(inst) + 1;   // aktuelles Level der Creature (Slime-Zähler, Senkung durch Rocky Slime), solange sie noch liegt
}

/**
 * Die Ersatz-Kreaturen aus Hand und Crestinas Vorrat (12.11.: „Crestina-Karten werden immer behandelt wie echte Handkarten") — EINE Liste für Angebot und Auflösung.
 * `abgang`: die Kreatur, solange sie noch liegt. Nur, was dort wirklich liegen darf und seine Kosten/Bedingungen jetzt erfüllen kann (`ersatzErlaubt`, wie Shapeshift).
 */
function _ersatzListe(engine, pi, bouncedName, abgang, maxLevel = _maxStufe(engine, abgang)) {
  const ps = engine.gs.players[pi];
  const cardDB = engine._getCardDB();
  const seen = new Set(), out = [];
  for (const n of [...(ps.hand || []), ...(engine.isCreationZoneUsable(pi) ? (ps.creationZone || []) : [])]) {
    if (seen.has(baseCardName(n)) || n === CARD_NAME) continue;
    if (baseCardName(n) === baseCardName(bouncedName)) continue;   // v876
    const cd = cardDB[n];
    if (!cd || !isSummonablePileCreature(cd)) continue;
    if (!_platzierbar(engine, pi, n)) continue;
    const lvl = engine.kreaturStufeIn(pi, n, 'hand');   // Effective level honours hand-active reducers (Whoolmoth, …).
    if (lvl > maxLevel) continue;
    if (!ersatzErlaubt(engine, pi, n, abgang)) continue;
    seen.add(baseCardName(n));
    out.push({ name: n, source: 'hand', cost: lvl });
  }
  return out;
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
  postTargetKreaturWahl: true,   // „chooses a Creature … with an Attack, Spell or Creature effect": auch aus der allgemeinen Zielwahl (`promptEffectTarget`: Rocky Slime …)

  postTargetCondition(gs, pi, engine, targetedHeroes, sourceCard, opts) {
    if (!targetedHeroes?.length || engine.handZugangGesperrt(pi)) return false;   // Hand-Sperre: die Creature kann nicht zurück auf die Hand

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
      _isCreatureTarget(t, engine) && _inMeinerZone(engine, pi, t) && _zoneLeerNachRueckgabe(engine, t)
    );
    if (ownCreatureTargets.length === 0) return false;

    // Must have at least one eligible replacement in hand (dieselbe Liste wie in der Auflösung).
    if (!gs.players[pi]) return false;
    return ownCreatureTargets.some(t => _ersatzListe(engine, pi, t.cardInstance.name, t.cardInstance).length > 0);
  },

  async postTargetResolve(engine, pi, targetedHeroes, sourceCard) {
    const gs = engine.gs;
    const ps = gs.players[pi];
    if (!ps) return null;

    // Alle gewählten eigenen Creatures, für die es einen Ersatz gibt; sind es mehrere, wählt der Spieler, welche gemeint ist.
    const moeglich = targetedHeroes.filter(t => _isCreatureTarget(t, engine) && _inMeinerZone(engine, pi, t) && _zoneLeerNachRueckgabe(engine, t)
      && _ersatzListe(engine, pi, t.cardInstance.name, t.cardInstance).length > 0);
    if (moeglich.length === 0) return null;
    let tgt = moeglich[0];
    if (moeglich.length > 1) {
      const wahl = await engine.promptEffectTarget(pi, moeglich, {
        title: CARD_NAME, description: 'Choose which of your chosen Creatures returns to your hand.',
        confirmLabel: '🌊 Return!', confirmClass: 'btn-info', greenSelect: true, cancellable: false, maxTotal: 1,   // pflichtwahl: die Karte ist schon gespielt
      });
      const id = Array.isArray(wahl) ? wahl[0] : wahl;
      tgt = moeglich.find(t => t.id === id) || tgt;
    }
    const bouncedInst = tgt.cardInstance;
    const bouncedName = bouncedInst.name;
    const maxLevel = _maxStufe(engine, bouncedInst);
    const bouncedHeroIdx = bouncedInst.heroIdx;
    const bouncedSlotIdx = bouncedInst.zoneSlot;
    const seite = engine.physicalSide(bouncedInst);   // „the same Support Zone": bei einem übernommenen Hero drüben

    // Pseudo-ctx for prompting the reactor.
    const promptCtx = engine._createContext(
      { id: 'encounter-pseudo', name: CARD_NAME, owner: pi, controller: pi, zone: 'hand', heroIdx: -1, zoneSlot: -1, counters: {}, faceDown: false },
      {}
    );

    // Bounce the target.
    const bounceRes = await returnSupportCreatureToHand(engine, bouncedInst, CARD_NAME, { sourceOwner: pi, schleim: 'halten' });   // der Schleim wartet auf die neue Gestalt
    const versickern = () => schleimBild(engine, seite, bouncedHeroIdx, bouncedSlotIdx, 'weg');
    if (!bounceRes?.returned) return null;   // W71b: ein Schutzfenster (Cool Rescuer Monia & Co.) hat das Zurücknehmen negiert — die Kreatur bleibt, es wird nichts platziert

    // v1360 (Audit „same Support Zone"): Austritts-Listener (Rider Warg →
    // „als geopfert" → Corpse Cannibal) koennen den Platz sofort fuellen.
    if (engine.supportSlotBelegt(seite, bouncedHeroIdx, bouncedSlotIdx)) {
      versickern(); await engine.zeigeFizzle(CARD_NAME, { playerIdx: pi, grund: 'zone_taken' });
      return null;
    }
    // Prompt replacement. ★ Spielgestalter 22.12.2026: „alle Kosten und Bedingungen müssen normal bezahlt/erfüllt werden!" — die Pflicht-Kosten der gewählten Creature (Dark Deepsea
    // God, Blue-Ice Dragon …) sind vor dem Legen fällig; wer sie abbricht, wählt neu (ohne diese Karte), bis nichts mehr übrig ist.
    const abgelehnt = new Set();
    let newName = null, hookExtras = null;
    while (!hookExtras) {
      const replacements = _ersatzListe(engine, pi, bouncedName, null, maxLevel).filter(r => !abgelehnt.has(r.name));
      if (replacements.length === 0) {
        versickern(); await engine.zeigeFizzle(CARD_NAME, { playerIdx: pi, grund: 'no_target' });
        return null;
      }
      const picked = await promptCtx.promptCardGallery(replacements, {
        title: CARD_NAME,
        description: `Pick a different-named Creature with level ${maxLevel} or lower to place.`,
        cancellable: false,
      });
      if (!picked?.cardName || !replacements.some(r => r.name === picked.cardName)) return null;
      newName = picked.cardName;
      hookExtras = await engine.platzKosten(newName, seite, bouncedHeroIdx, bouncedSlotIdx, pi, CARD_NAME);
      if (!hookExtras) abgelehnt.add(newName);
    }
    if (!engine._rxQuelleFuer(ps, newName)) return null;   // Hand zuerst, dann nutzbarer Vorrat

    if (engine.supportSlotBelegt(seite, bouncedHeroIdx, bouncedSlotIdx)) {   // v1360
      versickern(); await engine.zeigeFizzle(CARD_NAME, { playerIdx: pi, grund: 'zone_taken' });
      return null;
    }
    const result = await engine.actionPlaceCreature(newName, pi, bouncedHeroIdx, bouncedSlotIdx, {
      source: 'hand', skipPileTransfer: true,   // die Karte verlässt die Hand erst, wenn die Platzierung feststeht (abgelehnt: sie bleibt dort)
      sourceName: CARD_NAME, ...(seite !== pi ? { heldSeite: seite } : {}),
      animationType: 'deepsea_ooze',
      fireHooks: true,
      hookExtras: { ...hookExtras, _festeZone: true },   // „into the same Support Zone" (CARD_API „Feste Zone")
    });
    if (!result) { versickern(); return null; }

    // Redirect: new target is the replacement creature. Patch gs._spellDamageLog
    // so downstream damage/effect code refers to the new creature. The engine's
    // post-target logic (see _engine.js around line 1392) swaps selected to
    // the returned target object.
    const newTarget = {
      id: `equip-${seite}-${bouncedHeroIdx}-${bouncedSlotIdx}`,
      type: 'equip',
      owner: seite,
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
