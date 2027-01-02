// ═══════════════════════════════════════════
//  CARD EFFECT: "Legendary Explorer Dajan"
//  Hero (400 HP, 80 ATK — Adventurousness + Wealth)
//
//  Active — once per turn, spend your Action to
//  search your deck for an Artifact and play it
//  immediately. The full Cost still has to be paid,
//  but it's reduced by 10 (floor 0).
//
//  Wired through the `heroEffect` +
//  `heroEffectActionCost` channel: action-cost
//  bookkeeping (Action Phase main slot OR a Main
//  Phase additional-action provider) is handled by
//  server.js `doActivateHeroEffect`, and the
//  engine's `hero-effect:{name}:{pi}:{heroIdx}`
//  HOPT key (server.js:4503) gives once-per-turn
//  enforcement for free.
//
//  Subtype dispatch:
//    • Equipment       → prompt zone, place into
//      Support Zone, fire onPlay/onCardEnterZone
//      (Treasure Hunter's Backpack pattern).
//    • Targeting       → run getValidTargets, prompt
//      via promptEffectTarget, validate, call the
//      script's resolve() with the selection
//      (mirrors doConfirmPotion at server.js:4955).
//    • Plain Normal    → call resolve() with no
//      targets (mirrors doUseArtifactEffect at
//      server.js:5301).
//    • Area (Smuggler's Pier) → resolve() with a
//      tracked instance, the card stays on the board.
//    • Artifact-Creature → pick a zone, summon
//      (`_playCreature`); Powder Keg places itself.
//
//  Subtypes left out of the eligible pool:
//    • Reaction / Surprise — only legal on the chain
//      / face-down placement paths, never Action
//      Phase activations.
//    • neverPlayable     — the script self-declares
//      "no effect when played" (Mystery Box).
//    • einzigeAktion     — "must be the only Action"
//      (Difficulty Lever): his effect costs one.
//
//  Artifacts that compute their own Cost (Beer, Dark
//  Gear …) pay the finished Cost minus 10
//  (`_imDeckSpiel`, `engine._deckSpielRabatt`).
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');
const { loadCardEffect } = require('./_loader');
const { artefaktKreaturZonen } = require('./_free-artifact-shared');
const { spielfrageNichtAusHand } = require('./_hand-resolve');

const CARD_NAME = 'Legendary Explorer Dajan';
const COST_REDUCTION = 10;

/**
 * True iff Dajan can play the artifact directly from deck. See header
 * for the subtype carve-outs.
 */
function _isPlayableArtifact(cd, script) {
  if (!cd || cd.cardType !== 'Artifact') return false;
  if (script?.neverPlayable) return false;
  if (script?.einzigeAktion) return false;   // „must be the only Action" (Difficulty Lever): Dajans Effekt hat die Aktion schon verbraucht
  const sub = (cd.subtype || '').toLowerCase();
  if (sub === 'reaction') return false;
  if (sub === 'surprise') return false;
  // Spielgestalter 24.12.2026: alles andere ist erlaubt, auch Areas (Smuggler's Pier), Artifact Creatures und Artifacts mit veränderlichen Kosten (Beer, Book of Doom …).
  return true;
}

const _istUnterart = (cd, art) => (cd?.subtype || '').toLowerCase().split('/').some(t => t.trim() === art);
/** Artifact Creature, die beschworen wird (Pollution Spewer, Robird, Debt-O-Trons). Powder Keg legt sich selbst (`placesOnOpponentBoard`) und läuft wie eine Zielkarte. */
const _istKreatur = (cd, script) => _istUnterart(cd, 'creature') && !script?.placesOnOpponentBoard;

function _countCopies(arr, cardName) {
  let n = 0;
  for (const x of arr) if (x === cardName) n++;
  return n;
}

/**
 * Dajans Preis: dieselbe Rechnung wie beim Handspiel (`engine.artifactPlayCost`: Rusting Crystal, Selbstrabatt der Karte wie
 * Future Tech Laser Cannon, Shu'Chaku, Misfire …) und davon 10 abgezogen, Boden 0. Kein Handindex (Handrabatte gelten der
 * Handkarte) und kein Gratis-Kauf des Conquerors (`ausDeck`: der gilt nur fuer Karten aus der Hand). `traeger` = `{ side, heroIdx }`: Preis an diesem Hero
 * (Idej Swords 0 am eigenen Lord, Possessed Blade × Abilities, Tsu'Ki −10, Fern halbiert).
 */
function _artifactCost(engine, pi, cardName, traeger = null) {
  if (loadCardEffect(cardName)?.manualGoldCost) return 0;   // rechnet selbst (`_imDeckSpiel`): der Preis steht erst mit den gewählten Zielen fest
  return engine.artifactPlayCost(pi, cardName, -1, { ausDeck: true, abzug: COST_REDUCTION, ...(traeger ? { heroIdx: traeger.heroIdx, heroOwner: traeger.side } : {}) }).cost;
}

