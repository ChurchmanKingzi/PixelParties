const { isSeat } = require('./_opp');   // N-Spieler: gültiger Sitzindex
const { aktionFrei } = require('./_extra-summon-shared');   // Nr. 82: „ist die Aktion des Helden noch frei?" (Action Phase)
const ZusatzaktionKosten = require('./_zusatzaktion-kosten-shared');   // Angebot in der Action Phase + CPU-Lernkanal „Kosten zahlen → Zusatzaktion"
const { getResolvingHandIndex } = require('./_hand-resolve');
// ═══════════════════════════════════════════
//  SHARED: Sacrifice-Summon der Teocuilatl-Creatures
//
//  "You may sacrifice a Creature you control that was
//   not summoned this turn to summon this Creature as
//   an additional Action."
//
//  Wortgleich bei Guardian, Archer und Warrior of
//  Teocuilatl. Die Mechanik ist das Suspicious-
//  Monster-Muster (Drop auf einen BELEGTEN Slot: das
//  Opfer raeumt genau den Platz, in den die neue
//  Creature faellt) und stammt aus
//  `guardian-of-teocuilatl.js` — hier nur um den
//  Kartennamen parametrisiert, damit die anderen
//  beiden sie nicht nachbauen muessen.
//
//  Guardian selbst wurde BEWUSST NICHT umgestellt:
//  die Karte laeuft, und ein Umbau ohne Anlass waere
//  reines Risiko.
// ═══════════════════════════════════════════

// ── Tribut-Richtlinie je Karte ──
// Standard (Guardian/Archer/Warrior/Suspicious Monster): eine Kreatur, die NICHT in diesem Zug beschworen wurde. Karten mit abweichendem Wortlaut melden sich
// an (`registerTribute`): White Dragoneer opfert ein „Dragonegg" — auch ein frisch beschworenes (das Ei ist ja gerade dafuer da). `fresh: true` hebt die
// Zug-Klausel auf, `filter(engine, inst)` schraenkt zusaetzlich ein. Ohne Eintrag bleibt alles wie bisher.
const TRIBUTE_POLICY = Object.create(null);
function registerTribute(cardName, policy) { TRIBUTE_POLICY[cardName] = policy; }
function tributeOk(engine, inst, cardName) {
  const pol = cardName ? TRIBUTE_POLICY[cardName] : null;
  if (!(pol && pol.fresh) && (inst.turnPlayed || 0) >= (engine.gs.turn || 0)) return false;   // in diesem Zug beschworen
  if (pol && pol.filter && !pol.filter(engine, inst)) return false;
  return true;
}

function hasTribute(engine, pi, cardName) {
  return engine._collectSacrificeCandidates(pi, {
    filter: c => tributeOk(engine, c.inst, cardName),
  }).length > 0;
}

// ── Full-board sacrifice-summon (Suspicious Monster pattern) ──
// When every Support Zone is full, the only way to summon Guardian via
// its alt path is to sacrifice a board Creature INTO its own slot — the
// sacrifice frees exactly the slot Guardian then lands in. (A hand
// substitute like Chosen Sacrifice can't help here: it never frees a
// board slot.) These helpers mirror Suspicious Monster's drop-on-
// occupied framework so the card stays draggable / clickable onto a
// full Hero whose Creature is a legal tribute.

/** Can `heroIdx` legally host Guardian right now (alive + meets its
 *  level/school requirement)? The freed slot is the sacrificed
 *  Creature's, so that Creature's Hero is the host. */
// Styx 28.9.: geliehene Helden der Gegenspalte — `heroOwner` = physische
// Seite des Helden (fehlt → pi). Nur Helden, die `pi` gerade kontrolliert;
// Schulen/Stufen vom Helden, Ermaessigungen aus der Hand von `pi`.
function heroCanSummon(engine, pi, heroIdx, CARD_NAME_ARG, heroOwner = pi) {
  const hero = engine.gs.players[heroOwner]?.heroes?.[heroIdx];
  if (!hero?.name || hero.hp <= 0) return false;
  if (engine.heroSideOf(heroOwner, hero) !== pi) return false;
  const cd = engine._getCardDB()[CARD_NAME_ARG];
  if (heroOwner === pi) return engine.heroMeetsLevelReq(pi, heroIdx, cd);
  return engine.heroMeetsLevelReq(heroOwner, heroIdx, cd, { levelSourcePi: pi });
}

/** The sacrificeable (not-summoned-this-turn) board Creature occupying a
 *  slot whose Hero can host Guardian, or null. */
