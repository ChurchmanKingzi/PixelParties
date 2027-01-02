const { areaTargetId, coolnessSpitzeZiel, supportAbilityZiel } = require('./_targeting-shared');
const { anyName, hatName } = require('./_alias-name');   // Shroomasaur: Zusatzname zählt
// ═══════════════════════════════════════════
//  Shared Sparkfly archetype helpers.
//
//  Used by:
//    • sparkfly-architect.js
//    • sparkfly-attendant.js
//    • sparkfly-worker.js
//    • sparkfly-queen.js
//    • hives-crown.js
// ═══════════════════════════════════════════

const SPARKFLY_NAMES = [
  'Sparkfly Architect',
  'Sparkfly Attendant',
  'Sparkfly Worker',
  'Sparkfly Queen',
];
const QUEEN_NAME       = 'Sparkfly Queen';
const HIVE_CROWN_NAME  = "Hive's Crown";
const SAC_CANDIDATES   = ['Sparkfly Architect', 'Sparkfly Attendant', 'Sparkfly Worker'];

/** Card-name predicates. */
function isSparkflyCreature(name) {
  return SPARKFLY_NAMES.includes(name);
}
function isNonQueenSparkfly(name) {
  return SAC_CANDIDATES.includes(name);
}

/**
 * Walk a player's support zones and return the first live Sparkfly Queen
 * instance they own/control (or null).
 */
function findControlledQueen(engine, playerIdx) {
  for (const inst of engine.cardInstances) {
    if (inst.zone !== 'support') continue;
    if (!hatName(inst, QUEEN_NAME)) continue;   // Shroomasaur: Zusatzname „Sparkfly Queen" zählt (Worker: „while you control a Sparkfly Queen")
    if ((inst.controller ?? inst.owner) !== playerIdx) continue;
    return inst;
  }
  return null;
}

/**
 * Return every non-Queen Sparkfly Creature instance the player controls,
 * eligible to be sacrificed by Hive's Crown. Sleeping/sick creatures are
 * fine — the "wasn't summoned this turn" branch is the bonus path; the
 * sacrifice itself works on either.
 */
function findSacrificeCandidates(engine, playerIdx) {
  const out = [];
  for (const inst of engine.cardInstances) {
    if (inst.zone !== 'support') continue;
    if (!anyName(inst, isNonQueenSparkfly)) continue;
    if ((inst.controller ?? inst.owner) !== playerIdx) continue;
    if (inst.counters?._stealImmortal) continue;   // „cannot be defeated while you control it" (Deepsea Succubus): kein Opfer, wie `_collectSacrificeCandidates`
    out.push(inst);
  }
  return out;
}

/**
 * Reminder text for each sacrifice gift — surfaced to the client tooltip
 * via `_inheritedEffects` so a hovered Queen lists them under its base
 * effect. Kept here (server-side) so any future card that reads "what
 * gifts does this Queen carry?" has a single source of truth.
 */
const GIFT_REMINDERS = {
  architect: {
    label: "Architect's Gift",
    text: 'You may once per turn draw cards until you have the same number of cards in your hand as your opponent.',
    buffKey: 'sparkfly_gift_architect',
  },
  attendant: {
    label: "Attendant's Gift",
    text: "This Creature is unaffected by your opponent's cards and effects, except damage.",
    buffKey: 'sparkfly_gift_attendant',
  },
  worker: {
    label: "Worker's Gift",
    text: 'You may once per turn make your opponent choose any card on their side of the board that is not a Hero and add it to your hand.',
    buffKey: 'sparkfly_gift_worker',
  },
};

/**
 * Stamp the gift granted by sacrificing `sourceName` onto a freshly-placed
 * Sparkfly Queen instance. The Queen's own script reads these flags during
 * its creatureEffect path and during opponent-immunity checks.
 *
 * Marks recorded on the Queen's counters:
 *   _sparkflyGifts.architect — Queen may once/turn draw to opp's hand size
 *   _sparkflyGifts.attendant — Queen is unaffected by opp's effects (except damage)
 *   _sparkflyGifts.worker    — Queen may once/turn make opp pick a non-Hero board card → your hand
 *
 * Also populates UI-facing markers so the client renders the gifts:
 *   counters.buffs.sparkfly_gift_*  — picked up by the BuffColumn icon strip
 *   counters._inheritedEffects[]   — read by CardTooltipContent and listed
 *                                    under the Queen's own rules text on hover
 *
 * The Attendant gift sets the engine's `_oppEffectImmune` flag — a
 * source-AWARE sibling of `_cardinalImmune` that's checked at every
 * non-damage immunity site (destroy, negate, status application,
 * etc.) and only fires when the source is the OPPONENT. Damage is
 * NOT covered, matching the gift text's "except damage" clause —
 * opp damage lands normally on a Queen carrying only the gift.
 *
 * The live aura (handled by `refreshAttendantAura`) sets BOTH
 * `_oppEffectImmune` AND `_oppDamageImmune` so damage AND non-damage
 * opp effects fizzle while at least one Attendant remains on board.
 *
 * `_sparkflyAttendantGift` marker is informational; the gift's
 * counters live independently from the aura's, so the strip path
 * doesn't need to consult it.
 */