/** Plätze für ein Equip, an denen der Preis bezahlbar ist: `[{ side, heroIdx, slotIdx, preis }]` (Kents Kredit zählt mit, Goldsperre auch). */
function _bezahlbarePlaetze(engine, pi, cardName) {
  return engine.handEquipPlaetze(pi, cardName)
    .map(p => ({ ...p, preis: _artifactCost(engine, pi, cardName, p) }))
    .filter(p => engine.canAffordGold(pi, p.preis, cardName));
}

/**
 * Fragen an ein Artifact mit eigener Kostenrechnung (`manualGoldCost`), als würde es gerade aus dem Deck gespielt: die Engine zieht die 10 von den FERTIGEN Kosten ab
 * („You must still pay the Artifact's Cost, but it is reduced by 10": Beer an 3 Zielen = 12 − 10 = 2; `engine._deckSpielRabatt`).
 */
function _imDeckSpiel(engine, pi, cardName, fn) {
  const vorher = engine._deckSpielScope;
  engine._deckSpielScope = { pi, cardName, rabatt: loadCardEffect(cardName)?.manualGoldCost ? COST_REDUCTION : 0 };
  try { return fn(); } finally { engine._deckSpielScope = vorher; }
}

/** Verbraucht die einmaligen Rabatte, die in den Preis eingingen (wie der Hand-Weg im Server): Misfires Nullpreis und Shu'Chakus Rabatt aufs naechste Artefakt. */
function _rabatteEinloesen(engine, pi, cardName) {
  const ps = engine.gs.players[pi];
  if (!ps) return;
  engine.verbraucheNullpreis(pi, cardName);
  engine.verbraucheArtefaktRabatt(pi);
}

/** Negiert ist gespielt und bezahlt (der Preis über die Engine): die Rabatte sind eingelöst; was die negierende Karte neu gewährt (Misfire), bleibt. */
function _rabatteNachNegation(engine, pi, cardName, stand) {
  engine.nullpreisNachNegation(pi, cardName, stand);
  engine.verbraucheArtefaktRabatt(pi);
}

/** Spielbarkeit jenseits von Kosten/Sperr-Marken — dieselben Tore wie der Handweg. Ein Tor, das wirft, sperrt nicht (wie `_free-artifact-shared`). */
function _jetztSpielbar(engine, pi, cardName, script) {
  const gs = engine.gs;
  if (engine.isBorisBlocked?.(script, pi)) return false;
  if (engine.zurueckmischAktivierungGesperrt?.(pi, script)) return false;
  // Heldenbezogenes Tor (Open Invitation): gesperrt nur, wenn die Karte bei KEINEM eigenen Helden spielbar wäre (wie `_free-artifact-shared.spielweg`).
  if (typeof script?.canPlayWithHero === 'function') {
    const cd = engine._getCardDB()[cardName];
    const irgendwo = (gs.players[pi]?.heroes || []).some((h, hi) => {
      if (!h?.name) return false;
      try { return !!script.canPlayWithHero(gs, pi, hi, cd, engine); } catch { return true; }
    });
    if (!irgendwo) return false;
  }
  // Die Karte liegt im Deck: eine gleichnamige Handkarte ist eine andere (`_hand-resolve.andereHandIndizes`).
  try { if (script?.canActivate && !_imDeckSpiel(engine, pi, cardName, () => spielfrageNichtAusHand(gs.players[pi], () => script.canActivate(gs, pi, engine)))) return false; }
  catch { /* kaputtes Tor sperrt nicht */ }
  const zielend = !!(script?.isTargetingArtifact && typeof script.getValidTargets === 'function' && script.targetingConfig);
  if (zielend) {
    try {
      const config = typeof script.targetingConfig === 'function' ? script.targetingConfig(gs, pi, 0) : script.targetingConfig;
      if (!config?.alwaysConfirmable && (_imDeckSpiel(engine, pi, cardName, () => script.getValidTargets(gs, pi, engine)) || []).filter(t => !t?.ineligible).length === 0) return false;
    } catch { return false; }
  }
  return true;
}

/**
 * Build the deck gallery the player picks from. Filters out any
 * artifact whose reduced cost (max(0, raw - 10)) the player can't
 * afford right now — there's no point letting them pick a card we'd
 * have to fizzle on cost.
 */