// Styx 28.9.: geliehene Helden der Gegenspalte — `heroOwner` = physische
// Seite des Platzes (fehlt → pi); der Bewohner muss dort stehen UND von
// `pi` kontrolliert werden.
function findOccupant(engine, pi, heroIdx, slotIdx, CARD_NAME_ARG, heroOwner = pi) {
  const gs = engine.gs;
  const slot = (gs.players[heroOwner]?.supportZones?.[heroIdx] || [])[slotIdx] || [];
  if (slot.length === 0) return null;
  // W17a (Al, 19.10.2026): Ersetzen nur in Zonen mit exakt EINER Karte (Alice-Zone mit 2+ Karten wird durch ein Opfer nicht frei).
  if (!engine.zoneFreiNachKostenzahlung(heroOwner, heroIdx, slotIdx)) return null;
  if (!heroCanSummon(engine, pi, heroIdx, CARD_NAME_ARG, heroOwner)) return null;
  const inst = engine.cardInstances.find(c =>
    c.zone === 'support' && (c.controller ?? c.owner) === pi && engine.physicalSide(c) === heroOwner
    && c.heroIdx === heroIdx && c.zoneSlot === slotIdx && !c.faceDown);
  if (!inst) return null;
  if (!tributeOk(engine, inst, CARD_NAME_ARG)) return null; // summoned this turn (Standard) bzw. Tribut-Richtlinie der Karte
  // Engine helper drops Cardinal Beasts / immovables / "cannot be sacrificed".
  if (!engine.getSacrificableCreatures(pi).some(c => c.inst.id === inst.id)) return null;
  return inst;
}

/** All occupied slots holding a sacrificeable Creature whose Hero can
 *  host Guardian. `owner` = physische Seite des Platzes.
 *  Styx 28.9.: geliehene Helden der Gegenspalte — auch Plaetze von Helden,
 *  die `pi` dort kontrolliert (eigene, vom Gegner kontrollierte nicht). */
function sacrificeableSlots(engine, pi, CARD_NAME_ARG) {
  return engine.getSacrificableCreatures(pi)
    .filter(c => c.inst.zone === 'support' && tributeOk(engine, c.inst, CARD_NAME_ARG)
      && engine.zoneFreiNachKostenzahlung(engine.physicalSide(c.inst), c.inst.heroIdx, c.inst.zoneSlot)   // W17a: nur Zonen mit exakt einer Karte
      && heroCanSummon(engine, pi, c.inst.heroIdx, CARD_NAME_ARG, engine.physicalSide(c.inst)))
    .map(c => ({ heroIdx: c.inst.heroIdx, slotIdx: c.inst.zoneSlot, owner: engine.physicalSide(c.inst), cardName: c.cardName, inst: c.inst }));
}

/** Client-Ziele (`getBouncePlacementTargets`): `owner` nur, wenn ≠ pi. */
function bounceTargets(engine, pi, CARD_NAME_ARG) {
  return sacrificeableSlots(engine, pi, CARD_NAME_ARG)
    .map(s => (s.owner !== pi
      ? { heroIdx: s.heroIdx, slotIdx: s.slotIdx, owner: s.owner }
      : { heroIdx: s.heroIdx, slotIdx: s.slotIdx }));
}

/** Opfer-Tausch in einem Zug, für Wege ohne `paySummonCost`: Bewohner opfern, Platz halten, darin landen. `true` = platziert, `false` = Abbruch. */
async function sacrificeSummonIntoSlot(engine, pi, req, CARD_NAME_ARG) {
  const data = await paySacrificeSwap(engine, pi, req, CARD_NAME_ARG);
  delete engine._tauschPlatz;
  return data ? await placeAfterSacrificeSwap(engine, pi, data, CARD_NAME_ARG) : false;
}

/**
 * ★ W4b (Al, Welle 4): DIE KOSTEN DES TAUSCHES VOR DEM REAKTIONSFENSTER. Das Opfer des Bewohners ist der Kostenpunkt
 * („You may sacrifice a Creature … to summon this Creature"). `paySacrificeSwap` (aus `paySummonCost`) opfert den Bewohner
 * — Messer, `onCreatureSacrificed`, Ablage, `onCardLeaveZone`/`onCreatureDeath` — und HAELT den frei gewordenen Platz
 * (`engine.haltePlatzFuerTausch`: Corpse Cannibal und Green Dragoneer lassen ihn in Ruhe). Wird die Beschwoerung danach
 * negiert, bleibt das Opfer bezahlt und die neue Kreatur kommt nicht ins Spiel. `placeAfterSacrificeSwap` (aus
 * `beforeSummon`, nach dem Fenster) setzt die neue Kreatur in den frei gewordenen Platz (ist er trotzdem belegt, in einen
 * anderen freien Platz desselben Helden, sonst `false` = Karte bleibt auf der Hand). `sacrificeSummonIntoSlot` macht
 * beides hintereinander (Wege ohne `paySummonCost`). Das Opfer laeuft ueber `engine.opfereKreatur` wie jedes andere:
 * eigene Texte des Geopferten (Greatmaw Remora, Pollution Piranha), Loeschumleitungen, Homecoming, Extra Life, Drowned Remains.
 * Rueckgabe von `paySacrificeSwap`: Daten `{ heroIdx, slotIdx, heroOwner, occName }` oder `false` (Bewohner nicht mehr opferbar).
 */