function grantInheritedAbility(queenInst, sourceName) {
  if (!queenInst) return;
  if (!queenInst.counters) queenInst.counters = {};
  if (!queenInst.counters._sparkflyGifts) queenInst.counters._sparkflyGifts = {};
  if (!queenInst.counters.buffs) queenInst.counters.buffs = {};
  if (!Array.isArray(queenInst.counters._inheritedEffects)) {
    queenInst.counters._inheritedEffects = [];
  }
  const gifts = queenInst.counters._sparkflyGifts;
  const buffs = queenInst.counters.buffs;
  const list  = queenInst.counters._inheritedEffects;

  let giftKey = null;
  if (sourceName === 'Sparkfly Architect')      { gifts.architect = true; giftKey = 'architect'; }
  else if (sourceName === 'Sparkfly Worker')    { gifts.worker    = true; giftKey = 'worker'; }
  else if (sourceName === 'Sparkfly Attendant') {
    gifts.attendant = true;
    queenInst.counters._oppEffectImmune = 1;   // engine-direkt-ok: Geschenk der eigenen Sparkfly-Karte an die eigene Queen (Teil ihres Kartentexts, kein Zugriff von außen)
    queenInst.counters._sparkflyAttendantGift = 1;
    giftKey = 'attendant';
  }
  if (!giftKey) return;

  const reminder = GIFT_REMINDERS[giftKey];
  buffs[reminder.buffKey] = true;   // engine-direkt-ok: Erinnerungs-Abzeichen an der eigenen Königin (Opfergabe über Hive's Crown)
  // Avoid duplicating the entry if the same sacrifice path somehow runs
  // twice for the same gift on the same Queen — shouldn't happen via
  // Hive's Crown today, but defensive against future tutor paths.
  if (!list.some(e => e.label === reminder.label)) {
    list.push({ label: reminder.label, text: reminder.text });
  }
}

/**
 * Refresh the live Attendant aura over a player's Queens. Called whenever
 * an Attendant or Queen enters/leaves a Support Zone on `playerIdx`'s side.
 *
 * Rule: while the player controls ≥1 Sparkfly Attendant, all their
 * Sparkfly Queens are unaffected by the opponent's cards/effects.
 * Aura wording carries no "except damage" clause — opp damage is
 * blocked too. Friendly cards/effects PASS THROUGH (own-side healing
 * and buffs still reach the Queen).
 *
 * Implementation: stamp `_oppEffectImmune` (source-aware non-damage
 * gate) AND `_oppDamageImmune` (source-aware damage gate) on each
 * controlled Queen, plus a marker `_sparkflyAttendantAura = 1`. When
 * the last Attendant leaves, strip both opp-only flags AND the marker.
 * The inherited Attendant gift (if present) keeps its own
 * `_oppEffectImmune` via `_sparkflyAttendantGift`, so we re-stamp it
 * after the aura strip to make sure the gift doesn't accidentally
 * lose its non-damage immunity.
 */