function _buildEligibleGallery(engine, pi) {
  const ps = engine.gs.players[pi];
  if (!ps) return [];
  // Z6 (H02-27): dieselben Sperren wie der Handweg - Boomerangs Artefakt-Sperre und die Stapel-Sperre (Knight of Kings [B]).
  if (ps._artifactLockTurn === engine.gs.turn) return [];
  if (!engine.pileOutAllowed(pi, 'deck', { sourceOwner: pi })) return [];
  const cardDB = engine._getCardDB();
  const seen = new Set();
  const out = [];
  for (const cardName of (ps.mainDeck || [])) {
    if (seen.has(cardName)) continue;
    const cd = cardDB[cardName];
    const script = loadCardEffect(cardName);
    if (!_isPlayableArtifact(cd, script) || engine.namenGesperrt(pi, cardName)) continue;   // Inventing 3, Divine Gift of Creation, You are the Chosen One!!! …
    // Z6: die Sperr-Marken der Karte selbst (Zieh-/Hand-/Such-/Stapel-/Beschwoerungssperre), wie `_free-artifact-shared.spielweg`.
    if (engine.ziehSperreTrifft(script, ps)) continue;
    if (script?.blockedByHandLock && ps.handLocked) continue;
    if (engine._cardBlockedBySearchLock?.(script, cd, ps, pi)) continue;
    if (script?.blockedByPileLock && engine.isPileLockedFor(pi)) continue;
    if (script?.blockedBySummonLock && ps.summonLocked) continue;
    if (cd.subtype && cd.subtype.toLowerCase() === 'equipment' && !engine.handEquipHatZiel(pi, cardName)) continue;
    if (_istKreatur(cd, script) && artefaktKreaturZonen(engine, pi, cardName).length === 0) continue;
    // Ein Artifact ohne Ausrüsten/Beschwören braucht eine Wirkung beim Spielen (Secret … Spice wirkt nur in der Hand).
    if (!_istUnterart(cd, 'equipment') && !_istKreatur(cd, script) && typeof script?.resolve !== 'function') continue;
    if (engine.einmalProSpielVerbraucht(pi, cardName)) continue;   // „only 1 per game": ein verbrauchtes Exemplar wird nicht angeboten (wie beim Handspiel)
    // Nur anbieten, was jetzt auch spielbar ist (wie das Ausgrauen der Hand, `getUnactivatableArtifacts`): das kartenseitige Tor
    // (Golden Ankh ohne besiegten Helden), Boris beim Gegner, Distracting Crystal und eine Zielkarte ohne waehlbares Ziel.
    if (!_jetztSpielbar(engine, pi, cardName, script)) continue;
    let reducedCost = _artifactCost(engine, pi, cardName);
    if ((cd.subtype || '').toLowerCase() === 'equipment') {
      const preise = _bezahlbarePlaetze(engine, pi, cardName).map(p => p.preis);
      if (preise.length === 0) continue;
      reducedCost = Math.max(...preise);   // Anzeige: der übliche Preis; an welchem Hero er kleiner ist, sagt die Platzwahl
    }
    // Kents Kredit zaehlt mit (`canAffordGold`, inkl. Goldsperre G1/A09-11) — nicht das rohe Gold.
    else if (!engine.canAffordGold(pi, reducedCost, cardName)) continue;
    seen.add(cardName);
    out.push({
      name: cardName, source: 'deck', ...(script?.manualGoldCost ? {} : { cost: reducedCost }),
      count: _countCopies(ps.mainDeck, cardName),
    });
  }
  return out.sort((a, b) => a.name.localeCompare(b.name));
}

/**
 * Equipment-Artifact play path. Prompts the player for a destination
 * Hero (free Support Zone in their column), splices from deck into
 * the chosen slot, fires onPlay + onCardEnterZone, wraps the place-
 * ment in executeCardWithChain so reaction Spells (Master's Plan,
 * Anti Magic Shield, etc.) get their pre-resolution window.
 *
 * Returns true on a successful (or chain-negated) play, false if the
 * player cancelled before commitment so the action is refunded.
 */