async function paySacrificeSwap(engine, pi, req, CARD_NAME_ARG) {
  const gs = engine.gs;
  const heroOwner = (isSeat(gs, req.heroOwner)) ? req.heroOwner : pi;
  const occ = findOccupant(engine, pi, req.heroIdx, req.slotIdx, CARD_NAME_ARG, heroOwner);
  if (!occ) return false;
  const { heroIdx, slotIdx } = req;
  const occName = occ.name;
  engine.haltePlatzFuerTausch(heroOwner, heroIdx, slotIdx);
  if (!(await engine.opfereKreatur(occ, { name: CARD_NAME_ARG, owner: pi, heroIdx }, { animDelay: 450 }))) return false;
  return { heroIdx, slotIdx, heroOwner, occName };
}

/** Landung nach dem Fenster (siehe `paySacrificeSwap`). `true` = Platzierung erledigt (Server ueberspringt seine eigene), `false` = Abbruch. */
async function placeAfterSacrificeSwap(engine, pi, data, CARD_NAME_ARG) {
  const gs = engine.gs;
  const ps = gs.players[pi];
  const { heroOwner, occName } = data;
  const fps = gs.players[heroOwner];
  const heroIdx = data.heroIdx;
  // Im Fenster belegt worden: anderer Platz desselben Helden, sonst Abbruch (Opfer bleibt bezahlt). ★ Al 18.12.2026 (Alice-Teilung): eine Zone mit
  // GLEICHNAMIGER Creature (auch der gehaltene Platz) ist Landeplatz, vor der ersten leeren (W63a); eingetragen wird gestapelt (`zoneEintragen`).
  const slotIdx = require('./_alice-shared').ausweichPlatz(engine, heroOwner, heroIdx, data.slotIdx, CARD_NAME_ARG, pi);
  if (slotIdx < 0) return false;

  await require('./_opfer-auftritt').zeigen(engine, CARD_NAME_ARG, pi);   // Comic-Tafel vor der Landung (nur mit Tribut-Stempel)
  // Hand→Brett-Flug VOR der Entnahme: der Client braucht die Karte noch an `fromHandIdx`. `_forceOwnerAnim`: auch der Besitzer sieht ihn (kein Ziehen).
  const fromHandIdx = ps._resolvingCard?.name === CARD_NAME_ARG ? getResolvingHandIndex(ps) : -1;   // Sofortaktion/Effekt: der Aufrufer hat die Karte schon entnommen, eine zweite Kopie bleibt liegen
  engine._broadcastEvent('hand_to_board_fly', {
    ownerIdx: pi, cardName: CARD_NAME_ARG,
    handIndex: fromHandIdx >= 0 ? fromHandIdx : 0,
    zoneType: 'support', heroIdx, slotIdx, _forceOwnerAnim: true,
    ...(heroOwner !== pi ? { destOwner: heroOwner } : {}),
  });

  engine.zoneEintragen(heroOwner, heroIdx, slotIdx, CARD_NAME_ARG, pi);
  const newInst = engine._trackCard(CARD_NAME_ARG, heroOwner, 'support', heroIdx, slotIdx);
  newInst.counters = newInst.counters || {};
  if (heroOwner !== pi) engine.markiereSeitenfremd(newInst, pi);   // wie `safePlaceInSupport(…, { controller: pi })`
  newInst.counters.isPlacement = 1;
  engine.zaehleBeschwoerung(pi, CARD_NAME_ARG);   // Welle 10 (Q47): Platzierung zaehlt als Beschwoerung
  newInst.turnPlayed = gs.turn || 0;

  engine.gespielteCreatureVonDerHand(pi, CARD_NAME_ARG);
  ps._placementConsumedByCard = CARD_NAME_ARG;

  engine._broadcastEvent('summon_effect', {
    owner: heroOwner, heroIdx, zoneSlot: slotIdx, cardName: CARD_NAME_ARG,
  });
  engine.log('teocuilatl_sacrifice_summon', {
    player: ps.username, sacrificed: occName, heroIdx, slotIdx,
  });
  engine.sync();

  const opfer = engine.takeTributeSummonExtras(CARD_NAME_ARG, pi);   // Stempel des Opfers (Rubin); Pollution Piranha entfernt nur einen Token und trägt keinen
  const hostHero = fps?.heroes?.[heroIdx];
  const onDeadHero = !hostHero?.name || hostHero.hp <= 0;
  await engine.runHooks('onPlay', {
    _onlyCard: newInst, playedCard: newInst, cardName: CARD_NAME_ARG,
    zone: 'support', heroIdx, zoneSlot: slotIdx,
    _skipReactionCheck: true, _bypassDeadHeroFilter: onDeadHero, ...opfer,
  });
  await engine.runHooks('onCardEnterZone', {
    enteringCard: newInst, toZone: 'support', toHeroIdx: heroIdx, _bypassDeadHeroFilter: onDeadHero, ...opfer,
  });
  engine.sync();
  return true; // placement consumed
}