function refreshAttendantAura(engine, playerIdx, opts = {}) {
  // `opts.ausserId`: ein Attendant, der gerade geht - sein Abgangs-Hook feuert,
  // solange er noch in der Zone `support` gefuehrt wird; er zaehlt nicht mehr (A05-11).
  const hasAttendant = engine.cardInstances.some(inst =>
    inst.zone === 'support'
    && inst.name === 'Sparkfly Attendant'
    && inst.id !== opts.ausserId
    && !engine.isCreatureEffectSuppressed(inst)   // negiert, gefroren, betäubt …: der Attendant gibt keinen Schutz mehr
    && (inst.controller ?? inst.owner) === playerIdx,
  );

  for (const inst of engine.cardInstances) {
    if (inst.zone !== 'support') continue;
    const istQueen = hatName(inst, QUEEN_NAME);   // Shroomasaur mit dem Zusatznamen ist eine „Sparkfly Queen"; ist der Name fort, fällt die Aura
    if (!istQueen && !inst.counters?._sparkflyAttendantAura) continue;
    if ((inst.controller ?? inst.owner) !== playerIdx) continue;
    if (!inst.counters) inst.counters = {};

    // engine-direkt-ok: laufende Aura des eigenen Attendant an der eigenen Queen — Abgleich beim Lesen (setzen/fallen lassen), kein Effekt-Zugriff
    if (hasAttendant && istQueen) {
      inst.counters._oppEffectImmune = 1;
      inst.counters._oppDamageImmune = 1;
      inst.counters._sparkflyAttendantAura = 1;
    } else if (inst.counters._sparkflyAttendantAura) {
      delete inst.counters._sparkflyAttendantAura;
      delete inst.counters._oppDamageImmune;   // engine-direkt-ok: Aura-Abgleich (Attendant weg/negiert)
      // Strip non-damage opp immunity ONLY if the gift isn't keeping
      // it on. The gift sets both `_oppEffectImmune` and the
      // `_sparkflyAttendantGift` marker; if the marker is present,
      // the flag stays.
      if (!inst.counters._sparkflyAttendantGift) {
        delete inst.counters._oppEffectImmune;   // engine-direkt-ok: Aura-Abgleich (Attendant weg/negiert)
      }
    }
  }
}

/**
 * Collect every non-Hero card on the board (both sides) for Worker's
 * steal effect. Mirrors The Yeeting / Smug Mastermind Antonia: walks
 * support / ability / permanent / area / surprise zones, filters
 * top-of-stack for ability/area, skips immovable.
 *
 * Returns target objects shaped for `promptEffectTarget`.
 */

/** Seite, auf der eine Brettkarte physisch liegt (s. `engine.physicalSide`). */
function _brettSeite(engine, inst) {
  if (typeof engine?.physicalSide === 'function') return engine.physicalSide(inst);
  if (inst.stolenBy != null) return inst.owner;
  return inst.controller ?? inst.owner;
}