async function _playEquip(engine, pi, cardName) {
  const ps = engine.gs.players[pi];
  if (!ps) return false;

  // Zielplätze wie beim Handspiel (`engine.handEquipPlaetze`): eigene und übernommene Heroes, ohne Bindung der Karte auch gegnerische. Ziel-ID und `owner` tragen die Brettseite.
  // Der Preis hängt am Träger: nur bezahlbare Plätze.
  const destTargets = [], plaetze = _bezahlbarePlaetze(engine, pi, cardName);
  const preise = [...new Set(plaetze.map(p => p.preis))].sort((a, b) => a - b);
  for (const { side: seite, heroIdx: hi, slotIdx: si } of plaetze) {
    destTargets.push({
      id: `equip-${seite}-${hi}-${si}`, type: 'equip',
      owner: seite, heroIdx: hi, slotIdx: si, cardName: '',
      _eigeneStapelWahl: true,   // Darion: ein Zielplatz, keine Karte — die Engine soll im Equip-Stapel nicht „welches Equip?" fragen
    });
    if (!destTargets.some(t => t.id === `hero-${seite}-${hi}`)) {
      destTargets.push({ id: `hero-${seite}-${hi}`, type: 'hero', owner: seite, heroIdx: hi, cardName: engine.gs.players[seite].heroes[hi].name });
    }
  }
  if (destTargets.length === 0) return false;

  const destIds = await engine.promptEffectTarget(pi, destTargets, {
    maxTotal: 1,   // Einfachauswahl: ein Klick TAUSCHT das Ziel
    title: `${CARD_NAME} — Equip ${cardName}`,
    description: `Select a Support Zone to equip ${cardName} to (Cost ${preise.join(' or ')}${preise.length > 1 ? ', depending on the Hero' : ''}).`,
    confirmLabel: '🗺️ Equip!',
    confirmClass: 'btn-info',
    cancellable: true,
    greenSelect: true,
    exclusiveTypes: false,
    maxPerType: { hero: 1, equip: 1 },
  });
  if (!destIds || destIds.length === 0) return false;

  const dest = destTargets.find(t => t.id === destIds[0]);
  if (!dest) return false;

  let destHeroIdx = dest.heroIdx;
  const destSeite = dest.owner;                   // Brettseite (Als Vorgabe 29.9.)
  const cost = _artifactCost(engine, pi, cardName, { side: destSeite, heroIdx: destHeroIdx });
  const dps = engine.gs.players[destSeite];
  let destSlot;
  if (dest.type === 'equip') {
    destSlot = dest.slotIdx;
  } else {
    destSlot = destTargets.find(t => t.type === 'equip' && t.owner === destSeite && t.heroIdx === destHeroIdx).slotIdx;
  }
  if (engine.equipPflichtPlatz(destSeite, destHeroIdx, cardName) >= 0) destSlot = engine.equipPflichtPlatz(destSeite, destHeroIdx, cardName);   // Darion: Pflicht-Platz im Equip-Stapel
  else if (((dps.supportZones[destHeroIdx] || [])[destSlot] || []).length > 0) return false;

  // Spielgestalter-Entscheidung 16.11.2026: Ausrüsten PER EFFEKT prallt an der Resistance des Trägers ab (Regel Welle 14 Q5) — Dajans Deck-Spiel genauso wie Treasure Hunter's Backpack
  // (`heroNonDamageEffectBlocked(…, 'equip')`, VOR jeder Kartenbewegung). Wie beim Backpack bleibt die Ausrüstung im Deck (kein Mischen, kein Aufdecken), es wird nichts bezahlt, nichts
  // abgelegt — Karte und Gold sind unberührt, der Heldeneffekt ist gewirkt und verbraucht (Rückgabe 'blocked': `onHeroEffect` überspringt das Mischen und meldet Erfolg, die Aktion bleibt weg).
  if (await engine.heroNonDamageEffectBlocked(destSeite, destHeroIdx, 'equip', { sourceOwner: pi, source: CARD_NAME })) {
    engine.log('dajan_equip_blocked', { player: ps.username, equip: cardName, hero: dps.heroes?.[destHeroIdx]?.name });
    engine.sync();
    return 'blocked';
  }

  // Splice from deck right before the placement so a chain negate
  // routes the card to discard from a deck-pulled state.
  const _taken_deckIdx = await engine.takeFromPile(ps, 'deck', cardName, { source: CARD_NAME });   // v820: Stapel-Schicht
  if (!_taken_deckIdx) return false;

  let placedInst = null;
  // Item Lock (Hammer Throw): wie beim Handspiel erst vormerken, nach der Aufloesung einfordern (`itemLockFordern`).
  engine.itemLockVormerken(pi);
  const stand = engine.nullpreisStand(pi, cardName);
  const chainResult = await engine.executeCardWithChain({
    fromBoard: true,   // v1323: aus dem DECK gespielt — kein Hand-Spiel (The Master's Plan)
    cardName, owner: pi, cardType: 'Artifact', goldCost: cost,
    resolve: async () => {
      _rabatteEinloesen(engine, pi, cardName);
      if (cost > 0) {
        await engine.mitReservierterZone(destSeite, destHeroIdx, destSlot, () => engine._payCardCost(pi, cost, { cardName }));   // der Platz ist vergeben (Criminal Monkee)
        engine._broadcastEvent('gold_change', { owner: pi, amount: -cost });
      }
      const result = engine.safePlaceInSupport(cardName, destSeite, destHeroIdx, destSlot);
      if (!result) {
        engine.legeInStapel(ps, 'discard', cardName);
        engine.log('dajan_equip_fizzle', { card: cardName, reason: 'zone_occupied' });
        return true;
      }
      placedInst = result.inst;
      // Liegt beim uebernommenen Helden, gehoert aber mir (Ablage/Rueckkehr).
      if (placedInst && destSeite !== pi) placedInst.originalOwner = pi;
      const actualSlot = result.actualSlot;
      await engine.runHooks('onPlay', {
        _onlyCard: placedInst, playedCard: placedInst, cardName,
        zone: 'support', heroIdx: destHeroIdx, zoneSlot: actualSlot,
      });
      await engine.runHooks('onCardEnterZone', {
        enteringCard: placedInst, toZone: 'support', toHeroIdx: destHeroIdx, _equipAnleger: pi,
      });
      return true;
    },
  });

  await engine.itemLockFordern(pi);
  engine.einmalProSpielStempeln(pi, cardName);   // auch negiert verbraucht
  if (chainResult.negated) {
    _rabatteNachNegation(engine, pi, cardName, stand);
    // Immer ablegen: die Kette legt sie nicht selbst ab, und eine gleichnamige Karte, die schon in der Ablage liegt, ist eine ANDERE Kopie
    // (frueher `includes`-Pruefung: die negierte Karte ging dann verloren).
    engine.rueckkehrNegiertAblegen?.(cardName);   // The White Eye: negiert → bleibt in der Ablage (auch aus dem Deck gespielt)
    engine.legeInStapel(ps, 'discard', cardName);
  }
  return true;
}