// ═══════════════════════════════════════════
//  Special/Normal-Wahl der fünf Teocuilatl-Kreaturen (Als Ruling (Al 26.10.), Nr. 82)
//
//  „Hat der Spieler Opfer bzw. einen Doom Counter für die ‚Special'-Beschwörung UND ist eine reguläre Beschwörung per Action verfügbar, wählt er
//   Special/Normal (Muster Blue-Ice Dragon / `_extra-summon-shared`); ist keine reguläre Beschwörung verfügbar, bleibt es zwangsweise Special."
//   Archer / Guardian / Warrior (Opfer) → `paySummonCost` (Kosten vor dem Reaktionsfenster); Jaguar / Eagle (Doom Counter) → `beforeSummon`.
//   `inherentAction` ist deshalb nur dort wahr, wo Special der EINZIGE Weg ist; sonst zieht die Engine die Aktion ein, und „Special" erstattet sie über
//   `gs._summonModeUpgradedToInherent` (server.js).
// ═══════════════════════════════════════════

/** Steht eine REGULÄRE Beschwörung per Action offen? Action Phase mit freier Aktion/Bonusaktion, oder eine passende Zusatzaktion (Zusatzaktions-Anbieter). */
function regulaerOffen(engine, pi, heroIdx, cardName) {
  if (aktionFrei(engine.gs, pi, heroIdx)) return true;
  const hs = typeof engine.heldSeiteFuer === 'function' ? engine.heldSeiteFuer(pi, heroIdx) : pi;
  if (engine.zusatzaktionVonAussen?.(pi, heroIdx, engine._getCardDB()[cardName], { heroOwner: hs })) return true;   // der Hero schenkt die Aktion (Maho)
  return !!engine.findAdditionalActionForCard?.(pi, cardName, heroIdx, hs);
}

/** `inherentAction`: Special ist zwangsweise, wenn die Kosten bezahlbar sind (`bezahlbar`) und KEINE reguläre Beschwörung offensteht. */
function specialErzwungen(engine, pi, heroIdx, cardName, bezahlbar) {
  if (!engine || !bezahlbar) return false;
  return !regulaerOffen(engine, pi, heroIdx, cardName);
}

/** Opfer-Kandidaten für den Lernkanal (dieselbe Auswahl wie `hasTribute`). */
function tributeIds(engine, pi, cardName) {
  try {
    return engine._collectSacrificeCandidates(pi, { filter: c => tributeOk(engine, c.inst, cardName) })
      .map(c => c.inst?.id).filter(Boolean);
  } catch { return []; }
}

/**
 * Wahl-Dialog (Wortlaut/Knöpfe wie `_extra-summon-shared`). `true` = Special (Kosten zahlen, Aktion zurück), `false` = Normal.
 * ★ Spielgestalter 14.12.2026 („das Angebot muss bleiben, solange die Kosten bezahlbar und die Bedingungen erfüllt sind"): auch als erste
 * Aktion der Action Phase, wenn die Hauptaktion die Beschwörung bezahlt — „Special" zahlt die Kosten und die Hauptaktion bleibt frei
 * (`freiwilligeZusatzaktion` in den Karten). Bezahlt dort eine Gewährung/Bonusaktion oder sperrt Duigno Zusatzaktionen, gibt es keine Wahl
 * (`ZusatzaktionKosten.angebotGilt`). `kosten`: Lernkanal-Beschreibung (`art: 'opfer'` / `'karten'`), CPU fragt darüber.
 */