function collectNonHeroBoardTargets(gs, engine) {
  const targets = [];
  const seen = new Set();

  for (const inst of engine.cardInstances) {
    if (
      inst.zone === 'hand' || inst.zone === 'discard' ||
      inst.zone === 'deleted' || inst.zone === 'hero' || inst.zone === 'deck'
    ) continue;
    if (inst.counters?.immovable) continue;
    if (inst.counters?._gainedEffectOnly) continue;   // unsichtbarer Träger eines gewonnenen Heldeneffekts: keine Karte
    if (seen.has(inst.id)) continue;
    seen.add(inst.id);

    if (inst.zone === 'support') {
      if (engine.zaehltAlsHeld && engine.zaehltAlsHeld(inst)) continue;   // W79 (White Sacrificial Bull): zählt auch als Hero → kein „Nicht-Held"-Ziel
      if (engine.puppetVerwaist(inst)) continue;   // Puppet eines besiegten Heroes (Entscheidung 154)
      const sa = supportAbilityZiel(engine, inst);   // 25.10.: Ability in einer Support Zone = Ability-Stapel (ein Ziel, oberste Kopie)
      if (sa !== undefined) { if (sa) targets.push(sa); continue; }
      // ★ Darion: mehrere Equips im selben Platz = EIN Ziel je Platz (wie `_targeting-shared`); welche Karte gemeint ist, fragt `engine._disambiguateStackedTargets`.
      const _id = `equip-${_brettSeite(engine, inst)}-${inst.heroIdx}-${inst.zoneSlot}`;
      const _erstes = targets.find(x => x.id === _id);
      if (_erstes && engine.istEquipArtifact && engine.istEquipArtifact(inst) && engine.istEquipArtifact(_erstes._cardInstance)) {
        (_erstes._erlaubteInstanzen ||= [_erstes._cardInstance.id]).push(inst.id);   // jede Karte des Stapels ist wählbar, auch eine Cloak of Edge
        continue;
      }
      targets.push({
        // ★ 26.9. (Als Befund, Crimson Web): ID und `owner` nennen die Seite, auf
        // der die Zone LIEGT — sonst findet der Client sie nicht. Eine an
        // den Angreifer angelegte Crimson Web gehoert dem Verteidiger,
        // steckt aber in einer Support Zone des Angreifers.
        id: _id,
        type: 'equip', owner: _brettSeite(engine, inst), heroIdx: inst.heroIdx, slotIdx: inst.zoneSlot,
        cardName: inst.name, _cardInstance: inst,
      });
    } else if (inst.zone === 'ability') {
      const slot = gs.players[inst.owner]?.abilityZones?.[inst.heroIdx]?.[inst.zoneSlot] || [];
      if (slot.length > 0 && slot[slot.length - 1] !== inst.name) continue;
      // Ein Stapel gleichnamiger Karten (Ability Lv 2/3) hat mehrere Instanzen im selben Platz: EIN Ziel je Stapel (eindeutige ID), und zwar die letzte (= oberste) Kopie — wie `supportAbilitySpitze`.
      const _abId = `ability-${inst.owner}-${inst.heroIdx}-${inst.zoneSlot}`;
      const _abErst = targets.find(x => x.id === _abId);
      if (_abErst) { _abErst._cardInstance = inst; continue; }
      targets.push({
        id: _abId,
        type: 'ability', owner: inst.owner, heroIdx: inst.heroIdx, slotIdx: inst.zoneSlot,
        cardName: inst.name, _cardInstance: inst,
      });
    } else if (inst.zone === 'permanent') {
      targets.push({
        id: `perm-${inst.owner}-${inst.counters?.permId || inst.id}`,
        type: 'perm', owner: inst.owner, heroIdx: -1,
        cardName: inst.name, _cardInstance: inst,
      });
    } else if (inst.zone === 'area') {
      // ★ v1054: JEDE Area der Zone ist ihr eigenes Ziel. Der frühere
      // Filter auf den obersten Eintrag stammt aus der Zeit, als eine
      // Seite nur eine Area halten konnte — seit „Spatial Crevice"
      // machte er die unteren unauswählbar, und die Wahl landete
      // stumm auf der obersten. Die ID trägt den Stapelplatz.
      const areaArr = gs.areaZones?.[inst.owner] || [];
      const stapelPlatz = areaArr.indexOf(inst.name);
      if (stapelPlatz < 0 || engine.areaUnentfernbar(inst)) continue;
      targets.push({
        id: areaTargetId(inst.owner, stapelPlatz),
        type: 'area', owner: inst.owner, heroIdx: -1,
        cardName: inst.name, _cardInstance: inst,
      });
    } else if (inst.zone === 'surprise') {
      // W17a (Al, 19.10.2026: any card on the board that is not a Hero - auch verdeckte Surprises): Client-ID einer Surprise-Zone wie _targeting-shared (v706); die alte equip-…-surprise-ID war unklickbar.
      targets.push({
        id: `surprise-${inst.owner}-${inst.heroIdx}`,
        type: 'surprise', owner: inst.owner, heroIdx: inst.heroIdx,
        cardName: inst.name, _cardInstance: inst,
      });
    } else if (inst.zone === 'coolnessStack') {
      // W19a (Al, 19.10.2026): „any card on the board that is not a Hero" bietet auch die oberste Karte der Coolness Stacks an.
      const spitze = coolnessSpitzeZiel(engine, inst);
      if (spitze) targets.push(spitze);
    }
  }

  return targets;
}

/**
 * Pull a card instance off the board (any non-Hero zone) and into
 * `pi`'s hand, tagged with `originalOwner = inst.owner` so subsequent
 * leave-hand events route the card back to its original side's pile.
 *
 * Used by Sparkfly Worker (live + Queen-gift) and Sparkfly Queen's
 * declared-type tutor (when stealing from opp's deck the same routing
 * applies — see queen file for the deck variant).
 *
 * Returns true on success.
 */