/**
 * Artifact Creature aus dem Deck (Spielgestalter 24.12.2026): Zone wie beim Handspiel (`artefaktKreaturZonen`), Kettenfenster, dann die normale Beschwörung samt
 * `beforeSummon` (Debt-O-Tron löscht dort eine Handkarte). Rückgabe wie `_playEquip`; bricht der Spieler die Kosten ab, liegt die Karte wieder im Deck.
 */
async function _playCreature(engine, pi, cardName, cost) {
  const ps = engine.gs.players[pi];
  const zonen = artefaktKreaturZonen(engine, pi, cardName);
  if (zonen.length === 0) return false;
  const wahl = await engine.promptGeneric(pi, {
    type: 'zonePick', title: `${CARD_NAME} — ${cardName}`, description: `Place ${cardName} into which Support Zone? (Cost ${cost})`, zones: zonen, cancellable: true, heroShortcut: false,
  });
  const platz = wahl && !wahl.cancelled && zonen.find(z => z.heroIdx === wahl.heroIdx && z.slotIdx === wahl.slotIdx && z.owner === (wahl.owner ?? pi));
  if (!platz) return false;
  if (!(await engine.takeFromPile(ps, 'deck', cardName, { source: CARD_NAME }))) return false;

  engine.itemLockVormerken(pi);
  const stand = engine.nullpreisStand(pi, cardName);
  const kette = await engine.executeCardWithChain({
    fromBoard: true, cardName, owner: pi, cardType: 'Artifact', goldCost: cost,
    resolve: async () => {
      const gelegt = await engine.summonCreatureWithHooks(cardName, platz.owner, platz.heroIdx, platz.slotIdx, {
        source: CARD_NAME, selfPlacement: true, controller: pi, syncOnPlacement: true, hookExtras: engine.deckHookExtras(),   // „summon a Creature directly from your deck" (Cosmic Manipulation)
      });
      if (!gelegt) return { cancelled: true };
      if (gelegt.inst) gelegt.inst.originalOwner = pi;
      _rabatteEinloesen(engine, pi, cardName);
      if (cost > 0) {
        await engine._payCardCost(pi, cost, { cardName });
        engine._broadcastEvent('gold_change', { owner: pi, amount: -cost });
      }
      return true;
    },
  });
  if (!kette.negated && kette.resolveResult?.cancelled) {
    engine.itemLockVerwerfen();
    engine.legeInStapel(ps, 'deck', cardName, { mischen: true });
    return false;
  }
  await engine.itemLockFordern(pi);
  engine.einmalProSpielStempeln(pi, cardName);   // auch negiert verbraucht
  if (kette.negated) {
    _rabatteNachNegation(engine, pi, cardName, stand);
    engine.rueckkehrNegiertAblegen?.(cardName);
    engine.legeInStapel(ps, 'discard', cardName);
  }
  return true;
}

/**
 * Common resolve-path for non-equipment Artifacts pulled from deck.
 * Wraps the script's resolve() in executeCardWithChain so reactions
 * fire normally. Pays gold on commit, refunds on `aborted`/`cancelled`
 * resolveResults — same contract doConfirmPotion / doUseArtifactEffect
 * use, so existing artifact scripts behave correctly.
 */