async function frageSpecial(engine, pi, cardName, specialLabel, kosten = null, heroIdx = undefined) {
  if (!ZusatzaktionKosten.angebotGilt(engine, pi, heroIdx, cardName)) return false;
  const k = kosten || { art: 'opfer', kandidaten: tributeIds(engine, pi, cardName) };
  const wahl = await engine.promptGeneric(pi, {
    type: 'confirm',
    title: cardName,
    message: `Choose how to summon ${cardName}:`,
    showCard: cardName,
    confirmLabel: specialLabel,
    cancelLabel: engine.spielBezahlung(pi, cardName)?.held ? '⚔️ Normal (use this Hero\'s free summon)' : '⚔️ Normal (use the Hero\'s Action)',
    cancellable: true,
    equalButtons: true,                     // zwei gleichwertige Wege: gleich breite Knöpfe
    gerrymanderEligible: false,             // zwei Wege, kein „may" (Muster Potion Juggler / `_extra-summon-shared`)
    ...ZusatzaktionKosten.promptFelder(engine, pi, { karte: cardName, ...k }),
  });
  return !!engine._confirmSaidYes(wahl);
}

/** Sacrifice a specific Guardian instance (hand or board): fire the
 *  sacrifice signal + per-turn tally/stamp, then route it to discard. */
async function sacrificeSelf(engine, inst, pi) {
  const ps = engine.gs.players[pi];
  // Per-turn tally + `_sacrificedTurn` stamp are applied centrally in
  // `runHooks(onCreatureSacrificed)` — don't do them here (double-count).
  await engine.runHooks('onCreatureSacrificed', {
    creature: inst, cardName: inst.name, owner: inst.owner,
    heroIdx: inst.heroIdx, zoneSlot: inst.zoneSlot,
    source: { name: inst.name, owner: pi, heroIdx: inst.heroIdx ?? -1 },
    _skipReactionCheck: true,
  });
  if (inst.zone === 'hand') {
    const hi = (ps?.hand || []).indexOf(inst.name);
    engine._broadcastEvent('play_pile_transfer', {
      owner: inst.owner, cardName: inst.name,
      from: 'hand', to: 'discard', fromHandIdx: hi >= 0 ? hi : 0,
    });
    if (hi >= 0) engine.takeFromPileSync(ps, 'hand', hi);
    engine.legeInStapel(engine.gs.players[engine.kartenBesitzerVon(inst)] || ps, 'discard', inst.name);   // W3/W5a: Ablage des permanenten Besitzers
    inst.zone = 'discard'; inst.heroIdx = -1; inst.zoneSlot = -1;
    engine._untrackCard(inst.id);
    // ★★ v1222: Abgleich SOFORT nach dem Hand-Abgang. Der Client verdeckt den
    // Startplatz der abfliegenden Karte nur, solange die Hand noch so
    // gross ist wie beim Abflug — bleibt der `sync` aus, taucht sie
    // nach dem Flug wieder auf (Als Befund 18.9. zu „Dive Down").
    engine.sync();
  } else {
    await engine.actionDestroyCard(
      { name: inst.name, owner: pi, heroIdx: inst.heroIdx }, inst,
      { isSacrifice: true },   // Opfer: kein Schutz- oder Rettungsangebot (Monia, Warrior of Teocuilatl), verbrennt (Client: app-fx-66)
    );
  }
}


module.exports = {
  registerTribute,
  tributeOk,
  regulaerOffen,
  specialErzwungen,
  frageSpecial,
  // Gilt eine Special-Beschwörung (auch der Tausch auf einen belegten Platz) als Zusatzaktion? In der Action Phase nur, wenn die Hauptaktion
  // bezahlt hätte und Zusatzaktionen offen sind (Duigno, Gewährung: Opfer ja, Aktion bleibt verbraucht); sonst wie bisher.
  specialAlsZusatzaktion: (engine, pi, heroIdx, cardName) => ZusatzaktionKosten.angebotGilt(engine, pi, heroIdx, cardName),
  hasTribute,
  heroCanSummon,
  findOccupant,
  sacrificeableSlots,
  bounceTargets,
  sacrificeSummonIntoSlot,
  paySacrificeSwap,
  placeAfterSacrificeSwap,
  // War NIE exportiert — Guardian of Teocuilatl rief sie als freien
  // Bezeichner auf und lief dort in einen ReferenceError.
  sacrificeSelf,
};