async function stealBoardCardToHand(engine, pi, targetInst, sourceName) {
  if (!targetInst) return false;
  const gs = engine.gs;
  const ps = gs.players[pi];
  if (!ps) return false;
  // Z6 (F01-21): Hand-Sperre ("cannot draw or add cards to your hand") gilt auch fuer diesen Brett->Hand-Weg
  // (Capture Net, Sparkfly Queen/Worker). Die Such-Sperre nicht - Add aus dem BRETT ist Gruppe D (Al 14.9.).
  if (engine.handZugangGesperrt?.(pi)) {
    engine.log('steal_to_hand_blocked', { card: targetInst.name, by: sourceName, reason: 'handLocked' });
    return false;
  }

  // W19a (Al, 19.10.2026): die oberste Karte eines Coolness Stacks ist ein gültiges Ziel („any card on the board that is not a Hero").
  if (targetInst.zone === 'coolnessStack') return await _stackSpitzeAufHand(engine, pi, targetInst, sourceName);

  // 25.10.2026 (Xal-Runde 4): eine Ability (Ability Zone ODER Support Zone) wandert nur als OBERSTE KOPIE auf die Hand, und die Leafagami Snake schützt sie wie überall
  // („When Abilities would be removed from Heroes you control, don't remove them and draw a card instead"): sie bleibt liegen, der Kontrolleur der Schlange zieht.
  if (await engine.abilityEntfernungVerhindert(targetInst, 'hand', { source: { name: sourceName, owner: pi } })) {
    engine.log('steal_to_hand_blocked', { card: targetInst.name, by: sourceName, reason: 'Leafagami Snake' });
    return false;
  }
  // Sparrow: eine Trank-Kopie (Ability Zone oder Support Zone) wird gelöscht (als Potion), nicht auf die Hand genommen.
  if (targetInst.zone === 'ability' || engine.istAbilityImSupport(targetInst)) {
    const _sparrowTk = engine.sparrowTrankInstanz(targetInst.owner, targetInst.heroIdx, targetInst.zoneSlot, targetInst.name, targetInst.zone);
    if (_sparrowTk) return engine.sparrowKopieLoeschen(_sparrowTk, { ziel: 'hand', source: sourceName, sourceOwner: pi });
  }
  const _supAbility = engine.istAbilityImSupport(targetInst);

  // W66d: Brettseite einer Support-Karte = wo ihre Zone liegt (`physicalSide`), nicht `inst.owner` — Plant Golem (Besitzer = Beschwoerer, liegt beim Gegner) und
  // eine an den Angreifer angelegte Crimson Web blieben sonst als Geister-Name in ihrer Zone stehen (die Zone der FALSCHEN Seite wurde geleert).
  const owner    = targetInst.zone === 'support' ? _brettSeite(engine, targetInst) : targetInst.owner;
  const heroIdx  = targetInst.heroIdx;
  const zoneSlot = targetInst.zoneSlot;
  const zone     = targetInst.zone;
  const cardName = targetInst.name;

  const ownerPs = gs.players[owner];
  if (!ownerPs) return false;

  // Omni-immune Creatures (Cardinal Beasts, and anything carrying
  // `_cardinalImmune` / `_omniImmune`) are unaffected by ALL effects —
  // the steal-to-hand silently fizzles. Mirrors the same guard in
  // actionTransferCreature / actionDestroyCard / the Deepsea
  // return-to-hand helper. Callers treat `false` as "didn't move".
  if (engine.isOmniImmune?.(targetInst, pi)) {   // W17b: Golden Wings – Quelle = der Nehmende
    engine.log('cardinal_immune_block', {
      card: cardName, by: sourceName, action: 'steal_to_hand',
    });
    return false;
  }

  // W16c (A05-20): Schutzkarten (Winged Skeleton: "chosen by an opponent's card ... negate") lesen `beforeCreatureAffected` ('move') -
  // dieser Brett->Hand-Weg macht rohe Zonen-Splices und umgeht `actionMoveCard`, das den Haken sonst feuert.
  if (zone === 'support' && !engine.isTokenCard?.(targetInst)) {
    const cdAff = engine.getEffectiveCardData?.(targetInst) || engine._getCardDB()[cardName];
    if (cdAff && require('./_hooks').hasCardType(cdAff, 'Creature')) {
      const affCtx = {
        creature: targetInst, effectType: 'move',
        source: { name: sourceName, owner: pi },
        cancelled: false, _skipReactionCheck: true,
      };
      await engine.runHooks('beforeCreatureAffected', affCtx);
      if (affCtx.cancelled) {
        engine.log('steal_to_hand_blocked', { card: cardName, by: sourceName, reason: 'creature protection' });
        engine.sync();
        return false;
      }
    }
  }

  // Defending the Gate — the Surprise that shields a side's Support
  // Zone cards. Any effect that moves a Support-Zone card off the
  // board must trigger + honour it (the engine's actionDestroyCard /
  // actionMoveCard chokepoints do; this helper does raw zone splices,
  // so it must check explicitly). Trigger the window for the card's
  // controller, then bail if that side is shielded.
  // ★ Defending the Gate schützt NUR Karten in SUPPORT ZONES (Creatures, Ausrüstung, Abilities in einer Support Zone) — nie eine Ability in einer Ability Zone, eine Surprise, eine Area oder
  // ein Permanent. Ohne diese Zone-Prüfung konnte der Gegner das Tor auch gegen Bad Birthday Girl Cecilia („Divinity" in der Ability Zone) auslösen (Spielgestalter 20.12.2026).
  // 22.12.2026: dieselbe Frage deckt Cool Birthday Girl Monia ab (Schutz der einzelnen Karte).
  if (zone === 'support' && await engine.supportKarteGeschuetzt(targetInst, sourceName, pi)) return false;
  // Cosmic Malfunction: „would be moved from your side of the board to anywhere else by an opponent's card or effect" (Kidnapping, Capture Net).
  if (zone === 'support' && await engine._checkCdMovementHandReactions(targetInst, { name: sourceName, owner: pi }, 'move')) { engine.sync(); return false; }

  // Abgangs-Fenster VOR dem Flug (Spirit of the Shattered Trident, Homecoming): angenommen liegt die Karte schon auf der Hand ihres Besitzers und wird nicht mehr genommen.
  if (zone === 'support') {
    if (await engine.sonderwegHeimgeholt(targetInst, { toZone: 'hand', toOwner: pi, source: sourceName, sourceOwner: pi })) { engine.sync(); return false; }
    targetInst._ersatzGefragt = true;   // schon gefragt: der `onCardLeaveZone`-Rückfall unten fragt nicht noch einmal
  }

  // ★ 23.10. (Kidnapping, Als Befund: „die gestohlene Creature fliegt zweimal auf die Hand“): Flug und Floater-Sperre gehen VOR jeder Zustandsänderung raus
  // (Muster `gold-trap.js`). `handZugangSync` und die Leave-Hooks pushen den Zustand (`sync`) — kam der Zustand „Hand gewachsen, Kreatur vom Brett weg“ im Client VOR dem
  // `play_pile_transfer`, lief dessen automatischer Hand-Diff-Melder (zusätzlicher Zieh-Flug) los, bevor die Unterdrückung gesetzt war (Wettlauf, nur manchmal sichtbar), und
  // das Verschwinden der Kreatur las der Schadens-Melder als tödlichen Treffer (Schadenszahl am alten Platz): `creature_zone_move` sperrt das. Folgt der Zustand dem Event,
  // fängt der Client die Quelle noch am echten Platz ab und blendet sie für den Flug aus.
  const istTokenKarte = !!engine.isTokenCard?.(targetInst);
  // Der Platz, den die Karte auf der Hand einnimmt — gerechnet OHNE die gerade aufgelöste Karte (Kidnapping, Mine! …): sie liegt bis zum Ende der Auflösung noch in der Hand und verlässt
  // sie gleich danach; die Flugkopie soll auf dem Platz der FERTIGEN Hand landen, sonst springt die echte Karte beim Eintreffen um einen Platz zur Seite.
  const handBasis = engine._handIndizesOhneAufloesende ? engine._handIndizesOhneAufloesende(ps).length : ps.hand.length;
  const handPlatz = handBasis;
  const zoneBekannt = ['support', 'ability', 'permanent', 'area', 'surprise'].includes(zone);   // sonst bricht es unten ohne Wirkung ab
  if (zone === 'support') engine._broadcastEvent('creature_zone_move', { owner, heroIdx, zoneSlot });
  // Ankhota/Bottomless Sand Hole: feststellen, solange die Karte noch auf dem Brett steht — wird Ankhota selbst genommen, zählt sie mit (wie Missing People, Mass Routing).
  const _ankhota = zone === 'support' && !istTokenKarte && engine.ankhotaLoeschtVomBrett(targetInst);
  // Vampire on Fire: das Tor VOR dem Flug fragen (die Karte steht noch an ihrem Platz); ersetzt, fliegt sie in den Gelöscht-Stapel ihres Besitzers statt auf die Hand.
  const _vampir = !_ankhota && zoneBekannt && !istTokenKarte && (zone === 'support' || zone === 'ability') && await engine.zugangVorab(pi, cardName, { platz: { seite: owner, heroIdx, slot: zoneSlot, art: zone } });
  if (_vampir) {
    const _bes = engine.kartenBesitzerVon(targetInst);
    engine._broadcastEvent('play_pile_transfer', { owner: _bes, cardName, from: zone, to: 'deleted', ...(owner !== _bes ? { fromOwner: owner, toOwner: _bes } : {}), fromHeroIdx: heroIdx, fromSlotIdx: zoneSlot });
  } else if (zoneBekannt && !istTokenKarte) {
    const fromPile = (zone === 'support' || zone === 'ability' || zone === 'surprise')
      ? zone
      : (zone === 'permanent' ? 'permanent' : 'area');
    engine._broadcastEvent('play_pile_transfer', {
      fromOwner: owner,
      toOwner: pi,
      cardName,
      from: fromPile,
      to: 'hand',
      fromHeroIdx: heroIdx,
      fromSlotIdx: zoneSlot,
      // `play_pile_transfer`'s permanent-zone selector keys on `permId`
      // (Mass Multiplication / Deepsea swaps both pass it). Read it off
      // the original instance's counter — falls back gracefully to the
      // instance's id, which the handler accepts as a permId match.
      fromPermId: targetInst.counters?.permId || targetInst.id,
      toHandIdx: handPlatz,
      finalHandSize: handBasis + 1,
    });
  }

  // Remove from its source zone.
  if (zone === 'support') {
    if (ownerPs.supportZones?.[heroIdx]) {
      // Nur DIESE Karte nehmen: liegen mehrere Karten im Platz (Darion: Equip-Stapel; Alices Kreaturenstapel; ein Ability-Stapel von Xal/Xalibur), bleiben die anderen liegen.
      const arr = ownerPs.supportZones[heroIdx][zoneSlot];
      // Ein Ability-Stapel verliert seine OBERSTE Kopie (letzter gleichnamiger Eintrag, die Stufe sinkt um 1).
      const idx = Array.isArray(arr) && _supAbility ? arr.lastIndexOf(cardName) : -1;
      if (idx >= 0 && arr.length > 1) engine.zoneEntnehmen(ownerPs, heroIdx, zoneSlot, cardName, { index: idx });
      else if (Array.isArray(arr) && !_supAbility && arr.length > 1 && arr.includes(cardName)) engine.entferneNameAmPlatz(arr, targetInst);   // Darion: nur die Karte, nicht den ganzen Platz
      else engine.zoneLeeren(ownerPs, heroIdx, zoneSlot);
    }
    engine._surfaceNestedUnder(targetInst);   // Monster Nest darunter taucht sofort wieder auf (wie beim zentralen Abgang)
  } else if (zone === 'ability') {
    engine.zoneEntnehmen(ownerPs, heroIdx, zoneSlot, cardName, { art: 'ability', letzte: true });
  } else if (zone === 'permanent') {
    if (Array.isArray(ownerPs.permanents)) {
      const idx = ownerPs.permanents.indexOf(cardName);
      if (idx >= 0) ownerPs.permanents.splice(idx, 1);
    }
  } else if (zone === 'area') {
    engine.zoneEntnehmen(owner, null, null, cardName, { art: 'area', letzte: true });
  } else if (zone === 'surprise') {
    engine.zoneEntnehmen(ownerPs, heroIdx, null, cardName, { art: 'surprise' });
  } else {
    return false;
  }

  // Fire onCardLeaveZone for the moved card so any departing-listeners
  // (Pollution Piranha leave-hand-discard etc.) react before we stamp
  // it as hand-resident.
  // ★ Darion (Equip-Stapel): `leavingCard` benennt die abgehende Karte — ohne sie hoeren auch die Stapelnachbarn „ich verlasse die Zone" (gleiche Koordinaten) und nehmen ihre Boni zurueck.
  await engine.runHooks('onCardLeaveZone', {
    card: targetInst,
    leavingCard: targetInst,   // 25.10.: ohne `leavingCard` erkennt die Engine eine Ability in einer Support Zone nicht (Fighting nimmt sonst seinen ATK-Bonus nicht zurück)
    fromZone: zone,
    fromOwner: owner,
    fromHeroIdx: heroIdx,
    fromZoneSlot: zoneSlot,
    source: { name: sourceName, owner: pi }, sourceOwner: pi,   // Verursacher (`entferntVon`: Shroomasaur, Bluff)
    toZone: 'hand', toOwner: pi,
    _skipReactionCheck: true,
  });

  // Untrack the original board instance, then re-track in hand under pi
  // with originalOwner pinned to the source side.
  engine._untrackCard(targetInst.id);
  targetInst.zone = 'hand';   // wer das Objekt noch als Ziel hält, wähnt es sonst auf dem Brett
  // W5a (Al 14.10.2026): ein Token ist ein legales Ziel, verschwindet aber vollstaendig (kommt nie auf die Hand);
  // eine echte Karte darunter (Biomancy-/Boulder-Token) wird gelöscht. Der Effekt gilt als ausgefuehrt.
  if (engine.tokenAbgang(targetInst)) {
    engine.log('sparkfly_steal', { by: sourceName, player: ps.username, card: cardName, fromZone: zone, fromOwner: gs.players[owner]?.username, token: true });
    engine.sync();
    return true;
  }
  // W16c (A05-13): die Herkunft wird auch als Hand-PLATZ-Marke gesetzt (`originalOwner`-Option) - der Abwurf/Spielweg liest zuerst den Platz,
  // erst danach die Instanz; ohne die Platzmarke landete eine dauerhaft uebernommene Fremdkreatur in der Ablage des Uebernehmers.
  if (_ankhota) engine.ankhotaLoeschtSonderweg(targetInst, engine.kartenBesitzerVon(targetInst), { source: sourceName, vorab: true });
  const newInst = _ankhota ? null : await engine.handZugangFenster(ps, cardName, { von: 'brett', originalOwner: engine.kartenBesitzerVon(targetInst), ...(_vampir ? { flugVorab: true } : {}), brettPlatz: (zone === 'support' || zone === 'ability') ? { seite: owner, heroIdx, slot: zoneSlot, art: zone } : undefined });
  // W3 (Al 14.10.2026): die Karte bleibt Eigentum ihres PERMANENTEN Besitzers (nicht der Brettseite, auf der sie gerade liegt).
  if (newInst) newInst.originalOwner = engine.kartenBesitzerVon(targetInst);

  // (Der Flug ist oben schon rausgegangen — VOR dem Zustand, s. dort.)
  engine.log('sparkfly_steal', {
    by: sourceName,
    player: ps.username,
    card: cardName,
    fromZone: zone,
    fromOwner: gs.players[owner]?.username,
  });

  if (newInst) {   // Ankhota: eine gelöschte Kreatur kam nie auf die Hand
    await engine.runHooks('onCardAddedToHand', {
      playerIdx: pi, card: newInst, cardName, vonStapel: zone,
      source: sourceName, _skipReactionCheck: true,
    });
    // Capture Net auf die EIGENE Seite: „returned … to your hand" (Siphem, Teppes, Blood Moon); eine Karte von der Gegnerseite ist keine Rückgabe (prüft der Baustein).
    await engine.meldeRueckgabeAufHand(pi, [{ inst: targetInst, seite: owner, heroIdx: heroIdx ?? -1, slot: zoneSlot, zone }], { returnedBy: pi, by: sourceName, zugangGemeldet: true });
  }

  if (zone === 'support') await engine._checkIdentityAnchors?.();   // gestohlene Gestalt des Shapeshifters: er verwandelt sich sofort zurück
  engine.sync();
  return true;
}