async function _runArtifactResolve(engine, pi, cardName, cost, resolveFn, kettenPreis = cost) {
  const ps = engine.gs.players[pi];
  if (!ps) return false;

  // Item Lock (Hammer Throw): wie beim Handspiel erst vormerken, nach der Aufloesung einfordern; ein Abbruch kostet nichts.
  engine.itemLockVormerken(pi);
  // Magic Gems („discard a card to keep this card in your hand"): die Karte kommt hier nicht aus der Hand — es gibt nichts zu behalten
  // und keine Abwurfkosten (`_magic-gem-shared.js` liest `engine._deckSpielScope`).
  // Eine Area legt sich als INSTANZ aufs Brett (`placeArea`); eine Handkarte gibt es hier nicht (wie `_free-artifact-shared`).
  const areaInst = _istUnterart(engine._getCardDB()[cardName], 'area') ? engine._trackCard(cardName, pi, 'deck', -1, -1) : null;
  const platzMarke = engine.gs._spellPlacedOnBoard;
  delete engine.gs._spellPlacedOnBoard;
  const aus = async (...args) => {
    const vorher = engine._deckSpielScope;
    engine._deckSpielScope = { pi, cardName, rabatt: loadCardEffect(cardName)?.manualGoldCost ? COST_REDUCTION : 0, preis: cost };   // `preis`: was danach dafür gebucht wird (Cool Cheese verdoppelt ihn)
    if (areaInst) engine._gratisArtifactInst = areaInst;
    try { return await resolveFn(...args); }
    finally { engine._deckSpielScope = vorher; if (areaInst) engine._gratisArtifactInst = null; }
  };
  const stand = engine.nullpreisStand(pi, cardName);
  const chainResult = await engine.executeCardWithChain({
    fromBoard: true,   // v1323: aus dem DECK gespielt — kein Hand-Spiel (The Master's Plan)
    cardName, owner: pi, cardType: 'Artifact', goldCost: kettenPreis,
    resolve: aus,
  });

  // Area/Powder Keg: die Karte liegt jetzt auf dem Brett und geht nicht in die Ablage.
  const aufDemBrett = !chainResult.negated && !!engine.gs._spellPlacedOnBoard;
  if (platzMarke) engine.gs._spellPlacedOnBoard = platzMarke; else delete engine.gs._spellPlacedOnBoard;
  if (areaInst && areaInst.zone !== 'area') engine._untrackCard(areaInst.id);

  // Aborted (re-enter targeting path) — for Dajan's inline flow we
  // treat it the same as cancelled and refund the action via false
  // return up the stack. Resolve hasn't paid gold yet.
  if (chainResult.resolveResult?.aborted) { engine.itemLockVerwerfen(); return null; }

  // Cancelled mid-resolve — script signalled "the player backed out".
  // Don't pay gold, keep the card available (return to deck top so the
  // shuffle below re-mixes it with the rest).
  if (chainResult.resolveResult?.cancelled) {
    engine.itemLockVerwerfen();
    return { cancelled: true };
  }

  await engine.itemLockFordern(pi);   // aufgeloest oder negiert: die Kosten sind faellig
  engine.einmalProSpielStempeln(pi, cardName);   // „You can only play 1 … per game": auch negiert gespielt (Spielgestalter 16.11.2026)

  const script = loadCardEffect(cardName);
  if (chainResult.negated) _rabatteNachNegation(engine, pi, cardName, stand);
  else _rabatteEinloesen(engine, pi, cardName);

  if (cost > 0 && !chainResult.negated) {
    await engine._payCardCost(pi, cost, { cardName });
    engine._broadcastEvent('gold_change', { owner: pi, amount: -cost });
  }

  if (chainResult.negated) {
    // Negated artifacts go to discard regardless (matching doConfirmPotion).
    engine.legeInStapel(ps, 'discard', cardName);
  } else {
    if (aufDemBrett) { /* liegt auf dem Brett */ }
    else if (script?.deleteOnUse) engine.legeInStapel(ps, 'deleted', cardName);
    else engine.legeInStapel(ps, 'discard', cardName);
    // Gespielt ist gespielt: Beobachter wie Luck, Liquid Luck und Koperniko haengen an `afterArtifactUsed` (wie beim Handspiel).
    try {
      await engine.runHooks('afterArtifactUsed', { artifactName: cardName, playerIdx: pi, _skipReactionCheck: true });
    } catch (err) {
      console.error('[Dajan] afterArtifactUsed hook error:', err.message);
    }
  }
  return true;
}

const ASCENDED_FORM = 'Dajan, Conqueror of the Treasure Cave';
const ASCEND_GOLD   = 60;