/**
 * W19a: oberste Karte des Coolness Stacks (`targetInst.owner`) auf die Hand von `pi`; sie bleibt Eigentum ihres Besitzers
 * (`originalOwner`, wie jede Brettkarte hier). Der Stapel wird über `actionPopCoolnessStackTo(…, 'board')` abgebaut (Array + Instanz).
 */
async function _stackSpitzeAufHand(engine, pi, targetInst, sourceName) {
  const gs = engine.gs;
  const ps = gs.players[pi];
  const owner = targetInst.owner;
  const stack = gs.players[owner]?.coolnessStack || [];
  if (!ps || stack.length === 0 || stack[stack.length - 1] !== targetInst.name) return false;
  const popped = await engine.actionPopCoolnessStackTo(owner, 'board');
  if (!popped) return false;
  const cardName = popped.cardName, besitzer = engine.kartenBesitzerVon(targetInst);   // nicht der Stapelinhaber: seine oberste Karte kann gestohlen sein
  await engine.runHooks('onCardLeaveZone', {
    card: popped.inst, cardName, leavingCardName: cardName,
    fromZone: 'coolnessStack', fromOwner: owner, toZone: 'hand', toOwner: pi,
    _skipReactionCheck: true,
  });
  const newInst = await engine.handZugangFenster(ps, cardName, { von: 'brett', originalOwner: besitzer });
  if (newInst) newInst.originalOwner = besitzer;
  engine.log('sparkfly_steal', {
    by: sourceName, player: ps.username, card: cardName,
    fromZone: 'coolnessStack', fromOwner: gs.players[owner]?.username,
  });
  if (newInst) {
    await engine.runHooks('onCardAddedToHand', {
      playerIdx: pi, card: newInst, cardName, vonStapel: 'coolnessStack',
      source: sourceName, _skipReactionCheck: true,
    });
  }
  engine.sync();
  return true;
}

module.exports = {
  SPARKFLY_NAMES,
  QUEEN_NAME,
  HIVE_CROWN_NAME,
  SAC_CANDIDATES,
  GIFT_REMINDERS,
  isSparkflyCreature,
  isNonQueenSparkfly,
  findControlledQueen,
  findSacrificeCandidates,
  grantInheritedAbility,
  refreshAttendantAura,
  collectNonHeroBoardTargets,
  stealBoardCardToHand,
};