module.exports = {
  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
  activeIn: ['hero'],
  heroEffect: true,
  heroEffectActionCost: true,

  /**
   * v656 — Aufstieg zu „Dajan, Conqueror of the Treasure Cave" „while
   * you have 60 or more Gold". Die Bedingung haengt an KEINER
   * Zonenbewegung, sondern am Goldstand, der sich an Dutzenden Stellen
   * aendert — deshalb der sync-getriebene Vertrag
   * `refreshAscensionReadiness` (Engine v656) statt Zonen-Hooks. Die
   * Bedingung selbst steht beim Conqueror (`ascensionCondition`); hier
   * werden nur die Anzeige-Flags nachgefuehrt (Throne-Robber-Lehre).
   */
  // Als Vorgabe 29.9.: `pi` = Brettseite, `kontrolleur` = wer ihn fuehrt
  // (geliehen: der Gegner) — dessen Gold zaehlt („you have").
  refreshAscensionReadiness(engine, pi, heroIdx, kontrolleur) {
    const hero = engine.gs.players[pi]?.heroes?.[heroIdx];
    if (!hero?.name || hero.name !== CARD_NAME) return;
    const conqueror = loadCardEffect(ASCENDED_FORM);
    const bereit = hero.hp > 0 && typeof conqueror?.ascensionCondition === 'function'
      && conqueror.ascensionCondition(engine.gs, kontrolleur ?? pi, heroIdx, engine, pi);
    if (bereit) {
      if (hero.ascensionReady && hero.ascensionTarget === ASCENDED_FORM) return;
      hero.ascensionReady   = true;
      hero.ascensionTarget  = ASCENDED_FORM;
      hero.ascensionTargets = [ASCENDED_FORM];
    } else if (hero.ascensionReady) {
      delete hero.ascensionReady;
      delete hero.ascensionTarget;
      delete hero.ascensionTargets;
    }
  },

  // CPU-Aufstiegsplanung: Fortschritt = Goldstand gegen die Schwelle.
  ascensionProgress(engine, pi) {
    const gold = engine.gs.players[pi]?.gold || 0;
    return Math.max(0, Math.min(1, gold / ASCEND_GOLD));
  },

  // Rough CPU yield — at most one play per turn, average value of a
  // discounted ~20-cost artifact ≈ a single mid-cost Action.
  supportYield() {
    return { drawsPerTurn: 1 };
  },

  canActivateHeroEffect(ctx) {
    return _buildEligibleGallery(ctx._engine, ctx.cardOwner).length > 0;
  },

  async onHeroEffect(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const ps = gs.players[pi];
    if (!ps) return false;

    // ── Step 1: pick from deck ──
    const gallery = _buildEligibleGallery(engine, pi);
    if (gallery.length === 0) return false;

    const picked = await engine.promptGeneric(pi, {
      type: 'cardGallery',
      cards: gallery,
      title: CARD_NAME,
      description: `Choose an Artifact from your deck. Its Cost is reduced by ${COST_REDUCTION} (floor 0).`,
      cancellable: true,
    });
    if (!picked || picked.cancelled || !picked.cardName) return false;

    const chosenName = picked.cardName;
    const cardDB = engine._getCardDB();
    const cd = cardDB[chosenName];
    const script = loadCardEffect(chosenName);
    if (!_isPlayableArtifact(cd, script)) return false;

    const rawCost = cd.cost || 0;
    const istEquip = (cd.subtype || '').toLowerCase() === 'equipment';
    const cost = _artifactCost(engine, pi, chosenName);   // Equips: je Träger, erst mit dem Platz (`_playEquip`)
    if (engine.einmalProSpielVerbraucht(pi, chosenName)) return false;   // Stempel kann sich waehrend der Auswahl geaendert haben
    if (!istEquip && !engine.canAffordGold(pi, cost, chosenName)) return false;   // Kents Kredit zaehlt mit; Goldsperre G1 (A09-11) steckt in `canAffordGold`

    // Re-verify deck membership; a mid-prompt mill could have removed it.
    if (!ps.mainDeck.includes(chosenName)) return false;

    // Per-script gating that doUseArtifactEffect normally honours.
    if (!_jetztSpielbar(engine, pi, chosenName, script)) return false;


    const isTargeting = !!(script?.isTargetingArtifact
      && typeof script.getValidTargets === 'function'
      && script.targetingConfig);

    // ── Step 2: subtype dispatch ──
    let success = false;
    const goldVorher = ps.gold || 0;
    const ende = await engine.alsKarte(pi, chosenName, async () => {   // Skill Test: gegen wen dieses Artifact geht
      if (istEquip) {
        success = await _playEquip(engine, pi, chosenName);
        if (!success) return false; // Cancelled before commitment.
        if (success === 'blocked') return true;   // Resistance des Trägers fing das Ausrüsten ab (siehe `_playEquip`): Effekt verbraucht, Karte bleibt im Deck, kein Mischen/Aufdecken
      } else if (_istKreatur(cd, script)) {
        success = await _playCreature(engine, pi, chosenName, cost);
        if (!success) return false;
      } else if (isTargeting) {
        // Build validTargets + run the script's UI prompt inline.
        // Artifact mit eigener Kostenrechnung: Preis je Ziel und Zielzahl wie beim Handspiel (server.js), die 10 gehen vom fertigen Preis ab.
        const eigenerPreis = !!script.manualGoldCost;
        const { validTargets, config, jeZiel } = _imDeckSpiel(engine, pi, chosenName, () => {
          const je = eigenerPreis ? engine.artifactPlayCost(pi, chosenName, -1, { ausDeck: true }).cost : cost;
          const c = typeof script.targetingConfig === 'function' ? script.targetingConfig(gs, pi, je, engine, -1) : { ...script.targetingConfig };
          if (eigenerPreis && !c.maxTotal) {
            const budget = engine.goldBudget(pi, chosenName);
            c.maxTotal = je > 0 && budget !== Infinity ? Math.floor(budget / je) : 99;
          }
          return { validTargets: script.getValidTargets(gs, pi, engine) || [], config: c, jeZiel: je };
        });
        if (validTargets.length === 0 && !config.alwaysConfirmable) return false;

        const selectedIds = await engine.promptEffectTarget(pi, validTargets, {
          title: config.title || chosenName,
          description: config.description || 'Select a target.',
          confirmLabel: config.confirmLabel || '✨ Activate!',
          confirmClass: config.confirmClass || 'btn-info',
          cancellable: config.cancellable !== false,
          exclusiveTypes: config.exclusiveTypes,
          maxPerType: config.maxPerType,
          maxTotal: config.maxTotal,
          minRequired: config.minRequired,
          alwaysConfirmable: config.alwaysConfirmable,
          greenSelect: config.greenSelect,
          dynamicCostPerTarget: config.dynamicCostPerTarget, dynamicCostRabatt: config.dynamicCostRabatt,
        });
        if (!selectedIds) return false;
        if (script.validateSelection
            && !script.validateSelection(selectedIds, validTargets)) return false;

        // Splice from deck before resolution — same ordering as
        // _playEquip, so a chain-negate routes from a deck-pulled state.
        const _taken_deckIdx = await engine.takeFromPile(ps, 'deck', chosenName, { source: CARD_NAME });   // v820: Stapel-Schicht
        if (!_taken_deckIdx) return false;
        const deckIdx = _taken_deckIdx.idx;

        const result = await _runArtifactResolve(engine, pi, chosenName, cost,
          async () => script.resolve(engine, pi, selectedIds, validTargets),
          eigenerPreis ? Math.max(0, _imDeckSpiel(engine, pi, chosenName, () => engine.eigenerArtefaktPreis(pi, chosenName, jeZiel, selectedIds, validTargets)) - COST_REDUCTION) : cost);
        if (result === null) {
          // Aborted — return to deck and bail.
          engine.legeInStapel(ps, 'deck', chosenName, { mischen: true });
          return false;
        }
        if (result?.cancelled) {
          engine.legeInStapel(ps, 'deck', chosenName, { mischen: true });
          return false;
        }
        success = true;
      } else {
        // Plain Normal Artifact (no targeting). Many of these don't even
        // expose a `resolve` (they're all-hooks cards) — skip those, the
        // pull-from-deck would fizzle silently.
        if (typeof script?.resolve !== 'function') return false;
        const _taken_deckIdx = await engine.takeFromPile(ps, 'deck', chosenName, { source: CARD_NAME });   // v820: Stapel-Schicht
        if (!_taken_deckIdx) return false;

        const result = await _runArtifactResolve(engine, pi, chosenName, cost,
          async () => script.resolve(engine, pi, [], []));
        if (result === null || result?.cancelled) {
          engine.legeInStapel(ps, 'deck', chosenName, { mischen: true });
          return false;
        }
        success = true;
      }
    });
    if (ende !== undefined) return ende;   // abgebrochen bzw. am Träger abgeprallt

    // ── Step 3: tutor etiquette ──
    // Shuffle the rest of the deck and reveal the searched card to
    // the opponent — every existing deck-tutor in the codebase
    // (Treasure Hunter's Backpack, Stellan, Slime Rancher, …) does
    // this same pair, so opponent-side info parity matches.
    engine.shuffleDeck(pi, 'main');
    engine._broadcastEvent('deck_search_add', { cardName: chosenName, playerIdx: pi });
    const oi = engine.opponentOf(pi);
    await engine.promptGeneric(oi, {
      type: 'deckSearchReveal',
      cardName: chosenName,
      searcherName: ps.username,
      title: CARD_NAME,
      cancellable: false,
    });

    engine.log('dajan_play_from_deck', {
      player: ps.username, artifact: chosenName,
      rawCost, paid: script?.manualGoldCost || istEquip ? Math.max(0, goldVorher - (ps.gold || 0)) : cost, reduction: COST_REDUCTION,
    });
    engine.sync();
    return success;
  },
};
